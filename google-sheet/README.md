# Where the live site's data goes

**Sheet:** "Portfolio website: call requests and visits" in Gaurav's Google Drive
https://docs.google.com/spreadsheets/d/1Odbb3Y4ahBEpObyn4ikKrGzEEWmGm_41R0KnSjQNRH4/edit

| Tab | What's in it |
| --- | --- |
| Summary | Totals that update by themselves: visits, unique visitors, last 7 days, today, how many saw the work / a case study / the form, calendar clicks, requests sent |
| Requests | One row per call request from the form (name, email, needs, volume, budget, goal). Column J is yours for status notes |
| Visits | One row per event: `visit`, `saw_work`, `saw_cases`, `saw_case_study`, `reached_booking`, `click_*`, `form_started`, `form_sent`. Anonymous session id, no cookies |

Page views and visitors also show in **Vercel → project → Analytics** (Vercel Web Analytics).

## One-time setup (about 3 minutes, in the browser)

The sheet needs a small script that accepts data from the website. Google only lets the
sheet's owner switch that on.

1. Open the sheet → **Extensions → Apps Script**.
2. Delete what's in `Code.gs`, paste the contents of `google-sheet/Code.gs` from this repo, and save (Ctrl+S).
3. **Deploy → New deployment** → gear icon → **Web app**.
   - Description: `website inbox`
   - Execute as: **Me**
   - Who has access: **Anyone** (the website posts to it without signing in)
4. **Deploy**, then **Authorize access** and allow it (it asks to edit this spreadsheet and send email as you; the email is the new-request notification).
5. Copy the **Web app URL** (ends in `/exec`) and paste it into `SHEET_URL` in `src/track.js`.

When you change `Code.gs` later: **Deploy → Manage deployments → edit → Version: New version**, so the URL stays the same.

Turn off the email notifications: set `NOTIFY_BY_EMAIL = false` at the top of the script.
