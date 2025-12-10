# Setup Guide for Your Existing Database

This guide will integrate the Equipment Assignment System with your existing employee database in **5 simple steps**.

## Your Database

**Spreadsheet ID**: `1Y01goWr5xVuMV6t84_rGDnvB4XGoWmwOgy-pKqs4QaE`

**Current Employee Sheet**: Has columns for FIRST NAME, LAST NAME, RANK, CITY, equipment quantities (x2 format), sizes, RETURNED, and WEAPON.

## What You Need to Do

### Step 1: Create Equipment Rollup Sheet (5 minutes)

1. Open your spreadsheet: https://docs.google.com/spreadsheets/d/1Y01goWr5xVuMV6t84_rGDnvB4XGoWmwOgy-pKqs4QaE/edit
2. Click the **+** at the bottom to add a new sheet
3. Name it: **Equipment Rollup**
4. Copy this header row to Row 1:
   ```
   Item Type | Size | Total Quantity | Assigned | Available | Reorder Point | Below Threshold | Last Updated
   ```
5. Leave the rest empty for now - the script will populate it

### Step 2: Create Transactions Log Sheet (2 minutes)

1. Click the **+** to add another new sheet
2. Name it: **Transactions Log**
3. Copy this header row to Row 1:
   ```
   Timestamp | Action Type | Employee Name | Rank | Item Type | Size | Quantity | Gun Involved | Serial Number | Previous Quantity | New Quantity | Performed By | Notes
   ```
4. Leave the rest empty

### Step 3: Set Up Apps Script (5 minutes)

1. In your spreadsheet, click **Extensions** > **Apps Script**
2. Delete any existing code
3. Create these files and paste the code:

   **File: Code.gs**
   - Click **+** > **Script**
   - Name it `Code`
   - Copy content from `Code_Integrated.gs` (the integrated version)

   **File: EmployeeServiceAdapter.gs**
   - Create new script file
   - Copy content from `EmployeeServiceAdapter.gs`

   **File: EquipmentService.gs**
   - Create new script file
   - Copy content from `EquipmentService.gs`

   **File: TransactionLogger.gs**
   - Create new script file
   - Copy content from `TransactionLogger.gs`

   **File: NaturalLanguageParser.gs**
   - Create new script file
   - Copy content from `NaturalLanguageParser.gs`

   **File: index.html**
   - Click **+** > **HTML**
   - Name it `index`
   - Copy content from `index.html`

   **File: styles.css**
   - Create new HTML file
   - Name it `styles`
   - Copy content from `styles.css`

   **File: app.js**
   - Create new HTML file
   - Name it `app`
   - Copy content from `app.js`

   **File: appsscript.json**
   - In settings, enable "Show appsscript.json"
   - Replace content with `appsscript.json`

### Step 4: Initialize the Sheets (3 minutes)

1. In Apps Script editor, select function: **initializeNewSheets**
2. Click **Run** (▶️)
3. When prompted:
   - Click **Review Permissions**
   - Select your Google account
   - Click **Advanced** > **Go to [Unsafe]**
   - Click **Allow**

This will:
- Create inventory rows in Equipment Rollup (with your numeric shirt sizes: 14-20)
- Format the Transactions Log
- **Keep your existing employee data intact**

### Step 5: Deploy the Web App (2 minutes)

1. Click **Deploy** > **New deployment**
2. Click gear icon, select **Web app**
3. Settings:
   - Description: "Equipment System v1.0"
   - Execute as: **Me**
   - Who has access: **Anyone with the link** (or restrict as needed)
4. Click **Deploy**
5. **Copy the Web App URL**

### Step 6: Test It! (2 minutes)

1. Open the Web App URL
2. Try assigning equipment to an existing employee:
   - First Name: Iyana
   - Last Name: Hariston
   - Rank: Private (Supervisor)
   - City: COLUMBUS
   - Shirt: Size 15, Qty 2
