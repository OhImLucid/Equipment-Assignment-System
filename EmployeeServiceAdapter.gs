/**
 * Employee Service Adapter
 * Adapts the system to work with existing employee database schema
 *
 * Existing Schema:
 * A: FIRST NAME, B: LAST NAME, C: RANK, D: CITY
 * E: SHIRT QUANTITY (x2 format), F: SHIRT SIZE (numeric)
 * G: SWEATER QUANTITY, H: SWEATER SIZE
 * I: WB QUANTITY, J: WINDBREAKER SIZE
 * K: COAT QUANTITY, L: COAT SIZE
 * M: RETURNED, N: WEAPON (boolean)
 */

// Column mapping for existing schema
const EMPLOYEE_COLUMNS = {
  FIRST_NAME: 1,      // Column A
  LAST_NAME: 2,       // Column B
  RANK: 3,            // Column C
  CITY: 4,            // Column D
  SHIRT_QTY: 5,       // Column E
  SHIRT_SIZE: 6,      // Column F
  SWEATER_QTY: 7,     // Column G
  SWEATER_SIZE: 8,    // Column H
  WB_QTY: 9,          // Column I
  WB_SIZE: 10,        // Column J
  COAT_QTY: 11,       // Column K (Jacket in system)
  COAT_SIZE: 12,      // Column L
  RETURNED: 13,       // Column M
  WEAPON: 14          // Column N (Gun in system)
};

/**
 * Parse quantity from "x2" format to numeric
 */
function parseQuantity(qtyStr) {
  if (!qtyStr) return 0;

  const str = String(qtyStr).trim().toLowerCase();

  // Handle "x2", "2x", or just "2" format
  const match = str.match(/(\d+)/);
  return match ? parseInt(match[1]) : 0;
}

/**
 * Format quantity to "x2" format
 */
function formatQuantity(qty) {
  if (!qty || qty === 0) return '';
  return 'x' + qty;
}

/**
 * Find or create employee using existing schema
 */
function findOrCreateEmployeeAdapter(data) {
  const sheet = getSheet(CONFIG.SHEETS.EMPLOYEE_EQUIPMENT);
  const dataRange = sheet.getDataRange();
  const values = dataRange.getValues();

  // Search for existing employee (skip header row)
  for (let i = 1; i < values.length; i++) {
    const row = values[i];
    const firstName = row[EMPLOYEE_COLUMNS.FIRST_NAME - 1];
    const lastName = row[EMPLOYEE_COLUMNS.LAST_NAME - 1];

    if (firstName && lastName &&
        firstName.toString().toLowerCase() === data.firstName.toLowerCase() &&
        lastName.toString().toLowerCase() === data.lastName.toLowerCase()) {

      return {
        row: i + 1,
        data: row,
        isNew: false
      };
    }
  }

  // Employee not found, create new record
  return createNewEmployeeAdapter(data, sheet);
}

/**
 * Create new employee record with existing schema
 */
function createNewEmployeeAdapter(data, sheet) {
  const newRow = sheet.getLastRow() + 1;

  // Initialize row with employee info
  const rowData = new Array(14).fill(''); // 14 columns

  rowData[EMPLOYEE_COLUMNS.FIRST_NAME - 1] = data.firstName;
  rowData[EMPLOYEE_COLUMNS.LAST_NAME - 1] = data.lastName;
  rowData[EMPLOYEE_COLUMNS.RANK - 1] = data.rank;
  rowData[EMPLOYEE_COLUMNS.CITY - 1] = data.city;
  rowData[EMPLOYEE_COLUMNS.RETURNED - 1] = false;
  rowData[EMPLOYEE_COLUMNS.WEAPON - 1] = false;

  sheet.getRange(newRow, 1, 1, rowData.length).setValues([rowData]);

  // Log the new employee creation
  logTransaction({
    actionType: 'ADD_EMPLOYEE',
    employeeName: data.firstName + ' ' + data.lastName,
    rank: data.rank,
    equipment: [],
    performedBy: Session.getActiveUser().getEmail(),
    notes: 'New employee record created'
  });

  return {
    row: newRow,
    data: rowData,
    isNew: true
  };
}

/**
 * Assign equipment items to employee using existing schema
 */
