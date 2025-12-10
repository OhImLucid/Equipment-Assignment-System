// Equipment Assignment System - Frontend JavaScript

// Global variables
let allEmployees = [];
let allRanks = [];
let allCities = [];

// Initialize on page load
document.addEventListener('DOMContentLoaded', function() {
    initializeApp();
});

/**
 * Initialize the application
 */
async function initializeApp() {
    setupEventListeners();
    setupGunCheckboxToggle();
    setupEmployeeSearch();

    // Load data from spreadsheet
    await loadEmployeeData();
    await loadRanksAndCities();
    loadInventoryStatus();

    console.log('Equipment Assignment System initialized');
}

/**
 * Load employee data from spreadsheet
 */
async function loadEmployeeData() {
    try {
        allEmployees = await callBackendFunction('getEmployeeList');
        console.log('Loaded', allEmployees.length, 'employees');
    } catch (error) {
        console.error('Error loading employees:', error);
        allEmployees = [];
    }
}

/**
 * Load ranks and cities for dropdowns
 */
async function loadRanksAndCities() {
    try {
        allRanks = await callBackendFunction('getUniqueRanks');
        allCities = await callBackendFunction('getUniqueCities');

        populateRankDropdown();
        populateCityDropdown();
    } catch (error) {
        console.error('Error loading ranks and cities:', error);
    }
}

/**
 * Populate rank dropdown
 */
function populateRankDropdown() {
    const rankSelect = document.getElementById('rank');
    const currentValue = rankSelect.value;

    // Clear existing options except first
    rankSelect.innerHTML = '<option value="">Select Rank...</option>';

    // Add ranks from spreadsheet
    allRanks.forEach(rank => {
        const option = document.createElement('option');
        option.value = rank;
        option.textContent = rank;
        rankSelect.appendChild(option);
    });

    // Restore selection if it exists
    if (currentValue) {
        rankSelect.value = currentValue;
    }
}

/**
 * Populate city dropdown
 */
function populateCityDropdown() {
    const citySelect = document.getElementById('city');
    const currentValue = citySelect.value;

    // Clear existing options except first
    citySelect.innerHTML = '<option value="">Select City...</option>';

    // Add cities from spreadsheet
    allCities.forEach(city => {
        const option = document.createElement('option');
        option.value = city;
        option.textContent = city;
        citySelect.appendChild(option);
    });

    // Restore selection if it exists
    if (currentValue) {
        citySelect.value = currentValue;
    }
}

/**
 * Set up employee search autocomplete
 */
function setupEmployeeSearch() {
    const searchInput = document.getElementById('employeeSearch');
    const dropdown = document.getElementById('employeeDropdown');

    searchInput.addEventListener('input', function() {
        const query = this.value.trim().toLowerCase();

        if (query.length < 2) {
            dropdown.classList.remove('show');
            return;
        }

        // Filter employees
        const matches = allEmployees.filter(emp =>
            emp.fullName.toLowerCase().includes(query) ||
            emp.firstName.toLowerCase().includes(query) ||
            emp.lastName.toLowerCase().includes(query)
        );

        if (matches.length > 0) {
            showEmployeeDropdown(matches);
        } else {
            dropdown.classList.remove('show');
        }
    });

    // Close dropdown when clicking outside
    document.addEventListener('click', function(e) {
        if (e.target !== searchInput) {
            dropdown.classList.remove('show');
        }
    });
}

/**
 * Show employee dropdown with matches
 */
function showEmployeeDropdown(employees) {
    const dropdown = document.getElementById('employeeDropdown');

    dropdown.innerHTML = employees.map(emp => `
        <div class="dropdown-item" data-employee='${JSON.stringify(emp)}'>
            <div class="dropdown-item-title">${emp.fullName}</div>
            <div class="dropdown-item-meta">${emp.rank} - ${emp.city}</div>
        </div>
    `).join('');

    // Add click handlers
    dropdown.querySelectorAll('.dropdown-item').forEach(item => {
        item.addEventListener('click', function() {
            const employee = JSON.parse(this.dataset.employee);
            selectEmployee(employee);
        });
    });

    dropdown.classList.add('show');
}

