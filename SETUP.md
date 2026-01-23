# LinkPurge Development Guide (v2.4.0)

This document contains the complete technical specifications and setup instructions for LinkPurge, a Chrome Extension designed to clean tracking parameters and bypass ad-gateways.

## 1. Project Directory Structure
To ensure Chrome recognizes the extension, organize your files as follows:

```
linkpurge-extension/
├── manifest.json       # Extension configuration
├── background.js       # AutoClean service worker
├── icons/              # Extension icons
│   └── icon128.png     # 128x128 PNG (Required)
└── dist/               # Compiled React/Dashboard files
    ├── index.html      # UI Dashboard
    └── assets/         # Compiled logic (urlCleaner.js, index.js)
```

## 2. Automated Setup (Bash Script)
Run this script in your VS Code terminal to generate the folder structure and core configuration files instantly.

```bash
# Create directory and subfolders
mkdir linkpurge-extension && cd linkpurge-extension
mkdir icons dist
mkdir -p dist/assets

# Create manifest.json
cat <<EOF > manifest.json
{
  "manifest_version": 3,
  "name": "LinkPurge",
  "version": "2.4.0",
  "description": "Clean tracking parameters and bypass ad-gateways automatically.",
  "permissions": ["declarativeNetRequest", "storage", "tabs"],
  "host_permissions": ["<all_urls>"],
  "action": {
    "default_popup": "dist/index.html",
    "default_icon": { "128": "icons/icon128.png" }
  },
  "background": {
    "service_worker": "background.js",
    "type": "module"
  },
  "icons": { "128": "icons/icon128.png" }
}
EOF

# Create background.js
cat <<EOF > background.js
import { cleanUrl } from './dist/assets/urlCleaner.js'; 

chrome.tabs.onUpdated.addListener((tabId, changeInfo, tab) => {
  if (changeInfo.url) {
    const cleaned = cleanUrl(changeInfo.url);
    if (cleaned !== changeInfo.url) {
      chrome.tabs.update(tabId, { url: cleaned });
      console.log("LinkPurge: URL cleaned.");
    }
  }
});
EOF

echo "LinkPurge base structure initialized."
```

## 3. Core File Contents
**manifest.json**

The Manifest V3 configuration grants the necessary permissions for declarativeNetRequest (for blocking trackers) and tabs (for real-time URL cleaning).

**dist/index.html (The Dashboard)**

This uses Tailwind CSS for a professional Slate/Indigo UI. It includes a manual purge input and a status display.

(See included `dist/index.html` for complete markup.)

## 4. Deployment Instructions
**Load into Chrome**

- Open Chrome and navigate to `chrome://extensions/`.
- Enable Developer Mode (top-right toggle).
- Click **Load unpacked**.
- Select your `linkpurge-extension` folder.

**Important Notes**

- **Icon:** You must place a 128x128 PNG named `icon128.png` in the `/icons` folder or Chrome will throw a manifest error.
- **Logic:** Ensure your `urlCleaner.js` exports the `cleanUrl` function correctly for the background service worker to import it.

---

This file was added to help you get started quickly. Replace placeholder assets and iterate on `services/urlCleaner.ts` to refine cleaning logic. Happy hacking! 🚀

## 5. Testing

- Install dependencies: `npm install`
- Run unit tests: `npm test` (Vitest)

CI runs the same tests on every push and PR (see `.github/workflows/ci.yml`).
