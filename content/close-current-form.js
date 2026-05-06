window.TiktokCreatorAutomation = window.TiktokCreatorAutomation || {};

async function closeCurrentForm() {
  const closeBtn = document.querySelector(
    '[data-tid="m4b_modal"] button[aria-label*="close" i], .arco-modal button[aria-label*="close" i], [data-tid="m4b_modal"] .arco-modal-close-icon, .arco-modal .arco-modal-close-icon'
  );

  if (closeBtn) {
    closeBtn.click();
  } else {
    document.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true }));
    document.dispatchEvent(new KeyboardEvent("keyup", { key: "Escape", bubbles: true }));
  }

  await new Promise((resolve) => setTimeout(resolve, 500));
}

window.TiktokCreatorAutomation.closeCurrentForm = closeCurrentForm;
