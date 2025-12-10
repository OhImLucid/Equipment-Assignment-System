# Quick Fix Guide - UI Not Showing & Employee Search

## Issues Fixed

1. **UI not showing** - Fixed HTML to properly include CSS and JS for Google Apps Script
2. **Employee search not working** - Added test page to diagnose connection issues

## Steps to Fix

### Step 1: Update Your Apps Script Files

Make sure you have the latest versions of these files in your Apps Script project:

1. **index.html** - Updated to use `<?!= include('styles'); ?>` and `<?!= include('app'); ?>`
2. **Code_Integrated.gs** - Updated to serve test page
3. **test.html** - NEW FILE - Add this for testing

### Step 2: Deploy

1. In Apps Script, click **Deploy** > **Manage deployments**
2. Click the **pencil icon** (edit) on your existing deployment
3. Click **Deploy**
4. Copy the web app URL

### Step 3: Test the Connection First

Before using the main app, test the connection:

1. Add `?page=test` to your web app URL
   - Example: `https://script.google.com/macros/s/YOUR_ID/exec?page=test`
2. Open this URL in your browser
3. You should see:
   - "Backend Connected!" message
   - When you click "Test Employee List", you should see all your employees

**If the test page shows errors:**
- Check that all files are saved in Apps Script
- Make sure `Code_Integrated.gs` has your correct spreadsheet ID
- Verify you have the `EmployeeServiceAdapter.gs` file uploaded

### Step 4: Use the Main App

Once the test page works:

1. Go to your main web app URL (without `?page=test`)
2. The UI should now show correctly
3. The employee search should work

## Common Issues

### Issue: "Sheet not found: Sheet1"

**Fix:**
- Check what your employee sheet is actually named
- In `Code_Integrated.gs`, line 12, update:
  ```javascript
  EMPLOYEE_EQUIPMENT: 'Sheet1',  // Change to your actual sheet name
  ```

### Issue: No employees showing in test

**Fix:**
- Make sure your employee sheet has data
- Check that column A has first names and column B has last names
- Verify the sheet name matches the config

### Issue: UI still not showing

**Fix:**
- Make sure you're using the NEW deployment URL
- Hard refresh: Ctrl+F5 (Windows) or Cmd+Shift+R (Mac)
- Try incognito/private browsing mode
- Clear your browser cache

### Issue: "include is not defined"

**Fix:**
- The `include()` function is in `Code_Integrated.gs`
- Make sure the function exists:
  ```javascript
  function include(filename) {
    return HtmlService.createHtmlOutputFromFile(filename).getContent();
  }
  ```

## Verification Checklist

Before testing, verify you have these files in Apps Script:

- ✅ Code_Integrated.gs (with your spreadsheet ID)
- ✅ EmployeeServiceAdapter.gs
- ✅ EquipmentService.gs
- ✅ TransactionLogger.gs
- ✅ NaturalLanguageParser.gs
- ✅ index.html (updated with `<?!= include() ?>`)
- ✅ styles.css (as HTML file in Apps Script)
- ✅ app.js (as HTML file in Apps Script)
- ✅ test.html (new test page)
- ✅ appsscript.json

## Step-by-Step Deployment

1. **Save all files** in Apps Script
2. Click **Deploy** > **Manage deployments**
3. Click **pencil icon** to edit existing deployment
4. Click **Deploy** button
5. **Copy the URL**
6. Test with `?page=test` first
7. Then use without parameters for main app

## Still Having Issues?

If you're still having problems:

1. **Check the execution log** in Apps Script (View > Executions)
2. **Open browser console** (F12 > Console tab)
3. Look for error messages
4. Share the error message with me

## Expected Behavior

**Test Page (`?page=test`):**
- Should show "Backend Connected!"
- Click "Test Employee List" → Should show your employees
- Click "Test Ranks & Cities" → Should show COLUMBUS, CLEVELAND, DAYTON, etc.

**Main App (no parameters):**
- Should show the full UI with search box
- Type in search box → Employees appear
- Click employee → Fields auto-fill
- Rank and City are dropdowns with your data
