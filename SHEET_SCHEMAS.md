# Google Sheets Schemas

## Overview
This document defines the exact structure for all three Google Sheets tabs required for the Equipment Assignment System.

---

## 1. Employee Equipment Sheet

### Purpose
Tracks all employees and their currently assigned equipment.

### Sheet Name
`Employee Equipment`

### Column Structure

| Column | Header | Data Type | Description | Required | Example |
|--------|--------|-----------|-------------|----------|---------|
| A | First Name | Text | Employee first name | Yes | John |
| B | Last Name | Text | Employee last name | Yes | Smith |
| C | Rank | Text | Employee rank/title | Yes | Officer |
| D | City | Text | Employee's assigned city | Yes | Springfield |
| E | Shirt Size | Text | Shirt size (XS, S, M, L, XL, 2XL, 3XL) | No | L |
| F | Shirt Quantity | Number | Number of shirts assigned | No | 2 |
| G | Sweater Size | Text | Sweater size | No | L |
| H | Sweater Quantity | Number | Number of sweaters assigned | No | 1 |
| I | Jacket Size | Text | Jacket size | No | L |
| J | Jacket Quantity | Number | Number of jackets assigned | No | 1 |
| K | Windbreaker Size | Text | Windbreaker size | No | L |
| L | Windbreaker Quantity | Number | Number of windbreakers | No | 0 |
| M | Gun Assigned | Boolean | Has firearm? (Yes/No or TRUE/FALSE) | No | Yes |
| N | Gun Serial Number | Text | Serial number of assigned firearm | No | SN123456 |
| O | Last Modified | Timestamp | Auto-updated timestamp | Auto | 2025-01-15 10:30:00 |
| P | Modified By | Text | Email of last modifier | Auto | admin@agency.gov |

### Header Row Setup
Row 1 should contain the headers exactly as shown above (bold formatting recommended).

### Data Validation Rules

#### Shirt Size, Sweater Size, Jacket Size, Windbreaker Size (Columns E, G, I, K)
```
Type: List from range
Values: XS, S, M, L, XL, 2XL, 3XL
Allow invalid: Yes (optional)
```

#### Gun Assigned (Column M)
```
Type: Checkbox
Default: FALSE
```

#### Quantity Columns (F, H, J, L)
```
Type: Number
Min: 0
Max: 10
Allow invalid: No
```

### Conditional Formatting Rules

#### Rule 1: Highlight employees with guns
```
Apply to range: A2:P1000
Format cells if: Custom formula is
Formula: =$M2=TRUE
Formatting:
  - Background: Light red (#f4cccc)
  - Text color: Dark red (#cc0000)
  - Bold: Yes
```

#### Rule 2: Highlight missing required fields
```
Apply to range: A2:D1000
Format cells if: Is empty
Formatting:
  - Background: Light yellow (#fff2cc)
```

### Default Values
When creating a new employee row:
- All quantity fields default to 0
- Gun Assigned defaults to FALSE
- Last Modified: Current timestamp
- Modified By: Current user email

### Example Data
```
First Name | Last Name | Rank      | City        | Shirt Size | Shirt Qty | Sweater Size | Sweater Qty | Jacket Size | Jacket Qty | Windbreaker Size | Windbreaker Qty | Gun Assigned | Gun Serial Number | Last Modified        | Modified By
-----------|-----------|-----------|-------------|------------|-----------|--------------|-------------|-------------|------------|------------------|-----------------|--------------|-------------------|----------------------|------------------
John       | Smith     | Officer   | Springfield | L          | 2         | L            | 1           | L           | 1          | L                | 1               | TRUE         | SN123456          | 2025-01-15 10:30:00  | admin@agency.gov
Jane       | Doe       | Sergeant  | Riverdale   | M          | 3         | M            | 2           | M           | 1          |                  | 0               | FALSE        |                   | 2025-01-14 09:15:00  | admin@agency.gov
```

---

## 2. Equipment Rollup Sheet

### Purpose
Maintains total inventory counts for all equipment types and sizes.

### Sheet Name
`Equipment Rollup`

### Column Structure

| Column | Header | Data Type | Description | Required | Example |
|--------|--------|-----------|-------------|----------|---------|
| A | Item Type | Text | Type of equipment | Yes | Shirt |
| B | Size | Text | Size designation | Yes | L |
| C | Total Quantity | Number | Total items in inventory | Yes | 100 |
| D | Assigned | Number | Number currently assigned | Yes | 45 |
| E | Available | Formula | Auto-calculated (Total - Assigned) | Auto | 55 |
| F | Reorder Point | Number | Quantity threshold for reordering | No | 20 |
| G | Below Threshold | Formula | Alert if Available < Reorder Point | Auto | FALSE |
| H | Last Updated | Timestamp | Last modification time | Auto | 2025-01-15 10:30:00 |

