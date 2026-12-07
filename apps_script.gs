/** @OnlyCurrentDoc */
// (The line above limits the script's access to the one spreadsheet it belongs to.)

// Google Apps Script backend: receives each answer from the study page and adds
// it as a row to the Google Sheet this script is attached to.
//
// Setup (details in README.md):
//   1. In the Google Sheet, open Extensions > Apps Script.
//   2. Replace everything in the editor with this file, and save.
//   3. Deploy > New deployment > Web app.
//      Execute as: Me.   Who has access: Anyone.
//   4. Copy the web app URL (it ends in /exec) into config.js.
// After any later change to this file, use Deploy > Manage deployments > Edit >
// Version: New version, or the live URL keeps running the old code.

const SHEET_NAME = "responses";
const COLUMNS = [
  "received", "timestamp", "session", "version", "trial", "pair", "field", "tier", "matched",
  "proofA", "proofB", "chosen", "strength", "cantFollow", "familiar", "reason", "view",
  "toggles", "msFull", "msSteps", "ms", "repeat", "level", "areas"
];
const MAX_RECORDS_PER_REQUEST = 50;
const MAX_TEXT_LENGTH = 2000;

function doPost(e) {
  let records;
  try {
    const data = JSON.parse(e && e.postData ? e.postData.contents : "");
    records = (Array.isArray(data) ? data : [data])
      .filter(isRecord)
      .slice(0, MAX_RECORDS_PER_REQUEST);
  } catch (err) {
    return ContentService.createTextOutput("error: the request was not a JSON answer");
  }
  if (!records.length) return ContentService.createTextOutput("error: no answers in the request");

  const lock = LockService.getScriptLock();
  try {
    lock.waitLock(30000);   // one write at a time, so simultaneous readers don't collide
  } catch (err) {
    return ContentService.createTextOutput("error: the sheet was busy");
  }
  try {
    const sheet = getSheet();
    const now = new Date();
    const rows = records.map(function (r) {
      return COLUMNS.map(function (c) { return c === "received" ? now : clean(r[c]); });
    });
    sheet.getRange(sheet.getLastRow() + 1, 1, rows.length, COLUMNS.length).setValues(rows);
    SpreadsheetApp.flush();
    return ContentService.createTextOutput("ok " + rows.length);
  } catch (err) {
    return ContentService.createTextOutput("error: " + err);
  } finally {
    lock.releaseLock();
  }
}

// Opening the /exec URL in a browser runs this, so you can check the deployment works.
function doGet() {
  return ContentService.createTextOutput("The proof-beauty endpoint is running. Answers arrive by POST from the study page.");
}

// The sheet that receives answers, created with a header row the first time.
function getSheet() {
  const book = SpreadsheetApp.getActiveSpreadsheet();
  const sheet = book.getSheetByName(SHEET_NAME) || book.insertSheet(SHEET_NAME);
  if (sheet.getLastRow() === 0) {
    sheet.getRange(1, 1, 1, COLUMNS.length).setValues([COLUMNS]);
    sheet.setFrozenRows(1);
  }
  return sheet;
}

// An answer must at least say which session and which pair it belongs to.
function isRecord(r) {
  return r !== null && typeof r === "object" &&
    typeof r.session === "string" && r.session.length > 0 &&
    typeof r.pair === "string" && r.pair.length > 0;
}

// Keeps values plain: no formulas, no oversized text.
function clean(v) {
  if (v === undefined || v === null) return "";
  if (typeof v === "boolean") return v;
  if (typeof v === "number") return isFinite(v) ? v : "";
  let s = String(v).slice(0, MAX_TEXT_LENGTH);
  if (/^[=+\-@]/.test(s)) s = "'" + s;   // a leading = would otherwise be read as a formula
  return s;
}

// Run this once from the editor (select "setup", then Run) to create the
// responses tab before any answers arrive. Optional.
function setup() {
  getSheet();
}
