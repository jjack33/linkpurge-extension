
import { cleanUrl } from './services/urlCleaner';

// 1. Lifecycle Check
console.log("LinkPurge: Service Worker loading...");

// Prevent infinite loops by caching recently processed URLs
const processedCache = new Set<string>();
const CACHE_TTL = 2000; // 2 seconds

// Global Error Handling to prevent crashes
self.addEventListener('unhandledrejection', (event) => {
  console.warn('LinkPurge: Unhandled Rejection:', event.reason);
  // Prevent default handling (which might crash the worker or show error)
  event.preventDefault();
});

self.addEventListener('error', (event) => {
  console.warn('LinkPurge: Uncaught Error:', event.error);
});

chrome.runtime.onInstalled.addListener((details) => {
  console.log(`LinkPurge: Installed/Updated (Reason: ${details.reason})`);
});

chrome.tabs.onUpdated.addListener(async (tabId, changeInfo, tab) => {
  // Only process if we have a URL
  if (changeInfo.url) {
    const url = changeInfo.url;

    // Loop Protection
    if (processedCache.has(url)) {
       // console.log("LinkPurge: Skipping loop/repeat for", url); // Reduce noise
       return;
    }

    // Only log "real" events to avoid console spam
    if (!url.startsWith('http')) return; 

    // console.log("LinkPurge: Detected URL change:", url);
    
    try {
      // Add a 5-second timeout to the cleaning process
      const timeoutPromise = new Promise<{ cleanedUrl: string } | null>((_, reject) => 
        setTimeout(() => reject(new Error('Timeout')), 5000)
      );

      const cleaningPromise = cleanUrl(url);

      // Race against timeout
      const cleaned = await Promise.race([cleaningPromise, timeoutPromise]) as any;
      
      if (cleaned && cleaned.cleanedUrl && cleaned.cleanedUrl !== url) {
        console.log(`LinkPurge: Cleaning ${url} -> ${cleaned.cleanedUrl}`);
        
        processedCache.add(url);
        processedCache.add(cleaned.cleanedUrl);
        
        setTimeout(() => {
            processedCache.delete(url);
            processedCache.delete(cleaned.cleanedUrl);
        }, CACHE_TTL);

        await chrome.tabs.update(tabId, { url: cleaned.cleanedUrl });
        console.log("LinkPurge: Update successful.");
      }
    } catch (e) {
      // Ignore timeouts and network errors gracefully
      if (e instanceof Error && e.message === 'Timeout') {
        console.warn('LinkPurge: Cleaning timed out for', url);
      } else {
        console.error('LinkPurge background error:', e);
      }
    }
  }
});

chrome.tabs.onUpdated.addListener(async (tabId, changeInfo, tab) => {
  // Only process if we have a URL
  if (changeInfo.url) {
    const url = changeInfo.url;

    // Loop Protection: If we just processed this URL or its target, skip
    if (processedCache.has(url)) {
       console.log("LinkPurge: Skipping loop/repeat for", url);
       return;
    }

    console.log("LinkPurge: Detected URL change:", url);
    
    try {
      const cleaned = await cleanUrl(url);
      
      if (cleaned && cleaned.cleanedUrl && cleaned.cleanedUrl !== url) {
        console.log(`LinkPurge: Cleaning ${url} -> ${cleaned.cleanedUrl}`);
        
        // Add both source and target to cache to prevent immediate re-trigger
        processedCache.add(url);
        processedCache.add(cleaned.cleanedUrl);
        
        // Clear cache after delay
        setTimeout(() => {
            processedCache.delete(url);
            processedCache.delete(cleaned.cleanedUrl);
        }, CACHE_TTL);

        await chrome.tabs.update(tabId, { url: cleaned.cleanedUrl });
        console.log("LinkPurge: Update successful.");
      }
    } catch (e) {
      console.error('LinkPurge background error:', e);
      if (e instanceof Error) {
        console.error('Stack:', e.stack);
      }
    }
  }
});
