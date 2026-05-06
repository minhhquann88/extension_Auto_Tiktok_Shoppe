window.TiktokCreatorAutomation = window.TiktokCreatorAutomation || {};

async function submitCreatorForm() {
  const { ADD_CREATOR_TIMEOUT_MS } = window.TiktokCreatorAutomation.constants;
  const { waitForAnyElement, waitForCondition } = window.TiktokCreatorAutomation;

  const submitBtn = await waitForAnyElement(
    [
      'body > div:nth-child(19) > div.arco-modal-wrapper.arco-modal-wrapper-align-center > div > div.arco-modal-footer > div > button',
      '[data-tid="m4b_modal"] button.arco-btn-primary',
      '.arco-modal button.arco-btn-primary',
      'button[data-testid="confirm-add-creator"]',
      'button[aria-label*="confirm" i]',
      'button[aria-label*="submit" i]',
      'button'
    ],
    ADD_CREATOR_TIMEOUT_MS,
    (el) => {
      const text = (el.textContent || "").trim().toLowerCase();
      const insideModal = !!el.closest('[data-tid="m4b_modal"], .arco-modal');
      const disabled = el.disabled || el.classList.contains("arco-btn-disabled") || el.getAttribute("aria-disabled") === "true";

      if (!insideModal || disabled) return false;

      return (
        text === "add" ||
        text.includes("confirm") ||
        text.includes("submit") ||
        text.includes("save") ||
        text === "thêm"
      );
    }
  );

  await waitForCondition(
    () => !submitBtn.disabled && !submitBtn.classList.contains("arco-btn-disabled"),
    ADD_CREATOR_TIMEOUT_MS,
    "Submit button is still disabled"
  );

  submitBtn.click();
}

window.TiktokCreatorAutomation.submitCreatorForm = submitCreatorForm;
