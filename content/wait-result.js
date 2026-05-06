window.TiktokCreatorAutomation = window.TiktokCreatorAutomation || {};

function waitForSuccessIndicator(username, timeoutMs) {
  return new Promise((resolve, reject) => {
    const successKeywords = ["success", "added", "thành công", username.toLowerCase()];
    const failKeywords = [
      "error",
      "failed",
      "thất bại",
      "invalid",
      "does not have e-commerce permissions",
      "không có quyền"
    ];

    const check = () => {
      const explicitError = document.querySelector(".index-module__errorWrapperCls--UyKnB");
      if (explicitError && explicitError.textContent?.trim()) {
        return { state: "fail", reason: explicitError.textContent.trim() };
      }

      const maybeToasts = Array.from(
        document.querySelectorAll(
          '[role="alert"], .toast, .message, .arco-message-notice-content, .arco-notification-notice-content, [class*="toast" i], [class*="message" i]'
        )
      );
      const text = maybeToasts.map((el) => (el.textContent || "").toLowerCase()).join(" | ");

      if (failKeywords.some((k) => text.includes(k))) {
        return { state: "fail", reason: text.slice(0, 200) || "unknown fail toast" };
      }

      if (successKeywords.some((k) => text.includes(k))) return { state: "ok" };

      return { state: "pending" };
    };

    const initial = check();
    if (initial.state === "ok") {
      resolve();
      return;
    }
    if (initial.state === "fail") {
      reject(new Error(`Submit failed: ${initial.reason}`));
      return;
    }

    const observer = new MutationObserver(() => {
      const result = check();
      if (result.state === "ok") {
        cleanup();
        resolve();
      } else if (result.state === "fail") {
        cleanup();
        reject(new Error(`Submit failed: ${result.reason}`));
      }
    });

    const poll = setInterval(() => {
      const result = check();
      if (result.state === "ok") {
        cleanup();
        resolve();
      } else if (result.state === "fail") {
        cleanup();
        reject(new Error(`Submit failed: ${result.reason}`));
      }
    }, 300);

    const timer = setTimeout(() => {
      cleanup();
      reject(new Error("Timeout waiting success confirmation"));
    }, timeoutMs);

    observer.observe(document.body, { childList: true, subtree: true, characterData: true });

    function cleanup() {
      observer.disconnect();
      clearInterval(poll);
      clearTimeout(timer);
    }
  });
}

window.TiktokCreatorAutomation.waitForSuccessIndicator = waitForSuccessIndicator;
