/**
 * Equipment Assignment System - Main Entry Point
 * Google Apps Script Backend
 */

// CONFIGURATION - Update these with your actual Sheet IDs and names
const CONFIG = {
  SPREADSHEET_ID: 'YOUR_SPREADSHEET_ID_HERE', // Get from spreadsheet URL
  SHEETS: {
    EMPLOYEE_EQUIPMENT: 'Employee Equipment',
    EQUIPMENT_ROLLUP: 'Equipment Rollup',
    TRANSACTIONS_LOG: 'Transactions Log'
  },
  WEB_APP_TITLE: 'Equipment Assignment System'
};

/**
 * Serve the HTML web app interface
 */
function doGet(e) {
  const template = HtmlService.createTemplateFromFile('index');

  return HtmlService.createHtmlOutput(template.evaluate())
    .setTitle(CONFIG.WEB_APP_TITLE)
    .setXFrameOptionsMode(HtmlService.XFrameOptionsMode.ALLOWALL)
    .addMetaTag('viewport', 'width=device-width, initial-scale=1');
}

/**
 * Include external files (CSS, JS) in HTML
 */
function include(filename) {
  return HtmlService.createHtmlOutputFromFile(filename).getContent();
}

/**
 * Main API: Assign equipment to an employee
 *
 * @param {Object} data - Employee and equipment data
 * @returns {Object} Result object with success status and message
 */
function assignEquipmentToEmployee(data) {
  try {
    Logger.log('assignEquipmentToEmployee called with: ' + JSON.stringify(data));

    // Validate input
    const validation = validateEmployeeData(data);
    if (!validation.valid) {
      return { success: false, message: validation.message };
    }

    // Check inventory availability
    const inventoryCheck = checkInventoryAvailability(data.equipment);
    if (!inventoryCheck.available) {
      return {
        success: false,
        message: 'Insufficient inventory: ' + inventoryCheck.message
      };
    }

    // Find or create employee record
    const employee = findOrCreateEmployee(data);

    // Assign equipment
    const assignmentResult = assignEquipmentItems(employee, data.equipment);

    if (!assignmentResult.success) {
      return assignmentResult;
    }

    // Update inventory counts
    updateInventoryCounts(data.equipment, 'ASSIGN');

    // Log transaction
    logTransaction({
      actionType: 'ASSIGN',
      employeeName: data.firstName + ' ' + data.lastName,
      rank: data.rank,
      equipment: data.equipment,
      performedBy: Session.getActiveUser().getEmail()
    });

    return {
      success: true,
      message: 'Equipment successfully assigned to ' + data.firstName + ' ' + data.lastName
    };

  } catch (error) {
    Logger.log('Error in assignEquipmentToEmployee: ' + error.toString());
    return {
      success: false,
      message: 'System error: ' + error.message
    };
  }
}

/**
 * API: Process natural language command
 *
 * @param {string} commandText - Natural language command
 * @returns {Object} Result object
 */
function processNaturalLanguageCommand(commandText) {
  try {
    Logger.log('Processing NL command: ' + commandText);

    // Parse the command
    const parsedData = parseNaturalLanguageCommand(commandText);

    if (!parsedData.success) {
      return {
        success: false,
        message: 'Could not understand command: ' + parsedData.message,
        parsedData: null
      };
    }

    // Execute the assignment using parsed data
    const result = assignEquipmentToEmployee(parsedData.data);

    return {
      success: result.success,
      message: result.message,
      parsedData: parsedData.data
    };

  } catch (error) {
    Logger.log('Error in processNaturalLanguageCommand: ' + error.toString());
    return {
      success: false,
      message: 'Error processing command: ' + error.message
    };
  }
}

/**
 * API: Get inventory summary
 *
 * @returns {Array} Array of inventory items with availability
 */
function getInventorySummary() {
  try {
    const sheet = getSheet(CONFIG.SHEETS.EQUIPMENT_ROLLUP);
    const data = sheet.getDataRange().getValues();

    // Skip header row
    const inventory = [];
    for (let i = 1; i < data.length; i++) {
      const row = data[i];

      if (row[0]) { // If item type exists
        inventory.push({
          type: row[0],
          size: row[1],
          total: row[2],
          assigned: row[3],
          available: row[4],
          reorderPoint: row[5] || 0
        });
      }
    }

    return inventory;

  } catch (error) {
    Logger.log('Error in getInventorySummary: ' + error.toString());
    return [];
  }
}

/**
 * Validate employee data
 */
function validateEmployeeData(data) {
  if (!data.firstName || !data.lastName) {
    return { valid: false, message: 'First name and last name are required' };
  }

  if (!data.rank) {
    return { valid: false, message: 'Rank is required' };
  }

  if (!data.city) {
    return { valid: false, message: 'City is required' };
  }

  if (!data.equipment || data.equipment.length === 0) {
    return { valid: false, message: 'At least one equipment item is required' };
  }

  // Validate gun serial number if gun is assigned
  const gunItem = data.equipment.find(item => item.type === 'Gun');
  if (gunItem && !gunItem.serialNumber) {
    return { valid: false, message: 'Serial number is required when assigning a firearm' };
  }

  return { valid: true };
}