function assignEquipmentItemsAdapter(employee, equipmentList) {
  try {
    const sheet = getSheet(CONFIG.SHEETS.EMPLOYEE_EQUIPMENT);
    const row = employee.row;

    // Track if gun is assigned for highlighting
    let hasGun = false;

    // Process each equipment item
    equipmentList.forEach(item => {
      assignSingleItemAdapter(sheet, row, item);
      if (item.type === 'Gun') {
        hasGun = true;
      }
    });

    // Apply conditional formatting for gun assignment
    if (hasGun) {
      const range = sheet.getRange(row, 1, 1, 14);
      range.setBackground('#f4cccc');
      range.setFontColor('#cc0000');
      range.setFontWeight('bold');
    }

    return { success: true };

  } catch (error) {
    Logger.log('Error in assignEquipmentItemsAdapter: ' + error.toString());
    return {
      success: false,
      message: 'Failed to assign equipment: ' + error.message
    };
  }
}

/**
 * Assign single equipment item using existing schema
 */
function assignSingleItemAdapter(sheet, row, item) {
  const itemType = item.type;

  if (itemType === 'Shirt') {
    const currentQty = parseQuantity(sheet.getRange(row, EMPLOYEE_COLUMNS.SHIRT_QTY).getValue());
    const newQty = currentQty + item.quantity;

    sheet.getRange(row, EMPLOYEE_COLUMNS.SHIRT_QTY).setValue(formatQuantity(newQty));
    if (item.size) {
      sheet.getRange(row, EMPLOYEE_COLUMNS.SHIRT_SIZE).setValue(item.size);
    }
  }
  else if (itemType === 'Sweater') {
    const currentQty = parseQuantity(sheet.getRange(row, EMPLOYEE_COLUMNS.SWEATER_QTY).getValue());
    const newQty = currentQty + item.quantity;

    sheet.getRange(row, EMPLOYEE_COLUMNS.SWEATER_QTY).setValue(formatQuantity(newQty));
    if (item.size) {
      sheet.getRange(row, EMPLOYEE_COLUMNS.SWEATER_SIZE).setValue(item.size);
    }
  }
  else if (itemType === 'Windbreaker') {
    const currentQty = parseQuantity(sheet.getRange(row, EMPLOYEE_COLUMNS.WB_QTY).getValue());
    const newQty = currentQty + item.quantity;

    sheet.getRange(row, EMPLOYEE_COLUMNS.WB_QTY).setValue(formatQuantity(newQty));
    if (item.size) {
      sheet.getRange(row, EMPLOYEE_COLUMNS.WB_SIZE).setValue(item.size);
    }
  }
  else if (itemType === 'Jacket' || itemType === 'Coat') {
    const currentQty = parseQuantity(sheet.getRange(row, EMPLOYEE_COLUMNS.COAT_QTY).getValue());
    const newQty = currentQty + item.quantity;

    sheet.getRange(row, EMPLOYEE_COLUMNS.COAT_QTY).setValue(formatQuantity(newQty));
    if (item.size) {
      sheet.getRange(row, EMPLOYEE_COLUMNS.COAT_SIZE).setValue(item.size);
    }
  }
  else if (itemType === 'Gun') {
    sheet.getRange(row, EMPLOYEE_COLUMNS.WEAPON).setValue(true);

    // Note: The existing schema doesn't have a serial number column
    // You may want to add a column or store serial numbers elsewhere
    // For now, we'll log it in the transaction
  }
}

/**
 * Get all employees from existing schema
 */
