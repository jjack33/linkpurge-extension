[![CI](https://github.com/jjack33/linkpurge-extension/actions/workflows/ci.yml/badge.svg)](https://github.com/jjack33/linkpurge-extension/actions/workflows/ci.yml) [![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](./LICENSE) [![Version](https://img.shields.io/badge/version-2.4.0-blue.svg)](#)

# LinkPurge: Institutional-Grade Tracking Remediation Engine

**Objective:** To provide high-fidelity URL sanitization by stripping telemetry metadata and bypassing intermediate redirectors (Appcast, Lensa, etc.) without compromising the integrity of the destination URI.

---

## 1. Professional Overview
At AnchorPoint Digital, we adhere to the **Open-Book Model**. We do not touch client media investment; we provide the technical infrastructure and strategic management required to optimize performance. LinkPurge is a utility designed to ensure that performance data remains transparent and free from excessive third-party tracking overhead.

### Core Operating Principle
*   **Transparency:** All processing occurs locally on the Lead Analyst's machine.
*   **Flat-Fee Management:** This tool is a value-add utility provided to maintain the hygiene of our digital ecosystem.
*   **Neutrality:** We facilitate direct connections between capital allocation (ad spend) and the target destination.

---

## 2. Technical Specification

### A. Silent Fetch Engine (v3.5)
The engine utilizes asynchronous network probing to resolve "301/302" intermediate redirects. This allows the system to "hop" over tracking gates like `click.appcast.io` and find the ultimate employer-hosted URI. 

### B. Deep Scan Logic
For redirectors that utilize path-based obfuscation (e.g., encoded strings in the URL path rather than query parameters), LinkPurge employs recursive regex identification and Base64 decoding to extract the destination.

### C. Proactive Interception (AutoClean)
When background interception is active, the system monitors network requests in real-time, stripping telemetry metadata (`utm_`, `gclid`, `fbclid`) before the browser fully initializes the page load.

---

## 3. Execution Roadmap

1.  **Technical Intake:** Paste the raw, "dirty" URL into the Purge interface.
2.  **Resolution Phase:** The engine performs a network handshake (Silent Fetch) followed by a static analysis (Deep Scan).
3.  **Optimization Pivot:** Tracking parameters are stripped based on the global directive list and any user-defined custom parameters.
4.  **Final Output:** A sanitized, professional URI is generated, ready for deployment or logging in the Activity Log.

---

## 4. Capital Allocation & Management

| Category | Description |
| :--- | :--- |
| **Media Investment** | Direct platform spend (Meta, Google, OTT) remains under client control. |
| **Management Fee** | LinkPurge is part of our flat-fee technical stack. |
| **Optimization Focus** | Target CPA reduction via cleaner data attribution. |

---

## 5. Security & Privacy Directives

*   **Local Processing:** No URL data is transmitted to AnchorPoint Digital servers. All logic is executed within the browser's execution context.
*   **Whitelisting:** Specific domains (e.g., internal banking or GitHub authentication) can be exempt from stripping via the "System Directives" panel to ensure zero functional disruption.
*   **Activity Logging:** A local record of processed URIs is maintained for audit purposes, but can be purged at any time via the History interface.

---

**Lead Analyst:** AnchorPoint Performance Team  
**Build Version:** 2.4.0 (Silent Fetch v3.5)  
**Status:** Operational / Optimal Performance
