/**
 * Equipment Assignment System - Integrated Version
 * Works with existing employee database
 *
 * IMPORTANT: This version is adapted for your existing schema
 */

// CONFIGURATION - Updated for your spreadsheet
const CONFIG = {
  SPREADSHEET_ID: '1Y01goWr5xVuMV6t84_rGDnvB4XGoWmwOgy-pKqs4QaE',
  SHEETS: {
    EMPLOYEE_EQUIPMENT: 'Sheet1',  // Your employee database sheet name
    EQUIPMENT_ROLLUP: 'Equipment Rollup',
    TRANSACTIONS_LOG: 'Transactions Log'
  },
  WEB_APP_TITLE: 'Equipment Assignment System',
  USE_ADAPTER: true  // Use adapter for existing schema
};

/**
 * Serve the HTML web app interface
 */
function doGet(e) {
  // Check if test mode is requested
  const page = e && e.parameter && e.parameter.page;

  if (page === 'test') {
    return HtmlService.createHtmlOutputFromFile('test')
      .setTitle('Connection Test')
      .setXFrameOptionsMode(HtmlService.XFrameOptionsMode.ALLOWALL);
  }

  // Serve main app
  const template = HtmlService.createTemplateFromFile('index');

  return template.evaluate()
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
 * API: Get list of all employees for dropdown
 */
function getEmployeeList() {
  try {
    const sheet = getSheet(CONFIG.SHEETS.EMPLOYEE_EQUIPMENT);
    const data = sheet.getDataRange().getValues();

    const employees = [];

    // Skip header row (row 0)
    for (let i = 1; i < data.length; i++) {
      const row = data[i];

      // Only include if first name and last name exist
      if (row[0] && row[1]) {
        employees.push({
          firstName: row[0],
          lastName: row[1],
          rank: row[2] || '',
          city: row[3] || '',
          fullName: row[0] + ' ' + row[1]
        });
      }
    }

    return employees;

  } catch (error) {
    Logger.log('Error in getEmployeeList: ' + error.toString());
    return [];
  }
}

/**
 * API: Get unique cities for dropdown
 */
function getUniqueCities() {
  try {
    const sheet = getSheet(CONFIG.SHEETS.EMPLOYEE_EQUIPMENT);
    const data = sheet.getDataRange().getValues();

    const cities = new Set();

    // Skip header row
    for (let i = 1; i < data.length; i++) {
      if (data[i][3]) { // Column D is city
        cities.add(data[i][3]);
      }
    }

    return Array.from(cities).sort();

  } catch (error) {
    Logger.log('Error in getUniqueCities: ' + error.toString());
    return [];
  }
}

/**
 * API: Get unique ranks for dropdown
 */
function getUniqueRanks() {
  try {
    const sheet = getSheet(CONFIG.SHEETS.EMPLOYEE_EQUIPMENT);
    const data = sheet.getDataRange().getValues();

    const ranks = new Set();

    // Skip header row
    for (let i = 1; i < data.length; i++) {
      if (data[i][2]) { // Column C is rank
        ranks.add(data[i][2]);
      }
    }

    return Array.from(ranks).sort();

  } catch (error) {
    Logger.log('Error in getUniqueRanks: ' + error.toString());
    return [];
  }
}

/**
 * Main API: Assign equipment to an employee
 * Uses adapter for existing schema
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

    // Find or create employee using ADAPTER
    const employee = findOrCreateEmployeeAdapter(data);

    // Assign equipment using ADAPTER
    const assignmentResult = assignEquipmentItemsAdapter(employee, data.equipment);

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
 * API: Get all employees (using adapter)
 */
function getAllEmployees() {
  return getAllEmployeesAdapter();
}

/**
 * API: Remove equipment from employee (using adapter)
 */
function removeEquipment(firstName, lastName, equipmentList) {
  return removeEquipmentFromEmployeeAdapter(firstName, lastName, equipmentList);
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
    throw new Error('Sheet not found: ' + sheetName + '. Make sure you have created this sheet.');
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
    user: Session.getActiveUser().getEmail(),
    spreadsheetId: CONFIG.SPREADSHEET_ID,
    useAdapter: CONFIG.USE_ADAPTER
  };
}

/**
 * Initialize Equipment Rollup and Transactions Log sheets
 * (Employee sheet already exists, so we only create the other two)
 */
