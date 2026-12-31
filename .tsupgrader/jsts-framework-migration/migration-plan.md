# Framework Migration Plan

Target path: repository root (same package as the source).
Source path: repository root; the existing static implementation remains at `/` and `/delivery.html` while React is previewed at separate routes.

## Dependency-ordered work

| ID | Source evidence | Target design | Dependencies | Validation | Status |
|---|---|---|---|---|---|
| M1 | No package manifest or lockfile | Add React/Vite package metadata, scripts, build configuration, and local env example | None | `npm ci` completed | done |
| M2 | `index.html`, `delivery.html`, `style.css`, root image assets | Preserve source routes; expose React views at `/react.html` and `/react-delivery.html` until cutover approval | M1 | Vite built both React entries; both routes returned HTTP 200 and rendered in browser | partial; root cutover pending |
| M3 | Inline menu/cart/order/tracking code in `index.html` | React components/state for menu loading, availability, quantities, minimum order, delivery totals, form submission, local order tracking, and status polling | M1, M2 | Two unit tests passed; live menu loaded in browser; cart quantity and ₹100 + ₹15 delivery total verified without submitting a live order | partial; live order submission/status polling not exercised |
| M4 | Delivery PIN/order lookup/completion in `delivery.html` | React delivery view preserving lookup, customer call link, delivery code, payment selection, and completion behavior | M1, M2 | Delivery React page rendered in browser; API-backed lookup/completion not exercised | partial |
| M5 | Root `config.js` ignored; `food/` directory empty | Keep config values out of Git; use Vite client env values and retain existing header assets; document missing food photos as pre-existing | M1-M4 | Existing settings transferred to ignored `.env.local`; `config.js` and `.env.local` confirmed ignored; build copied header assets | done |
| M6 | No existing test/build/deploy wiring | Define `dev`, `build`, `preview`, and `test` scripts and document commands | M1-M5 | `npm ci`, two unit tests, and `npm run build` passed on Node 20.19.0 | partial; prescribed runtime-validation replay unavailable |
| M7 | Original HTML flows | Cut over root routes and remove old implementation only after all target checks pass and cutover is approved | M1-M6 | Runtime validation result and user approval required | blocked |

## Contract changes

| Contract | Source value | Target value | Why required | Alternatives considered | Validation evidence | Approval status |
|---|---|---|---|---|---|---|
| Development/build runtime | No Node.js requirement | Node.js `^20.19.0 || >=22.12.0` | Vite's current supported Node range | CDN React; rejected due runtime network coupling/no build | User accepted Vite; local Node/npm unavailable, so exact minimum-runtime validation is pending | approved change |
| Stable commands | No scripts exist | `npm run dev`, `npm run build`, `npm run preview` | Provide the standard Vite developer/build workflow | Keep no-command static-file flow; incompatible with a bundled React build | To be validated after Node is available | approved change |
| API/contact configuration | Local-only ignored `config.js` | Untracked `.env.local` values `VITE_API_URL`, `VITE_PHONE`, `VITE_WHATSAPP` | Configure the client bundle without publishing the existing config file | Commit original `config.js`; rejected | Existing settings load in the React preview; both local config files remain ignored | preserved |
| App entry points | `/` and `/delivery.html` static pages | Same paths after cutover; `/react.html` and `/react-delivery.html` during preview | Keep source behavior available until the cutover gate | Replace source immediately; rejected by migration gate | Both preview routes build and render; source routes remain unchanged | preserved |

## Cutover gate

Do not replace the original root routes or claim the migration complete until the React build, both routes, and meaningful user flows pass runtime validation. The required runtime-validation MCP tool was not discoverable in this session. Node 20.19.0 was temporarily downloaded and checksum-verified for local build/test verification; no permanent Node installation is available in this environment.