3. Click **Assign Equipment**
4. Check your employee sheet - the SHIRT QUANTITY should now show "x4" (original x2 + new 2)

## What Gets Updated

When you assign equipment:

1. **Employee Sheet** (your existing sheet):
   - SHIRT QUANTITY changes (e.g., blank → "x2" or "x2" → "x4")
   - SHIRT SIZE updates if provided
   - WEAPON becomes TRUE if gun assigned
   - Row highlights red if gun assigned

2. **Equipment Rollup Sheet** (new):
   - "Assigned" column increases
   - "Available" auto-calculates (Total - Assigned)
   - "Below Threshold" flags if stock is low

3. **Transactions Log** (new):
   - New row added with timestamp, who did it, what was assigned

## Important Notes

### Quantity Format
Your system uses "x2" format. The adapter automatically converts:
- System input: 2 → Your sheet: "x2"
- Your sheet: "x2" → System reads: 2

### Shirt Sizes
Your shirts use numeric sizes (14, 15, 16, etc.). The system has been configured with these sizes in the Equipment Rollup sheet.

When assigning via web UI, use these sizes:
- 14 = Small shirt
- 15 = Medium shirt
- 16 = Large shirt
- 17 = XL shirt
- etc.

### Weapon/Gun Tracking
Your WEAPON column (boolean) is now tracked. When you assign a gun:
- WEAPON changes to TRUE
- Row highlights in red
- Serial number is logged in Transactions Log

**Note**: Your current schema doesn't have a serial number column. The serial number is only stored in the transaction log. If you want to track serial numbers directly in the employee sheet, you would need to add a column.

### Equipment Types
- **Shirt** → Your "SHIRT QUANTITY" and "SHIRT SIZE" columns
- **Sweater** → Your "SWEATER QUANTITY" and "SWEATER SIZE" columns
- **Windbreaker** → Your "WB QUANTITY" and "WINDBREAKER SIZE" columns
- **Jacket** or **Coat** → Your "COAT QUANTITY" and "COAT SIZE" columns
- **Gun** → Your "WEAPON" column

## Reconciling Inventory

If your inventory counts get out of sync, run this function:

1. In Apps Script, select function: **reconcileInventoryWithAdapter**
2. Click **Run**
3. Check the execution log for results
4. It will automatically fix any discrepancies

## Troubleshooting

### "Sheet not found: Equipment Rollup"
- Make sure you created the sheet with exact name "Equipment Rollup"
- Check spelling and capitalization

### "Sheet not found: Sheet1"
- Your employee sheet might have a different name
- In `Code_Integrated.gs`, change line 15:
  ```javascript
  EMPLOYEE_EQUIPMENT: 'Sheet1',  // Change to your actual sheet name
  ```

### Quantities not updating
- Run `reconcileInventoryWithAdapter()` to sync
- Check that Equipment Rollup sheet has inventory rows

### Web app shows old version
- Deploy as new version
- Clear browser cache
- Use new deployment URL

## Next Steps

Once everything is working:

1. **Train users** on the web interface
2. **Set initial inventory** quantities in Equipment Rollup sheet
3. **Review security** settings (see SECURITY.md)
4. **Set up email alerts** for low stock (see EXTENSION_GUIDE.md)
5. **Consider adding** a serial number column to employee sheet for gun tracking

## Support

If you need help:
- Review INTEGRATION_GUIDE.md for details on the adapter
- Check DEPLOYMENT.md for general deployment questions
- See SECURITY.md for security best practices
- Consult EXTENSION_GUIDE.md for adding features

## Summary

You now have:
- ✅ Web interface for equipment assignment
- ✅ Integration with your existing employee database
- ✅ Automatic inventory tracking
- ✅ Complete audit trail
- ✅ Quantity format conversion (x2 ↔ 2)
- ✅ Numeric shirt size support (14-20)
- ✅ Gun/weapon tracking
- ✅ Red highlighting for armed employees

**Your existing employee data is completely safe and unchanged!**