### Pre-populated Item Types
The sheet should be initialized with these item types:

```
Shirt
Sweater
Jacket
Windbreaker
Gun
```

Each item type should have rows for all standard sizes:
- Clothing: XS, S, M, L, XL, 2XL, 3XL
- Guns: ONE SIZE (or leave Size field as "N/A")

### Formulas

#### Column E: Available (for each row starting at row 2)
```
=C2-D2
```

#### Column G: Below Threshold (for each row starting at row 2)
```
=IF(E2<F2, TRUE, FALSE)
```

### Conditional Formatting Rules

#### Rule 1: Low inventory warning
```
Apply to range: A2:H1000
Format cells if: Custom formula is
Formula: =$G2=TRUE
Formatting:
  - Background: Light orange (#fce5cd)
  - Text color: Dark orange (#b45f06)
```

#### Rule 2: Out of stock alert
```
Apply to range: E2:E1000
Format cells if: Less than or equal to 0
Formatting:
  - Background: Light red (#f4cccc)
  - Text color: Dark red (#cc0000)
  - Bold: Yes
```

### Data Validation Rules

#### Item Type (Column A)
```
Type: List from range
Values: Shirt, Sweater, Jacket, Windbreaker, Gun
Allow invalid: No
```

#### Size (Column B)
```
Type: List from range
Values: XS, S, M, L, XL, 2XL, 3XL, N/A
Allow invalid: No
```

#### Numeric Columns (C, D, F)
```
Type: Number
Min: 0
Max: 10000
Allow invalid: No
```

### Example Data
```
Item Type    | Size | Total Quantity | Assigned | Available | Reorder Point | Below Threshold | Last Updated
-------------|------|----------------|----------|-----------|---------------|-----------------|---------------------
Shirt        | XS   | 20             | 5        | 15        | 10            | FALSE           | 2025-01-15 10:30:00
Shirt        | S    | 50             | 20       | 30        | 15            | FALSE           | 2025-01-15 10:30:00
Shirt        | M    | 100            | 45       | 55        | 20            | FALSE           | 2025-01-15 10:30:00
Shirt        | L    | 150            | 80       | 70        | 30            | FALSE           | 2025-01-15 10:30:00
Shirt        | XL   | 80             | 35       | 45        | 25            | FALSE           | 2025-01-15 10:30:00
Sweater      | L    | 60             | 25       | 35        | 15            | FALSE           | 2025-01-15 10:30:00
Jacket       | L    | 75             | 40       | 35        | 20            | FALSE           | 2025-01-15 10:30:00
Windbreaker  | M    | 40             | 18       | 22        | 12            | FALSE           | 2025-01-15 10:30:00
Gun          | N/A  | 150            | 45       | 105       | 30            | FALSE           | 2025-01-15 10:30:00
```

---

## 3. Transactions Log Sheet

### Purpose
Audit trail of all equipment assignment and unassignment actions.

### Sheet Name
`Transactions Log`

### Column Structure

| Column | Header | Data Type | Description | Required | Example |
|--------|--------|-----------|-------------|----------|---------|
| A | Timestamp | Timestamp | When action occurred | Auto | 2025-01-15 10:30:45 |
| B | Action Type | Text | Type of action performed | Yes | ASSIGN |
| C | Employee Name | Text | Full name of employee | Yes | John Smith |
| D | Rank | Text | Employee rank | Yes | Officer |
| E | Item Type | Text | Type of equipment | Yes | Jacket |
| F | Size | Text | Size of item | Yes | L |
| G | Quantity | Number | Number of items | Yes | 1 |
| H | Gun Involved | Boolean | Was a gun part of transaction? | Yes | FALSE |
| I | Serial Number | Text | Gun serial number if applicable | No | |
| J | Previous Quantity | Number | Employee's previous quantity | No | 0 |
| K | New Quantity | Number | Employee's new quantity | No | 1 |
| L | Performed By | Text | Email of user who made change | Auto | admin@agency.gov |
| M | Notes | Text | Additional notes or NL command | No | "Give Officer John Smith one large jacket" |