/**
 * Select an employee and fill form
 */
function selectEmployee(employee) {
    document.getElementById('employeeSearch').value = employee.fullName;
    document.getElementById('firstName').value = employee.firstName;
    document.getElementById('lastName').value = employee.lastName;
    document.getElementById('rank').value = employee.rank;
    document.getElementById('city').value = employee.city;

    document.getElementById('employeeDropdown').classList.remove('show');
}

/**
 * Set up all event listeners
 */
function setupEventListeners() {
    // Form-based assignment
    const assignmentForm = document.getElementById('assignmentForm');
    assignmentForm.addEventListener('submit', handleFormSubmit);

    // Natural language command form
    const nlForm = document.getElementById('nlCommandForm');
    nlForm.addEventListener('submit', handleNLCommandSubmit);

    // Form reset handlers
    assignmentForm.addEventListener('reset', function() {
        hideMessage('formMessage');
        document.getElementById('serialNumberGroup').style.display = 'none';
    });

    nlForm.addEventListener('reset', function() {
        hideMessage('nlMessage');
        hideParsedPreview();
    });
}

/**
 * Set up gun checkbox toggle for serial number field
 */
function setupGunCheckboxToggle() {
    const gunCheckbox = document.getElementById('gunAssigned');
    const serialNumberGroup = document.getElementById('serialNumberGroup');
    const serialNumberInput = document.getElementById('gunSerial');

    gunCheckbox.addEventListener('change', function() {
        if (this.checked) {
            serialNumberGroup.style.display = 'block';
            serialNumberInput.required = true;
        } else {
            serialNumberGroup.style.display = 'none';
            serialNumberInput.required = false;
            serialNumberInput.value = '';
        }
    });
}

/**
 * Handle form-based assignment submission
 */
async function handleFormSubmit(event) {
    event.preventDefault();

    const submitBtn = document.getElementById('submitBtn');
    const btnText = submitBtn.querySelector('.btn-text');
    const spinner = submitBtn.querySelector('.spinner');

    // Get form data
    const formData = getFormData();

    // Validate form data
    const validation = validateFormData(formData);
    if (!validation.valid) {
        showMessage('formMessage', validation.message, 'error');
        return;
    }

    // Show loading state
    setButtonLoading(submitBtn, btnText, spinner, true);
    hideMessage('formMessage');

    try {
        // Call backend function
        const result = await callBackendFunction('assignEquipmentToEmployee', formData);

        if (result.success) {
            showMessage('formMessage', result.message, 'success');
            document.getElementById('assignmentForm').reset();
            document.getElementById('serialNumberGroup').style.display = 'none';

            // Refresh inventory
            setTimeout(() => loadInventoryStatus(), 1000);
        } else {
            showMessage('formMessage', result.message || 'Assignment failed', 'error');
        }
    } catch (error) {
        console.error('Assignment error:', error);
        showMessage('formMessage', 'Error: ' + error.message, 'error');
    } finally {
        setButtonLoading(submitBtn, btnText, spinner, false);
    }
}

/**
 * Handle natural language command submission
 */
async function handleNLCommandSubmit(event) {
    event.preventDefault();

    const submitBtn = document.getElementById('nlSubmitBtn');
    const btnText = submitBtn.querySelector('.btn-text');
    const spinner = submitBtn.querySelector('.spinner');
    const commandText = document.getElementById('nlCommand').value.trim();

    if (!commandText) {
        showMessage('nlMessage', 'Please enter a command', 'error');
        return;
    }

    // Show loading state
    setButtonLoading(submitBtn, btnText, spinner, true);
    hideMessage('nlMessage');
    hideParsedPreview();

    try {
        // Call backend to parse and execute command
        const result = await callBackendFunction('processNaturalLanguageCommand', commandText);

        if (result.success) {
            showMessage('nlMessage', result.message, 'success');

            // Show parsed data if available
            if (result.parsedData) {
                showParsedPreview(result.parsedData);
            }

            // Clear form and refresh inventory
            document.getElementById('nlCommandForm').reset();
            setTimeout(() => loadInventoryStatus(), 1000);
        } else {
            showMessage('nlMessage', result.message || 'Command execution failed', 'error');

            // Still show parsed data even if execution failed
            if (result.parsedData) {
                showParsedPreview(result.parsedData);
            }
        }
    } catch (error) {
        console.error('NL command error:', error);
        showMessage('nlMessage', 'Error: ' + error.message, 'error');
    } finally {
        setButtonLoading(submitBtn, btnText, spinner, false);
    }
}

