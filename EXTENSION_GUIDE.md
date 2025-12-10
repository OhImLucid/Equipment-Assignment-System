# Equipment Assignment System - Extension and Scaling Guide

This guide provides detailed instructions for extending functionality and scaling the Equipment Assignment System as your needs grow.

---

## Table of Contents

1. [Adding New Equipment Types](#1-adding-new-equipment-types)
2. [Upgrading to LLM-Based Parser](#2-upgrading-to-llm-based-parser)
3. [Adding Dashboard and Reporting](#3-adding-dashboard-and-reporting)
4. [Implementing Email Notifications](#4-implementing-email-notifications)
5. [Adding User Authentication](#5-adding-user-authentication)
6. [Mobile Optimization](#6-mobile-optimization)
7. [Scaling to Larger Datasets](#7-scaling-to-larger-datasets)
8. [Integrating with External Systems](#8-integrating-with-external-systems)
9. [Adding Advanced Features](#9-adding-advanced-features)
10. [Performance Optimization](#10-performance-optimization)

---

## 1. Adding New Equipment Types

### Scenario
You need to add new equipment types beyond shirts, sweaters, jackets, windbreakers, and guns.

### Steps

#### Step 1: Update Equipment Rollup Sheet

1. Add rows for new equipment type with all sizes:
```
Equipment Type, Size, Total Qty, Assigned, (formula), Reorder Point, (formula), Date
Vest, XS, 50, 0, =C2-D2, 15, =IF(E2<F2,TRUE,FALSE), [date]
Vest, S, 75, 0, =C3-D3, 20, =IF(E3<F3,TRUE,FALSE), [date]
... (repeat for all sizes)
```

#### Step 2: Update Employee Equipment Sheet

1. Add new columns for the equipment type:
   - Column Q: Vest Size
   - Column R: Vest Quantity

2. Update data validation for size column (List: XS, S, M, L, XL, 2XL, 3XL)

#### Step 3: Update Backend Code

In `EmployeeService.gs`, update the `columnMap`:

```javascript
function assignSingleItem(sheet, row, item) {
  const columnMap = {
    'Shirt': { sizeCol: 5, qtyCol: 6 },
    'Sweater': { sizeCol: 7, qtyCol: 8 },
    'Jacket': { sizeCol: 9, qtyCol: 10 },
    'Windbreaker': { sizeCol: 11, qtyCol: 12 },
    'Vest': { sizeCol: 17, qtyCol: 18 },  // NEW
    'Gun': { assignedCol: 13, serialCol: 14 }
  };
  // ... rest of function
}
```

Do the same in `removeSingleItem()`.

#### Step 4: Update Frontend

In `index.html`, add new equipment row:

```html
<!-- Vests -->
<div class="equipment-row">
    <label>Vests</label>
    <div class="equipment-controls">
        <select id="vestSize" name="vestSize">
            <option value="">Size...</option>
            <option value="XS">XS</option>
            <option value="S">S</option>
            <option value="M">M</option>
            <option value="L">L</option>
            <option value="XL">XL</option>
            <option value="2XL">2XL</option>
            <option value="3XL">3XL</option>
        </select>
        <input type="number" id="vestQty" name="vestQty" min="0" max="10" value="0" placeholder="Qty">
    </div>
</div>
```

In `app.js`, update `getFormData()`:

```javascript
const equipmentFields = [
    { type: 'Shirt', sizeId: 'shirtSize', qtyId: 'shirtQty' },
    { type: 'Sweater', sizeId: 'sweaterSize', qtyId: 'sweaterQty' },
    { type: 'Jacket', sizeId: 'jacketSize', qtyId: 'jacketQty' },
    { type: 'Windbreaker', sizeId: 'windbreakerSize', qtyId: 'windbreakerQty' },
    { type: 'Vest', sizeId: 'vestSize', qtyId: 'vestQty' }  // NEW
];
```

#### Step 5: Update Natural Language Parser

In `NaturalLanguageParser.gs`, add vest extraction:

```javascript
function extractEquipmentItems(text) {
  const equipment = [];

  // ... existing extractions ...

  // Extract vests
  const vests = extractClothingItem(text, ['vest', 'vests']);
  if (vests) equipment.push(...vests);

  return equipment;
}
```

---

## 2. Upgrading to LLM-Based Parser

### Why Upgrade?

The regex-based parser works for simple commands but has limitations:
- Strict format requirements
- Can't handle complex sentences
- Limited synonym recognition
- No context understanding

LLM-based parsing provides:
- Natural conversation understanding
- Handles typos and variations
- Understands context and intent
- Supports complex multi-step commands

### Option A: OpenAI GPT Integration

#### Step 1: Get API Key

1. Go to [platform.openai.com](https://platform.openai.com)
2. Create account or sign in
3. Go to API Keys section
4. Create new API key
5. Copy and save it securely

#### Step 2: Store API Key

1. Open Apps Script editor
2. Click Settings (gear icon)
3. Add Script Property:
   - Property: `OPENAI_API_KEY`
   - Value: [your key]

#### Step 3: Implement Parser

Replace `parseNaturalLanguageCommand()` in `NaturalLanguageParser.gs`:

```javascript
function parseNaturalLanguageCommand(commandText) {
  const API_KEY = PropertiesService.getScriptProperties().getProperty('OPENAI_API_KEY');

  if (!API_KEY) {
    Logger.log('No API key found, using regex parser');
    return parseWithRegex(commandText); // Your existing function
  }

  try {
    const prompt = `Extract structured data from this equipment assignment command.

Command: "${commandText}"

Return ONLY valid JSON with this structure (no markdown, no explanation):
{
  "firstName": "string",
  "lastName": "string",
  "rank": "string",
  "city": "string or Unknown",
  "equipment": [
    {
      "type": "Shirt|Sweater|Jacket|Windbreaker|Gun",
      "size": "XS|S|M|L|XL|2XL|3XL|N/A",
      "quantity": number,
      "serialNumber": "string (only for guns)"
    }
  ]
}`;

    const response = UrlFetchApp.fetch('https://api.openai.com/v1/chat/completions', {
      method: 'post',
      headers: {
        'Authorization': 'Bearer ' + API_KEY,
        'Content-Type': 'application/json'
      },
      payload: JSON.stringify({
        model: 'gpt-3.5-turbo',
        messages: [
          {
            role: 'system',
            content: 'You are a data extraction assistant. Always respond with valid JSON only, no markdown formatting.'
          },
          {
            role: 'user',
            content: prompt
          }
        ],
        temperature: 0.1,
        max_tokens: 500
      }),
      muteHttpExceptions: true
    });

    const result = JSON.parse(response.getContentText());

    if (result.error) {
      Logger.log('OpenAI API error: ' + JSON.stringify(result.error));
      return parseWithRegex(commandText); // Fallback
    }

    const content = result.choices[0].message.content;

    // Remove markdown code blocks if present
    const jsonText = content.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim();

    const extractedData = JSON.parse(jsonText);

    return {
      success: true,
      data: extractedData
    };

  } catch (error) {
    Logger.log('Error with LLM parsing: ' + error.toString());
    return parseWithRegex(commandText); // Fallback to regex
  }
}

// Rename your existing function
function parseWithRegex(commandText) {
  // Your existing parseNaturalLanguageCommand code
}
```

#### Step 4: Test

Test with complex commands:
- "Could you please give officer smith (first name john) a jacket? Make it large. Also he needs a gun, serial SN12345"
- "Jane Doe is a sergeant and she's in Springfield. Get her 2 medium shirts"

### Option B: Google Gemini Integration

Cheaper alternative to OpenAI:

```javascript
function parseNaturalLanguageCommand(commandText) {
  const API_KEY = PropertiesService.getScriptProperties().getProperty('GEMINI_API_KEY');

  if (!API_KEY) {
    return parseWithRegex(commandText);
  }

  try {
    const prompt = `Extract structured employee equipment assignment data from: "${commandText}".
Return ONLY JSON: {firstName, lastName, rank, city, equipment:[{type, size, quantity, serialNumber}]}`;

    const response = UrlFetchApp.fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-pro:generateContent?key=${API_KEY}`,
      {
        method: 'post',
        contentType: 'application/json',
        payload: JSON.stringify({
          contents: [{
            parts: [{ text: prompt }]
          }],
          generationConfig: {
            temperature: 0.1,
            maxOutputTokens: 500
          }
        }),
        muteHttpExceptions: true
      }
    );

    const result = JSON.parse(response.getContentText());
    const text = result.candidates[0].content.parts[0].text;

    // Extract JSON from response
    const jsonMatch = text.match(/\{[\s\S]*\}/);
    const extractedData = JSON.parse(jsonMatch[0]);

    return {
      success: true,
      data: extractedData
    };

  } catch (error) {
    Logger.log('Error with Gemini parsing: ' + error.toString());
    return parseWithRegex(commandText);
  }
}
```

#### Cost Comparison

**OpenAI GPT-3.5 Turbo**:
- $0.0005 per 1K tokens input
- $0.0015 per 1K tokens output
- Average command: ~$0.0003

**Google Gemini Pro**:
- Free tier: 60 requests/minute
- Paid: $0.00025 per 1K characters
- Average command: ~$0.0001

---

## 3. Adding Dashboard and Reporting

### Google Data Studio Integration

#### Step 1: Connect Data Studio to Sheets

1. Go to [datastudio.google.com](https://datastudio.google.com)
2. Click **Create** > **Data Source**
3. Select **Google Sheets**
4. Choose your Equipment Management spreadsheet
5. Select the sheet to visualize
6. Click **Connect**

#### Step 2: Create Dashboard

Create pages for:
- **Overview**: Key metrics, total assignments, inventory levels
- **Employee View**: List of all employees and their equipment
- **Inventory View**: Stock levels, low stock alerts
- **Audit**: Recent transactions, gun assignments

#### Step 3: Add Charts

**Inventory Status Chart**:
- Type: Bar chart
- Dimension: Item Type + Size
- Metric: Available
- Sort: Ascending (shows low stock first)

**Assignment Timeline**:
- Type: Time series
- Dimension: Timestamp (from Transactions Log)
- Metric: Count of transactions
- Breakout dimension: Action Type

**Employee Equipment Distribution**:
- Type: Pie chart
- Dimension: Rank
- Metric: Count of employees

### Custom Reporting Functions

Add to `Code.gs`:

```javascript
/**
 * Generate a summary report
 */
function generateSummaryReport() {
  const inventoryStats = getInventoryStats();
  const transactionStats = getTransactionStats();
  const lowStockItems = getLowStockItems();

  const report = `
EQUIPMENT MANAGEMENT SYSTEM - SUMMARY REPORT
Generated: ${new Date()}

=== INVENTORY ===
Total Items: ${inventoryStats.totalItems}
Total Assigned: ${inventoryStats.totalAssigned}
Total Available: ${inventoryStats.totalAvailable}
Utilization Rate: ${inventoryStats.utilizationRate}

Items Below Reorder Point: ${inventoryStats.itemsBelowThreshold}
Items Out of Stock: ${inventoryStats.itemsOutOfStock}

=== TRANSACTIONS ===
Total Transactions: ${transactionStats.totalTransactions}
Assignments: ${transactionStats.assignmentCount}
Unassignments: ${transactionStats.unassignmentCount}
New Employees: ${transactionStats.newEmployeeCount}
Gun Transactions: ${transactionStats.gunTransactionCount}

=== LOW STOCK ALERTS ===
${lowStockItems.map(item => `${item.type} (${item.size}): ${item.available} available (reorder at ${item.reorderPoint})`).join('\n')}
`;

  return report;
}

/**
 * Email summary report to admins
 */
function emailSummaryReport() {
  const report = generateSummaryReport();

  MailApp.sendEmail({
    to: 'admin@yourdomain.com',
    subject: 'Equipment System Summary Report - ' + new Date().toLocaleDateString(),
    body: report
  });
}
```

Set up a weekly trigger to run `emailSummaryReport()`.

---

## 4. Implementing Email Notifications

### Low Stock Alerts

Add to `Code.gs`:

```javascript
function sendLowStockAlerts() {
  const lowStockItems = getLowStockItems();

  if (lowStockItems.length === 0) {
    Logger.log('No low stock items');
    return;
  }

  const itemsList = lowStockItems.map(item =>
    `• ${item.type} (${item.size}): ${item.available} available (reorder at ${item.reorderPoint})`
  ).join('\n');

  const emailBody = `
The following items are below their reorder point:

${itemsList}

Please review and reorder as necessary.

View inventory: ${SpreadsheetApp.openById(CONFIG.SPREADSHEET_ID).getUrl()}
`;

  MailApp.sendEmail({
    to: 'inventory@yourdomain.com',
    subject: '⚠️ Low Stock Alert - Equipment Management',
    body: emailBody
  });

  Logger.log('Low stock alert sent for ' + lowStockItems.length + ' items');
}
```

### Gun Assignment Notifications

Add to `TransactionLogger.gs`:

```javascript
function logTransaction(transaction) {
  // ... existing code ...

  // Send notification for gun assignments
  if (transaction.equipment && transaction.equipment.some(item => item.type === 'Gun')) {
    sendGunAssignmentNotification(transaction);
  }
}

function sendGunAssignmentNotification(transaction) {
  const gunItem = transaction.equipment.find(item => item.type === 'Gun');

  const emailBody = `
Firearm Assignment Record

Employee: ${transaction.employeeName}
Rank: ${transaction.rank}
Serial Number: ${gunItem.serialNumber}
Assigned By: ${transaction.performedBy}
Date/Time: ${new Date()}

This is an automated notification for audit purposes.
`;

  MailApp.sendEmail({
    to: 'security@yourdomain.com,admin@yourdomain.com',
    subject: '🔫 Firearm Assignment Notification',
    body: emailBody
  });
}
```

### Set Up Triggers

1. In Apps Script editor, click the clock icon (Triggers)
2. Add trigger for `sendLowStockAlerts`:
   - Function: `sendLowStockAlerts`
   - Event source: Time-driven
   - Type: Day timer
   - Time: 8am to 9am
3. Click Save

---

## 5. Adding User Authentication

### Basic Role-Based Access Control

Add to `Code.gs`:

```javascript
// Define user roles
const USER_ROLES = {
  ADMIN: [
    'admin1@yourdomain.com',
    'admin2@yourdomain.com'
  ],
  SUPERVISOR: [
    'supervisor1@yourdomain.com',
    'supervisor2@yourdomain.com'
  ],
  USER: [
    'user1@yourdomain.com',
    'user2@yourdomain.com'
  ]
};

/**
 * Check if user has required role
 */
function requireRole(requiredRole) {
  const userEmail = Session.getActiveUser().getEmail();

  const hasRole = USER_ROLES[requiredRole].includes(userEmail) ||
                  USER_ROLES.ADMIN.includes(userEmail); // Admins have all permissions

  if (!hasRole) {
    throw new Error(`Access denied. Required role: ${requiredRole}`);
  }

  return true;
}

/**
 * Get current user's role
 */
function getCurrentUserRole() {
  const userEmail = Session.getActiveUser().getEmail();

  for (const [role, emails] of Object.entries(USER_ROLES)) {
    if (emails.includes(userEmail)) {
      return role;
    }
  }

  return 'GUEST';
}

/**
 * Protected function example
 */
function removeEquipmentFromEmployeeProtected(firstName, lastName, equipmentList) {
  requireRole('SUPERVISOR');
  return removeEquipmentFromEmployee(firstName, lastName, equipmentList);
}
```

Update frontend to show/hide features based on role:

```javascript
// In app.js
async function initializeApp() {
  setupEventListeners();
  setupGunCheckboxToggle();

  // Get user role
  const userRole = await callBackendFunction('getCurrentUserRole');

  // Hide admin features for non-admins
  if (userRole !== 'ADMIN') {
    document.getElementById('adminPanel').style.display = 'none';
  }

  loadInventoryStatus();
}
```

---

## 6. Mobile Optimization

### Step 1: Update Viewport Settings

Already done in `index.html`, but verify:

```html
<meta name="viewport" content="width=device-width, initial-scale=1.0">
```

### Step 2: Add Mobile-Specific Styles

Add to `styles.css`:

```css
/* Mobile-optimized form */
@media (max-width: 480px) {
    .container {
        padding: 10px;
    }

    header h1 {
        font-size: 1.5rem;
    }

    .panel {
        padding: 15px;
    }

    .equipment-row {
        flex-direction: column;
    }

    .equipment-controls {
        flex-direction: column;
        width: 100%;
    }

    .equipment-controls select,
    .equipment-controls input {
        width: 100%;
        max-width: none;
    }

    .btn {
        width: 100%;
        justify-content: center;
    }
}
```

### Step 3: Add Touch-Friendly Interactions

```javascript
// Add to app.js
function makeTouchFriendly() {
  // Increase touch target sizes
  const buttons = document.querySelectorAll('.btn');
  buttons.forEach(btn => {
    btn.style.minHeight = '44px'; // Apple's recommended minimum
  });

  // Add haptic feedback (if supported)
  document.addEventListener('touchstart', function(e) {
    if (e.target.tagName === 'BUTTON' && navigator.vibrate) {
      navigator.vibrate(10);
    }
  });
}

// Call in initializeApp()
```

### Step 4: Progressive Web App (PWA)

Create `manifest.json`:

```json
{
  "name": "Equipment Assignment System",
  "short_name": "Equipment",
  "description": "Manage employee equipment assignments",
  "start_url": "/",
  "display": "standalone",
  "background_color": "#f8f9fa",
  "theme_color": "#1a73e8",
  "icons": [
    {
      "src": "/icon-192.png",
      "sizes": "192x192",
      "type": "image/png"
    },
    {
      "src": "/icon-512.png",
      "sizes": "512x512",
      "type": "image/png"
    }
  ]
}
```

Add to `index.html`:

```html
<link rel="manifest" href="manifest.json">
```

---

## 7. Scaling to Larger Datasets

### When to Scale

Consider scaling when:
- More than 5,000 employees
- More than 100 transactions per day
- Experiencing slow load times
- Need complex querying capabilities

### Migration Path

#### Option A: Keep Google Sheets, Optimize

**Implement Caching**:

```javascript
// Add to Code.gs
const cache = CacheService.getScriptCache();

function getInventorySummaryCached() {
  const cached = cache.get('inventory_summary');

  if (cached) {
    return JSON.parse(cached);
  }

  const inventory = getInventorySummary();
  cache.put('inventory_summary', JSON.stringify(inventory), 300); // 5 minutes

  return inventory;
}
```

**Use Named Ranges**:

Instead of `getDataRange()`, use named ranges for faster access.

**Implement Pagination**:

```javascript
function getEmployeesPaginated(page = 1, pageSize = 50) {
  const sheet = getSheet(CONFIG.SHEETS.EMPLOYEE_EQUIPMENT);
  const startRow = 2 + ((page - 1) * pageSize);
  const data = sheet.getRange(startRow, 1, pageSize, 16).getValues();

  return data.filter(row => row[0]); // Filter empty rows
}
```

#### Option B: Migrate to Cloud SQL

For 10,000+ employees, consider Google Cloud SQL:

**Database Schema**:

```sql
CREATE TABLE employees (
  id INT AUTO_INCREMENT PRIMARY KEY,
  first_name VARCHAR(100),
  last_name VARCHAR(100),
  rank VARCHAR(50),
  city VARCHAR(100),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  modified_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

CREATE TABLE equipment_assignments (
  id INT AUTO_INCREMENT PRIMARY KEY,
  employee_id INT,
  equipment_type VARCHAR(50),
  size VARCHAR(10),
  quantity INT,
  serial_number VARCHAR(100),
  assigned_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (employee_id) REFERENCES employees(id)
);

CREATE TABLE inventory (
  id INT AUTO_INCREMENT PRIMARY KEY,
  item_type VARCHAR(50),
  size VARCHAR(10),
  total_quantity INT,
  assigned INT DEFAULT 0,
  reorder_point INT,
  UNIQUE KEY (item_type, size)
);
```

**Apps Script Connection**:

```javascript
function connectToCloudSQL() {
  const conn = Jdbc.getConnection(
    'jdbc:mysql://CLOUD_SQL_IP:3306/equipment_db',
    'username',
    'password'
  );

  return conn;
}

function queryDatabase(sql, params = []) {
  const conn = connectToCloudSQL();
  const stmt = conn.prepareStatement(sql);

  params.forEach((param, index) => {
    stmt.setString(index + 1, param);
  });

  const results = stmt.executeQuery();
  const data = [];

  while (results.next()) {
    // Process results
  }

  results.close();
  stmt.close();
  conn.close();

  return data;
}
```

#### Option C: Migrate to Firebase/Firestore

Best for real-time updates and mobile apps:

```javascript
// Use Firebase REST API from Apps Script
function writeToFirestore(collection, docId, data) {
  const projectId = 'your-project-id';
  const url = `https://firestore.googleapis.com/v1/projects/${projectId}/databases/(default)/documents/${collection}/${docId}`;

  UrlFetchApp.fetch(url, {
    method: 'patch',
    headers: {
      'Authorization': 'Bearer ' + ScriptApp.getOAuthToken(),
      'Content-Type': 'application/json'
    },
    payload: JSON.stringify({
      fields: convertToFirestoreFormat(data)
    })
  });
}
```

---

## 8. Integrating with External Systems

### HR System Integration

#### Import Employees from HR System

```javascript
function importFromHRSystem() {
  const hrApiUrl = 'https://hr-system.company.com/api/employees';
  const apiKey = PropertiesService.getScriptProperties().getProperty('HR_API_KEY');

  const response = UrlFetchApp.fetch(hrApiUrl, {
    headers: {
      'Authorization': 'Bearer ' + apiKey
    }
  });

  const employees = JSON.parse(response.getContentText());

  employees.forEach(emp => {
    const existingEmployee = findEmployee(emp.firstName, emp.lastName);

    if (!existingEmployee.success) {
      // Create new employee
      createNewEmployee({
        firstName: emp.firstName,
        lastName: emp.lastName,
        rank: emp.jobTitle,
        city: emp.location
      });
    }
  });
}
```

### Barcode Scanner Integration

For scanning equipment serial numbers:

```html
<!-- Add to index.html -->
<div class="barcode-scanner">
    <button onclick="scanBarcode()">📷 Scan Serial Number</button>
    <input type="text" id="scannedSerial" readonly>
</div>
```

```javascript
// Add to app.js
function scanBarcode() {
  // Use QuaggaJS or similar library
  // Or integrate with mobile device camera

  // For simplicity, this example uses manual entry
  const serial = prompt('Enter scanned serial number:');
  if (serial) {
    document.getElementById('gunSerial').value = serial;
  }
}
```

---

## 9. Adding Advanced Features

### Feature: Equipment Return/Check-in

```javascript
function returnEquipment(firstName, lastName, equipmentList) {
  requireRole('USER');

  return removeEquipmentFromEmployee(firstName, lastName, equipmentList);
}
```

Add return form to UI.

### Feature: Equipment Transfer Between Employees

```javascript
function transferEquipment(fromFirstName, fromLastName, toFirstName, toLastName, equipmentList) {
  requireRole('SUPERVISOR');

  // Remove from first employee
  const removeResult = removeEquipmentFromEmployee(fromFirstName, fromLastName, equipmentList);

  if (!removeResult.success) {
    return removeResult;
  }

  // Assign to second employee
  const assignResult = assignEquipmentToEmployee({
    firstName: toFirstName,
    lastName: toLastName,
    rank: 'N/A', // Lookup from existing record
    city: 'N/A',
    equipment: equipmentList
  });

  return assignResult;
}
```

### Feature: Bulk Import

```javascript
function bulkImportFromCSV(csvData) {
  const lines = csvData.split('\n');
  const results = { success: 0, failed: 0, errors: [] };

  lines.forEach((line, index) => {
    if (index === 0) return; // Skip header

    try {
      const [firstName, lastName, rank, city, ...equipment] = line.split(',');

      assignEquipmentToEmployee({
        firstName,
        lastName,
        rank,
        city,
        equipment: parseEquipmentFromCSV(equipment)
      });

      results.success++;
    } catch (error) {
      results.failed++;
      results.errors.push(`Line ${index + 1}: ${error.message}`);
    }
  });

  return results;
}
```

---

## 10. Performance Optimization

### Batch Operations

Instead of multiple individual calls:

```javascript
// ❌ Slow
employees.forEach(emp => {
  assignEquipmentToEmployee(emp);
});

// ✅ Fast
function batchAssignEquipment(employees) {
  const sheet = getSheet(CONFIG.SHEETS.EMPLOYEE_EQUIPMENT);

  const rows = employees.map(emp => [
    emp.firstName,
    emp.lastName,
    emp.rank,
    emp.city,
    // ... all columns
  ]);

  sheet.getRange(sheet.getLastRow() + 1, 1, rows.length, rows[0].length)
    .setValues(rows);
}
```

### Async Loading

Load data asynchronously in the frontend:

```javascript
async function initializeApp() {
  setupEventListeners();

  // Load inventory in background
  loadInventoryStatus();

  // Load other data without blocking
  Promise.all([
    loadRecentTransactions(),
    loadLowStockItems(),
    loadUserProfile()
  ]).then(() => {
    console.log('All data loaded');
  });
}
```

### Database Indexing (for Cloud SQL migration)

```sql
CREATE INDEX idx_employee_name ON employees(last_name, first_name);
CREATE INDEX idx_equipment_employee ON equipment_assignments(employee_id);
CREATE INDEX idx_transaction_date ON transactions(timestamp DESC);
```

---

## Summary

This guide covered:

1. **Adding equipment types** - Extend the system with new items
2. **LLM integration** - Upgrade natural language parsing
3. **Dashboards** - Create visual reports with Data Studio
4. **Notifications** - Email alerts for important events
5. **Authentication** - Role-based access control
6. **Mobile** - Optimize for mobile devices
7. **Scaling** - Handle larger datasets
8. **Integrations** - Connect with external systems
9. **Advanced features** - Returns, transfers, bulk operations
10. **Performance** - Optimize for speed

Choose extensions based on your needs and implement them incrementally. Test thoroughly after each addition.

For questions or assistance, review the code comments or consult Google Apps Script documentation.
