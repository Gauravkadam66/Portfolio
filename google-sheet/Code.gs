/**
 * Receives the website's call requests and visit counts and writes them into the sheet
 * "Portfolio website: call requests and visits" (tabs: Summary, Requests, Visits).
 *
 * This file lives in the website repo only as a copy. The live version is pasted into the
 * sheet itself: Extensions → Apps Script. Setup steps: google-sheet/README.md
 *
 * The website sends plain-text JSON:
 *   { type: 'lead',  name, email, need, volume, budget, goal, page, sid }
 *   { type: 'event', event, page, ref, w, sid }
 */

// Email me when a new call request arrives (to the Google account that owns this script).
const NOTIFY_BY_EMAIL = true;

function doPost(e) {
  const lock = LockService.getScriptLock();
  lock.tryLock(5000);
  try {
    const d = JSON.parse((e && e.postData && e.postData.contents) || '{}');
    const ss = SpreadsheetApp.getActiveSpreadsheet();

    if (d.type === 'lead') {
      const row = [new Date(), clean(d.name, 120), clean(d.email, 200), clean(d.need), clean(d.volume),
        clean(d.budget), clean(d.goal, 2000), clean(d.page), clean(d.sid, 20), 'New'];
      ss.getSheetByName('Requests').appendRow(row);
      if (NOTIFY_BY_EMAIL) notify(row);
    } else if (d.type === 'event') {
      ss.getSheetByName('Visits').appendRow([new Date(), clean(d.event, 60), clean(d.page, 200),
        clean(d.ref, 200), Number(d.w) || '', clean(d.sid, 20)]);
    }
    return ContentService.createTextOutput('{"ok":true}').setMimeType(ContentService.MimeType.JSON);
  } catch (err) {
    return ContentService.createTextOutput('{"ok":false}').setMimeType(ContentService.MimeType.JSON);
  } finally {
    lock.releaseLock();
  }
}

// Opening the web app URL in a browser just says it's running.
function doGet() {
  return ContentService.createTextOutput('Portfolio inbox is running.');
}

// Text only, length-capped, and never treated as a formula by the sheet.
function clean(v, max) {
  let s = String(v == null ? '' : v).slice(0, max || 500);
  if (/^[=+\-@]/.test(s)) s = "'" + s;
  return s;
}

function notify(row) {
  const to = Session.getEffectiveUser().getEmail();
  if (!to) return;
  const [, name, email, need, volume, budget, goal] = row;
  MailApp.sendEmail({
    to,
    replyTo: /\S+@\S+\.\S+/.test(email) ? email : undefined,
    subject: `New call request: ${name} (${need || 'no type'})`,
    body: [`Name: ${name}`, `Email: ${email}`, `Needs: ${need}`, `Videos per month: ${volume}`,
      `Budget: ${budget}`, `Success looks like: ${goal}`, '', 'All requests: open the sheet → Requests tab.'].join('\n'),
  });
}
