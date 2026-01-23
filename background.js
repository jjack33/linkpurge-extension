import { cleanUrl } from './dist/assets/urlCleaner.js';

chrome.tabs.onUpdated.addListener(async (tabId, changeInfo, tab) => {
  if (changeInfo.url) {
    try {
      const cleaned = await cleanUrl(changeInfo.url);
      if (cleaned !== changeInfo.url) {
        chrome.tabs.update(tabId, { url: cleaned });
        console.log("LinkPurge: URL cleaned.");
      }
    } catch (e) {
      console.error('LinkPurge background error:', e);
    }
  }
});