/**
 * Get reference to a specific sheet
 */
function getSheet(sheetName) {
  const ss = SpreadsheetApp.openById(CONFIG.SPREADSHEET_ID);
  const sheet = ss.getSheetByName(sheetName);

  if (!sheet) {
    throw new Error('Sheet not found: ' + sheetName);
  }

  return sheet;
}

/**
 * Test function to verify script is working
 */
function testConnection() {
  return {
    success: true,
    message: 'Connection successful',
    timestamp: new Date().toString(),
    user: Session.getActiveUser().getEmail()
  };
}

/**
 * Initialize sheets with proper headers if they don't exist
 * Run this once during setup
 */
function initializeSheets() {
  const ss = SpreadsheetApp.openById(CONFIG.SPREADSHEET_ID);

  // Initialize Employee Equipment sheet
  let employeeSheet = ss.getSheetByName(CONFIG.SHEETS.EMPLOYEE_EQUIPMENT);
  if (!employeeSheet) {
    employeeSheet = ss.insertSheet(CONFIG.SHEETS.EMPLOYEE_EQUIPMENT);
  }

  if (employeeSheet.getLastRow() === 0) {
    const employeeHeaders = [
      'First Name', 'Last Name', 'Rank', 'City',
      'Shirt Size', 'Shirt Quantity',
      'Sweater Size', 'Sweater Quantity',
      'Jacket Size', 'Jacket Quantity',
      'Windbreaker Size', 'Windbreaker Quantity',
      'Gun Assigned', 'Gun Serial Number',
      'Last Modified', 'Modified By'
    ];
    employeeSheet.getRange(1, 1, 1, employeeHeaders.length).setValues([employeeHeaders]);
    employeeSheet.getRange(1, 1, 1, employeeHeaders.length)
      .setFontWeight('bold')
      .setBackground('#4a86e8')
      .setFontColor('#ffffff');
  }

  // Initialize Equipment Rollup sheet
  let rollupSheet = ss.getSheetByName(CONFIG.SHEETS.EQUIPMENT_ROLLUP);
  if (!rollupSheet) {
    rollupSheet = ss.insertSheet(CONFIG.SHEETS.EQUIPMENT_ROLLUP);
  }

  if (rollupSheet.getLastRow() === 0) {
    const rollupHeaders = [
      'Item Type', 'Size', 'Total Quantity', 'Assigned',
      'Available', 'Reorder Point', 'Below Threshold', 'Last Updated'
    ];
    rollupSheet.getRange(1, 1, 1, rollupHeaders.length).setValues([rollupHeaders]);
    rollupSheet.getRange(1, 1, 1, rollupHeaders.length)
      .setFontWeight('bold')
      .setBackground('#4a86e8')
      .setFontColor('#ffffff');

    // Add initial inventory data
    initializeInventoryData(rollupSheet);
  }

  // Initialize Transactions Log sheet
  let logSheet = ss.getSheetByName(CONFIG.SHEETS.TRANSACTIONS_LOG);
  if (!logSheet) {
    logSheet = ss.insertSheet(CONFIG.SHEETS.TRANSACTIONS_LOG);
  }

  if (logSheet.getLastRow() === 0) {
    const logHeaders = [
      'Timestamp', 'Action Type', 'Employee Name', 'Rank',
      'Item Type', 'Size', 'Quantity', 'Gun Involved',
      'Serial Number', 'Previous Quantity', 'New Quantity',
      'Performed By', 'Notes'
    ];
    logSheet.getRange(1, 1, 1, logHeaders.length).setValues([logHeaders]);
    logSheet.getRange(1, 1, 1, logHeaders.length)
      .setFontWeight('bold')
      .setBackground('#4a86e8')
      .setFontColor('#ffffff');
  }

  return { success: true, message: 'Sheets initialized successfully' };
}

/**
 * Initialize inventory with sample data
 */
function initializeInventoryData(sheet) {
  const sizes = ['XS', 'S', 'M', 'L', 'XL', '2XL', '3XL'];
  const items = ['Shirt', 'Sweater', 'Jacket', 'Windbreaker'];

  const data = [];

  // Add clothing items
  items.forEach(item => {
    sizes.forEach(size => {
      data.push([
        item,
        size,
        100, // Total Quantity
        0,   // Assigned
        '=C' + (data.length + 2) + '-D' + (data.length + 2), // Available formula
        20,  // Reorder Point
        '=IF(E' + (data.length + 2) + '<F' + (data.length + 2) + ',TRUE,FALSE)', // Below Threshold formula
        new Date()
      ]);
    });
  });

  // Add guns (single entry)
  data.push([
    'Gun',
    'N/A',
    150,
    0,
    '=C' + (data.length + 2) + '-D' + (data.length + 2),
    30,
    '=IF(E' + (data.length + 2) + '<F' + (data.length + 2) + ',TRUE,FALSE)',
    new Date()
  ]);

  sheet.getRange(2, 1, data.length, 8).setValues(data);
}
