Google Sheets Integration for Khaled Ammar Recruitment Landing Page
===================================================================

This page currently collects submissions locally and stores them in the browser.
To send submissions directly to your Google Sheet, deploy a Google Apps Script web app and paste the web app URL into `app.js` at `SHEET_API_ENDPOINT`.

Steps to connect the sheet:

1. Open the Google Sheet:
   https://docs.google.com/spreadsheets/d/1vGIOg2CL8rbps5PkmJrnE-X-o0A4WCFYiWBgaC-kpZ4/edit

2. Create a new Apps Script:
   - From the sheet menu, click `Extensions` → `Apps Script`.

3. Replace the default code with exactly this script. Do not add any extra text or comments outside the code block in the Apps Script editor.

```javascript
function doPost(e) {
  try {
    const sheet = SpreadsheetApp.openById('1vGIOg2CL8rbps5PkmJrnE-X-o0A4WCFYiWBgaC-kpZ4').getSheetByName('Sheet1');
    if (!sheet) {
      return ContentService.createTextOutput(JSON.stringify({ success: false, error: 'Sheet not found' }))
        .setMimeType(ContentService.MimeType.JSON);
    }

    const data = e.parameter || {};
    const row = [
      new Date(),
      data.fullName || '',
      data.phoneNum || '',
      data.governorate || '',
      data.shift || '',
      data.option || '',
      data.factory || ''
    ];
    sheet.appendRow(row);

    return ContentService.createTextOutput(JSON.stringify({ success: true }))
      .setMimeType(ContentService.MimeType.JSON);
  } catch (err) {
    return ContentService.createTextOutput(JSON.stringify({ success: false, error: err.message }))
      .setMimeType(ContentService.MimeType.JSON);
  }
}
```

4. Save the Apps Script project.
5. Deploy as web app:
   - Click `Deploy` → `New deployment`.
   - Select `Web app`.
   - Execute as: `Me`
   - Who has access: `Anyone` or `Anyone, even anonymous`.
   - Deploy and copy the web app URL.

6. Paste the web app URL into `app.js`:

```js
const SHEET_API_ENDPOINT = 'https://script.google.com/macros/s/XXX/exec';
```

7. Save and refresh your landing page.

Now each submission will be sent to the Google Sheet and stored locally as a fallback.

Notes:
- If you want a specific sheet name other than `Sheet1`, update `getSheetByName('Sheet1')`.
- The sheet columns will be: Timestamp, Name, Phone, Governorate, Shift, Option, Factory.
