# Vinayaga Hotel

Client-Vinayaga-Hotel — my first client.
This is Vinayaga.

The React + Vite preview uses the existing menu, ordering, tracking, and delivery workflows.

## Run locally

1. Install Node.js `20.19+` or `22.12+`.
2. Run `npm install`.
3. Set the Apps Script Web App URL and contact numbers in the root `config.js`.
4. Run `npm run dev` and open the React preview at `/react.html`. The delivery view is at `/react-delivery.html`.

The customer and delivery pages use the root `config.js` for the live Apps Script API and contact links. The customer page loads menu and village data from the sheet, submits orders, and polls order status. The delivery view requires the API. The Apps Script deployment must be accessible as a Web App to the site.

These settings are included in browser code and are public; do not put credentials or private keys in `config.js`.

The customer Orders view keeps order summaries and the last known status in the current browser's local storage, then refreshes active statuses using the existing API. This history is specific to that browser/profile and is not shared across devices; server-wide history requires backend support.

## Build

- `npm test` runs the focused order-total and quantity tests.
- `npm run build` creates the static React build in `dist/`.
- `npm run preview` serves the production build locally.

The production build serves the React ordering page at `/` and `/react.html`, and the delivery view at `/react-delivery.html`. The original static HTML files are not included in the production build.
