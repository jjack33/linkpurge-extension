v2.5.0 — UI polish, icon tooling, and baseline updates

Overview
--------
This release focuses on improving the LinkPurge UI (popup/dashboard), replacing/standardizing icons, and adding reproducible tooling to generate properly trimmed and scaled icons for the extension toolbar and UI cards. The changes include layout fixes (image centering), responsive styling, and scripts to generate icons (ImageMagick and Node (sharp) options) so icons are consistent and crisp across platforms.

Highlights
----------
- Centered Dashboard card icon and Cleaner decorative icon (visual polish).
- Added `.card-image` and `.centered-logo` CSS rules to ensure consistent sizing and centering.
- Added image processing scripts:
  - `scripts/generate-icons-sharp.mjs` (uses `sharp`) — auto-trims and generates icon16/32/48/128.
  - `scripts/generate-icons.ps1` (PowerShell fallback) — simple copy fallback or ImageMagick usage if available.
  - `scripts/fix-icons.cjs` / `scripts/fix-icons.js` — historical attempts (kept for reference/testing).
  - `scripts/install-icon.ps1` — helper to copy a user-provided PNG into the project icons folder.
- Regenerated all icons (icon16, icon32, icon48, icon128) from provided art and replaced manifest entries to reference multi-size icons.
- Reworked popup layout to a fixed, card-like layout (rounded corners, fixed width, pill tabs) to match the mockup.
- Minor UI improvements: tab styling, header top-bar gradient, privacy footer, and chart sizing guard to avoid Recharts warnings.

Files of note
-------------
- UI & styling: `components/Dashboard.tsx`, `components/Cleaner.tsx`, `components/Settings.tsx`, `index.css`.
- Icon assets: `icons/card-icon.png`, `icons/icon16.png`, `icons/icon32.png`, `icons/icon48.png`, `icons/icon128.png` (dist mirrored on build).
- Scripts: `scripts/generate-icons-sharp.mjs`, `scripts/generate-icons.ps1`, `scripts/fix-icons.cjs`, `scripts/install-icon.ps1`.
- Manifest: `manifest.json` updated to reference 16/32/48/128 asset sizes for `action.default_icon` and top-level `icons`.
- Build & tooling: minor `package.json` dev dep updates (added `sharp`) and build script verification.

Testing & Verification
----------------------
- Built locally with `npm run build` and confirmed `dist/` contained updated icons and manifest.
- Loaded the unpacked extension in Chrome/Edge (`chrome://extensions`) and verified:
  - Toolbar icon is centered and crisp at small sizes.
  - Popup dashboard shows centered card icon and cleaner decorative logo centered at the top.
  - Recharts warnings resolved by delaying chart render until container measured >0 and by adding min dimensions.

How to regenerate icons (recommended)
------------------------------------
1. Install Node deps: `npm i` (ensures `sharp` is installed).
2. Replace `icons/card-icon.png` with your source artwork (preferably a square/transparent PNG without heavy padding).
3. Run: `node scripts/generate-icons-sharp.mjs` — this will produce `icon128.png`, `icon48.png`, `icon32.png`, and `icon16.png`.
4. Rebuild: `npm run build` and reload the extension in the browser.

Migration notes
---------------
- Manifest now references multiple icon sizes explicitly. If downstream packaging relies on a single icon file, update packaging to ensure all referenced icons are included.

Authors
-------
- @jjack33 (work done in repository)
- Changes introduced by local edits in branch `chore/release-pages`.

Related PRs
-----------
- https://github.com/jjack33/linkpurge-extension/pull/8

Changelog (summary)
--------------------
- feat(ui): center card icons, add icon generation & cropping scripts, refresh icons and manifest, style tweaks


---

Notes: If you want a short-form release note instead, say so and I will create it. Otherwise I will create the draft release `v2.5.0` with these notes and link it to the existing PR.