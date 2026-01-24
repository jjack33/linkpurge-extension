
# LinkPurge: Robust URL Tracking Cleaner

**LinkPurge** is a high-performance browser utility designed to strip telemetry metadata and bypass invasive ad-redirectors (like Appcast and Lensa) to reach the direct destination URI.

---

## Technical Features

### 1. Robust Extraction Engine (Deep Extract)
The engine recursively analyzes URLs to find hidden destinations.
*   **Recursive Scanning:** Peels back up to 5 layers of nested redirects.
*   **Base64 Decoding:** Automatically identifies and decodes obfuscated path segments used by job boards.
*   **JSON Parsing:** Detects URIs nested inside JSON objects within query parameters.

### 2. Silent Fetch (Network-Level Handshake)
When a static string scan isn't enough, LinkPurge performs a network-level probe.
*   Resolves `301/302` redirects server-side without loading tracking pixels in the main browser context.
*   Identifies the final landing page of ad-networks like DoubleClick and Google Ad Services.

### 3. Telemetry Purge
Comprehensive stripping of common and domain-specific tracking parameters.
*   **Global List:** UTM, GCLID, FBCLID, and dozens more.
*   **Domain-Specific:** Custom rules for Indeed (`tk`, `vjs`), Monster (`mes_referrer`), and Lensa (`jpsi`).

---

## Local Privacy Policy
*   **Zero Telemetry:** LinkPurge does not track your activity.
*   **Local Processing:** All URL resolution and cleaning happens within your browser's execution context.
*   **No Cloud Storage:** History and settings are stored strictly in your browser's `localStorage`.

---

**Build Version:** 4.0.0-robust  
**License:** Open Source Utility
