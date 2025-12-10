# Equipment Assignment System - Deployment Guide

Complete step-by-step instructions for deploying the Equipment Assignment System.

## Prerequisites

Before starting, ensure you have:
- A Google Workspace account
- Admin access to create/edit Google Sheets
- Admin access to deploy Google Apps Script web applications
- Basic understanding of Google Sheets and Apps Script

## Phase 1: Google Sheets Setup

### Step 1: Create the Spreadsheet

1. Go to [Google Sheets](https://sheets.google.com)
2. Click "Blank" to create a new spreadsheet
3. Name it: **Equipment Management System**
4. Note the Spreadsheet ID from the URL:
   ```
   https://docs.google.com/spreadsheets/d/SPREADSHEET_ID_HERE/edit
   ```
5. Save this ID - you'll need it later

### Step 2: Create the Three Sheets

Create three tabs in your spreadsheet:

1. **Employee Equipment**
   - Rename Sheet1 to "Employee Equipment"

2. **Equipment Rollup**
   - Click "+" to add a new sheet
   - Name it "Equipment Rollup"

3. **Transactions Log**
   - Click "+" to add a new sheet
   - Name it "Transactions Log"

### Step 3: Set Up Sheet Headers and Formulas

Refer to `SHEET_SCHEMAS.md` for exact column structures. For each sheet:

#### Employee Equipment Sheet

Row 1 headers:
```
A: First Name
B: Last Name
C: Rank
D: City
E: Shirt Size
F: Shirt Quantity
G: Sweater Size
H: Sweater Quantity
I: Jacket Size
J: Jacket Quantity
K: Windbreaker Size
L: Windbreaker Quantity
M: Gun Assigned
N: Gun Serial Number
O: Last Modified
P: Modified By
```

Format header row:
- Bold text
- Background color: #4a86e8 (blue)
- Font color: White

Add data validation:
- Columns E, G, I, K (sizes): List of values: `XS, S, M, L, XL, 2XL, 3XL`
- Column M (Gun Assigned): Checkbox

Add conditional formatting:
- Range: A2:P1000
- Format rule: Custom formula `=$M2=TRUE`
- Format: Light red background (#f4cccc), dark red text (#cc0000), bold

#### Equipment Rollup Sheet

Row 1 headers:
```
A: Item Type
B: Size
C: Total Quantity
D: Assigned
E: Available
F: Reorder Point
G: Below Threshold
H: Last Updated
```

Format header row same as above.

Add formulas starting from row 2:
- Column E: `=C2-D2` (copy down)
- Column G: `=IF(E2<F2,TRUE,FALSE)` (copy down)

Add data validation:
- Column A (Item Type): List: `Shirt, Sweater, Jacket, Windbreaker, Gun`
- Column B (Size): List: `XS, S, M, L, XL, 2XL, 3XL, N/A`

Add conditional formatting:
- Range: A2:H1000, Custom formula `=$G2=TRUE`
- Format: Light orange background (#fce5cd)

- Range: E2:E1000, Cell value ≤ 0
- Format: Light red background (#f4cccc), dark red text (#cc0000)

Add initial inventory data (see Step 4 below).

#### Transactions Log Sheet

Row 1 headers:
```
A: Timestamp
B: Action Type
C: Employee Name
D: Rank
E: Item Type
F: Size
G: Quantity
H: Gun Involved
I: Serial Number
J: Previous Quantity
K: New Quantity
L: Performed By
M: Notes
```

Format header row same as above.

Add data validation:
- Column B (Action Type): List: `ASSIGN, UNASSIGN, ADD_EMPLOYEE, UPDATE_EMPLOYEE, INVENTORY_ADJUSTMENT`
- Column H (Gun Involved): Checkbox

### Step 4: Populate Initial Inventory

In the Equipment Rollup sheet, add inventory rows starting at row 2:

```
Shirt, XS, 20, 0, (formula), 10, (formula), (date)
Shirt, S, 50, 0, (formula), 15, (formula), (date)
Shirt, M, 100, 0, (formula), 20, (formula), (date)
Shirt, L, 150, 0, (formula), 30, (formula), (date)
Shirt, XL, 80, 0, (formula), 25, (formula), (date)
Shirt, 2XL, 40, 0, (formula), 15, (formula), (date)
Shirt, 3XL, 20, 0, (formula), 10, (formula), (date)
```

Repeat for Sweater, Jacket, and Windbreaker with all sizes.

Add one row for guns:
```
Gun, N/A, 150, 0, (formula), 30, (formula), (date)
```

Adjust quantities based on your actual inventory.

---

## Phase 2: Google Apps Script Setup

### Step 1: Open Apps Script Editor

1. In your spreadsheet, click **Extensions** > **Apps Script**
2. This opens the Apps Script editor in a new tab
3. Delete the default `myFunction()` code

### Step 2: Create Script Files

Create the following files in Apps Script:

#### File: Code.gs
1. Click **+** next to Files
2. Select **Script**
3. Name it `Code.gs`
4. Copy content from `Code.gs` in this project
5. **IMPORTANT**: Update the `SPREADSHEET_ID` in the CONFIG object with your actual Spreadsheet ID

#### File: EmployeeService.gs
1. Create new script file
2. Copy content from `EmployeeService.gs`

#### File: EquipmentService.gs
1. Create new script file
2. Copy content from `EquipmentService.gs`

#### File: TransactionLogger.gs
1. Create new script file
2. Copy content from `TransactionLogger.gs`

#### File: NaturalLanguageParser.gs
1. Create new script file
2. Copy content from `NaturalLanguageParser.gs`

#### File: index.html
1. Click **+** next to Files
2. Select **HTML**
3. Name it `index`
4. Copy content from `index.html`

#### File: styles.css
1. Create new HTML file
2. Name it `styles`
3. Copy content from `styles.css`

#### File: app.js
1. Create new HTML file
2. Name it `app`
3. Copy content from `app.js`

### Step 3: Configure Apps Script Manifest

1. In the Apps Script editor, click the gear icon (Project Settings)
2. Check "Show appsscript.json manifest file in editor"
3. Click on `appsscript.json` in the file list
4. Replace content with the content from `appsscript.json` in this project
5. Update the `timeZone` to match your timezone

### Step 4: Run Initialization

1. In Code.gs, find the `initializeSheets()` function
2. Select it from the function dropdown at the top
3. Click **Run** (▶️ button)
4. When prompted, click **Review Permissions**
5. Select your Google account
6. Click **Advanced** > **Go to [Project Name] (unsafe)**
7. Click **Allow**

This will set up all sheet headers and initial inventory data automatically.

### Step 5: Test the Backend

1. Select `testConnection()` from the function dropdown
2. Click **Run**
3. Check **Execution log** (bottom of editor)
4. You should see: `{success: true, message: "Connection successful", ...}`

---

## Phase 3: Deploy Web App

### Step 1: Deploy as Web App

1. In the Apps Script editor, click **Deploy** > **New deployment**
2. Click the gear icon next to "Select type"
3. Choose **Web app**
4. Fill in the deployment settings:
   - **Description**: "Equipment Assignment System v1.0"
   - **Execute as**: Me (your email)
   - **Who has access**: Anyone with the link (or restrict as needed)
5. Click **Deploy**
6. **IMPORTANT**: Copy the **Web app URL** - save this somewhere safe
7. Click **Done**

### Step 2: Test the Web App

1. Open the Web app URL in a new browser tab
2. You should see the Equipment Assignment System interface
3. The inventory status should display (may show mock data initially)

### Step 3: Update Spreadsheet Links

1. Go back to the web app
2. At the bottom, there are three links: "View Employee Equipment", "View Inventory", "View Transaction Log"
3. In your `index.html` file, find the footer section
4. Replace `YOUR_SHEET_ID` in the three URLs with your actual Spreadsheet ID:
   ```html
   <a href="https://docs.google.com/spreadsheets/d/YOUR_ACTUAL_SPREADSHEET_ID/edit" target="_blank">View Employee Equipment</a>
   ```
5. Save and redeploy the web app

---

## Phase 4: Testing and Validation

### Test 1: Form-Based Assignment

1. Open the web app
2. Fill in employee information:
   - First Name: John
   - Last Name: Smith
   - Rank: Officer
   - City: Springfield
3. Assign equipment:
   - Shirt: Size L, Quantity 2
   - Jacket: Size L, Quantity 1
4. Click **Assign Equipment**
5. Verify success message
6. Open the Employee Equipment sheet - verify the new row
7. Open the Equipment Rollup sheet - verify "Assigned" counts increased
8. Open the Transactions Log - verify transaction was logged

### Test 2: Natural Language Command

1. In the web app, scroll to "Natural Language Commands"
2. Enter: "Give Officer Jane Doe one medium sweater"
3. Click **Execute Command**
4. Verify the command is parsed correctly (view the "Interpreted As" preview)
5. Check all three sheets for updates

### Test 3: Gun Assignment

1. Assign a firearm to an employee
2. Verify the employee row is highlighted in red in the Employee Equipment sheet
3. Verify the serial number is recorded

### Test 4: Inventory Check

1. Try to assign more items than available
2. Verify you get an error message about insufficient inventory
3. Verify no changes were made to the sheets

---

## Phase 5: Security Configuration

### Step 1: Set Sheet Permissions

1. Open your spreadsheet
2. Click **Share** (top right)
3. Set permissions:
   - **For viewing only**: Share with "Anyone with the link" as Viewer
   - **For editing**: Add specific authorized users as Editors
4. Click **Done**

### Step 2: Protect Critical Columns

1. In Employee Equipment sheet:
   - Select column O (Last Modified)
   - Right-click > **Protect range**
   - Check "Restrict who can edit this range"
   - Only allow yourself to edit
   - Repeat for column P (Modified By)

2. In Equipment Rollup sheet:
   - Protect columns E (Available), G (Below Threshold), H (Last Updated)

3. In Transactions Log:
   - Protect column A (Timestamp), column L (Performed By)

### Step 3: Set Web App Access Control

If you need to restrict access to the web app:

1. Go to Apps Script editor
2. Click **Deploy** > **Manage deployments**
3. Click the edit icon (pencil) on your deployment
4. Change **Who has access** to:
   - **Only myself** - For testing
   - **Anyone within [Your Organization]** - For internal use
   - **Anyone with the link** - For broader access
5. Click **Deploy**

---

## Phase 6: User Training

### For End Users

Share the following with users who will use the system:

1. **Web App URL**: Give them the deployment URL
2. **Quick Start Guide**: Show them:
   - How to fill out the form
   - How to use natural language commands
   - What to do if they get errors

### For Administrators

Train admins on:

1. **Viewing the sheets**: How to access and read the three sheets
2. **Manual adjustments**: How to manually update inventory counts
3. **Transaction review**: How to audit the transaction log
4. **Reconciliation**: Run the `reconcileInventory()` function monthly

---

## Phase 7: Maintenance Setup

### Set Up Automated Reports (Optional)

Create a time-based trigger to email low stock alerts:

1. In Apps Script editor, click the clock icon (Triggers)
2. Click **Add Trigger**
3. Choose:
   - Function: `sendLowStockAlert` (you'll need to create this)
   - Event source: Time-driven
   - Type: Day timer
   - Time of day: 8am to 9am
4. Click **Save**

Example low stock alert function:

```javascript
function sendLowStockAlert() {
  const lowStock = getLowStockItems();

  if (lowStock.length > 0) {
    const message = 'Low Stock Alert:\n\n' +
      lowStock.map(item => `${item.type} (${item.size}): ${item.available} available`).join('\n');

    MailApp.sendEmail({
      to: 'admin@yourdomain.com',
      subject: 'Equipment Low Stock Alert',
      body: message
    });
  }
}
```

### Set Up Backup (Recommended)

1. Go to your spreadsheet
2. Click **File** > **Version history** > **See version history**
3. Google automatically saves versions
4. Alternatively, set up automatic exports using Google Takeout

---

## Troubleshooting

### Issue: "Authorization Required" Error

**Solution**:
1. Open Apps Script editor
2. Run any function manually
3. Complete the authorization flow again
4. Redeploy the web app

### Issue: Web App Shows Old Version

**Solution**:
1. Go to **Deploy** > **Manage deployments**
2. Click the edit icon
3. Click **New version** in the version dropdown
4. Click **Deploy**
5. Share the new URL or update bookmarks

### Issue: Formulas Not Calculating

**Solution**:
1. Check that formulas are entered correctly (with `=` sign)
2. Verify cell references match your data rows
3. Try clicking a cell with formula and pressing Enter

### Issue: Inventory Counts Don't Match

**Solution**:
1. In Apps Script, run the `reconcileInventory()` function
2. Review the discrepancies report
3. Manually correct the Equipment Rollup sheet if needed

### Issue: Natural Language Parser Not Working

**Solution**:
1. Check command format matches examples
2. Ensure rank is included (Officer, Sergeant, etc.)
3. Include size for clothing items
4. For complex commands, consider upgrading to LLM-based parser (see NaturalLanguageParser.gs)

---

## Post-Deployment Checklist

- [ ] All three sheets created and formatted
- [ ] Initial inventory data populated
- [ ] All Apps Script files uploaded and configured
- [ ] Spreadsheet ID updated in Code.gs
- [ ] `initializeSheets()` function executed successfully
- [ ] Web app deployed and URL saved
- [ ] Spreadsheet links in footer updated
- [ ] All test scenarios passed
- [ ] Sheet permissions configured
- [ ] Critical columns protected
- [ ] Web app access control set
- [ ] Users trained on system
- [ ] Admin procedures documented
- [ ] Backup strategy in place

---

## Support and Maintenance

### Regular Maintenance Tasks

**Daily**:
- Review transaction log for anomalies

**Weekly**:
- Check inventory levels
- Review low stock items

**Monthly**:
- Run inventory reconciliation
- Archive old transactions (>90 days)
- Review and adjust reorder points

### Getting Help

For issues with:
- **Google Sheets**: Check Google Workspace Help Center
- **Apps Script**: Review [Apps Script documentation](https://developers.google.com/apps-script)
- **This System**: Review the architecture and code comments

### Updating the System

To make changes:
1. Edit the code in Apps Script editor
2. Save your changes
3. Deploy as new version
4. Test thoroughly before sharing new URL

---

## Next Steps

Once deployed, consider:
1. **Upgrading to LLM Parser**: For better natural language understanding
2. **Adding Dashboards**: Create Google Data Studio dashboards
3. **Implementing Notifications**: Email alerts for critical events
4. **Adding Mobile Support**: Optimize UI for mobile devices
5. **Integrating with Other Systems**: Connect to HR or inventory systems

See `EXTENSION_GUIDE.md` for detailed instructions on extending the system.
