/**
 * Employee Service
 * Handles all employee-related operations
 */

/**
 * Find an employee by name or create a new record
 *
 * @param {Object} data - Employee data
 * @returns {Object} Employee record with row number
 */
function findOrCreateEmployee(data) {
  const sheet = getSheet(CONFIG.SHEETS.EMPLOYEE_EQUIPMENT);
  const dataRange = sheet.getDataRange();
  const values = dataRange.getValues();

  // Search for existing employee
  for (let i = 1; i < values.length; i++) {
    const row = values[i];
    const firstName = row[0];
    const lastName = row[1];

    if (firstName.toLowerCase() === data.firstName.toLowerCase() &&
        lastName.toLowerCase() === data.lastName.toLowerCase()) {
      return {
        row: i + 1,
        data: row,
        isNew: false
      };
    }
  }

  // Employee not found, create new record
  return createNewEmployee(data, sheet);
}

/**
 * Create a new employee record
 *
 * @param {Object} data - Employee data
 * @param {Sheet} sheet - Employee Equipment sheet
 * @returns {Object} New employee record
 */
function createNewEmployee(data, sheet) {
  const newRow = sheet.getLastRow() + 1;

  // Initialize row with employee info and zeros for quantities
  const rowData = [
    data.firstName,                    // A: First Name
    data.lastName,                     // B: Last Name
    data.rank,                         // C: Rank
    data.city,                         // D: City
    '',                                // E: Shirt Size
    0,                                 // F: Shirt Quantity
    '',                                // G: Sweater Size
    0,                                 // H: Sweater Quantity
    '',                                // I: Jacket Size
    0,                                 // J: Jacket Quantity
    '',                                // K: Windbreaker Size
    0,                                 // L: Windbreaker Quantity
    false,                             // M: Gun Assigned
    '',                                // N: Gun Serial Number
    new Date(),                        // O: Last Modified
    Session.getActiveUser().getEmail() // P: Modified By
  ];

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
 * Assign equipment items to an employee
 *
 * @param {Object} employee - Employee record
 * @param {Array} equipmentList - List of equipment items to assign
 * @returns {Object} Result object
 */
function assignEquipmentItems(employee, equipmentList) {
  try {
    const sheet = getSheet(CONFIG.SHEETS.EMPLOYEE_EQUIPMENT);
    const row = employee.row;

    // Process each equipment item
    equipmentList.forEach(item => {
      assignSingleItem(sheet, row, item);
    });

    // Update last modified timestamp and user
    sheet.getRange(row, 15).setValue(new Date()); // Column O
    sheet.getRange(row, 16).setValue(Session.getActiveUser().getEmail()); // Column P

    // Apply conditional formatting for gun assignment
    applyEmployeeFormatting(sheet, row, equipmentList);

    return { success: true };

  } catch (error) {
    Logger.log('Error in assignEquipmentItems: ' + error.toString());
    return {
      success: false,
      message: 'Failed to assign equipment: ' + error.message
    };
  }
}

/**
 * Assign a single equipment item to an employee
 *
 * @param {Sheet} sheet - Employee Equipment sheet
 * @param {number} row - Row number
 * @param {Object} item - Equipment item
 */
function assignSingleItem(sheet, row, item) {
  const columnMap = {
    'Shirt': { sizeCol: 5, qtyCol: 6 },        // E, F
    'Sweater': { sizeCol: 7, qtyCol: 8 },      // G, H
    'Jacket': { sizeCol: 9, qtyCol: 10 },      // I, J
    'Windbreaker': { sizeCol: 11, qtyCol: 12 }, // K, L
    'Gun': { assignedCol: 13, serialCol: 14 }  // M, N
  };

  if (item.type === 'Gun') {
    // Handle firearm assignment
    sheet.getRange(row, columnMap.Gun.assignedCol).setValue(true);
    sheet.getRange(row, columnMap.Gun.serialCol).setValue(item.serialNumber);
  } else {
    // Handle clothing assignment
    const cols = columnMap[item.type];
    if (cols) {
      const currentQty = sheet.getRange(row, cols.qtyCol).getValue() || 0;
      const newQty = currentQty + item.quantity;

      sheet.getRange(row, cols.sizeCol).setValue(item.size);
      sheet.getRange(row, cols.qtyCol).setValue(newQty);
    }
  }
}

/**
 * Apply conditional formatting for employees with guns
 *
 * @param {Sheet} sheet - Employee Equipment sheet
 * @param {number} row - Row number
 * @param {Array} equipmentList - Equipment list
 */
function applyEmployeeFormatting(sheet, row, equipmentList) {
  const hasGun = equipmentList.some(item => item.type === 'Gun');

  if (hasGun) {
    // Highlight the row in red if gun is assigned
    const range = sheet.getRange(row, 1, 1, 16);
    range.setBackground('#f4cccc');
    range.setFontColor('#cc0000');
    range.setFontWeight('bold');
  }
}

/**
 * Get all employees
 *
 * @returns {Array} Array of employee records
 */
function getAllEmployees() {
  const sheet = getSheet(CONFIG.SHEETS.EMPLOYEE_EQUIPMENT);
  const data = sheet.getDataRange().getValues();

  const employees = [];
  for (let i = 1; i < data.length; i++) {
    const row = data[i];
    if (row[0]) { // If first name exists
      employees.push({
        firstName: row[0],
        lastName: row[1],
        rank: row[2],
        city: row[3],
        shirtSize: row[4],
        shirtQty: row[5],
        sweaterSize: row[6],
        sweaterQty: row[7],
        jacketSize: row[8],
        jacketQty: row[9],
        windbreakerSize: row[10],
        windbreakerQty: row[11],
        gunAssigned: row[12],
        gunSerial: row[13],
        lastModified: row[14],
        modifiedBy: row[15]
      });
    }
  }

  return employees;
}

/**
 * Search employees by various criteria
 *
 * @param {Object} criteria - Search criteria
 * @returns {Array} Matching employees
 */
function searchEmployees(criteria) {
  const allEmployees = getAllEmployees();

  return allEmployees.filter(emp => {
    if (criteria.firstName && !emp.firstName.toLowerCase().includes(criteria.firstName.toLowerCase())) {
      return false;
    }
    if (criteria.lastName && !emp.lastName.toLowerCase().includes(criteria.lastName.toLowerCase())) {
      return false;
    }
    if (criteria.rank && emp.rank !== criteria.rank) {
      return false;
    }
    if (criteria.city && !emp.city.toLowerCase().includes(criteria.city.toLowerCase())) {
      return false;
    }
    if (criteria.hasGun !== undefined && emp.gunAssigned !== criteria.hasGun) {
      return false;
    }
    return true;
  });
}

/**
 * Update employee information
 *
 * @param {string} firstName - Employee first name
 * @param {string} lastName - Employee last name
 * @param {Object} updates - Fields to update
 * @returns {Object} Result object
 */
function updateEmployeeInfo(firstName, lastName, updates) {
  try {
    const sheet = getSheet(CONFIG.SHEETS.EMPLOYEE_EQUIPMENT);
    const data = sheet.getDataRange().getValues();

    // Find employee
    for (let i = 1; i < data.length; i++) {
      const row = data[i];
      if (row[0].toLowerCase() === firstName.toLowerCase() &&
          row[1].toLowerCase() === lastName.toLowerCase()) {

        // Update allowed fields
        if (updates.rank) sheet.getRange(i + 1, 3).setValue(updates.rank);
        if (updates.city) sheet.getRange(i + 1, 4).setValue(updates.city);

        // Update metadata
        sheet.getRange(i + 1, 15).setValue(new Date());
        sheet.getRange(i + 1, 16).setValue(Session.getActiveUser().getEmail());

        logTransaction({
          actionType: 'UPDATE_EMPLOYEE',
          employeeName: firstName + ' ' + lastName,
          rank: row[2],
          equipment: [],
          performedBy: Session.getActiveUser().getEmail(),
          notes: 'Employee information updated'
        });

        return { success: true, message: 'Employee updated successfully' };
      }
    }

    return { success: false, message: 'Employee not found' };

  } catch (error) {
    Logger.log('Error in updateEmployeeInfo: ' + error.toString());
    return { success: false, message: 'Error updating employee: ' + error.message };
  }
}

/**
 * Remove equipment from an employee
 *
 * @param {string} firstName - Employee first name
 * @param {string} lastName - Employee last name
 * @param {Array} equipmentList - Equipment to remove
 * @returns {Object} Result object
 */
function removeEquipmentFromEmployee(firstName, lastName, equipmentList) {
  try {
    const sheet = getSheet(CONFIG.SHEETS.EMPLOYEE_EQUIPMENT);
    const data = sheet.getDataRange().getValues();

    // Find employee
    for (let i = 1; i < data.length; i++) {
      const row = data[i];
      if (row[0].toLowerCase() === firstName.toLowerCase() &&
          row[1].toLowerCase() === lastName.toLowerCase()) {

        // Process each equipment item to remove
        equipmentList.forEach(item => {
          removeSingleItem(sheet, i + 1, item);
        });

        // Update inventory
        updateInventoryCounts(equipmentList, 'UNASSIGN');

        // Log transaction
        logTransaction({
          actionType: 'UNASSIGN',
          employeeName: firstName + ' ' + lastName,
          rank: row[2],
          equipment: equipmentList,
          performedBy: Session.getActiveUser().getEmail()
        });

        // Update metadata
        sheet.getRange(i + 1, 15).setValue(new Date());
        sheet.getRange(i + 1, 16).setValue(Session.getActiveUser().getEmail());

        return { success: true, message: 'Equipment removed successfully' };
      }
    }

    return { success: false, message: 'Employee not found' };

  } catch (error) {
    Logger.log('Error in removeEquipmentFromEmployee: ' + error.toString());
    return { success: false, message: 'Error removing equipment: ' + error.message };
  }
}

/**
 * Remove a single equipment item from an employee
 *
 * @param {Sheet} sheet - Employee Equipment sheet
 * @param {number} row - Row number
 * @param {Object} item - Equipment item to remove
 */
function removeSingleItem(sheet, row, item) {
  const columnMap = {
    'Shirt': { sizeCol: 5, qtyCol: 6 },
    'Sweater': { sizeCol: 7, qtyCol: 8 },
    'Jacket': { sizeCol: 9, qtyCol: 10 },
    'Windbreaker': { sizeCol: 11, qtyCol: 12 },
    'Gun': { assignedCol: 13, serialCol: 14 }
  };

  if (item.type === 'Gun') {
    sheet.getRange(row, columnMap.Gun.assignedCol).setValue(false);
    sheet.getRange(row, columnMap.Gun.serialCol).setValue('');

    // Remove red highlighting
    const range = sheet.getRange(row, 1, 1, 16);
    range.setBackground(null);
    range.setFontColor(null);
    range.setFontWeight('normal');
  } else {
    const cols = columnMap[item.type];
    if (cols) {
      const currentQty = sheet.getRange(row, cols.qtyCol).getValue() || 0;
      const newQty = Math.max(0, currentQty - item.quantity);

      sheet.getRange(row, cols.qtyCol).setValue(newQty);

      // Clear size if quantity is 0
      if (newQty === 0) {
        sheet.getRange(row, cols.sizeCol).setValue('');
      }
    }
  }
}
