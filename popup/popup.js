const csvInput = document.getElementById("csvFile");
const startBtn = document.getElementById("startBtn");
const stopBtn = document.getElementById("stopBtn");
const exportErrorsBtn = document.getElementById("exportErrorsBtn");
const resetBtn = document.getElementById("resetBtn");
const fileInfo = document.getElementById("fileInfo");
const currentRowEl = document.getElementById("currentRow");
const statusLogEl = document.getElementById("statusLog");
const summaryEl = document.getElementById("summary");

const SESSION_STATE_KEY = "automationPopupState";

let rows = [];
let isRunning = false;
let stopRequested = false;
let exportRows = [];
let persisted = {
  isRunning: false,
  fileInfo: "Chưa chọn file.",
  currentRow: "Đang chờ dữ liệu...",
  summary: "",
  logs: []
};

init();

async function init() {
  await restoreState();
  renderState();
}

csvInput.addEventListener("change", async (event) => {
  const file = event.target.files?.[0];
  resetUI();

  if (!file) {
    rows = [];
    startBtn.disabled = true;
    persisted.fileInfo = "Chưa chọn file.";
    await persistState();
    renderState();
    return;
  }

  try {
    const text = await file.text();
    rows = parseCsv(text);
    persisted.fileInfo = `Đã tải ${rows.length} dòng hợp lệ từ ${file.name}`;
    startBtn.disabled = rows.length === 0;
    await persistState();
    renderState();
  } catch (error) {
    rows = [];
    startBtn.disabled = true;
    persisted.fileInfo = `Lỗi CSV: ${error.message}`;
    await persistState();
    renderState();
  }
});

startBtn.addEventListener("click", async () => {
  if (isRunning || rows.length === 0) return;

  resetUI();
  isRunning = true;
  stopRequested = false;
  startBtn.disabled = true;
  stopBtn.disabled = false;
  csvInput.disabled = true;
  persisted.isRunning = true;
  await persistState();

  const tab = await getActiveTab();
  if (!tab?.id || !tab.url?.includes("partner.tiktokshop.com")) {
    await appendLog("❌", "N/A", "Hãy mở trang partner.tiktokshop.com trên tab hiện tại.");
    isRunning = false;
    stopRequested = false;
    startBtn.disabled = rows.length === 0;
    stopBtn.disabled = true;
    csvInput.disabled = false;
    persisted.isRunning = false;
    await persistState();
    renderState();
    return;
  }

  let successCount = 0;
  let failCount = 0;
  exportRows = [];

  for (let i = 0; i < rows.length; i += 1) {
    if (stopRequested) {
      persisted.currentRow = "Đã dừng tiến trình theo yêu cầu.";
      break;
    }

    const row = rows[i];
    persisted.currentRow = `Đang xử lý: ${row.username} (${i + 1}/${rows.length})`;
    await persistState();
    renderState();

    try {
      const response = await sendAddCreator(tab.id, row);
      if (response?.success) {
        successCount += 1;
        const status = response.message || "Thành công";
        exportRows.push({ username: row.username, expiry_date: row.expiry_date, status });
        await appendLog("✅", row.username, status);
      } else {
        failCount += 1;
        const rawMessage = response?.message || "Thất bại không rõ lý do";
        const status = extractExportError(rawMessage);
        exportRows.push({ username: row.username, expiry_date: row.expiry_date, status });
        await appendLog("❌", row.username, rawMessage);
      }
    } catch (error) {
      failCount += 1;
      const rawMessage = `Lỗi gửi message: ${error.message}`;
      const status = extractExportError(rawMessage);
      exportRows.push({ username: row.username, expiry_date: row.expiry_date, status });
      await appendLog("❌", row.username, rawMessage);
    }
  }

  persisted.currentRow = "Hoàn tất xử lý tất cả dòng.";
  if (stopRequested) {
    persisted.summary = `Đã dừng: ${successCount} thành công, ${failCount} thất bại`;
  } else {
    persisted.summary = `Hoàn thành: ${successCount} thành công, ${failCount} thất bại`;
  }
  persisted.isRunning = false;
  isRunning = false;
  stopRequested = false;
  startBtn.disabled = rows.length === 0;
  stopBtn.disabled = true;
  csvInput.disabled = false;
  await persistState();
  renderState();
});

stopBtn.addEventListener("click", async () => {
  if (!isRunning) return;
  stopRequested = true;
  persisted.currentRow = "Đang dừng sau dòng hiện tại...";
  stopBtn.disabled = true;
  await persistState();
  renderState();
});

exportErrorsBtn.addEventListener("click", () => {
  if (!exportRows.length) return;
  const csv = buildStatusCsv(exportRows);
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  const timestamp = new Date().toISOString().replace(/[:.]/g, "-");
  a.href = url;
  a.download = `tiktok_creator_errors_${timestamp}.csv`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
});

resetBtn.addEventListener("click", async () => {
  if (isRunning) {
    stopRequested = true;
    persisted.currentRow = "Đang dừng để reset...";
    await persistState();
  }

  rows = [];
  exportRows = [];
  isRunning = false;
  stopRequested = false;
  csvInput.value = "";
  csvInput.disabled = false;
  startBtn.disabled = true;
  stopBtn.disabled = true;

  persisted = {
    isRunning: false,
    fileInfo: "Chưa chọn file.",
    currentRow: "Đang chờ dữ liệu...",
    summary: "",
    logs: []
  };

  await persistState();
  renderState();
});

