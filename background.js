chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.type === 'COLOR_PICKED') {
    // Store picked color in storage
    chrome.storage.local.get(['colorHistory'], (result) => {
      const history = result.colorHistory || [];
      const newEntry = {
        hex: message.hex,
        timestamp: Date.now()
      };
      // Avoid duplicates
      const filtered = history.filter(c => c.hex !== message.hex);
      const updated = [newEntry, ...filtered].slice(0, 20);
      chrome.storage.local.set({ 
        colorHistory: updated, 
        lastColor: message.hex 
      });
    });
  }
  return true;
});
