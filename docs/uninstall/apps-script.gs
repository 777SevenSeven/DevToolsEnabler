// DevTools Enabler — Uninstall survey collector (Google Apps Script)
// Deploy: Sheet → Extensions → Apps Script → paste this → Deploy → Web app
//   Execute as: Me · Who has access: Anyone
// IMPORTANT: after editing, go to Deploy → Manage deployments → edit →
//   Version: "New version" → Deploy (deployments pin to a version).
//
// Sheet columns (create header row manually):
//   timestamp | reasons | feedback | context

function doPost(e) {
  try {
    const sheet = SpreadsheetApp.getActiveSpreadsheet().getActiveSheet();
    let body = {};
    try {
      body = JSON.parse(e && e.postData ? e.postData.contents : '{}');
    } catch (_) {}

    sheet.appendRow([
      new Date().toISOString(),
      (body.reasons || []).join(', '),
      body.feedback || '',
      body.context ? JSON.stringify(body.context) : ''
    ]);

    return ContentService
      .createTextOutput(JSON.stringify({ ok: true }))
      .setMimeType(ContentService.MimeType.JSON);
  } catch (err) {
    return ContentService
      .createTextOutput(JSON.stringify({ ok: false, error: String(err) }))
      .setMimeType(ContentService.MimeType.JSON);
  }
}