function resetUI() {
  persisted.logs = [];
  persisted.summary = "";
  persisted.currentRow = "Đang chờ dữ liệu...";
  exportRows = [];
}

async function appendLog(icon, username, message) {
  persisted.logs.push(`${icon} ${username}: ${message}`);
  await persistState();
  renderState();
}

function renderState() {
  fileInfo.textContent = persisted.fileInfo || "Chưa chọn file.";
  currentRowEl.textContent = persisted.currentRow || "Đang chờ dữ liệu...";
  summaryEl.textContent = persisted.summary || "";

  csvInput.disabled = isRunning;
  stopBtn.disabled = !isRunning;
  exportErrorsBtn.disabled = isRunning || exportRows.length === 0;
  startBtn.disabled = isRunning || rows.length === 0;
  resetBtn.disabled = false;

  statusLogEl.innerHTML = "";
  for (const line of persisted.logs || []) {
    const item = document.createElement("li");
    item.textContent = line;
    statusLogEl.appendChild(item);
  }
  statusLogEl.scrollTop = statusLogEl.scrollHeight;
}

async function persistState() {
  await chrome.storage.session.set({
    [SESSION_STATE_KEY]: persisted
  });
}

async function restoreState() {
  const saved = await chrome.storage.session.get(SESSION_STATE_KEY);
  if (!saved?.[SESSION_STATE_KEY]) return;
  persisted = saved[SESSION_STATE_KEY];
  isRunning = !!persisted.isRunning;
  stopRequested = false;
  csvInput.disabled = isRunning;
}

function parseCsv(csvText) {
  const lines = csvText
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter((line) => line.length > 0);

  if (lines.length < 2) {
    throw new Error("CSV cần ít nhất 1 header + 1 data row.");
  }

  const headers = lines[0].split(",").map((h) => h.trim().toLowerCase());
  const usernameIndex = headers.indexOf("username");
  const expiryIndex = headers.indexOf("expiry_date");

  if (usernameIndex === -1 || expiryIndex === -1) {
    throw new Error("CSV phải có cột username và expiry_date.");
  }

  const parsedRows = [];
  for (let i = 1; i < lines.length; i += 1) {
    const cols = lines[i].split(",").map((c) => c.trim());
    const username = cols[usernameIndex] || "";
    const expiryDateRaw = cols[expiryIndex] || "";
    if (!username || !expiryDateRaw) continue;
    parsedRows.push({ username, expiry_date: normalizeDate(expiryDateRaw) });
  }

  return parsedRows;
}

function normalizeDate(value) {
  const cleaned = String(value || "").trim().replace(/^"|"$/g, "");

  if (/^\d{4}-\d{2}-\d{2}$/.test(cleaned)) return cleaned;

  if (/^\d{1,2}\/\d{1,2}\/\d{2,4}$/.test(cleaned)) {
    const [ddRaw, mmRaw, yearRaw] = cleaned.split("/");
    const dd = ddRaw.padStart(2, "0");
    const mm = mmRaw.padStart(2, "0");
    const yyyy = yearRaw.length === 2 ? `20${yearRaw}` : yearRaw;
    return `${yyyy}-${mm}-${dd}`;
  }

  throw new Error(`Ngày không hợp lệ: ${cleaned}`);
}

async function getActiveTab() {
  const tabs = await chrome.tabs.query({ active: true, currentWindow: true });
  return tabs[0];
}

function sendAddCreator(tabId, row) {
  return new Promise((resolve, reject) => {
    const payload = { action: "ADD_CREATOR", payload: row };

    chrome.tabs.sendMessage(tabId, payload, async (response) => {
      if (!chrome.runtime.lastError) {
        resolve(response);
        return;
      }

      const originalError = chrome.runtime.lastError.message || "Unknown sendMessage error";

      try {
        await chrome.scripting.executeScript({
          target: { tabId },
          files: [
            "content/constants.js",
            "content/utils.js",
            "content/open-add-creator.js",
            "content/fill-username.js",
            "content/fill-expiry-date.js",
            "content/tick-checkbox.js",
            "content/submit-creator.js",
            "content/wait-result.js",
            "content/close-current-form.js",
            "content/add-creator-flow.js",
            "content/content.js"
          ]
        });

        chrome.tabs.sendMessage(tabId, payload, (retryResponse) => {
          if (chrome.runtime.lastError) {
            reject(new Error(chrome.runtime.lastError.message));
            return;
          }
          resolve(retryResponse);
        });
      } catch (_injectError) {
        reject(new Error(originalError));
      }
    });
  });
}

function extractExportError(message) {
  const normalized = String(message || "").trim();
  const submitPrefix = /^Submit failed:\s*/i;
  return normalized.replace(submitPrefix, "") || normalized;
}

function buildStatusCsv(items) {
  const header = "username,expiry_date,trạng thái";
  const lines = items.map((item) => `${escapeCsvField(item.username)},${escapeCsvField(item.expiry_date)},${escapeCsvField(item.status)}`);
  return [header, ...lines].join("\n");
}

function escapeCsvField(value) {
  const text = String(value ?? "");
  if (/[",\n\r]/.test(text)) {
    return `"${text.replace(/"/g, '""')}"`;
  }
  return text;
}
