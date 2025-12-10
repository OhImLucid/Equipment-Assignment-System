# Equipment Assignment System - Project Structure

```
equipment-assignment-system/
│
├── frontend/
│   ├── index.html                    # Main web UI
│   ├── styles.css                    # UI styling
│   ├── app.js                        # Main frontend logic
│   └── config.js                     # Configuration (API endpoints)
│
├── backend/
│   ├── Code.gs                       # Main Apps Script entry point
│   ├── SheetService.gs               # Sheet read/write operations
│   ├── EmployeeService.gs            # Employee management logic
│   ├── EquipmentService.gs           # Equipment inventory management
│   ├── TransactionLogger.gs          # Transaction logging
│   ├── NaturalLanguageParser.gs     # NL command parser
│   └── SecurityUtils.gs              # Security and validation
│
├── schemas/
│   ├── employee-equipment-schema.md  # Employee Equipment sheet structure
│   ├── equipment-rollup-schema.md    # Equipment Rollup sheet structure
│   └── transactions-log-schema.md    # Transactions Log sheet structure
│
├── docs/
│   ├── ARCHITECTURE.md               # System architecture overview
│   ├── DATA_MODEL.md                 # Data model diagrams
│   ├── DEPLOYMENT.md                 # Step-by-step deployment guide
│   ├── SECURITY.md                   # Security best practices
│   └── EXTENSION_GUIDE.md            # How to extend the system
│
├── README.md                          # Project overview
└── appsscript.json                   # Apps Script manifest
```

## Directory Descriptions

### frontend/
Contains all client-side web application code. The UI is a single-page application that communicates with Google Apps Script backend via API calls.

### backend/
Contains all Google Apps Script server-side code. Each file is a separate module with specific responsibilities following clean architecture principles.

### schemas/
Documentation for the structure of each Google Sheets tab, including column names, data types, and validation rules.

### docs/
Comprehensive documentation covering architecture, deployment, security, and extension guidelines.
