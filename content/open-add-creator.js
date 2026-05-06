window.TiktokCreatorAutomation = window.TiktokCreatorAutomation || {};

async function openAddCreatorForm() {
  const { ADD_CREATOR_TIMEOUT_MS } = window.TiktokCreatorAutomation.constants;
  const { waitForAnyElement } = window.TiktokCreatorAutomation;

  const addCreatorBtn = await waitForAnyElement(
    [
      '#submodule_layout_container_id > div > div > header > span > div > button',
      'button[data-tid="m4b_button"]',
      '[data-testid="add-creator"]',
      'button[aria-label*="Add Creator" i]',
      'button:has(span)',
      'button'
    ],
    ADD_CREATOR_TIMEOUT_MS,
    (el) => {
      const text = (el.textContent || "").trim().toLowerCase();
      return (
        text.includes("add creator") ||
        text.includes("add new creator") ||
        text.includes("thêm nhà sáng tạo") ||
        text.includes("creator")
      );
    }
  );

  addCreatorBtn.click();
}

window.TiktokCreatorAutomation.openAddCreatorForm = openAddCreatorForm;
