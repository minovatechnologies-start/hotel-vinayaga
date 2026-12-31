# Framework Migration Inventory

## Scope and source baseline

- Repository/package: single static website at the repository root.
- Source: hand-authored HTML, CSS, and inline browser JavaScript; no package manifest, framework, test runner, CI workflow, or declared runtime floor.
- Target: React client application built with Vite, in the same repository/package.
- Baseline state: `source-baseline-blocked`. The required `typescript_validate_runtime` tool was not available in this session. A manual browser baseline was captured before editing by serving the unchanged source tree over HTTP.
- Baseline evidence: `/` served the online-order UI; the configured API returned 17 menu entries and 11 villages. The delivery page served its PIN and order-ID lookup form. The source console logged missing food-image requests (the `food` directory is empty). The file-origin baseline displayed `Loading...`; the HTTP-served baseline is the representative observation.
- Toolchain preflight: no `package.json` or lockfile exists; no Node.js/npm executable is available in this environment. No non-registry or lifecycle-sensitive packages are present in the source graph.

## Source units

| Family | Count | Evidence | Behavior |
|---|---:|---|---|
| Public HTML entry points | 2 | `index.html`, `delivery.html` | Order/menu/tracking page and delivery lookup/completion page |
| Inline JavaScript application flows | 2 | One script in each HTML page | Menu/cart/order/tracking and delivery lookup/complete |
| Shared stylesheets | 1 | `style.css` | Layout, controls, cards, and order status display |
| Root image assets | 2 | `hotel.jpg`, `logo.png` | Header background and hotel logo |
| Food image assets | 0 | `food/` is empty | Menu image requests currently return 404 |
| Local configuration files | 1 | Root `config.js`, ignored by Git | API URL, telephone, and WhatsApp values; do not commit |

## Dependencies and commands

- Source has no dependency manager, build, test, CI, or deployment command.
- Current behavior is served as static files. `config.js` is local-only and excluded from Git.
- React documentation recommends a framework for new React applications; Vite is selected as the lightweight client-side build/dev tool for this existing static site. Vite's current guide requires Node.js `^20.19.0 || >=22.12.0`.

## Contract changes

| Contract | Source value | Target value | Why required | Alternatives considered | Validation evidence | Approval status |
|---|---|---|---|---|---|---|
| Development/build runtime | No declared Node.js requirement | Node.js `^20.19.0 || >=22.12.0` for Vite tooling | Vite is the selected React build/dev integration | Browser-only CDN React; rejected because it adds a runtime network dependency and has no reproducible build | User accepted the Vite option; local build validation blocked because Node/npm are absent | approved change |
| App entry points | `/` and `/delivery.html` as standalone HTML | Same two static routes, rendered by React | Preserve both public and delivery workflows | One single-page route; rejected because delivery link/path must remain available | Manual baseline browser snapshots of both source routes | preserved |
| Client configuration | Ignored root `config.js` with local API/contact values | Vite `VITE_*` build variables; local values remain untracked | Vite needs explicit client-side configuration without committing the ignored file | Commit the existing config; rejected to keep the existing exclusion | Source `.gitignore` and Git status confirm config is ignored; target behavior pending local runtime validation | preserved |
| Static asset paths | Root CSS and image paths | Vite-served/copied assets with same paths | Vite bundles/copies assets as part of the production site | Remove/replace existing visuals; rejected | Build validation pending | preserved |

## References

- React: https://react.dev/learn/creating-a-react-app
- Vite: https://vite.dev/guide/
