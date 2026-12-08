/** @OnlyCurrentDoc */
// (The line above limits the script's access to the one spreadsheet it belongs to.)

// Google Apps Script backend: receives each answer from the study page and adds
// it as a row to the Google Sheet this script is attached to.
//
// Replies, which the study page reads:
//   "ok 1"            the answer was stored
//   "ok 0 duplicate"  an answer with the same session and trial is already stored
//   "error: invalid answer: <field>"   refused; resending will not help
//   "error: ..."      anything else; the page tries again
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
    records = Array.isArray(data) ? data : [data];
  } catch (err) {
    return reply("error: invalid answer: the request was not JSON");
  }
  if (!records.length) return reply("error: invalid answer: the request was empty");
  if (records.length > MAX_RECORDS_PER_REQUEST) {
    return reply("error: invalid answer: more than " + MAX_RECORDS_PER_REQUEST + " answers in one request");
  }
  for (let i = 0; i < records.length; i++) {
    const problem = validate(records[i]);
    if (problem) return reply("error: invalid answer: " + problem);
  }

  const lock = LockService.getScriptLock();
  try {
    lock.waitLock(30000);   // one write at a time, so simultaneous readers don't collide
  } catch (err) {
    return reply("error: the sheet was busy");
  }
  try {
    const sheet = getSheet();
    const stored = storedKeys(sheet);
    const now = new Date();
    const rows = [];
    for (let i = 0; i < records.length; i++) {
      const key = records[i].session + "|" + records[i].trial;
      if (stored[key]) continue;    // already stored: a resend, or a repeat inside this request
      stored[key] = true;
      rows.push(COLUMNS.map(function (c) { return c === "received" ? now : clean(records[i][c]); }));
    }
    if (rows.length) {
      sheet.getRange(sheet.getLastRow() + 1, 1, rows.length, COLUMNS.length).setValues(rows);
      SpreadsheetApp.flush();
    }
    return reply(rows.length ? "ok " + rows.length : "ok 0 duplicate");
  } catch (err) {
    return reply("error: " + err);
  } finally {
    lock.releaseLock();
  }
}

// Opening the /exec URL in a browser runs this. It checks that the sheet can be
// opened, so a healthy reply means answers can actually be stored.
function doGet() {
  try {
    getSheet();
    return reply("The proof-beauty endpoint is running, and the responses sheet is reachable.");
  } catch (err) {
    return reply("error: the endpoint is running but cannot open the responses sheet: " + err);
  }
}

function reply(text) {
  return ContentService.createTextOutput(text);
}

// The sheet that receives answers, created with a header row the first time.
function getSheet() {
  const book = SpreadsheetApp.getActiveSpreadsheet();
  if (!book) throw new Error("no spreadsheet is attached to this script");
  const sheet = book.getSheetByName(SHEET_NAME) || book.insertSheet(SHEET_NAME);
  if (sheet.getLastRow() === 0) {
    sheet.getRange(1, 1, 1, COLUMNS.length).setValues([COLUMNS]);
    sheet.setFrozenRows(1);
  }
  return sheet;
}

// The "session|trial" keys of every answer already in the sheet.
function storedKeys(sheet) {
  const keys = {};
  const n = sheet.getLastRow() - 1;
  if (n < 1) return keys;
  const sCol = COLUMNS.indexOf("session") + 1;
  const tCol = COLUMNS.indexOf("trial") + 1;
  const sessions = sheet.getRange(2, sCol, n, 1).getValues();
  const trials = sheet.getRange(2, tCol, n, 1).getValues();
  for (let i = 0; i < n; i++) keys[String(sessions[i][0]) + "|" + String(trials[i][0])] = true;
  return keys;
}

// Returns null for a well-formed answer, or the name of the first thing wrong with it.
// It checks shape, not truth: an anonymous survey cannot verify who is answering.
function validate(r) {
  if (r === null || typeof r !== "object" || Array.isArray(r)) return "not an object";
  const id = /^[a-z0-9-]{1,64}$/;
  const isInt = function (v, lo, hi) { return typeof v === "number" && Math.floor(v) === v && v >= lo && v <= hi; };
  const isStr = function (v, max) { return typeof v === "string" && v.length <= max; };
  const isBool = function (v) { return typeof v === "boolean"; };

  if (!isStr(r.timestamp, 40)) return "timestamp";
  if (!isStr(r.session, 64) || !/^[A-Za-z0-9-]{8,64}$/.test(r.session)) return "session";
  if (!isStr(r.version, 40) || !r.version.length) return "version";
  if (!isInt(r.trial, 1, 200)) return "trial";
  if (!isStr(r.pair, 64) || !id.test(r.pair)) return "pair";
  if (!isStr(r.field, 64) || !id.test(r.field)) return "field";
  if (!isInt(r.tier, 1, 3)) return "tier";
  if (!isStr(r.proofA, 64) || !id.test(r.proofA)) return "proofA";
  if (!isStr(r.proofB, 64) || !id.test(r.proofB)) return "proofB";
  if (r.proofA === r.proofB) return "proofA and proofB are the same proof";
  if (!isBool(r.matched)) return "matched";
  if (!isBool(r.cantFollow)) return "cantFollow";
  if (!isBool(r.familiar)) return "familiar";
  if (!isBool(r.repeat)) return "repeat";
  if (r.cantFollow) {
    if (r.chosen !== "" || r.strength !== "") return "a skipped pair has a choice";
  } else {
    if (r.chosen !== r.proofA && r.chosen !== r.proofB) return "chosen";
    if (r.strength !== "slightly" && r.strength !== "clearly") return "strength";
  }
  if (typeof r.reason !== "string") return "reason";
  if (r.view !== "full" && r.view !== "steps") return "view";
  if (!isInt(r.toggles, 0, 100000)) return "toggles";
  if (!isInt(r.msFull, 0, 1e9)) return "msFull";
  if (!isInt(r.msSteps, 0, 1e9)) return "msSteps";
  if (!isInt(r.ms, 0, 1e9)) return "ms";
  if (!isStr(r.level, 32) || !/^[a-z-]*$/.test(r.level)) return "level";
  if (!isStr(r.areas, 400) || !/^[a-z; -]*$/.test(r.areas)) return "areas";
  return null;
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