function getAllEmployeesAdapter() {
  const sheet = getSheet(CONFIG.SHEETS.EMPLOYEE_EQUIPMENT);
  const data = sheet.getDataRange().getValues();

  const employees = [];

  // Skip header row
  for (let i = 1; i < data.length; i++) {
    const row = data[i];

    if (row[EMPLOYEE_COLUMNS.FIRST_NAME - 1]) { // If first name exists
      employees.push({
        firstName: row[EMPLOYEE_COLUMNS.FIRST_NAME - 1],
        lastName: row[EMPLOYEE_COLUMNS.LAST_NAME - 1],
        rank: row[EMPLOYEE_COLUMNS.RANK - 1],
        city: row[EMPLOYEE_COLUMNS.CITY - 1],
        shirtQty: parseQuantity(row[EMPLOYEE_COLUMNS.SHIRT_QTY - 1]),
        shirtSize: row[EMPLOYEE_COLUMNS.SHIRT_SIZE - 1],
        sweaterQty: parseQuantity(row[EMPLOYEE_COLUMNS.SWEATER_QTY - 1]),
        sweaterSize: row[EMPLOYEE_COLUMNS.SWEATER_SIZE - 1],
        windbreakerQty: parseQuantity(row[EMPLOYEE_COLUMNS.WB_QTY - 1]),
        windbreakerSize: row[EMPLOYEE_COLUMNS.WB_SIZE - 1],
        coatQty: parseQuantity(row[EMPLOYEE_COLUMNS.COAT_QTY - 1]),
        coatSize: row[EMPLOYEE_COLUMNS.COAT_SIZE - 1],
        returned: row[EMPLOYEE_COLUMNS.RETURNED - 1],
        weapon: row[EMPLOYEE_COLUMNS.WEAPON - 1]
      });
    }
  }

  return employees;
}

/**
 * Remove equipment from employee using existing schema
 */
function removeEquipmentFromEmployeeAdapter(firstName, lastName, equipmentList) {
  try {
    const sheet = getSheet(CONFIG.SHEETS.EMPLOYEE_EQUIPMENT);
    const data = sheet.getDataRange().getValues();

    // Find employee
    for (let i = 1; i < data.length; i++) {
      const row = data[i];
      if (row[EMPLOYEE_COLUMNS.FIRST_NAME - 1] &&
          row[EMPLOYEE_COLUMNS.FIRST_NAME - 1].toString().toLowerCase() === firstName.toLowerCase() &&
          row[EMPLOYEE_COLUMNS.LAST_NAME - 1].toString().toLowerCase() === lastName.toLowerCase()) {

        // Process each equipment item to remove
        equipmentList.forEach(item => {
          removeSingleItemAdapter(sheet, i + 1, item);
        });

        // Update inventory
        updateInventoryCounts(equipmentList, 'UNASSIGN');

        // Log transaction
        logTransaction({
          actionType: 'UNASSIGN',
          employeeName: firstName + ' ' + lastName,
          rank: row[EMPLOYEE_COLUMNS.RANK - 1],
          equipment: equipmentList,
          performedBy: Session.getActiveUser().getEmail()
        });

        // Check if gun was removed - update highlighting
        const hasGun = sheet.getRange(i + 1, EMPLOYEE_COLUMNS.WEAPON).getValue();
        if (!hasGun) {
          const range = sheet.getRange(i + 1, 1, 1, 14);
          range.setBackground(null);
          range.setFontColor(null);
          range.setFontWeight('normal');
        }

        return { success: true, message: 'Equipment removed successfully' };
      }
    }

    return { success: false, message: 'Employee not found' };

  } catch (error) {
    Logger.log('Error in removeEquipmentFromEmployeeAdapter: ' + error.toString());
    return { success: false, message: 'Error removing equipment: ' + error.message };
  }
}

/**
 * Remove single equipment item using existing schema
 */
