/**
 * Transaction Logger
 * Handles logging of all system transactions for audit purposes
 */

/**
 * Log a transaction to the Transactions Log sheet
 *
 * @param {Object} transaction - Transaction details
 */
function logTransaction(transaction) {
  try {
    const sheet = getSheet(CONFIG.SHEETS.TRANSACTIONS_LOG);

    // Process each equipment item
    if (transaction.equipment && transaction.equipment.length > 0) {
      transaction.equipment.forEach(item => {
        logSingleTransaction(sheet, transaction, item);
      });
    } else {
      // Log transaction without equipment (e.g., employee updates)
      logSingleTransaction(sheet, transaction, null);
    }

  } catch (error) {
    Logger.log('Error in logTransaction: ' + error.toString());
    // Don't throw error - logging should not break main functionality
  }
}

/**
 * Log a single transaction entry
 *
 * @param {Sheet} sheet - Transaction log sheet
 * @param {Object} transaction - Transaction details
 * @param {Object} item - Equipment item (can be null)
 */
function logSingleTransaction(sheet, transaction, item) {
  const newRow = sheet.getLastRow() + 1;

  const rowData = [
    new Date(),                              // A: Timestamp
    transaction.actionType,                  // B: Action Type
    transaction.employeeName,                // C: Employee Name
    transaction.rank,                        // D: Rank
    item ? item.type : '',                   // E: Item Type
    item ? item.size : '',                   // F: Size
    item ? item.quantity : '',               // G: Quantity
    item && item.type === 'Gun',             // H: Gun Involved
    item && item.serialNumber ? item.serialNumber : '', // I: Serial Number
    item && item.previousQty !== undefined ? item.previousQty : '', // J: Previous Quantity
    item && item.newQty !== undefined ? item.newQty : '', // K: New Quantity
    transaction.performedBy,                 // L: Performed By
    transaction.notes || ''                  // M: Notes
  ];

  sheet.getRange(newRow, 1, 1, rowData.length).setValues([rowData]);

  // Apply conditional formatting if gun is involved
  if (item && item.type === 'Gun') {
    const range = sheet.getRange(newRow, 1, 1, 13);
    range.setBackground('#fff2cc');
    range.setFontWeight('bold');
  }
}

/**
 * Get transaction history for a specific employee
 *
 * @param {string} firstName - Employee first name
 * @param {string} lastName - Employee last name
 * @param {number} limit - Maximum number of transactions to return
 * @returns {Array} Array of transactions
 */
function getEmployeeTransactionHistory(firstName, lastName, limit = 50) {
  try {
    const sheet = getSheet(CONFIG.SHEETS.TRANSACTIONS_LOG);
    const data = sheet.getDataRange().getValues();

    const employeeName = firstName + ' ' + lastName;
    const transactions = [];

    // Iterate in reverse to get most recent first
    for (let i = data.length - 1; i >= 1; i--) {
      const row = data[i];

      if (row[2] === employeeName) {
        transactions.push({
          timestamp: row[0],
          actionType: row[1],
          employeeName: row[2],
          rank: row[3],
          itemType: row[4],
          size: row[5],
          quantity: row[6],
          gunInvolved: row[7],
          serialNumber: row[8],
          previousQty: row[9],
          newQty: row[10],
          performedBy: row[11],
          notes: row[12]
        });

        if (transactions.length >= limit) {
          break;
        }
      }
    }

    return transactions;

  } catch (error) {
    Logger.log('Error in getEmployeeTransactionHistory: ' + error.toString());
    return [];
  }
}

/**
 * Get recent transactions across all employees
 *
 * @param {number} limit - Maximum number of transactions to return
 * @returns {Array} Array of recent transactions
 */
