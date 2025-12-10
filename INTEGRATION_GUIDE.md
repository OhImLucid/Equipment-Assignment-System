# Integration Guide - Using Your Existing Sheets

This guide explains how to integrate the Equipment Assignment System with your existing employee database.

## Your Current Database Structure

### Employee Sheet (Current Structure)
```
Column A: FIRST NAME
Column B: LAST NAME
Column C: RANK
Column D: CITY
Column E: SHIRT QUANTITY (e.g., "x2" for 2 shirts)
Column F: SHIRT SIZE (numeric, e.g., "15")
Column G: SWEATER QUANTITY
Column H: SWEATER SIZE
Column I: WB QUANTITY (windbreaker)
Column J: WINDBREAKER SIZE
Column K: COAT QUANTITY (jacket)
Column L: COAT SIZE
Column M: RETURNED (boolean)
Column N: WEAPON (boolean)
```

## Required: Equipment Rollup Sheet

You need an Equipment Rollup sheet for inventory tracking. Create a new tab named **"Equipment Rollup"** with this structure:

### Equipment Rollup Sheet Structure

**Row 1 (Headers):**
```
A: Item Type
B: Size
C: Total Quantity
D: Assigned
E: Available
F: Reorder Point
G: Below Threshold
H: Last Updated
```

**Sample Data (Starting Row 2):**
```
Shirt, 14, 50, 0, =C2-D2, 15, =IF(E2<F2,TRUE,FALSE), [date]
Shirt, 15, 75, 0, =C3-D3, 20, =IF(E3<F3,TRUE,FALSE), [date]
Shirt, 16, 100, 0, =C4-D4, 25, =IF(E4<F4,TRUE,FALSE), [date]
... (repeat for all sizes)
Sweater, S, 30, 0, =C10-D10, 10, =IF(E10<F10,TRUE,FALSE), [date]
Sweater, M, 50, 0, =C11-D11, 15, =IF(E11<F11,TRUE,FALSE), [date]
... (etc)
Windbreaker, M, 40, 0, =..., 12, =..., [date]
Coat, M, 60, 0, =..., 15, =..., [date]
Gun, N/A, 150, 0, =..., 30, =..., [date]
```

**Note:** In your system, shirts use numeric sizes (14, 15, 16, etc.), while other items use letter sizes (S, M, L, XL, etc.).

## Integration Configuration

Update your `Code.gs` configuration:

```javascript
const CONFIG = {
  SPREADSHEET_ID: '1Y01goWr5xVuMV6t84_rGDnvB4XGoWmwOgy-pKqs4QaE',
  SHEETS: {
    EMPLOYEE_EQUIPMENT: 'Sheet1', // Or your actual employee sheet name
    EQUIPMENT_ROLLUP: 'Equipment Rollup',
    TRANSACTIONS_LOG: 'Transactions Log'
  },
  WEB_APP_TITLE: 'Equipment Assignment System'
};
```

## Column Mapping

Your schema uses different columns than the default system. Here's the mapping:

| Your Column | System Column | Notes |
|-------------|---------------|-------|
| FIRST NAME (A) | First Name | ✓ Match |
| LAST NAME (B) | Last Name | ✓ Match |
| RANK (C) | Rank | ✓ Match |
| CITY (D) | City | ✓ Match |
| SHIRT QUANTITY (E) | Shirt Quantity | Your format: "x2" → System: 2 |
| SHIRT SIZE (F) | Shirt Size | Your format: "15" → System: "15" |
| SWEATER QUANTITY (G) | Sweater Quantity | - |
| SWEATER SIZE (H) | Sweater Size | - |
| WB QUANTITY (I) | Windbreaker Quantity | - |
| WINDBREAKER SIZE (J) | Windbreaker Size | - |
| COAT QUANTITY (K) | Jacket Quantity | "Coat" → "Jacket" |
| COAT SIZE (L) | Jacket Size | - |
| RETURNED (M) | N/A | Keep for your tracking |
| WEAPON (N) | Gun Assigned | Your: WEAPON → System: Gun Assigned |

## Key Differences

1. **Quantity Format**: Your system uses "x2" for quantities, the standard system uses numeric "2"
2. **Shirt Sizes**: Your system uses numeric sizes (14, 15, 16), standard uses letters (S, M, L)
3. **Coat vs Jacket**: Your "COAT" is the system's "Jacket"
4. **No Serial Numbers**: Your WEAPON column is boolean, but firearms need serial numbers

## Size Conversion

Your shirt sizes need to be mapped:
- **Your Sizes**: 14, 15, 16, 17, 18, etc.
- **Standard Sizes**: XS, S, M, L, XL, 2XL, 3XL

**Recommended Mapping:**
- 14 → S (Small)
- 15 → M (Medium)
- 16 → L (Large)
- 17 → XL (Extra Large)
- 18 → 2XL
- 19 → 3XL

Or keep numeric sizes and update the system to support them (see below).

## Implementation Options

### Option A: Keep Your Schema (Recommended)

I'll create adapted service files that work directly with your column structure. This requires:
1. Custom `EmployeeServiceAdapter.gs` that reads/writes your format
2. Quantity parser to handle "x2" format
3. Size handling for numeric shirt sizes
4. Weapon → Gun conversion

### Option B: Migrate to Standard Schema

Advantages:
- Uses the standard codebase
- Easier to extend
- Matches documentation

Disadvantages:
- Requires data migration
- Changes existing structure
- More work upfront

## Next Steps

1. **Create Equipment Rollup Sheet** (see structure above)
2. **Create Transactions Log Sheet** (use standard schema from SHEET_SCHEMAS.md)
3. **Choose implementation option** (A or B)
4. **I'll create the adapter code** for Option A

Which option do you prefer?
