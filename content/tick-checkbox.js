window.TiktokCreatorAutomation = window.TiktokCreatorAutomation || {};

async function tickConsentCheckbox() {
  const { ADD_CREATOR_TIMEOUT_MS } = window.TiktokCreatorAutomation.constants;
  const { waitForAnyElement } = window.TiktokCreatorAutomation;

  const checkboxElement = await waitForAnyElement(
    [
      'body > div:nth-child(19) > div.arco-modal-wrapper.arco-modal-wrapper-align-center > div > div.arco-modal-content > div > div > div.flex.items-start > label > span > div',
      ".arco-checkbox-mask",
      ".arco-checkbox",
      'input[type="checkbox"]'
    ],
    ADD_CREATOR_TIMEOUT_MS
  );

  const input = checkboxElement.matches('input[type="checkbox"]')
    ? checkboxElement
    : checkboxElement.closest("label, .arco-checkbox-wrapper")?.querySelector('input[type="checkbox"]') ||
      checkboxElement.parentElement?.querySelector('input[type="checkbox"]');

  if (input) {
    if (!input.checked) (checkboxElement.closest("label") || checkboxElement).click();
    return;
  }

  checkboxElement.click();
}

window.TiktokCreatorAutomation.tickConsentCheckbox = tickConsentCheckbox;
