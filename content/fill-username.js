window.TiktokCreatorAutomation = window.TiktokCreatorAutomation || {};

async function fillUsername(username) {
  const { ADD_CREATOR_TIMEOUT_MS } = window.TiktokCreatorAutomation.constants;
  const { waitForAnyElement, setReactInputValue } = window.TiktokCreatorAutomation;

  const usernameInput = await waitForAnyElement(
    [
      'body > div:nth-child(19) > div.arco-modal-wrapper.arco-modal-wrapper-align-center > div > div.arco-modal-content > div > div > div:nth-child(2) > div.index-module__formItemContent--KE6P3 > div > span > span > input',
      'input[data-tid="m4b_input"][placeholder*="tên người dùng" i]',
      'input[data-tid="m4b_input"][placeholder*="creator\'s username" i]',
      'input[data-tid="m4b_input"][placeholder*="creator username" i]',
      'input[name="username"]',
      'input[placeholder*="username" i]',
      'input[placeholder*="nhà sáng tạo" i]',
      'input[aria-label*="username" i]'
    ],
    ADD_CREATOR_TIMEOUT_MS,
    (el) => !el.classList.contains("arco-select-view-input")
  );

  setReactInputValue(usernameInput, username);
}

window.TiktokCreatorAutomation.fillUsername = fillUsername;
