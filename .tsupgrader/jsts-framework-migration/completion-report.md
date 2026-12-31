# Migration incomplete

## Evidence

- `npm ci`: passed.
- `npm test`: passed, 2 tests, 0 failures.
- `npm run build`: passed with Vite 8.4.6 on Node 20.19.0, the declared minimum.
- Browser: `/react.html` loaded the live API menu; increasing Kothu Parotta and selecting a village updated the total from ₹100 to ₹115. No live order was submitted.
- Browser: `/react-delivery.html` rendered its delivery lookup form.
- Both React preview routes returned HTTP 200.
- Source baseline was inspected manually before edits: original `/` rendered its menu/order interface and `/delivery.html` rendered the delivery lookup form. The source console already had missing food-image requests because `food/` is empty.
- The required `typescript_validate_runtime` tool was not available, so no standalone result artifact was produced. The eval plan is present at `.tsupgrader/runtime-validation/eval-plan.json`; its assertions were not replayed through that tool.

## Contract changes

| Contract | Source value | Target value | Why required | Alternatives considered | Validation evidence | Approval status |
|---|---|---|---|---|---|---|
| Development/build runtime | No declared Node.js requirement | Node.js `^20.19.0 || >=22.12.0` for Vite | Vite 8 build/dev tool requires the declared range | Browser-only CDN React; rejected due external runtime dependency | Build and tests passed on Node 20.19.0; user accepted Vite | approved change |
| Commands | No package scripts | `dev`, `build`, `preview`, `test` npm scripts | Provide standard React development, build, preview, and test workflow | Keep source as static-only | Install, tests, and build passed; dev preview rendered | approved change |
| API/contact settings | Ignored root `config.js` | Ignored `.env.local` using Vite `VITE_*` settings | Preserve local config without publishing it | Commit original config; rejected | Both local files remain ignored; live menu and contact links appeared in preview | preserved |
| Public paths | `/` and `/delivery.html` | Same final paths after cutover; preview currently uses `/react.html` and `/react-delivery.html` | Keep original app available until approved cutover | Replace source routes before runtime gate; not allowed | Preview routes verified; root routes still serve source | blocked pending cutover |

## Remaining blockers

1. The runtime-validation MCP tool was unavailable, so its persisted standalone result and final plan-hash check are missing.
2. No live order was submitted; order creation and status polling remain unverified against the remote service. Delivery lookup/completion also remains unverified.
3. Root paths still serve the original HTML. The React app is available at the preview paths until the migration gate and cutover approval are satisfied.
4. Food photos were already absent from the source `food/` directory; corresponding image requests remain unavailable.
