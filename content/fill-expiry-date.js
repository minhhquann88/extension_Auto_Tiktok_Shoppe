window.TiktokCreatorAutomation = window.TiktokCreatorAutomation || {};

async function fillExpiryDate(expiryDate) {
  const { ADD_CREATOR_TIMEOUT_MS } = window.TiktokCreatorAutomation.constants;
  const { waitForAnyElement, waitForCondition, setReactInputValue } = window.TiktokCreatorAutomation;

  const expiryInput = await waitForAnyElement(
    [
      'body > div:nth-child(19) > div.arco-modal-wrapper.arco-modal-wrapper-align-center > div > div.arco-modal-content > div > div > div:nth-child(3) > div.arco-picker.arco-picker-size-default.arco-picker-disabled.m4b-date-picker.w-full > div.arco-picker-input > input',
      'div[data-tid="m4b_date_picker"] input[placeholder*="ngày hết hạn" i]',
      'input[placeholder*="ngày hết hạn" i]',
      'input[placeholder*="expiration" i]',
      'input[placeholder*="expiry date" i]',
      'input[name="expiry_date"]',
      'input[placeholder*="expiry" i]',
      'input[placeholder*="date" i]',
      'input[aria-label*="expiry" i]'
    ],
    ADD_CREATOR_TIMEOUT_MS
  );

  await waitForCondition(
    () => !expiryInput.disabled && !expiryInput.closest('[aria-disabled="true"], .arco-picker-disabled'),
    ADD_CREATOR_TIMEOUT_MS,
    "Expiry date field is still disabled"
  );

  const pickerRoot = expiryInput.closest('[data-tid="m4b_date_picker"], .arco-picker') || expiryInput;
  pickerRoot.click();
  expiryInput.focus();

  const { yyyy, mm, dd } = parseYyyyMmDd(expiryDate);
  const panel = await waitForAnyElement(
    [".arco-picker-container", ".arco-picker-dropdown", ".arco-picker-panel"],
    5000
  );

  await navigateCalendarToYearMonth(panel, yyyy, mm);
  const dayResult = clickCalendarDay(panel, dd);
  if (!dayResult.ok) {
    const uiDate = formatDateForUi(expiryDate);
    throw new Error(`không chọn được ngày ${uiDate}`);
  }

  await waitForCondition(() => (expiryInput.value || "").trim().length > 0, 4000, "Failed to set expiry date");
  await waitForCondition(
    () => !document.querySelector(".arco-picker-container, .arco-picker-dropdown, .arco-picker-panel"),
    4000,
    "Date picker popup did not close"
  );
}

function formatDateForUi(yyyyMmDd) {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(yyyyMmDd);
  if (!m) return yyyyMmDd;
  const [, yyyy, mm, dd] = m;
  return `${dd}/${mm}/${yyyy}`;
}

function parseYyyyMmDd(value) {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  if (!m) throw new Error(`Invalid normalized date: ${value}`);
  return { yyyy: Number(m[1]), mm: Number(m[2]), dd: Number(m[3]) };
}

async function navigateCalendarToYearMonth(panel, targetYear, targetMonth) {
  const { delay } = window.TiktokCreatorAutomation;

  for (let i = 0; i < 36; i += 1) {
    const headerValue = panel.querySelector(".arco-picker-header-value");
    const info = parseCalendarHeader((headerValue?.textContent || "").trim());
    if (info && info.year === targetYear && info.month === targetMonth) return;
    if (!info) {
      throw new Error("Không đọc được tháng/năm hiện tại trên lịch");
    }

    const nav = getCalendarNavButtons(panel);
    if (!nav.prev || !nav.next) {
      throw new Error("Không tìm thấy nút điều hướng tháng trên lịch");
    }

    const goNext = info.year * 12 + info.month < targetYear * 12 + targetMonth;
    const btn = goNext ? nav.next : nav.prev;
    btn.click();
    await delay(120);
  }

  throw new Error(`Không điều hướng được lịch tới ${targetMonth}/${targetYear}`);
}

function getCalendarNavButtons(panel) {
  const icons = Array.from(panel.querySelectorAll(".arco-picker-header .arco-picker-header-icon"));
  if (icons.length >= 4) {
    // [double-left, left, right, double-right]
    return { prev: icons[1], next: icons[2] };
  }

  if (icons.length >= 2) {
    return { prev: icons[0], next: icons[1] };
  }

  return { prev: null, next: null };
}

function parseCalendarHeader(headerText) {
  const compact = String(headerText || "").replace(/\s+/g, "");

  // e.g. "2026-05" or "2026/05"
  const yearFirst = /^(\d{4})[-\/](\d{1,2})$/.exec(compact);
  if (yearFirst) {
    return { year: Number(yearFirst[1]), month: Number(yearFirst[2]) };
  }

  // e.g. "05-2026" or "05/2026"
  const monthFirst = /^(\d{1,2})[-\/](\d{4})$/.exec(compact);
  if (monthFirst) {
    return { year: Number(monthFirst[2]), month: Number(monthFirst[1]) };
  }

  const en = /([A-Za-z]+)\s+(\d{4})/.exec(headerText || "");
  if (en) {
    const month = monthNameToNumber(en[1]);
    if (month) return { month, year: Number(en[2]) };
  }

  const slash = /(\d{1,2})\s*\/\s*(\d{4})|(\d{4})\s*\/\s*(\d{1,2})/.exec(headerText || "");
  if (slash) {
    if (slash[1] && slash[2]) return { month: Number(slash[1]), year: Number(slash[2]) };
    if (slash[3] && slash[4]) return { month: Number(slash[4]), year: Number(slash[3]) };
  }

  return null;
}

function monthNameToNumber(name) {
  return {
    january: 1,
    february: 2,
    march: 3,
    april: 4,
    may: 5,
    june: 6,
    july: 7,
    august: 8,
    september: 9,
    october: 10,
    november: 11,
    december: 12
  }[String(name || "").toLowerCase()] || null;
}

function clickCalendarDay(panel, day) {
  const dayText = String(day);
  const inViewCells = Array.from(panel.querySelectorAll(".arco-picker-cell.arco-picker-cell-in-view"));

  if (inViewCells.length === 0) {
    return { ok: false, reason: "Không tìm thấy ngày trong lịch hiện tại" };
  }

  for (const cell of inViewCells) {
    const valueNode = cell.querySelector(".arco-picker-date-value");
    const rawText = (valueNode?.textContent || cell.textContent || "").trim();
    const dayNumber = /^\D*(\d{1,2})\D*$/.exec(rawText)?.[1] || rawText;
    const text = String(Number(dayNumber));
    if (text === dayText) {
      if (cell.classList.contains("arco-picker-cell-disabled")) {
        return { ok: false, reason: `Không chọn được ngày ${dayText} (ngày bị vô hiệu hóa)` };
      }
      (cell.querySelector(".arco-picker-date-value, .arco-picker-date, button") || cell).click();
      return { ok: true };
    }
  }

  return { ok: false, reason: `Không tìm thấy ngày ${dayText} trong tháng đang hiển thị` };
}

window.TiktokCreatorAutomation.fillExpiryDate = fillExpiryDate;
