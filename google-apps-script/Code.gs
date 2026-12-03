/**
 * @OnlyCurrentDoc  (limits this script's access to this one spreadsheet)
 *
 * RSVP backend: saves each reply as a row in this Google Sheet.
 *
 * Setup (about 5 minutes):
 *  1. Create a new Google Sheet → Extensions → Apps Script.
 *  2. Delete everything in the editor, paste this whole file in, and click Save.
 *  3. Deploy → New deployment → click the gear → "Web app".
 *       Execute as: Me        Who has access: Anyone
 *     Click Deploy and allow the permissions it asks for.
 *  4. Copy the web-app URL (ends in /exec) into docs/js/config.js → rsvp.googleScriptUrl.
 *
 * If you change this script later: Deploy → Manage deployments → Edit (pencil)
 * → Version: "New version" → Deploy. The URL stays the same.
 *
 * Download the guest list as Excel at any time: File → Download → Microsoft Excel (.xlsx).
 */
var SHEET_NAME = 'RSVPs';
var HEADERS = ['Name', 'Attending', 'Guests', 'Birthday wishes', 'First replied', 'Last updated', 'id', 'nameKey', 'token'];
var COL = { name: 0, attending: 1, guests: 2, message: 3, created: 4, updated: 5, id: 6, key: 7, token: 8 };
var MAX_GUESTS = 10;

function doPost(e) {
  var b;
  try { b = JSON.parse((e && e.postData && e.postData.contents) || '{}'); }
  catch (err) { return json_({ ok: false, error: 'bad_request', message: 'Invalid request.' }); }

  if (b.website) return json_({ ok: true, updated: false }); // spam trap filled in: ignore quietly

  var name = clean_(b.name, 80).replace(/\s+/g, ' ');
  var key = nameKey_(name);
  var attending = b.attending === 'yes' ? 'yes' : b.attending === 'no' ? 'no' : null;
  var guests = attending === 'yes' ? parseInt(b.guests, 10) : 0;
  var message = clean_(b.message, 500);
  var token = clean_(b.token, 64);

  if (name.length < 2 || !key) return invalid_('Please enter your full name.');
  if (!attending) return invalid_('Please choose whether you can attend.');
  if (attending === 'yes' && !(guests >= 1 && guests <= MAX_GUESTS)) return invalid_('Number of attendees must be between 1 and ' + MAX_GUESTS + '.');
  if (!/^[\w-]{8,64}$/.test(token)) return invalid_('Invalid request. Please refresh the page and try again.');

  var lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    var sheet = sheet_();
    var values = sheet.getDataRange().getValues();
    var now = new Date();
    var label = attending === 'yes' ? 'Yes' : 'No';

    for (var i = 1; i < values.length; i++) {
      if (String(values[i][COL.key]) !== key) continue;
      if (String(values[i][COL.token]) !== token) {
        return json_({ ok: false, error: 'duplicate',
          message: 'It looks like an RSVP for "' + values[i][COL.name] + '" was already sent. If you need to change it, please open the invitation on the same device you used before, or contact the hosts.' });
      }
      // same guest, same device: update their reply
      var row = values[i].slice();
      row[COL.name] = safe_(name); row[COL.attending] = label; row[COL.guests] = guests;
      row[COL.message] = safe_(message); row[COL.updated] = now;
      sheet.getRange(i + 1, 1, 1, HEADERS.length).setValues([row]);
      return json_({ ok: true, updated: true });
    }

    var rec = [];
    rec[COL.name] = safe_(name); rec[COL.attending] = label; rec[COL.guests] = guests;
    rec[COL.message] = safe_(message); rec[COL.created] = now; rec[COL.updated] = now;
    rec[COL.id] = Utilities.getUuid(); rec[COL.key] = key; rec[COL.token] = token;
    sheet.appendRow(rec);
    return json_({ ok: true, updated: false });
  } finally {
    lock.releaseLock();
  }
}

function doGet() {
  return json_({ ok: true, service: 'rsvp' });
}

/* ---------- helpers ---------- */
function sheet_() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var sh = ss.getSheetByName(SHEET_NAME);
  if (!sh) {
    sh = ss.insertSheet(SHEET_NAME);
    sh.appendRow(HEADERS);
    sh.setFrozenRows(1);
    sh.getRange(1, 1, 1, HEADERS.length).setFontWeight('bold').setBackground('#fbe3e8');
    sh.setColumnWidth(COL.name + 1, 200);
    sh.setColumnWidth(COL.message + 1, 320);
    sh.getRange('E:F').setNumberFormat('mmm d, yyyy h:mm am/pm');
    sh.hideColumns(COL.id + 1, 3); // internal columns used to spot duplicates
  }
  return sh;
}
function nameKey_(s) {
  return String(s || '').normalize('NFKD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
}
function clean_(s, max) {
  return String(s == null ? '' : s).replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '').trim().slice(0, max);
}
// stop guest text from being run as a spreadsheet formula
function safe_(s) { return /^[=+\-@]/.test(s) ? "'" + s : s; }
function invalid_(m) { return json_({ ok: false, error: 'invalid', message: m }); }
function json_(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }
