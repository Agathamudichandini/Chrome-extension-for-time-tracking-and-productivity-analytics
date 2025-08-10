let activeTabId = null;
let activeDomain = null;
let startTime = null;

const productiveSites = [
  "stackoverflow.com",
  "github.com",
  "leetcode.com",
  "hackerrank.com",
  "medium.com",
  "wikipedia.org"
];

const unproductiveSites = [
  "facebook.com",
  "instagram.com",
  "twitter.com",
  "youtube.com",
  "tiktok.com",
  "reddit.com"
];

// Helper to extract domain from URL
function getDomain(url) {
  try {
    const urlObj = new URL(url);
    return urlObj.hostname.replace("www.", "");
  } catch {
    return null;
  }
}

function classifyDomain(domain) {
  if (productiveSites.includes(domain)) return "productive";
  if (unproductiveSites.includes(domain)) return "unproductive";
  return "neutral";
}

// Save usage data to chrome.storage
function saveTime(domain, classification, timeSpentMs) {
  chrome.storage.local.get(["timeData"], (result) => {
    let timeData = result.timeData || {};

    if (!timeData[domain]) {
      timeData[domain] = {
        domain,
        classification,
        timeSpent: 0,
      };
    }

    timeData[domain].timeSpent += timeSpentMs;

    chrome.storage.local.set({ timeData });
  });
}

function startTracking(tabId, url) {
  activeTabId = tabId;
  activeDomain = getDomain(url);
  startTime = Date.now();
}

function stopTracking() {
  if (!activeDomain || !startTime) return;

  let endTime = Date.now();
  let elapsed = endTime - startTime; // in ms
  let classification = classifyDomain(activeDomain);

  // Save the elapsed time for this domain
  saveTime(activeDomain, classification, elapsed);

  activeTabId = null;
  activeDomain = null;
  startTime = null;
}

// Listen for tab changes
chrome.tabs.onActivated.addListener(async (activeInfo) => {
  stopTracking();
  let tab = await chrome.tabs.get(activeInfo.tabId);
  startTracking(tab.id, tab.url);
});

chrome.tabs.onUpdated.addListener((tabId, changeInfo, tab) => {
  if (tabId === activeTabId && changeInfo.url) {
    stopTracking();
    startTracking(tabId, changeInfo.url);
  }
});

chrome.windows.onFocusChanged.addListener(async (windowId) => {
  stopTracking();
  if (windowId === chrome.windows.WINDOW_ID_NONE) return; // No focused window
  let [tab] = await chrome.tabs.query({ active: true, windowId: windowId });
  if (tab) {
    startTracking(tab.id, tab.url);
  }
});

// When the extension first starts, begin tracking the active tab
chrome.runtime.onStartup.addListener(async () => {
  let [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  if (tab) {
    startTracking(tab.id, tab.url);
  }
});
chrome.runtime.onInstalled.addListener(async () => {
  let [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  if (tab) {
    startTracking(tab.id, tab.url);
  }
});
