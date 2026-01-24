# LinkPurge — Sidebar Rollout Instructions (for OpenCode) 🔧

## Goal 🎯
Replace the top‑tab popup UI with the Sidebar + Main layout and verify the unpacked local `dist/` popup in Chrome displays the Sidebar.

---

## Summary of current state
- Sidebar UI implementation is in branch: `chore/sidebar-layout`.
- Current `main` popup renders top‑tabs (App.tsx topbar).
- Local builds succeed and `dist/` is loaded by Chrome (Console shows `APP_MARKER_20260123`).
- We must either (A) temporarily force-enable the Sidebar for quick verification, or (B) do a full merge of `chore/sidebar-layout` into main and ensure tests pass.

---

## Quick verification (Fast, reversible) — Option A (recommended for immediate visual confirmation) ✅

1. Create a short-lived branch:
   - `git checkout -b chore/enable-sidebar-temp`

2. Edit `App.tsx`:
   - Import the Sidebar if not already: `import Sidebar from './components/Sidebar';`
   - Replace or toggle the topbar render with the Sidebar layout, e.g.:
     - `<Sidebar currentView={currentView} setView={setCurrentView} />`
   - Add unmistakable debug markers:
     - Add `console.log('SIDEBAR_LAYOUT_ACTIVE_20260123');` in `App.tsx` on mount
     - In `Sidebar.tsx` add visible text `SIDEBAR_MARKER_20260123` inside the header (so it appears in DOM)

3. Build and load:
   - `npm run build`
   - Open `chrome://extensions` → ensure **Developer mode** is ON → Reload the unpacked extension (pointing to `<repo>/dist`).

4. Verify in Chrome popup:
   - Right‑click the toolbar icon → **Inspect popup**
   - Verify Console shows `SIDEBAR_LAYOUT_ACTIVE_20260123` (and `APP_MARKER_20260123`)
   - Verify DOM shows `SIDEBAR_MARKER_20260123` or the Sidebar HTML (e.g., `<div class="w-64 h-screen ...">`)

5. Clean up:
   - Remove debug console logs & visible markers after verification.
   - Commit changes as: `chore(ui): enable sidebar temporarily for verification (marker added)` and delete the branch after done.

---

## Proper integration (Full, recommended) — Option B (merge & test) ✅

1. Prepare branch and rebase:
   - `git fetch origin`
   - `git checkout chore/sidebar-layout`
   - `git rebase origin/main` (resolve conflicts)

2. Run tests & lint:
   - `npm ci`
   - `npm test` (Vitest)
   - `npm run lint` (if configured)

3. Add temporary verification markers (optional for reviewers):
   - `SIDEBAR_MARKER_20260123` (visible text in `Sidebar.tsx`)
   - `console.log('SIDEBAR_LAYOUT_ACTIVE_20260123')` in mount

4. Create a PR for review & verification:
   - `gh pr create --base main --head chore/sidebar-layout --title "feat(ui): Sidebar + Main layout" --body "Adds Sidebar layout. Includes tests and manual verification steps. Markers added for verification and will be removed after approval."`

5. Reviewer checklist (in PR description):
   - Run `npm run build`
   - Load unpacked extension `dist` in Chrome
   - Inspect popup Console & DOM to confirm Sidebar presence
   - Confirm unit tests and CI pass

6. Merge and cleanup:
   - After approved & merged, remove the verification markers in a follow-up commit: `chore: remove sidebar verification markers`.

---

## Service worker & caching checks (if popup still shows old UI) 🧭
1. Open `chrome://extensions` → click **Service worker (Inspect)** under the extension details -> check Service Worker console.
2. Click **Update** or **Unregister** the service worker and **Reload** the unpacked extension.
3. Right‑click toolbar icon → **Inspect popup** → check for Console markers and DOM.

---

## Verification checklist (copy for QA) ✅
- [ ] Build completes: `npm run build` (no errors)
- [ ] Extension loaded from local `dist` (Extensions → Source path points to `.../linkpurge-extension/dist`)
- [ ] Console shows `APP_MARKER_20260123` (existing marker)
- [ ] Console shows `SIDEBAR_LAYOUT_ACTIVE_20260123` (if Option A or PR enabled)
- [ ] DOM shows `SIDEBAR_MARKER_20260123` or Sidebar HTML
- [ ] Unit tests and lint pass
- [ ] Debug markers removed before final merge/release

---

## Rollback plan
- Revert the enable commit or merge commit if Sidebar causes regression: `git revert <commit>` and rebuild/reload.

---

## Optional (E2E recommendation)
- Add a Playwright or Puppeteer test that loads the extension popup from `dist` and asserts the Sidebar exists (use `SIDEBAR_MARKER_20260123` as the DOM anchor).

---

## PR meta & messaging
- Title: `feat(ui): Sidebar + Main layout`
- Description: Include verification steps, list file changes (e.g., `App.tsx`, `components/Sidebar.tsx`, `index.css`), tests run and screenshots.
- Labels: `feature/ui`, `needs-review`
- Reviewers: frontend lead + QA

---

## Notes & gotchas ⚠️
- Minified bundles obfuscate component names; use unique marker strings or visible HTML text to detect builds.
- If store version of extension is installed, disable/uninstall it to avoid testing the wrong copy.
- Service worker caching sometimes requires manual update/unregister.

---

**Verification artifacts / markers**
- Console: `APP_MARKER_20260123`, `SIDEBAR_LAYOUT_ACTIVE_20260123`
- DOM: `SIDEBAR_MARKER_20260123` or Sidebar classes like `.w-64.h-screen`
- Branch: `chore/sidebar-layout`

---

If you prefer, I can also prepare a one‑page checklist card specifically for QA or create the temporary enable branch and build it for you (no extra questions).