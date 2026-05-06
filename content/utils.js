window.TiktokCreatorAutomation = window.TiktokCreatorAutomation || {};

function delay(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function randBetween(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function isVisible(element) {
  const style = window.getComputedStyle(element);
  return style.display !== "none" && style.visibility !== "hidden" && element.offsetParent !== null;
}

function waitForAnyElement(selectors, timeoutMs, validator) {
  return new Promise((resolve, reject) => {
    const startedAt = Date.now();

    const findMatch = () => {
      for (const selector of selectors) {
        const list = Array.from(document.querySelectorAll(selector));
        for (const element of list) {
          const visible = isVisible(element);
          const valid = typeof validator === "function" ? validator(element) : true;
          if (visible && valid) return element;
        }
      }
      return null;
    };

    const existing = findMatch();
    if (existing) {
      resolve(existing);
      return;
    }

    const observer = new MutationObserver(() => {
      const el = findMatch();
      if (el) {
        observer.disconnect();
        clearInterval(pollTimer);
        clearTimeout(timeoutTimer);
        resolve(el);
      }
    });

    observer.observe(document.body, { childList: true, subtree: true, attributes: true });

    const pollTimer = setInterval(() => {
      const el = findMatch();
      if (el) {
        observer.disconnect();
        clearInterval(pollTimer);
        clearTimeout(timeoutTimer);
        resolve(el);
      }
    }, 250);

    const timeoutTimer = setTimeout(() => {
      observer.disconnect();
      clearInterval(pollTimer);
      reject(new Error(`Timeout waiting element after ${Date.now() - startedAt}ms`));
    }, timeoutMs);
  });
}

function waitForCondition(conditionFn, timeoutMs, timeoutMessage) {
  return new Promise((resolve, reject) => {
    const timer = setInterval(() => {
      try {
        if (conditionFn()) {
          clearInterval(timer);
          clearTimeout(timeout);
          resolve();
        }
      } catch (_err) {
        // Ignore transient DOM errors while waiting.
      }
    }, 200);

    const timeout = setTimeout(() => {
      clearInterval(timer);
      reject(new Error(timeoutMessage || "Condition wait timeout"));
    }, timeoutMs);
  });
}

function setReactInputValue(input, value) {
  const nativeInputValueSetter = Object.getOwnPropertyDescriptor(
    window.HTMLInputElement.prototype,
    "value"
  )?.set;

  if (nativeInputValueSetter) {
    nativeInputValueSetter.call(input, value);
  } else {
    input.value = value;
  }

  input.dispatchEvent(new Event("input", { bubbles: true }));
  input.dispatchEvent(new Event("change", { bubbles: true }));
}

Object.assign(window.TiktokCreatorAutomation, {
  delay,
  randBetween,
  waitForAnyElement,
  waitForCondition,
  setReactInputValue
});
