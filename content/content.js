chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message?.action !== "ADD_CREATOR") {
    return false;
  }

  const payload = message.payload || {};
  const { handleAddCreator } = window.TiktokCreatorAutomation || {};

  if (typeof handleAddCreator !== "function") {
    sendResponse({
      success: false,
      username: payload.username || "unknown",
      message: "Automation modules were not loaded"
    });
    return false;
  }

  handleAddCreator(payload)
    .then((result) => {
      sendResponse(result);
      chrome.runtime.sendMessage(result).catch(() => {
        // Popup may be closed; ignore runtime send error.
      });
    })
    .catch((error) => {
      const failResult = {
        success: false,
        username: payload.username || "unknown",
        message: `Unhandled error: ${error.message}`
      };
      sendResponse(failResult);
      chrome.runtime.sendMessage(failResult).catch(() => {
        // Popup may be closed; ignore runtime send error.
      });
    });

  return true;
});
