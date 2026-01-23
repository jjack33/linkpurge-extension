
import { TRACKING_PARAMS, REDIRECT_DOMAINS } from '../constants';
import { CleanedUrl } from '../types';

/**
 * Deep Scan Utility: Attempts to find URIs inside non-standard strings
 */
const findHiddenUri = (str: string): string | null => {
  const decoded = decodeURIComponent(str);
  const match = decoded.match(/https?:\/\/[^\s"'<>]+/);
  if (match) return match[0];

  if (str.length > 20 && /^[A-Za-z0-9+/=]+$/.test(str)) {
    try {
      const b64 = atob(str);
      if (b64.includes('http')) {
        const b64Match = b64.match(/https?:\/\/[^\s"'<>]+/);
        if (b64Match) return b64Match[0];
      }
    } catch (e) { /* Not valid b64 */ }
  }
  return null;
};

/**
 * Silent Fetch: Follows real HTTP redirects to find the ultimate destination.
 * Note: In a browser environment, this is subject to CORS. 
 * In a real extension, this would use background permissions.
 */
const resolveNetworkRedirect = async (url: string): Promise<string> => {
  try {
    // Attempt a HEAD request to follow redirects without downloading body
    const response = await fetch(url, { 
      method: 'HEAD', 
      redirect: 'follow',
      mode: 'no-cors' // Mode 'no-cors' won't allow us to see the redirect URL in standard browser JS
    });
    
    // In a restricted browser env, we try a standard fetch if no-cors is useless for our goal
    // Note: We use a try/catch because many trackers block CORS
    const fullRes = await fetch(url, { redirect: 'follow' });
    return fullRes.url;
  } catch (e) {
    // If network fetch fails (CORS), return original to allow static fallback
    return url;
  }
};

/**
 * Advanced URL Purge Engine v3.5 (Silent Fetch Enabled)
 */
export const cleanUrl = async (
  input: string, 
  customParams: string[] = [], 
  whitelist: string[] = []
): Promise<CleanedUrl> => {
  try {
    let processUrl = input.trim().replace('view-source:', '');
    
    // 1. Network-Level Silent Fetch (New)
    const isRedirector = REDIRECT_DOMAINS.some(d => processUrl.includes(d));
    let redirectResolvedVia = 'none';

    if (isRedirector) {
      const networkResolved = await resolveNetworkRedirect(processUrl);
      if (networkResolved !== processUrl) {
        processUrl = networkResolved;
        redirectResolvedVia = 'network';
      }
    }

    let url = new URL(processUrl);

    // 2. Whitelist Check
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
    let redirectBypassed = redirectResolvedVia === 'network';

    // 3. Static Refined Identification (Deep Scan Fallback/Secondary)
    if (!redirectBypassed) {
      const pathParts = url.pathname.split('/');
      for (const part of pathParts) {
        const hidden = findHiddenUri(part);
        if (hidden) {
          url = new URL(hidden);
          redirectBypassed = true;
          redirectResolvedVia = 'static';
          break;
        }
      }
    }

    // 4. Recursive Param Extraction
    if (!redirectBypassed) {
      const destinationParams = ['url', 'dest', 'destination', 'target', 'u', 'link', 'redirect_url', 'du', 'to', 'ref'];
      for (const p of destinationParams) {
        const val = url.searchParams.get(p);
        if (val) {
          const hidden = findHiddenUri(val);
          if (hidden) {
            url = new URL(hidden);
            redirectBypassed = true;
            redirectResolvedVia = 'static';
            break;
          }
        }
      }
    }

    // 5. Parameter Stripping
    const paramsToClear = Array.from(new Set([...TRACKING_PARAMS, ...customParams]));
    if (url.hostname.includes('lensa.com')) paramsToClear.push('jpsi', 'jpid', 'location');
    if (url.hostname.includes('monster.com')) paramsToClear.push('mes_referrer', 'jobid');

    paramsToClear.forEach(param => {
      if (url.searchParams.has(param)) {
        url.searchParams.delete(param);
        removed.push(param);
      }
    });

    // 6. Categorization
    let type: CleanedUrl['type'] = 'generic';
    const host = url.hostname.toLowerCase();
    if (/lensa|appcast|monster|indeed|ziprecruiter/.test(host)) type = 'job_board';
    else if (/facebook|twitter|t\.co|linkedin|instagram/.test(host)) type = 'social_media';
    else if (/google|bing|duckduckgo/.test(host)) type = 'search';

    return {
      id: `LP-${Math.random().toString(36).substring(2, 8).toUpperCase()}`,
      originalUrl: input,
      cleanedUrl: url.toString(),
      timestamp: Date.now(),
      parametersRemoved: removed,
      redirectBypassed: redirectBypassed || isRedirector,
      type
    };
  } catch (e) {
    throw new Error("Engine could not resolve target. Link may be malformed or expired.");
  }
};
