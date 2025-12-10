/**
 * Equipment Service
 * Handles all inventory and equipment-related operations
 */

/**
 * Check if sufficient inventory is available for requested equipment
 *
 * @param {Array} equipmentList - List of equipment items requested
 * @returns {Object} Availability check result
 */
function checkInventoryAvailability(equipmentList) {
  try {
    const sheet = getSheet(CONFIG.SHEETS.EQUIPMENT_ROLLUP);
    const data = sheet.getDataRange().getValues();

    const unavailableItems = [];

    equipmentList.forEach(requestedItem => {
      // Find matching inventory item
      let found = false;

      for (let i = 1; i < data.length; i++) {
        const row = data[i];
        const itemType = row[0];
        const size = row[1];
        const available = row[4]; // Column E: Available

        if (itemType === requestedItem.type &&
            (requestedItem.type === 'Gun' || size === requestedItem.size)) {

          found = true;

          if (available < requestedItem.quantity) {
            unavailableItems.push({
              type: requestedItem.type,
              size: requestedItem.size,
              requested: requestedItem.quantity,
              available: available
            });
          }

          break;
        }
      }

      if (!found) {
        unavailableItems.push({
          type: requestedItem.type,
          size: requestedItem.size,
          requested: requestedItem.quantity,
          available: 0,
          error: 'Item not found in inventory'
        });
      }
    });

    if (unavailableItems.length > 0) {
      const messages = unavailableItems.map(item =>
        `${item.type} (${item.size}): requested ${item.requested}, available ${item.available}`
      );

      return {
        available: false,
        message: messages.join('; ')
      };
    }

    return { available: true };

  } catch (error) {
    Logger.log('Error in checkInventoryAvailability: ' + error.toString());
    return {
      available: false,
      message: 'Error checking inventory: ' + error.message
    };
  }
}

/**
 * Update inventory counts after assignment or unassignment
 *
 * @param {Array} equipmentList - List of equipment items
 * @param {string} action - 'ASSIGN' or 'UNASSIGN'
 */
function updateInventoryCounts(equipmentList, action) {
  try {
    const sheet = getSheet(CONFIG.SHEETS.EQUIPMENT_ROLLUP);
    const data = sheet.getDataRange().getValues();

    equipmentList.forEach(item => {
      // Find matching inventory row
      for (let i = 1; i < data.length; i++) {
        const row = data[i];
        const itemType = row[0];
        const size = row[1];

        if (itemType === item.type &&
            (item.type === 'Gun' || size === item.size)) {

          const assignedCell = sheet.getRange(i + 1, 4); // Column D: Assigned
          const currentAssigned = assignedCell.getValue() || 0;

          let newAssigned;
          if (action === 'ASSIGN') {
            newAssigned = currentAssigned + item.quantity;
          } else if (action === 'UNASSIGN') {
            newAssigned = Math.max(0, currentAssigned - item.quantity);
          }

          assignedCell.setValue(newAssigned);

          // Update Last Updated timestamp
          sheet.getRange(i + 1, 8).setValue(new Date()); // Column H

          break;
        }
      }
    });

  } catch (error) {
    Logger.log('Error in updateInventoryCounts: ' + error.toString());
    throw error;
  }
}

/**
 * Get inventory details for a specific item and size
 *
 * @param {string} itemType - Type of equipment
 * @param {string} size - Size
 * @returns {Object} Inventory details or null
 */
function getInventoryItem(itemType, size) {
  try {
    const sheet = getSheet(CONFIG.SHEETS.EQUIPMENT_ROLLUP);
    const data = sheet.getDataRange().getValues();

    for (let i = 1; i < data.length; i++) {
      const row = data[i];

      if (row[0] === itemType && (itemType === 'Gun' || row[1] === size)) {
        return {
          type: row[0],
          size: row[1],
          total: row[2],
          assigned: row[3],
          available: row[4],
          reorderPoint: row[5],
          belowThreshold: row[6],
          lastUpdated: row[7]
        };
      }
    }

    return null;

  } catch (error) {
    Logger.log('Error in getInventoryItem: ' + error.toString());
    return null;
  }
}

