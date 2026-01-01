import { NextResponse } from "next/server";

type TagOrdersBody = {
  domain: string;
  token: string;
  orderNumbers: string[];
  tag: string;
};

type RowResult = {
  orderNumber: string;
  status: "success" | "error" | "info";
  message: string;
};

const API_VERSION = "2025-07"; // update if needed

function sleep(ms: number) {
  return new Promise((r) => setTimeout(r, ms));
}

function normalizeDomain(domain: string) {
  return domain.replace(/^https?:\/\//, "").replace(/\/$/, "");
}

async function shopifyGraphQL(domain: string, token: string, query: string, variables?: any) {
  const url = `https://${domain}/admin/api/${API_VERSION}/graphql.json`;

  const res = await fetch(url, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "X-Shopify-Access-Token": token,
    },
    body: JSON.stringify({ query, variables }),
  });

  // Handle throttling / transient errors
  if (res.status === 429 || res.status === 503) {
    const retryAfter = Number(res.headers.get("retry-after") || "1");
    await sleep(Math.min(5000, retryAfter * 1000));
    return shopifyGraphQL(domain, token, query, variables);
  }

  const data = await res.json().catch(() => ({}));
  return { ok: res.ok, status: res.status, data };
}

const FIND_ORDER_QUERY = `#graphql
query FindOrder($q: String!) {
  orders(first: 1, query: $q) {
    edges {
      node {
        id
        name
        tags
      }
    }
  }
}
`;

const TAGS_ADD_MUTATION = `#graphql
mutation AddTags($id: ID!, $tags: [String!]!) {
  tagsAdd(id: $id, tags: $tags) {
    userErrors {
      field
      message
    }
    node {
      id
    }
  }
}
`;

export async function POST(req: Request) {
  const body = (await req.json().catch(() => null)) as TagOrdersBody | null;

  if (!body?.domain || !body?.token || !Array.isArray(body?.orderNumbers) || !body?.tag) {
    return NextResponse.json({ error: "Missing domain/token/orderNumbers/tag." }, { status: 400 });
  }

  const domain = normalizeDomain(body.domain);
  const token = body.token.trim();
  const tag = body.tag.trim();

  if (!domain.endsWith(".myshopify.com") && !domain.includes(".")) {
    return NextResponse.json({ error: "Invalid store domain." }, { status: 400 });
  }

  const orderNumbers = body.orderNumbers
    .map((x) => String(x).trim())
    .filter(Boolean);

  if (orderNumbers.length === 0) {
    return NextResponse.json({ error: "No order numbers provided." }, { status: 400 });
  }

  const results: RowResult[] = [];

  // Process sequentially to respect Shopify rate limits
  for (const orderNumber of orderNumbers) {
    try {
      // Search by name. Many stores use '#1234'. We try both.
      const candidates = [
        `name:#${orderNumber}`,
        `name:${orderNumber}`,
      ];

      let found: { id: string; name: string; tags: string[] } | null = null;

      for (const q of candidates) {
        const foundRes = await shopifyGraphQL(domain, token, FIND_ORDER_QUERY, { q });

        if (!foundRes.ok || foundRes.data?.errors) {
          // keep trying the other query form
          continue;
        }

        const node = foundRes.data?.data?.orders?.edges?.[0]?.node;
        if (node?.id) {
          found = { id: node.id, name: node.name, tags: node.tags || [] };
          break;
        }
      }

      if (!found) {
        results.push({ orderNumber, status: "error", message: "Order not found (check number and store)." });
        await sleep(120);
        continue;
      }

      if ((found.tags || []).includes(tag)) {
        results.push({ orderNumber, status: "info", message: `Already tagged (${tag}).` });
        await sleep(120);
        continue;
      }

      const addRes = await shopifyGraphQL(domain, token, TAGS_ADD_MUTATION, { id: found.id, tags: [tag] });

      const gqlErrors = addRes.data?.errors;
      const userErrors = addRes.data?.data?.tagsAdd?.userErrors || [];

      if (!addRes.ok || gqlErrors?.length || userErrors?.length) {
        const msg =
          userErrors?.[0]?.message ||
          gqlErrors?.[0]?.message ||
          `Failed (status ${addRes.status}).`;

        results.push({ orderNumber, status: "error", message: msg });
        await sleep(120);
        continue;
      }

      results.push({ orderNumber, status: "success", message: `Tag added (${tag}).` });
      await sleep(120);
    } catch (e: any) {
      results.push({ orderNumber, status: "error", message: e?.message || "Unexpected error." });
      await sleep(120);
    }
  }

  return NextResponse.json({ results });
}
