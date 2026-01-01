# Shopify Bulk Order Tagger (Multi-store) — Web App

A simple internal web app to paste Shopify order numbers and add a tag to those orders.
Supports multiple stores (domain + Admin API access token per store) and a clean dashboard UI.

## What you need from Shopify
Create a **Custom app** in each store and enable:
- `read_orders`
- `write_orders`

Then copy the **Admin API access token**.

Docs:
- Shopify `tagsAdd` mutation (used to add tags without overwriting): https://shopify.dev/docs/api/admin-graphql/latest/mutations/tagsAdd
- Shopify `orders` query (used to search by order name/number): https://shopify.dev/docs/api/admin-graphql/latest/queries/orders

## Run locally
1) Install:
```bash
npm install
```

2) (Optional but recommended) Set a password gate:
Create `.env.local`:
```bash
APP_PASSWORD=your_password_here
```

3) Start:
```bash
npm run dev
```

Open http://localhost:3000

## Deploy on Vercel (recommended)
- Import this project in Vercel
- Add environment variable:
  - `APP_PASSWORD` (recommended)
- Deploy
- Use the app URL

## Security notes (important)
- This app **does not store customer data**.
- Store domain + token are saved in **your browser LocalStorage** for convenience.
- Tokens are sent to the server only when you click “Apply Tag”.
- Use `APP_PASSWORD` and keep the URL private (internal use only).
