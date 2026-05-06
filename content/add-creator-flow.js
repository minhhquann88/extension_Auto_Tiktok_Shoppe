window.TiktokCreatorAutomation = window.TiktokCreatorAutomation || {};

async function runSingleAttempt(username, expiryDate) {
  const {
    openAddCreatorForm,
    fillUsername,
    fillExpiryDate,
    tickConsentCheckbox,
    submitCreatorForm,
    waitForSuccessIndicator
  } = window.TiktokCreatorAutomation;
  const { RESULT_TIMEOUT_MS } = window.TiktokCreatorAutomation.constants;
  const { delay, randBetween } = window.TiktokCreatorAutomation;

  const stepDelay = async (min = 800, max = 1400) => {
    await delay(randBetween(min, max));
  };

  await openAddCreatorForm();
  await stepDelay();

  await fillUsername(username);
  await stepDelay(1000, 1800);

  await fillExpiryDate(expiryDate);
  await stepDelay(900, 1500);

  await tickConsentCheckbox();
  await stepDelay(800, 1300);

  await submitCreatorForm();
  await stepDelay(1000, 1700);

  await waitForSuccessIndicator(username, RESULT_TIMEOUT_MS);
}

async function handleAddCreator({ username, expiry_date }) {
  const { delay, randBetween, closeCurrentForm } = window.TiktokCreatorAutomation;

  try {
    await runSingleAttempt(username, expiry_date);
    await delay(randBetween(1000, 2000));
    return { success: true, username, message: "Added successfully" };
  } catch (error) {
    if (typeof closeCurrentForm === "function") {
      await closeCurrentForm();
    }

    return { success: false, username, message: error.message };
  }
}

Object.assign(window.TiktokCreatorAutomation, { runSingleAttempt, handleAddCreator });
