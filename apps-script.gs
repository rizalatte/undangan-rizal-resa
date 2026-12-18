// Google Apps Script — backend ucapan & RSVP (Google Sheets)
// Tempel di Extensions > Apps Script pada Google Sheet Anda.
var SHEET_NAME = 'Ucapan';

function getSheet_() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var sh = ss.getSheetByName(SHEET_NAME);
  if (!sh) {
    sh = ss.insertSheet(SHEET_NAME);
    sh.appendRow(['Waktu', 'Nama', 'Status', 'Jumlah', 'Ucapan']);
  }
  return sh;
}

function json_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}

function doGet() {
  var rows = getSheet_().getDataRange().getValues().slice(1);
  var data = rows.map(function (r) {
    return { time: new Date(r[0]).getTime(), name: String(r[1]), status: String(r[2]),
             people: String(r[3]), message: String(r[4]) };
  }).slice(-200);
  return json_({ ok: true, data: data });
}

function doPost(e) {
  var lock = LockService.getScriptLock();
  try {
    lock.waitLock(10000);
    var d = JSON.parse(e.postData.contents);
    var name = String(d.name || '').trim().slice(0, 60);
    var message = String(d.message || '').trim().slice(0, 500);
    if (!name || !message) return json_({ ok: false, error: 'kosong' });
    // Cegah formula injection di Sheet
    function safe(v) { v = String(v); return /^[=+\-@]/.test(v) ? "'" + v : v; }
    getSheet_().appendRow([new Date(), safe(name), safe(String(d.status || '').slice(0, 20)),
                           safe(String(d.people || '').slice(0, 20)), safe(message)]);
    return json_({ ok: true });
  } catch (err) {
    return json_({ ok: false, error: String(err) });
  } finally {
    lock.releaseLock();
  }
}