function getRecentTransactions(limit = 100) {
  try {
    const sheet = getSheet(CONFIG.SHEETS.TRANSACTIONS_LOG);
    const data = sheet.getDataRange().getValues();

    const transactions = [];

    // Get last N rows (excluding header)
    const startRow = Math.max(1, data.length - limit);

    for (let i = data.length - 1; i >= startRow; i--) {
      const row = data[i];

      if (row[0]) { // If timestamp exists
        transactions.push({
          timestamp: row[0],
          actionType: row[1],
          employeeName: row[2],
          rank: row[3],
          itemType: row[4],
          size: row[5],
          quantity: row[6],
          gunInvolved: row[7],
          serialNumber: row[8],
          previousQty: row[9],
          newQty: row[10],
          performedBy: row[11],
          notes: row[12]
        });
      }
    }

    return transactions;

  } catch (error) {
    Logger.log('Error in getRecentTransactions: ' + error.toString());
    return [];
  }
}

/**
 * Get all transactions involving firearms
 *
 * @returns {Array} Array of gun-related transactions
 */
function getGunTransactions() {
  try {
    const sheet = getSheet(CONFIG.SHEETS.TRANSACTIONS_LOG);
    const data = sheet.getDataRange().getValues();

    const gunTransactions = [];

    for (let i = 1; i < data.length; i++) {
      const row = data[i];

      if (row[7] === true) { // If Gun Involved is TRUE
        gunTransactions.push({
          timestamp: row[0],
          actionType: row[1],
          employeeName: row[2],
          rank: row[3],
          serialNumber: row[8],
          performedBy: row[11],
          notes: row[12]
        });
      }
    }

    return gunTransactions;

  } catch (error) {
    Logger.log('Error in getGunTransactions: ' + error.toString());
    return [];
  }
}

/**
 * Get transactions by date range
 *
 * @param {Date} startDate - Start date
 * @param {Date} endDate - End date
 * @returns {Array} Array of transactions in date range
 */
function getTransactionsByDateRange(startDate, endDate) {
  try {
    const sheet = getSheet(CONFIG.SHEETS.TRANSACTIONS_LOG);
    const data = sheet.getDataRange().getValues();

    const transactions = [];

    for (let i = 1; i < data.length; i++) {
      const row = data[i];
      const timestamp = new Date(row[0]);

      if (timestamp >= startDate && timestamp <= endDate) {
        transactions.push({
          timestamp: row[0],
          actionType: row[1],
          employeeName: row[2],
          rank: row[3],
          itemType: row[4],
          size: row[5],
          quantity: row[6],
          gunInvolved: row[7],
          serialNumber: row[8],
          previousQty: row[9],
          newQty: row[10],
          performedBy: row[11],
          notes: row[12]
        });
      }
    }

    return transactions;

  } catch (error) {
    Logger.log('Error in getTransactionsByDateRange: ' + error.toString());
    return [];
  }
}

/**
 * Get transaction statistics
 *
 * @returns {Object} Statistics object
 */
function getTransactionStats() {
  try {
    const sheet = getSheet(CONFIG.SHEETS.TRANSACTIONS_LOG);
    const data = sheet.getDataRange().getValues();

    const stats = {
      totalTransactions: data.length - 1, // Exclude header
      assignmentCount: 0,
      unassignmentCount: 0,
      newEmployeeCount: 0,
      updateCount: 0,
      inventoryAdjustmentCount: 0,
      gunTransactionCount: 0,
      uniqueEmployees: new Set(),
      uniqueUsers: new Set()
    };

    for (let i = 1; i < data.length; i++) {
      const row = data[i];

      // Count action types
      switch (row[1]) {
        case 'ASSIGN':
          stats.assignmentCount++;
          break;
        case 'UNASSIGN':
          stats.unassignmentCount++;
          break;
        case 'ADD_EMPLOYEE':
          stats.newEmployeeCount++;
          break;
        case 'UPDATE_EMPLOYEE':
          stats.updateCount++;
          break;
        case 'INVENTORY_ADJUSTMENT':
          stats.inventoryAdjustmentCount++;
          break;
      }

      // Count gun transactions
      if (row[7] === true) {
        stats.gunTransactionCount++;
      }

      // Track unique employees and users
      if (row[2]) {
        stats.uniqueEmployees.add(row[2]);
      }
      if (row[11]) {
        stats.uniqueUsers.add(row[11]);
      }
    }

    stats.uniqueEmployees = stats.uniqueEmployees.size;
    stats.uniqueUsers = stats.uniqueUsers.size;

    return stats;

  } catch (error) {
    Logger.log('Error in getTransactionStats: ' + error.toString());
    return null;
  }
}

