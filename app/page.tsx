"use client";

import { useEffect, useMemo, useState } from "react";
import { Badge, Icon, SectionTitle } from "@/components/ui";

type StoreConfig = { id: string; label: string; domain: string; token: string };

type RowResult = {
  orderNumber: string;
  status: "success" | "error" | "info";
  message: string;
};

const LS_KEY = "bulk_tagger_stores_v1";
const LS_ACTIVE = "bulk_tagger_active_store_v1";

function parseOrderNumbers(input: string): string[] {
  const cleaned = input
    .replaceAll("#", " ")
    .replaceAll("\n", " ")
    .replaceAll("\t", " ")
    .replaceAll(",", " ")
    .replaceAll(";", " ");
  const parts = cleaned.split(" ").map((s) => s.trim()).filter(Boolean);
  // keep only digits, but allow mixed prefixes too (e.g. CA1801)
  // We'll keep raw, and the API will search by "name:<value>" or "name:#<value>".
  // Still, remove duplicates:
  const unique: string[] = [];
  const seen = new Set<string>();
  for (const p of parts) {
    if (!seen.has(p)) { seen.add(p); unique.push(p); }
  }
  return unique;
}

function genId() {
  return Math.random().toString(16).slice(2) + Date.now().toString(16);
}

export default function HomePage() {
  const [stores, setStores] = useState<StoreConfig[]>([]);
  const [activeId, setActiveId] = useState<string | null>(null);

  const [ordersText, setOrdersText] = useState("");
  const [tag, setTag] = useState("");
  const [running, setRunning] = useState(false);
  const [results, setResults] = useState<RowResult[]>([]);

  // store modal
  const [showStoreForm, setShowStoreForm] = useState(false);
  const [storeLabel, setStoreLabel] = useState("");
  const [storeDomain, setStoreDomain] = useState("");
  const [storeToken, setStoreToken] = useState("");

  useEffect(() => {
    const saved = localStorage.getItem(LS_KEY);
    const parsed: StoreConfig[] = saved ? JSON.parse(saved) : [];
    setStores(parsed);

    const active = localStorage.getItem(LS_ACTIVE);
    if (active && parsed.some((s) => s.id === active)) setActiveId(active);
    else if (parsed.length) setActiveId(parsed[0].id);
  }, []);

  useEffect(() => {
    localStorage.setItem(LS_KEY, JSON.stringify(stores));
  }, [stores]);

  useEffect(() => {
    if (activeId) localStorage.setItem(LS_ACTIVE, activeId);
  }, [activeId]);

  const activeStore = useMemo(() => stores.find((s) => s.id === activeId) || null, [stores, activeId]);

  const orderNumbers = useMemo(() => parseOrderNumbers(ordersText), [ordersText]);

  function addStore() {
    const domain = storeDomain.trim();
    const token = storeToken.trim();
    const label = storeLabel.trim() || domain;

    if (!domain || !token) return;

    const normalizedDomain = domain
      .replace(/^https?:\/\//, "")
      .replace(/\/$/, "");

    const next: StoreConfig = { id: genId(), label, domain: normalizedDomain, token };
    const newStores = [next, ...stores];
    setStores(newStores);
    setActiveId(next.id);

    setStoreLabel("");
    setStoreDomain("");
    setStoreToken("");
    setShowStoreForm(false);
  }

  function deleteStore(id: string) {
    const next = stores.filter((s) => s.id !== id);
    setStores(next);
    if (activeId === id) setActiveId(next[0]?.id || null);
  }

  async function runTagging() {
    if (!activeStore) return;
    if (!tag.trim()) return;
    if (orderNumbers.length === 0) return;

    setRunning(true);
    setResults([]);

    const res = await fetch("/api/tag-orders", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        domain: activeStore.domain,
        token: activeStore.token,
        orderNumbers,
        tag: tag.trim(),
      }),
    });

    const data = await res.json().catch(() => ({}));

    setRunning(false);

    if (!res.ok) {
      setResults([
        { orderNumber: "-", status: "error", message: data?.error || "Request failed." },
      ]);
      return;
    }

    setResults(data?.results || []);
  }

  return (
    <div className="min-h-screen flex">
      {/* Sidebar */}
      <aside className="w-[280px] bg-white border-r border-zinc-200 p-4">
        <div className="flex items-center gap-2 mb-6">
          <div className="w-9 h-9 rounded-2xl bg-zinc-900 text-white flex items-center justify-center">
            <Icon name="tag" />
          </div>
          <div>
            <div className="font-semibold leading-tight">Bulk Order Tagger</div>
            <div className="text-xs text-zinc-600">Multi-store Shopify tool</div>
          </div>
        </div>

        <div className="flex items-center justify-between mb-2">
          <div className="text-xs font-semibold text-zinc-700 uppercase tracking-wide">Stores</div>
          <button className="button text-xs" onClick={() => setShowStoreForm(true)}>+ Add</button>
        </div>

        <div className="space-y-2">
          {stores.length === 0 ? (
            <div className="text-sm text-zinc-600 card p-3">
              Add a store to start.
            </div>
          ) : null}

          {stores.map((s) => {
            const active = s.id === activeId;
            return (
              <button
                key={s.id}
                onClick={() => setActiveId(s.id)}
                className={
                  "w-full text-left card px-3 py-2 hover:bg-zinc-50 transition " +
                  (active ? "border-zinc-900" : "")
                }
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="text-sm font-medium">{s.label}</div>
                    <div className="text-xs text-zinc-600 break-all">{s.domain}</div>
                  </div>
                  <div className="flex gap-1">
                    {active ? <span className="badge border-zinc-900 bg-zinc-900 text-white">Active</span> : null}
                    <span
                      className="text-zinc-400 hover:text-rose-600"
                      onClick={(e) => { e.preventDefault(); e.stopPropagation(); deleteStore(s.id); }}
                      title="Delete store"
                    >
                      <Icon name="x" />
                    </span>
                  </div>
                </div>
              </button>
            );
          })}
        </div>

        <div className="mt-6 text-xs text-zinc-500 leading-relaxed">
          <div className="flex items-start gap-2">
            <div className="mt-0.5"><Icon name="info" /></div>
            <div>
              Tokens are saved in this browser (LocalStorage). Use this app privately and set <code>APP_PASSWORD</code>.
            </div>
          </div>
        </div>
      </aside>

      {/* Main */}
      <main className="flex-1 p-6">
        <div className="flex items-center justify-between mb-6">
          <div>
            <div className="text-xl font-semibold">Bulk tag orders</div>
            <div className="text-sm text-zinc-600">
              {activeStore ? (
                <span className="inline-flex items-center gap-2">
                  <span className="badge border-zinc-300 bg-white text-zinc-700">
                    <span className="inline-flex items-center gap-1">
                      <Icon name="store" /> {activeStore.domain}
                    </span>
                  </span>
                </span>
              ) : (
                "Add a store to start."
              )}
            </div>
          </div>

          <div className="flex gap-2">
            <button
              className="button"
              onClick={() => { setOrdersText(""); setTag(""); setResults([]); }}
              disabled={running}
            >
              Clear
            </button>
            <button
              className="button buttonPrimary"
              onClick={runTagging}
              disabled={running || !activeStore || !tag.trim() || orderNumbers.length === 0}
            >
              {running ? "Applying..." : "Apply Tag"}
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="card p-5">
            <SectionTitle
              icon={<Icon name="tag" />}
              title="Input"
              subtitle="Paste order numbers and the tag you want to add."
            />
            <div className="mt-4 space-y-3">
              <div>
                <label className="text-xs font-semibold text-zinc-700">Order numbers</label>
                <textarea
                  className="input mt-1 min-h-[180px] font-mono"
                  placeholder={"Example:\n12009\n12015\n#12029\nCA1801"}
                  value={ordersText}
                  onChange={(e) => setOrdersText(e.target.value)}
                />
                <div className="text-xs text-zinc-600 mt-1">
                  Detected: <span className="font-semibold">{orderNumbers.length}</span> unique order numbers
                </div>
              </div>

              <div>
                <label className="text-xs font-semibold text-zinc-700">Tag to add</label>
                <input
                  className="input mt-1"
                  placeholder="e.g. RTD_12_24"
                  value={tag}
                  onChange={(e) => setTag(e.target.value)}
                />
                <div className="text-xs text-zinc-500 mt-1">
                  Tip: avoid trailing commas. Tags can include spaces but keep it simple.
                </div>
              </div>
            </div>
          </div>

          <div className="card p-5">
            <SectionTitle
              icon={<Icon name="check" />}
              title="Results"
              subtitle="Per-order status after you run the action."
            />
            <div className="mt-4">
              {results.length === 0 ? (
                <div className="text-sm text-zinc-600 border border-dashed border-zinc-300 rounded-2xl p-6">
                  Run “Apply Tag” to see results here.
                </div>
              ) : (
                <div className="overflow-auto border border-zinc-200 rounded-2xl">
                  <table className="w-full text-sm">
                    <thead className="bg-zinc-50 border-b border-zinc-200">
                      <tr>
                        <th className="text-left px-3 py-2 font-semibold">Order</th>
                        <th className="text-left px-3 py-2 font-semibold">Status</th>
                        <th className="text-left px-3 py-2 font-semibold">Message</th>
                      </tr>
                    </thead>
                    <tbody>
                      {results.map((r, idx) => (
                        <tr key={idx} className="border-b last:border-b-0">
                          <td className="px-3 py-2 font-mono">{r.orderNumber}</td>
                          <td className="px-3 py-2">
                            <Badge variant={r.status}>
                              {r.status === "success" ? "✅ Success" : r.status === "info" ? "ℹ️ Info" : "❌ Error"}
                            </Badge>
                          </td>
                          <td className="px-3 py-2 text-zinc-700">{r.message}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>

            <div className="mt-4 text-xs text-zinc-500">
              Uses Shopify Admin GraphQL <code>orders</code> search and <code>tagsAdd</code> mutation.
            </div>
          </div>
        </div>
      </main>

      {/* Add Store Modal */}
      {showStoreForm ? (
        <div className="fixed inset-0 bg-black/30 flex items-center justify-center p-6">
          <div className="card w-full max-w-lg p-5">
            <div className="flex items-center justify-between mb-3">
              <div className="text-base font-semibold">Add Shopify store</div>
              <button className="button" onClick={() => setShowStoreForm(false)}>Close</button>
            </div>

            <div className="space-y-3">
              <div>
                <label className="text-xs font-semibold text-zinc-700">Label (optional)</label>
                <input className="input mt-1" value={storeLabel} onChange={(e) => setStoreLabel(e.target.value)} placeholder="e.g. HolyShape UA" />
              </div>

              <div>
                <label className="text-xs font-semibold text-zinc-700">Store domain</label>
                <input className="input mt-1" value={storeDomain} onChange={(e) => setStoreDomain(e.target.value)} placeholder="your-store.myshopify.com" />
                <div className="text-xs text-zinc-500 mt-1">No https needed.</div>
              </div>

              <div>
                <label className="text-xs font-semibold text-zinc-700">Admin API access token</label>
                <input className="input mt-1 font-mono" value={storeToken} onChange={(e) => setStoreToken(e.target.value)} placeholder="shpat_..." />
                <div className="text-xs text-zinc-500 mt-1">Scopes: read_orders, write_orders</div>
              </div>

              <button className="button buttonPrimary w-full" onClick={addStore} disabled={!storeDomain.trim() || !storeToken.trim()}>
                Save store
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
