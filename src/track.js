/* Where the site's data goes.
   Dev server: /api/lead and /api/track (saved to leads.local.json / events.local.json).
   Live site: the Google Sheet "Portfolio website: call requests and visits", through the
   Apps Script web app pasted into it (google-sheet/README.md). Paste its /exec URL below.
   Until it's set, the live form falls back to opening an email, and visits aren't logged
   to the sheet (Vercel Web Analytics still counts page views). */
export const SHEET_URL = '';

const DEV = import.meta.env.DEV;

// Anonymous id for one visit (tab session). No cookies, no personal data.
export const sid = (() => { try { let s = sessionStorage.getItem('sid'); if (!s) { s = Math.random().toString(36).slice(2, 10); sessionStorage.setItem('sid', s); } return s; } catch { return 'na'; } })();

const beacon = (url, body, type) => {
  try { if (navigator.sendBeacon?.(url, new Blob([body], { type }))) return; } catch {}
  fetch(url, { method: 'POST', body, keepalive: true, mode: DEV ? 'same-origin' : 'no-cors', headers: { 'content-type': type } }).catch(() => {});
};

// Visit funnel: visit → saw the work → reached booking → clicked → sent. Each once per page.
const tracked = new Set();
export function track(event) {
  if (tracked.has(event)) return;
  tracked.add(event);
  let ref = '';
  try { ref = document.referrer ? new URL(document.referrer).hostname : ''; } catch {}
  const data = { event, sid, page: location.pathname, ref, w: innerWidth };
  if (DEV) beacon('/api/track', JSON.stringify(data), 'application/json');
  else if (SHEET_URL) beacon(SHEET_URL, JSON.stringify({ type: 'event', ...data }), 'text/plain;charset=utf-8');
}

// A call request. Resolves true when it was handed over (false → caller falls back to email).
export async function sendLead(d) {
  const data = { ...d, page: location.pathname, sid };
  try {
    if (DEV) { const r = await fetch('/api/lead', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(data) }); return r.ok; }
    if (!SHEET_URL) return false;
    // Apps Script doesn't allow reading the reply from another site, so "sent" = no network error
    await fetch(SHEET_URL, { method: 'POST', mode: 'no-cors', headers: { 'content-type': 'text/plain;charset=utf-8' }, body: JSON.stringify({ type: 'lead', ...data }) });
    return true;
  } catch { return false; }
}