/**
 * Archive old transactions to a separate sheet
 *
 * @param {number} daysToKeep - Number of days of transactions to keep in main log
 * @returns {Object} Result object
 */
function archiveOldTransactions(daysToKeep = 90) {
  try {
    const sheet = getSheet(CONFIG.SHEETS.TRANSACTIONS_LOG);
    const ss = SpreadsheetApp.openById(CONFIG.SPREADSHEET_ID);

    // Create archive sheet if it doesn't exist
    let archiveSheet = ss.getSheetByName('Transactions Archive');
    if (!archiveSheet) {
      archiveSheet = ss.insertSheet('Transactions Archive');

      // Copy headers
      const headers = sheet.getRange(1, 1, 1, 13).getValues();
      archiveSheet.getRange(1, 1, 1, 13).setValues(headers);
      archiveSheet.getRange(1, 1, 1, 13)
        .setFontWeight('bold')
        .setBackground('#4a86e8')
        .setFontColor('#ffffff');
    }

    const data = sheet.getDataRange().getValues();
    const cutoffDate = new Date();
    cutoffDate.setDate(cutoffDate.getDate() - daysToKeep);

    const rowsToArchive = [];
    const rowsToDelete = [];

    for (let i = 1; i < data.length; i++) {
      const row = data[i];
      const timestamp = new Date(row[0]);

      if (timestamp < cutoffDate) {
        rowsToArchive.push(row);
        rowsToDelete.push(i + 1); // +1 for 1-indexed sheet rows
      }
    }

    if (rowsToArchive.length > 0) {
      // Append to archive
      const archiveStartRow = archiveSheet.getLastRow() + 1;
      archiveSheet.getRange(archiveStartRow, 1, rowsToArchive.length, 13)
        .setValues(rowsToArchive);

      // Delete from main log (in reverse order to maintain row numbers)
      for (let i = rowsToDelete.length - 1; i >= 0; i--) {
        sheet.deleteRow(rowsToDelete[i]);
      }

      return {
        success: true,
        message: `Archived ${rowsToArchive.length} transactions older than ${daysToKeep} days`
      };
    } else {
      return {
        success: true,
        message: 'No transactions to archive'
      };
    }

  } catch (error) {
    Logger.log('Error in archiveOldTransactions: ' + error.toString());
    return {
      success: false,
      message: 'Error archiving transactions: ' + error.message
    };
  }
}

/**
 * Search transactions by various criteria
 *
 * @param {Object} criteria - Search criteria
 * @returns {Array} Matching transactions
 */
function searchTransactions(criteria) {
  try {
    const sheet = getSheet(CONFIG.SHEETS.TRANSACTIONS_LOG);
    const data = sheet.getDataRange().getValues();

    const results = [];

    for (let i = 1; i < data.length; i++) {
      const row = data[i];

      let matches = true;

      if (criteria.actionType && row[1] !== criteria.actionType) {
        matches = false;
      }

      if (criteria.employeeName && !row[2].toLowerCase().includes(criteria.employeeName.toLowerCase())) {
        matches = false;
      }

      if (criteria.itemType && row[4] !== criteria.itemType) {
        matches = false;
      }

      if (criteria.gunInvolved !== undefined && row[7] !== criteria.gunInvolved) {
        matches = false;
      }

      if (criteria.serialNumber && row[8] !== criteria.serialNumber) {
        matches = false;
      }

      if (criteria.performedBy && !row[11].toLowerCase().includes(criteria.performedBy.toLowerCase())) {
        matches = false;
      }

      if (matches) {
        results.push({
          timestamp: row[0],
          actionType: row[1],
          employeeName: row[2],
          rank: row[3],
          itemType: row[4],
          size: row[5],
          quantity: row[6],
          gunInvolved: row[7],
          serialNumber: row[8],
          previousQty: row[9],
          newQty: row[10],
          performedBy: row[11],
          notes: row[12]
        });
      }
    }

    return results;

  } catch (error) {
    Logger.log('Error in searchTransactions: ' + error.toString());
    return [];
  }
}