/**
 * Get form data as object
 */
function getFormData() {
    const equipment = [];

    // Collect equipment items with quantities > 0
    const equipmentFields = [
        { type: 'Shirt', sizeId: 'shirtSize', qtyId: 'shirtQty' },
        { type: 'Sweater', sizeId: 'sweaterSize', qtyId: 'sweaterQty' },
        { type: 'Jacket', sizeId: 'jacketSize', qtyId: 'jacketQty' },
        { type: 'Windbreaker', sizeId: 'windbreakerSize', qtyId: 'windbreakerQty' }
    ];

    equipmentFields.forEach(field => {
        const size = document.getElementById(field.sizeId).value;
        const qty = parseInt(document.getElementById(field.qtyId).value) || 0;

        if (qty > 0 && size) {
            equipment.push({
                type: field.type,
                size: size,
                quantity: qty
            });
        }
    });

    // Handle firearm
    const gunAssigned = document.getElementById('gunAssigned').checked;
    if (gunAssigned) {
        equipment.push({
            type: 'Gun',
            size: 'N/A',
            quantity: 1,
            serialNumber: document.getElementById('gunSerial').value.trim()
        });
    }

    return {
        firstName: document.getElementById('firstName').value.trim(),
        lastName: document.getElementById('lastName').value.trim(),
        rank: document.getElementById('rank').value,
        city: document.getElementById('city').value.trim(),
        equipment: equipment
    };
}

/**
 * Validate form data
 */
function validateFormData(data) {
    // Check required fields
    if (!data.firstName || !data.lastName || !data.rank || !data.city) {
        return { valid: false, message: 'Please fill in all required employee information fields' };
    }

    // Check if at least one equipment item is selected
    if (data.equipment.length === 0) {
        return { valid: false, message: 'Please select at least one equipment item to assign' };
    }

    // Validate equipment items have sizes
    for (const item of data.equipment) {
        if (item.type !== 'Gun' && !item.size) {
            return { valid: false, message: `Please select a size for ${item.type}` };
        }
        if (item.type === 'Gun' && !item.serialNumber) {
            return { valid: false, message: 'Serial number is required when assigning a firearm' };
        }
    }

    return { valid: true };
}

/**
 * Load and display inventory status
 */
async function loadInventoryStatus() {
    const statusContainer = document.getElementById('inventoryStatus');
    statusContainer.innerHTML = '<p class="loading">Loading inventory data...</p>';

    try {
        const inventory = await callBackendFunction('getInventorySummary');

        if (inventory && inventory.length > 0) {
            displayInventoryStatus(inventory);
        } else {
            statusContainer.innerHTML = '<p class="loading">No inventory data available</p>';
        }
    } catch (error) {
        console.error('Error loading inventory:', error);
        statusContainer.innerHTML = '<p class="loading">Error loading inventory data</p>';
    }
}

/**
 * Display inventory status
 */
function displayInventoryStatus(inventory) {
    const statusContainer = document.getElementById('inventoryStatus');

    // Filter to show only important items or low stock items
    const importantItems = inventory.filter(item =>
        item.available <= item.reorderPoint ||
        ['Shirt', 'Jacket', 'Gun'].includes(item.type)
    ).slice(0, 8); // Limit to 8 items for display

    if (importantItems.length === 0) {
        statusContainer.innerHTML = '<p class="loading">All inventory levels are healthy</p>';
        return;
    }

    statusContainer.innerHTML = importantItems.map(item => {
        let statusClass = '';
        if (item.available <= 0) {
            statusClass = 'out-of-stock';
        } else if (item.available <= item.reorderPoint) {
            statusClass = 'low-stock';
        }

        return `
            <div class="inventory-item ${statusClass}">
                <h4>${item.type} - ${item.size}</h4>
                <div class="quantity">${item.available}</div>
                <div class="detail">Available (${item.assigned} assigned)</div>
            </div>
        `;
    }).join('');
}