### Action Types
Predefined values for Action Type column:
- `ASSIGN` - Equipment assigned to employee
- `UNASSIGN` - Equipment removed from employee
- `ADD_EMPLOYEE` - New employee created
- `UPDATE_EMPLOYEE` - Employee details modified
- `INVENTORY_ADJUSTMENT` - Manual inventory change

### Data Validation Rules

#### Action Type (Column B)
```
Type: List from range
Values: ASSIGN, UNASSIGN, ADD_EMPLOYEE, UPDATE_EMPLOYEE, INVENTORY_ADJUSTMENT
Allow invalid: No
```

#### Gun Involved (Column H)
```
Type: Checkbox
Default: FALSE
```

### Conditional Formatting Rules

#### Rule 1: Highlight gun transactions
```
Apply to range: A2:M10000
Format cells if: Custom formula is
Formula: =$H2=TRUE
Formatting:
  - Background: Light yellow (#fff2cc)
  - Bold: Yes (for columns A-C)
```

#### Rule 2: Recent transactions (last 24 hours)
```
Apply to range: A2:M10000
Format cells if: Custom formula is
Formula: =$A2>NOW()-1
Formatting:
  - Background: Light green (#d9ead3)
```

### Auto-population
The following fields should be automatically populated by the system:
- Timestamp: Use `new Date()` in Apps Script
- Performed By: Use `Session.getActiveUser().getEmail()`
- Previous/New Quantity: Queried from current state

### Example Data
```
Timestamp            | Action Type | Employee Name | Rank    | Item Type | Size | Quantity | Gun Involved | Serial Number | Previous Qty | New Qty | Performed By      | Notes
---------------------|-------------|---------------|---------|-----------|------|----------|--------------|---------------|--------------|---------|-------------------|-------
2025-01-15 10:30:45  | ASSIGN      | John Smith    | Officer | Jacket    | L    | 1        | FALSE        |               | 0            | 1       | admin@agency.gov  | Assigned via UI
2025-01-15 10:31:12  | ASSIGN      | John Smith    | Officer | Gun       | N/A  | 1        | TRUE         | SN123456      | 0            | 1       | admin@agency.gov  | "Give Officer John Smith one firearm"
2025-01-15 09:15:30  | ADD_EMPLOYEE| Jane Doe      | Sergeant|           |      |          | FALSE        |               |              |         | admin@agency.gov  | New employee added
```

---

## Setup Instructions

### 1. Create the Spreadsheet
1. Go to Google Sheets (sheets.google.com)
2. Create a new spreadsheet
3. Name it "Equipment Management System"

### 2. Create the Three Tabs
1. Rename "Sheet1" to "Employee Equipment"
2. Add a new sheet named "Equipment Rollup"
3. Add a new sheet named "Transactions Log"

### 3. Set Up Each Sheet
For each sheet:
1. Add the header row (row 1) with exact column names
2. Apply data validation rules to appropriate columns
3. Apply conditional formatting rules
4. For Equipment Rollup: Add formulas to columns E and G
5. Format header rows: Bold, background color (#4a86e8), white text

### 4. Protect Critical Columns
Protect these columns from manual editing (Apps Script will update them):
- Employee Equipment: Column O (Last Modified), Column P (Modified By)
- Equipment Rollup: Column E (Available), Column G (Below Threshold), Column H (Last Updated)
- Transactions Log: Column A (Timestamp), Column L (Performed By)

### 5. Set Initial Data
- Pre-populate Equipment Rollup with all item types and sizes
- Set realistic Total Quantity values
- Set Assigned to 0 initially
- Set reasonable Reorder Point values

### 6. Share and Permissions
1. Set sheet permissions: Anyone with link can VIEW
2. Add authorized users as EDITORS
3. Keep the Apps Script Web App URL private

---

## Data Integrity Rules

### Must Enforce
1. Employee names cannot be blank
2. Quantities cannot be negative
3. Available inventory = Total - Assigned
4. Gun assignments must have serial numbers
5. All transactions must be logged

### Nice to Have
1. Duplicate employee detection (same first + last name)
2. Serial number uniqueness check for guns
3. Size compatibility warnings
4. Cascading updates (if employee deleted, return equipment)

---

## Maintenance

### Daily
- Review Transactions Log for anomalies
- Check for items Below Threshold

### Weekly
- Verify Assigned counts match employee totals
- Reconcile physical inventory with sheet data

### Monthly
- Archive old transactions (>90 days) to separate sheet
- Review and adjust Reorder Points
- Audit gun assignments against physical inventory
