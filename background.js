chrome.action.onClicked.addListener((tab) => {
  if (tab.url && tab.url.includes("admin.cloud.microsoft")) {
    chrome.scripting.executeScript({
      target: { tabId: tab.id },
      files: ['content.js']
    });
    chrome.scripting.insertCSS({
      target: { tabId: tab.id },
      files: ['styles.css']
    });
  }
});