function removeSingleItemAdapter(sheet, row, item) {
  const itemType = item.type;

  if (itemType === 'Shirt') {
    const currentQty = parseQuantity(sheet.getRange(row, EMPLOYEE_COLUMNS.SHIRT_QTY).getValue());
    const newQty = Math.max(0, currentQty - item.quantity);

    if (newQty === 0) {
      sheet.getRange(row, EMPLOYEE_COLUMNS.SHIRT_QTY).setValue('');
      sheet.getRange(row, EMPLOYEE_COLUMNS.SHIRT_SIZE).setValue('');
    } else {
      sheet.getRange(row, EMPLOYEE_COLUMNS.SHIRT_QTY).setValue(formatQuantity(newQty));
    }
  }
  else if (itemType === 'Sweater') {
    const currentQty = parseQuantity(sheet.getRange(row, EMPLOYEE_COLUMNS.SWEATER_QTY).getValue());
    const newQty = Math.max(0, currentQty - item.quantity);

    if (newQty === 0) {
      sheet.getRange(row, EMPLOYEE_COLUMNS.SWEATER_QTY).setValue('');
      sheet.getRange(row, EMPLOYEE_COLUMNS.SWEATER_SIZE).setValue('');
    } else {
      sheet.getRange(row, EMPLOYEE_COLUMNS.SWEATER_QTY).setValue(formatQuantity(newQty));
    }
  }
  else if (itemType === 'Windbreaker') {
    const currentQty = parseQuantity(sheet.getRange(row, EMPLOYEE_COLUMNS.WB_QTY).getValue());
    const newQty = Math.max(0, currentQty - item.quantity);

    if (newQty === 0) {
      sheet.getRange(row, EMPLOYEE_COLUMNS.WB_QTY).setValue('');
      sheet.getRange(row, EMPLOYEE_COLUMNS.WB_SIZE).setValue('');
    } else {
      sheet.getRange(row, EMPLOYEE_COLUMNS.WB_QTY).setValue(formatQuantity(newQty));
    }
  }
  else if (itemType === 'Jacket' || itemType === 'Coat') {
    const currentQty = parseQuantity(sheet.getRange(row, EMPLOYEE_COLUMNS.COAT_QTY).getValue());
    const newQty = Math.max(0, currentQty - item.quantity);

    if (newQty === 0) {
      sheet.getRange(row, EMPLOYEE_COLUMNS.COAT_QTY).setValue('');
      sheet.getRange(row, EMPLOYEE_COLUMNS.COAT_SIZE).setValue('');
    } else {
      sheet.getRange(row, EMPLOYEE_COLUMNS.COAT_QTY).setValue(formatQuantity(newQty));
    }
  }
  else if (itemType === 'Gun') {
    sheet.getRange(row, EMPLOYEE_COLUMNS.WEAPON).setValue(false);
  }
}

/**
 * Calculate total assigned equipment for inventory reconciliation
 */
function calculateAssignedEquipmentAdapter() {
  const sheet = getSheet(CONFIG.SHEETS.EMPLOYEE_EQUIPMENT);
  const data = sheet.getDataRange().getValues();

  const assigned = {
    shirts: {},     // By size
    sweaters: {},
    windbreakers: {},
    coats: {},      // Jackets
    guns: 0
  };

  // Skip header row
  for (let i = 1; i < data.length; i++) {
    const row = data[i];

    if (!row[EMPLOYEE_COLUMNS.FIRST_NAME - 1]) continue;

    // Count shirts
    const shirtQty = parseQuantity(row[EMPLOYEE_COLUMNS.SHIRT_QTY - 1]);
    const shirtSize = row[EMPLOYEE_COLUMNS.SHIRT_SIZE - 1];
    if (shirtQty > 0 && shirtSize) {
      assigned.shirts[shirtSize] = (assigned.shirts[shirtSize] || 0) + shirtQty;
    }

    // Count sweaters
    const sweaterQty = parseQuantity(row[EMPLOYEE_COLUMNS.SWEATER_QTY - 1]);
    const sweaterSize = row[EMPLOYEE_COLUMNS.SWEATER_SIZE - 1];
    if (sweaterQty > 0 && sweaterSize) {
      assigned.sweaters[sweaterSize] = (assigned.sweaters[sweaterSize] || 0) + sweaterQty;
    }

    // Count windbreakers
    const wbQty = parseQuantity(row[EMPLOYEE_COLUMNS.WB_QTY - 1]);
    const wbSize = row[EMPLOYEE_COLUMNS.WB_SIZE - 1];
    if (wbQty > 0 && wbSize) {
      assigned.windbreakers[wbSize] = (assigned.windbreakers[wbSize] || 0) + wbQty;
    }

    // Count coats/jackets
    const coatQty = parseQuantity(row[EMPLOYEE_COLUMNS.COAT_QTY - 1]);
    const coatSize = row[EMPLOYEE_COLUMNS.COAT_SIZE - 1];
    if (coatQty > 0 && coatSize) {
      assigned.coats[coatSize] = (assigned.coats[coatSize] || 0) + coatQty;
    }

    // Count guns
    if (row[EMPLOYEE_COLUMNS.WEAPON - 1] === true) {
      assigned.guns++;
    }
  }

  return assigned;
}
