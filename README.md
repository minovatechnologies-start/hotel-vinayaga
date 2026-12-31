# Vinayaga Hotel

Client-Vinayaga-Hotel — my first client.
This is Vinayaga.

The React + Vite preview uses the existing menu, ordering, tracking, and delivery workflows.

## Run locally

1. Install Node.js `20.19+` or `22.12+`.
2. Run `npm install`.
3. Copy `.env.example` to `.env.local` and set the API URL and contact numbers.
4. Run `npm run dev` and open the React preview at `/react.html`. The delivery view is at `/react-delivery.html`.

The React app uses demo menu data when `VITE_API_URL` is empty. With the API configured, it loads the live menu, submits orders, and polls order status. The delivery view requires the API.

`VITE_*` settings are included in browser code and are public; do not put credentials or private keys in them. The original root `config.js` remains ignored by Git.

The customer Orders view keeps order summaries and the last known status in the current browser's local storage, then refreshes active statuses using the existing API. This history is specific to that browser/profile and is not shared across devices; server-wide history requires backend support.

## Build

- `npm test` runs the focused order-total and quantity tests.
- `npm run build` creates the static React build in `dist/`.
- `npm run preview` serves the production build locally.

The production build serves the React ordering page at `/` and `/react.html`, and the delivery view at `/react-delivery.html`. The original static HTML files are not included in the production build.