function initializeNewSheets() {
  const ss = SpreadsheetApp.openById(CONFIG.SPREADSHEET_ID);

  // Initialize Equipment Rollup sheet
  let rollupSheet = ss.getSheetByName(CONFIG.SHEETS.EQUIPMENT_ROLLUP);
  if (!rollupSheet) {
    rollupSheet = ss.insertSheet(CONFIG.SHEETS.EQUIPMENT_ROLLUP);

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
    initializeInventoryDataForExistingSchema(rollupSheet);
  }

  // Initialize Transactions Log sheet
  let logSheet = ss.getSheetByName(CONFIG.SHEETS.TRANSACTIONS_LOG);
  if (!logSheet) {
    logSheet = ss.insertSheet(CONFIG.SHEETS.TRANSACTIONS_LOG);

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

  return {
    success: true,
    message: 'Equipment Rollup and Transactions Log sheets initialized. Your existing employee sheet was preserved.'
  };
}

/**
 * Initialize inventory with data that matches your existing schema
 * Includes numeric shirt sizes (14, 15, 16, etc.)
 */
function initializeInventoryDataForExistingSchema(sheet) {
  const data = [];

  // Shirt sizes - numeric (as used in your system)
  const shirtSizes = ['14', '15', '16', '17', '18', '19', '20'];
  shirtSizes.forEach(size => {
    const rowNum = data.length + 2;
    data.push([
      'Shirt',
      size,
      100,  // Total Quantity
      0,    // Assigned
      `=C${rowNum}-D${rowNum}`,  // Available formula
      20,   // Reorder Point
      `=IF(E${rowNum}<F${rowNum},TRUE,FALSE)`,  // Below Threshold formula
      new Date()
    ]);
  });

  // Sweater sizes - letter sizes
  const letterSizes = ['XS', 'S', 'M', 'L', 'XL', '2XL', '3XL'];
  letterSizes.forEach(size => {
    const rowNum = data.length + 2;
    data.push([
      'Sweater',
      size,
      60,
      0,
      `=C${rowNum}-D${rowNum}`,
      15,
      `=IF(E${rowNum}<F${rowNum},TRUE,FALSE)`,
      new Date()
    ]);
  });

  // Windbreaker sizes
  letterSizes.forEach(size => {
    const rowNum = data.length + 2;
    data.push([
      'Windbreaker',
      size,
      50,
      0,
      `=C${rowNum}-D${rowNum}`,
      12,
      `=IF(E${rowNum}<F${rowNum},TRUE,FALSE)`,
      new Date()
    ]);
  });

  // Coat/Jacket sizes
  letterSizes.forEach(size => {
    const rowNum = data.length + 2;
    data.push([
      'Jacket',
      size,
      75,
      0,
      `=C${rowNum}-D${rowNum}`,
      20,
      `=IF(E${rowNum}<F${rowNum},TRUE,FALSE)`,
      new Date()
    ]);
  });

  // Guns (single entry)
  const rowNum = data.length + 2;
  data.push([
    'Gun',
    'N/A',
    150,
    0,
    `=C${rowNum}-D${rowNum}`,
    30,
    `=IF(E${rowNum}<F${rowNum},TRUE,FALSE)`,
    new Date()
  ]);

  sheet.getRange(2, 1, data.length, 8).setValues(data);

  Logger.log('Initialized ' + data.length + ' inventory rows');
}

/**
 * Reconcile inventory counts with employee assignments
 * Uses adapter to count from existing schema
 */
function reconcileInventoryWithAdapter() {
  try {
    const assigned = calculateAssignedEquipmentAdapter();
    const inventorySheet = getSheet(CONFIG.SHEETS.EQUIPMENT_ROLLUP);
    const inventoryData = inventorySheet.getDataRange().getValues();

    const discrepancies = [];

    // Check each inventory item
    for (let i = 1; i < inventoryData.length; i++) {
      const row = inventoryData[i];
      const itemType = row[0];
      const size = row[1];
      const inventoryAssigned = row[3] || 0;

      let actualAssigned = 0;

      // Get actual assigned count based on item type
      if (itemType === 'Shirt') {
        actualAssigned = assigned.shirts[size] || 0;
      } else if (itemType === 'Sweater') {
        actualAssigned = assigned.sweaters[size] || 0;
      } else if (itemType === 'Windbreaker') {
        actualAssigned = assigned.windbreakers[size] || 0;
      } else if (itemType === 'Jacket' || itemType === 'Coat') {
        actualAssigned = assigned.coats[size] || 0;
      } else if (itemType === 'Gun') {
        actualAssigned = assigned.guns;
      }

      if (inventoryAssigned !== actualAssigned) {
        discrepancies.push({
          item: itemType,
          size: size,
          inventoryCount: inventoryAssigned,
          actualCount: actualAssigned,
          difference: actualAssigned - inventoryAssigned
        });

        // Auto-fix: Update the inventory sheet with actual count
        inventorySheet.getRange(i + 1, 4).setValue(actualAssigned);
      }
    }

    return {
      success: true,
      discrepancies: discrepancies,
      message: discrepancies.length === 0
        ? 'All counts match. Inventory is reconciled.'
        : `Found and fixed ${discrepancies.length} discrepancies.`
    };

  } catch (error) {
    Logger.log('Error in reconcileInventoryWithAdapter: ' + error.toString());
    return {
      success: false,
      message: 'Error reconciling inventory: ' + error.message
    };
  }
}
