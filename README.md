# Kim Store Website

Standalone website project. This repository is intentionally separate from `Auto-Store`.

## Requirements
- Node.js 20 or newer
- npm

## Run locally
```bash
npm install
npm run dev
```

## Build
```bash
npm run build
npm run preview
```

## Current scope
- Responsive storefront prototype
- Search, category filter, and sorting
- Guest product browsing
- Demo Google / Discord sign-in interactions
- Purchase confirmation preview

## Important
This is a frontend prototype only. It does not connect to real OAuth, the Auto-Store database, payment gateways, order creation, balance deduction, stock reservation, or fulfillment.

The production website must use authenticated APIs backed by the shared Kim Store business logic. Do not implement an independent checkout or trust prices submitted by the browser.