/**
 * Get all items that are low in stock (below reorder point)
 *
 * @returns {Array} Low stock items
 */
function getLowStockItems() {
  try {
    const sheet = getSheet(CONFIG.SHEETS.EQUIPMENT_ROLLUP);
    const data = sheet.getDataRange().getValues();

    const lowStockItems = [];

    for (let i = 1; i < data.length; i++) {
      const row = data[i];

      if (row[0] && row[6] === true) { // If item exists and Below Threshold is TRUE
        lowStockItems.push({
          type: row[0],
          size: row[1],
          available: row[4],
          reorderPoint: row[5]
        });
      }
    }

    return lowStockItems;

  } catch (error) {
    Logger.log('Error in getLowStockItems: ' + error.toString());
    return [];
  }
}

/**
 * Add new inventory items
 *
 * @param {string} itemType - Type of equipment
 * @param {string} size - Size
 * @param {number} quantity - Quantity to add
 * @returns {Object} Result object
 */
function addInventory(itemType, size, quantity) {
  try {
    const sheet = getSheet(CONFIG.SHEETS.EQUIPMENT_ROLLUP);
    const data = sheet.getDataRange().getValues();

    // Find existing item
    for (let i = 1; i < data.length; i++) {
      const row = data[i];

      if (row[0] === itemType && (itemType === 'Gun' || row[1] === size)) {
        const totalCell = sheet.getRange(i + 1, 3); // Column C: Total Quantity
        const currentTotal = totalCell.getValue() || 0;
        totalCell.setValue(currentTotal + quantity);

        // Update Last Updated
        sheet.getRange(i + 1, 8).setValue(new Date());

        logTransaction({
          actionType: 'INVENTORY_ADJUSTMENT',
          employeeName: 'N/A',
          rank: 'N/A',
          equipment: [{ type: itemType, size: size, quantity: quantity }],
          performedBy: Session.getActiveUser().getEmail(),
          notes: `Added ${quantity} ${itemType} (${size}) to inventory`
        });

        return {
          success: true,
          message: `Added ${quantity} ${itemType} (${size}) to inventory`
        };
      }
    }

    // Item not found, create new row
    const newRow = sheet.getLastRow() + 1;
    const rowData = [
      itemType,
      size,
      quantity,
      0,
      `=C${newRow}-D${newRow}`, // Available formula
      20, // Default reorder point
      `=IF(E${newRow}<F${newRow},TRUE,FALSE)`, // Below Threshold formula
      new Date()
    ];

    sheet.getRange(newRow, 1, 1, rowData.length).setValues([rowData]);

    logTransaction({
      actionType: 'INVENTORY_ADJUSTMENT',
      employeeName: 'N/A',
      rank: 'N/A',
      equipment: [{ type: itemType, size: size, quantity: quantity }],
      performedBy: Session.getActiveUser().getEmail(),
      notes: `Created new inventory item: ${quantity} ${itemType} (${size})`
    });

    return {
      success: true,
      message: `Created new inventory item: ${quantity} ${itemType} (${size})`
    };

  } catch (error) {
    Logger.log('Error in addInventory: ' + error.toString());
    return {
      success: false,
      message: 'Error adding inventory: ' + error.message
    };
  }
}

/**
 * Set reorder point for an inventory item
 *
 * @param {string} itemType - Type of equipment
 * @param {string} size - Size
 * @param {number} reorderPoint - New reorder point
 * @returns {Object} Result object
 */
function setReorderPoint(itemType, size, reorderPoint) {
  try {
    const sheet = getSheet(CONFIG.SHEETS.EQUIPMENT_ROLLUP);
    const data = sheet.getDataRange().getValues();

    for (let i = 1; i < data.length; i++) {
      const row = data[i];

      if (row[0] === itemType && (itemType === 'Gun' || row[1] === size)) {
        sheet.getRange(i + 1, 6).setValue(reorderPoint); // Column F: Reorder Point
        sheet.getRange(i + 1, 8).setValue(new Date()); // Column H: Last Updated

        return {
          success: true,
          message: `Reorder point updated for ${itemType} (${size})`
        };
      }
    }

    return {
      success: false,
      message: 'Item not found in inventory'
    };

  } catch (error) {
    Logger.log('Error in setReorderPoint: ' + error.toString());
    return {
      success: false,
      message: 'Error setting reorder point: ' + error.message
    };
  }
}