/**
 * Refresh inventory button handler
 */
function refreshInventory() {
    loadInventoryStatus();
}

/**
 * Show parsed command preview
 */
function showParsedPreview(parsedData) {
    const previewDiv = document.getElementById('parsedPreview');
    const dataElement = document.getElementById('parsedData');

    dataElement.textContent = JSON.stringify(parsedData, null, 2);
    previewDiv.style.display = 'block';
}

/**
 * Hide parsed command preview
 */
function hideParsedPreview() {
    document.getElementById('parsedPreview').style.display = 'none';
}

/**
 * Show message to user
 */
function showMessage(elementId, message, type) {
    const messageElement = document.getElementById(elementId);
    messageElement.textContent = message;
    messageElement.className = `message ${type}`;
    messageElement.style.display = 'block';

    // Auto-hide success messages after 5 seconds
    if (type === 'success') {
        setTimeout(() => hideMessage(elementId), 5000);
    }
}

/**
 * Hide message
 */
function hideMessage(elementId) {
    const messageElement = document.getElementById(elementId);
    messageElement.style.display = 'none';
}

/**
 * Set button loading state
 */
function setButtonLoading(button, textElement, spinnerElement, isLoading) {
    if (isLoading) {
        button.disabled = true;
        textElement.style.display = 'none';
        spinnerElement.style.display = 'inline-block';
    } else {
        button.disabled = false;
        textElement.style.display = 'inline';
        spinnerElement.style.display = 'none';
    }
}

/**
 * Call a Google Apps Script backend function
 *
 * In production, this uses google.script.run API
 * For local development/testing, you can mock the responses
 */
function callBackendFunction(functionName, ...args) {
    return new Promise((resolve, reject) => {
        // Check if google.script.run is available (deployed as web app)
        if (typeof google !== 'undefined' && google.script && google.script.run) {
            google.script.run
                .withSuccessHandler(resolve)
                .withFailureHandler(reject)
                [functionName](...args);
        } else {
            // Mock response for local testing
            console.warn('google.script.run not available. Using mock data.');

            // Simulate network delay
            setTimeout(() => {
                resolve(getMockResponse(functionName, args));
            }, 500);
        }
    });
}

/**
 * Get mock response for testing without Apps Script backend
 */
function getMockResponse(functionName, args) {
    console.log('Mock call to:', functionName, 'with args:', args);

    switch (functionName) {
        case 'assignEquipmentToEmployee':
            return {
                success: true,
                message: 'Equipment successfully assigned to employee (MOCK MODE)'
            };

        case 'processNaturalLanguageCommand':
            return {
                success: true,
                message: 'Command executed successfully (MOCK MODE)',
                parsedData: {
                    firstName: 'John',
                    lastName: 'Smith',
                    rank: 'Officer',
                    equipment: [
                        { type: 'Jacket', size: 'L', quantity: 1 }
                    ]
                }
            };

        case 'getInventorySummary':
            return [
                { type: 'Shirt', size: 'L', total: 150, assigned: 80, available: 70, reorderPoint: 30 },
                { type: 'Shirt', size: 'M', total: 100, assigned: 45, available: 55, reorderPoint: 20 },
                { type: 'Jacket', size: 'L', total: 75, assigned: 60, available: 15, reorderPoint: 20 },
                { type: 'Sweater', size: 'M', total: 60, assigned: 50, available: 10, reorderPoint: 15 },
                { type: 'Gun', size: 'N/A', total: 150, assigned: 45, available: 105, reorderPoint: 30 },
                { type: 'Windbreaker', size: 'L', total: 40, assigned: 38, available: 2, reorderPoint: 12 }
            ];

        default:
            return { success: false, message: 'Unknown function (MOCK MODE)' };
    }
}

// Expose functions to global scope for onclick handlers
window.refreshInventory = refreshInventory;
window.hideParsedPreview = hideParsedPreview;
