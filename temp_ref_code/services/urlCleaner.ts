
import { TRACKING_PARAMS, REDIRECT_DOMAINS } from '../constants';
import { CleanedUrl } from '../types';

/**
 * Robust URI Finder: Scans strings for URL patterns, handling fragments and various encodings.
 */
const findHiddenUri = (str: string): string | null => {
  try {
    const decoded = decodeURIComponent(str);
    // Standard URL regex
    const urlRegex = /https?:\/\/[^\s"'<>|{}[\],;]+/;
    const match = decoded.match(urlRegex);
    if (match) {
      // Basic validation
      const potential = match[0];
      if (potential.includes('.') && potential.length > 10) return potential;
    }

    // Check for Base64 (common in job boards)
    if (str.length > 15 && /^[A-Za-z0-9+/=]+$/.test(str)) {
      try {
        const b64 = atob(str);
        const b64Match = b64.match(urlRegex);
        if (b64Match) return b64Match[0];
      } catch (e) { /* Not valid b64 */ }
    }

    // Check for JSON-encoded URLs (e.g., {"url": "..."})
    if (str.includes('%7B') || str.includes('{')) {
      try {
        const jsonData = JSON.parse(decoded);
        const keys = ['url', 'u', 'dest', 'target', 'link'];
        for (const k of keys) {
          if (jsonData[k] && typeof jsonData[k] === 'string' && jsonData[k].startsWith('http')) {
            return jsonData[k];
          }
        }
      } catch (e) { /* Not JSON */ }
    }
  } catch (e) { /* Extraction failure */ }
  
  return null;
};

/**
 * Silent Fetch: Network-level resolution of redirects.
 */
const resolveNetworkRedirect = async (url: string): Promise<string> => {
  try {
    // We attempt to follow redirects using the browser's fetch API
    const response = await fetch(url, { 
      method: 'GET', // Some trackers require GET to trigger the redirect properly
      redirect: 'follow',
      mode: 'cors' 
    });
    return response.url;
  } catch (e) {
    // If CORS or network error, fallback to original URL for static analysis
    return url;
  }
};

/**
 * Robust Extraction Engine: Recursively peels back layers of tracking.
 */
const deepExtract = async (input: string, depth = 0): Promise<{ url: string, hops: string[] }> => {
  const hops: string[] = [input];
  let currentUrl = input;
  
  // Prevent infinite loops but allow deep nesting (up to 5 layers)
  if (depth > 5) return { url: input, hops };

  try {
    const urlObj = new URL(currentUrl);
    
    // 1. Check Query Parameters for hidden URLs
    const targetParams = ['url', 'u', 'dest', 'destination', 'target', 'link', 'redirect', 'to', 'ref', 'click_url'];
    for (const p of targetParams) {
      const val = urlObj.searchParams.get(p);
      if (val) {
        const hidden = findHiddenUri(val);
        if (hidden && hidden !== currentUrl) {
          const inner = await deepExtract(hidden, depth + 1);
          return { url: inner.url, hops: [...hops, ...inner.hops] };
        }
      }
    }

    // 2. Check Path Parts (Lensa style: /cgw/base64-slug/)
    const pathParts = urlObj.pathname.split('/');
    for (const part of pathParts) {
      if (part.length > 10) {
        const hidden = findHiddenUri(part);
        if (hidden && hidden !== currentUrl) {
          const inner = await deepExtract(hidden, depth + 1);
          return { url: inner.url, hops: [...hops, ...inner.hops] };
        }
      }
    }

    // 3. Check Fragments (SPA tracking)
    if (urlObj.hash) {
      const hidden = findHiddenUri(urlObj.hash);
      if (hidden && hidden !== currentUrl) {
        const inner = await deepExtract(hidden, depth + 1);
        return { url: inner.url, hops: [...hops, ...inner.hops] };
      }
    }

  } catch (e) { /* Not a valid URL during extraction */ }

  return { url: currentUrl, hops };
};

/**
 * Advanced URL Purge Engine v4.0 (Robust Extraction + Silent Fetch)
 */
export const cleanUrl = async (
  input: string, 
  customParams: string[] = [], 
  whitelist: string[] = []
): Promise<CleanedUrl & { extractionPath?: string[] }> => {
  try {
    let processUrl = input.trim();
    let redirectBypassed = false;
    let extractionPath: string[] = [];

    // 1. Silent Fetch Resolution (if domain matches redirector profile)
    const isKnownRedirector = REDIRECT_DOMAINS.some(d => processUrl.includes(d));
    if (isKnownRedirector) {
      const resolved = await resolveNetworkRedirect(processUrl);
      if (resolved !== processUrl) {
        processUrl = resolved;
        redirectBypassed = true;
      }
    }

    // 2. Robust Static Extraction (Recursive)
    const extractionResult = await deepExtract(processUrl);
    processUrl = extractionResult.url;
    extractionPath = extractionResult.hops;
    if (extractionResult.hops.length > 1) redirectBypassed = true;

    // 3. Final Cleaning of the resolved URL
    const url = new URL(processUrl);
    
    // Whitelist check on final domain
    if (whitelist.some(domain => url.hostname.includes(domain))) {
      return {
        id: `LP-WHITELIST`,
        originalUrl: input,
        cleanedUrl: processUrl,
        timestamp: Date.now(),
        parametersRemoved: [],
        redirectBypassed: false,
        type: 'generic'
      };
    }

    const removed: string[] = [];
    const paramsToClear = Array.from(new Set([...TRACKING_PARAMS, ...customParams]));
    
    // Domain-specific stripping
    if (url.hostname.includes('lensa.com')) paramsToClear.push('jpsi', 'jpid', 'location', 'source');
    if (url.hostname.includes('monster.com')) paramsToClear.push('mes_referrer', 'jobid');
    if (url.hostname.includes('indeed.com')) paramsToClear.push('vjs', 'from', 'tk');

    paramsToClear.forEach(param => {
      if (url.searchParams.has(param)) {
        url.searchParams.delete(param);
        removed.push(param);
      }
    });

    // 4. Categorization
    let type: CleanedUrl['type'] = 'generic';
    const host = url.hostname.toLowerCase();
    if (/lensa|appcast|monster|indeed|ziprecruiter|glassdoor/.test(host)) type = 'job_board';
    else if (/facebook|twitter|t\.co|linkedin|instagram|tiktok/.test(host)) type = 'social_media';
    else if (/google|bing|duckduckgo|yahoo/.test(host)) type = 'search';

    return {
      id: `LP-${Math.random().toString(36).substring(2, 8).toUpperCase()}`,
      originalUrl: input,
      cleanedUrl: url.toString(),
      timestamp: Date.now(),
      parametersRemoved: removed,
      redirectBypassed,
      type,
      extractionPath: extractionPath.length > 1 ? Array.from(new Set(extractionPath)) : undefined
    };
  } catch (e) {
    throw new Error("Robust engine failed to resolve target. The link may be malformed, expired, or require a specific login session.");
  }
};