/**
 * Get inventory statistics
 *
 * @returns {Object} Statistics object
 */
function getInventoryStats() {
  try {
    const sheet = getSheet(CONFIG.SHEETS.EQUIPMENT_ROLLUP);
    const data = sheet.getDataRange().getValues();

    let totalItems = 0;
    let totalAssigned = 0;
    let totalAvailable = 0;
    let itemsBelowThreshold = 0;
    let itemsOutOfStock = 0;

    for (let i = 1; i < data.length; i++) {
      const row = data[i];

      if (row[0]) { // If item type exists
        totalItems += row[2] || 0;
        totalAssigned += row[3] || 0;
        totalAvailable += row[4] || 0;

        if (row[6] === true) {
          itemsBelowThreshold++;
        }

        if (row[4] <= 0) {
          itemsOutOfStock++;
        }
      }
    }

    return {
      totalItems,
      totalAssigned,
      totalAvailable,
      itemsBelowThreshold,
      itemsOutOfStock,
      utilizationRate: totalItems > 0 ? (totalAssigned / totalItems * 100).toFixed(2) + '%' : '0%'
    };

  } catch (error) {
    Logger.log('Error in getInventoryStats: ' + error.toString());
    return null;
  }
}

/**
 * Reconcile inventory counts (verify integrity)
 *
 * @returns {Object} Reconciliation report
 */
function reconcileInventory() {
  try {
    const employeeSheet = getSheet(CONFIG.SHEETS.EMPLOYEE_EQUIPMENT);
    const inventorySheet = getSheet(CONFIG.SHEETS.EQUIPMENT_ROLLUP);

    const employeeData = employeeSheet.getDataRange().getValues();
    const inventoryData = inventorySheet.getDataRange().getValues();

    // Count equipment assigned to employees
    const assignedCounts = {};

    for (let i = 1; i < employeeData.length; i++) {
      const row = employeeData[i];

      if (row[0]) { // If employee exists
        // Count shirts
        if (row[5] > 0) {
          const key = `Shirt-${row[4]}`;
          assignedCounts[key] = (assignedCounts[key] || 0) + row[5];
        }

        // Count sweaters
        if (row[7] > 0) {
          const key = `Sweater-${row[6]}`;
          assignedCounts[key] = (assignedCounts[key] || 0) + row[7];
        }

        // Count jackets
        if (row[9] > 0) {
          const key = `Jacket-${row[8]}`;
          assignedCounts[key] = (assignedCounts[key] || 0) + row[9];
        }

        // Count windbreakers
        if (row[11] > 0) {
          const key = `Windbreaker-${row[10]}`;
          assignedCounts[key] = (assignedCounts[key] || 0) + row[11];
        }

        // Count guns
        if (row[12] === true) {
          const key = 'Gun-N/A';
          assignedCounts[key] = (assignedCounts[key] || 0) + 1;
        }
      }
    }

    // Compare with inventory sheet
    const discrepancies = [];

    for (let i = 1; i < inventoryData.length; i++) {
      const row = inventoryData[i];
      const key = `${row[0]}-${row[1]}`;
      const inventoryAssigned = row[3] || 0;
      const actualAssigned = assignedCounts[key] || 0;

      if (inventoryAssigned !== actualAssigned) {
        discrepancies.push({
          item: row[0],
          size: row[1],
          inventoryCount: inventoryAssigned,
          actualCount: actualAssigned,
          difference: actualAssigned - inventoryAssigned
        });
      }
    }

    return {
      success: true,
      discrepancies: discrepancies,
      message: discrepancies.length === 0
        ? 'All counts match. Inventory is reconciled.'
        : `Found ${discrepancies.length} discrepancies.`
    };

  } catch (error) {
    Logger.log('Error in reconcileInventory: ' + error.toString());
    return {
      success: false,
      message: 'Error reconciling inventory: ' + error.message
    };
  }
}
