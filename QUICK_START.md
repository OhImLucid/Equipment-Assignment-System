# Quick Start Guide - Equipment Assignment System

Get up and running in 15 minutes!

## What You're Building

A web application that:
- Assigns equipment to employees via a clean web UI
- Tracks inventory automatically
- Logs every action for auditing
- Handles firearms with special security
- Supports natural language commands

## 5-Minute Setup

### Step 1: Create Spreadsheet (2 minutes)

1. Go to [sheets.google.com](https://sheets.google.com)
2. Create new spreadsheet: "Equipment Management System"
3. Copy the Spreadsheet ID from URL: `docs.google.com/spreadsheets/d/[THIS_IS_THE_ID]/edit`

### Step 2: Set Up Apps Script (5 minutes)

1. In spreadsheet: **Extensions** > **Apps Script**
2. Delete default code
3. Create these files and copy code:
   - `Code.gs`
   - `EmployeeService.gs`
   - `EquipmentService.gs`
   - `TransactionLogger.gs`
   - `NaturalLanguageParser.gs`
   - `index.html`
   - `styles.css`
   - `app.js`
   - `appsscript.json`

4. **IMPORTANT**: In `Code.gs`, update line 7:
   ```javascript
   SPREADSHEET_ID: 'YOUR_SPREADSHEET_ID_HERE', // Paste your ID here
   ```

### Step 3: Initialize (3 minutes)

1. In Apps Script editor, select function: `initializeSheets`
2. Click **Run** (▶️)
3. Click **Review Permissions**
4. Select your account
5. Click **Advanced** > **Go to [Unsafe]**
6. Click **Allow**

This creates all three sheets with proper formatting.

### Step 4: Deploy (2 minutes)

1. Click **Deploy** > **New deployment**
2. Select type: **Web app**
3. Settings:
   - Description: "Equipment System v1.0"
   - Execute as: **Me**
   - Who has access: **Anyone with the link**
4. Click **Deploy**
5. **Copy the Web App URL** - this is your app!

### Step 5: Test (3 minutes)

1. Open the Web App URL
2. Fill in the form:
   - First Name: John
   - Last Name: Smith
   - Rank: Officer
   - City: Springfield
   - Shirt: Size L, Qty 2
3. Click **Assign Equipment**
4. Check your spreadsheet - data is there!

## What's Included

### Files Created

**Backend (Apps Script):**
- `Code.gs` - Main API and initialization
- `EmployeeService.gs` - Employee management
- `EquipmentService.gs` - Inventory management
- `TransactionLogger.gs` - Audit logging
- `NaturalLanguageParser.gs` - NL command parser

**Frontend (HTML):**
- `index.html` - User interface
- `styles.css` - Styling
- `app.js` - Frontend logic

**Configuration:**
- `appsscript.json` - Apps Script settings

**Documentation:**
- `README.md` - Main overview
- `ARCHITECTURE.md` - System design
- `DEPLOYMENT.md` - Full deployment guide
- `SHEET_SCHEMAS.md` - Database structure
- `SECURITY.md` - Security practices
- `EXTENSION_GUIDE.md` - How to extend
- `PROJECT_STRUCTURE.md` - File organization
- `QUICK_START.md` - This file!

### Google Sheets Created

Three tabs automatically created:

1. **Employee Equipment**
   - Stores employee records
   - Tracks what equipment each person has
   - Auto-highlights gun assignments in red

2. **Equipment Rollup**
   - Inventory master list
   - Total quantities and available counts
   - Auto-calculates availability
   - Flags low stock items

3. **Transactions Log**
   - Complete audit trail
   - Every assignment logged
   - Timestamp and user tracking

## Using the System

### Method 1: Form-Based Assignment

1. Open web app
2. Fill in employee information
3. Select equipment and sizes
4. Check "Assign Firearm" if needed (enter serial number)
5. Click **Assign Equipment**

### Method 2: Natural Language Command

1. Open web app
2. Scroll to "Natural Language Commands"
3. Type: "Give Officer John Smith one large jacket"
4. Click **Execute Command**
5. System parses and executes

### Example Commands

```
"Give Officer John Smith one large jacket"
"Assign Sergeant Jane Doe 2 medium shirts and 1 firearm"
"Officer Mike Johnson needs XL windbreaker"
"Lieutenant Sarah Williams 3 small sweaters in Springfield"
```

## Next Steps

### Immediate (Before Going Live)

1. **Add Initial Inventory**
   - Go to Equipment Rollup sheet
   - Update quantities for your actual inventory
   - Set reorder points

2. **Update Footer Links**
   - In `index.html`, replace `YOUR_SHEET_ID` with your actual ID
   - Redeploy

3. **Set Permissions**
   - Share spreadsheet with authorized users
   - Set web app access level
   - Protect critical columns

### Short Term (First Week)

4. **Train Users**
   - Show them the web app
   - Demonstrate both form and NL commands
   - Explain what happens behind the scenes

5. **Test Thoroughly**
   - Assign equipment to test employees
   - Verify inventory counts
   - Check transaction log
   - Test error cases (insufficient inventory)

6. **Review Security**
   - Read [SECURITY.md](SECURITY.md)
   - Implement recommended practices
   - Set up access controls

### Long Term (First Month)

7. **Monitor and Optimize**
   - Review transaction logs daily
   - Check for low stock items
   - Gather user feedback
   - Adjust reorder points

8. **Consider Extensions**
   - Email notifications for low stock
   - LLM-based natural language parser
   - Dashboard with Data Studio
   - Mobile optimization

See [EXTENSION_GUIDE.md](EXTENSION_GUIDE.md) for details.

## Troubleshooting

### Can't Run initializeSheets()

**Problem**: Authorization error

**Solution**:
1. In Apps Script, click Run
2. Complete authorization flow
3. Allow all requested permissions

### Web App Shows Error

**Problem**: Spreadsheet ID not configured

**Solution**:
1. Copy your Spreadsheet ID from URL
2. Update `Code.gs` line 7
3. Save and redeploy

### Inventory Not Loading

**Problem**: No data in Equipment Rollup sheet

**Solution**:
1. Verify `initializeSheets()` ran successfully
2. Check Equipment Rollup sheet has data
3. Refresh web app

### Command Not Parsing

**Problem**: Natural language parser requires specific format

**Solution**:
- Include rank: "Officer", "Sergeant", etc.
- Use capitalized names: "John Smith"
- Include sizes: "large", "medium", "XL"
- Or upgrade to LLM parser (see EXTENSION_GUIDE.md)

## Cheat Sheet

### Important Functions (Run in Apps Script)

```javascript
initializeSheets()           // Set up all sheets (run once)
testConnection()            // Verify backend is working
getInventorySummary()       // View current inventory
getLowStockItems()          // Check what needs reordering
reconcileInventory()        // Verify counts match
testNaturalLanguageParser() // Test NL parser
```

### Important Files to Update

1. **Code.gs** - Line 7: Update SPREADSHEET_ID
2. **index.html** - Footer: Update Sheet URLs
3. **appsscript.json** - Update timezone if needed

### Keyboard Shortcuts (Web App)

- Tab: Navigate between fields
- Enter: Submit form (when in text input)
- Esc: Clear current field

## Support Resources

### Documentation

- **Full Guide**: [DEPLOYMENT.md](DEPLOYMENT.md)
- **Architecture**: [ARCHITECTURE.md](ARCHITECTURE.md)
- **Security**: [SECURITY.md](SECURITY.md)
- **Extensions**: [EXTENSION_GUIDE.md](EXTENSION_GUIDE.md)

### External Resources

- [Google Apps Script Docs](https://developers.google.com/apps-script)
- [Google Sheets Function List](https://support.google.com/docs/table/25273)

## Success Checklist

Before going live, verify:

- [ ] All three sheets created with proper headers
- [ ] Initial inventory data populated
- [ ] Spreadsheet ID updated in Code.gs
- [ ] initializeSheets() ran successfully
- [ ] Web app deployed and URL saved
- [ ] Test assignment completed successfully
- [ ] Inventory counts updated correctly
- [ ] Transaction logged properly
- [ ] Spreadsheet shared with appropriate users
- [ ] Web app access level set correctly
- [ ] Users trained on system
- [ ] Security best practices reviewed

## Common Use Cases

### New Employee Onboarding

1. Open web app
2. Enter employee info
3. Assign standard equipment package
4. System creates employee record
5. Inventory auto-updates

### Equipment Return

1. Find employee in Employee Equipment sheet
2. Manually reduce quantities
3. Update Equipment Rollup assigned counts
4. Or implement return function (see EXTENSION_GUIDE.md)

### Inventory Restock

1. Open Equipment Rollup sheet
2. Update Total Quantity for items received
3. Available count auto-calculates
4. Below Threshold flag updates automatically

### Audit Review

1. Open Transactions Log sheet
2. Filter by date range
3. Check Gun Involved column for firearm audits
4. Export to Excel for reporting

## Tips for Success

### Do's

✅ Start with test data before going live
✅ Train a few power users first
✅ Keep inventory counts accurate
✅ Review transaction log regularly
✅ Back up data monthly
✅ Document your specific procedures

### Don'ts

❌ Don't share web app URL publicly
❌ Don't delete transaction logs
❌ Don't manually edit formula columns
❌ Don't skip the authorization step
❌ Don't ignore low stock alerts
❌ Don't forget to protect critical columns

## Getting Help

If you need assistance:

1. Check [DEPLOYMENT.md](DEPLOYMENT.md) troubleshooting section
2. Review code comments for implementation details
3. Consult [SECURITY.md](SECURITY.md) for security questions
4. See [EXTENSION_GUIDE.md](EXTENSION_GUIDE.md) for customization

## What's Next?

You now have a fully functional equipment assignment system!

**Recommended progression:**

1. **Week 1**: Deploy and test with sample data
2. **Week 2**: Train users and go live with real data
3. **Month 1**: Monitor usage and gather feedback
4. **Month 2**: Implement email notifications
5. **Month 3**: Add dashboards and reporting
6. **Month 6**: Consider LLM parser upgrade

See [EXTENSION_GUIDE.md](EXTENSION_GUIDE.md) for implementation details.

---

**Congratulations!** You've deployed a professional equipment management system.

For the complete documentation, start with [README.md](README.md).
