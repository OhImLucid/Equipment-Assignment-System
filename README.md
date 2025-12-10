# Equipment Assignment System

A complete, production-ready web application for managing employee equipment assignments using Google Sheets as the backend database.

## Overview

This system provides a modern web interface for assigning equipment (uniforms, gear, firearms) to employees while automatically tracking inventory levels and maintaining a complete audit trail. Built entirely on Google's free infrastructure (Google Sheets + Apps Script), it requires no servers or complex setup.

### Key Features

- **Web-Based Admin UI**: Clean, professional interface for equipment assignment
- **Natural Language Commands**: "Give Officer John Smith one large jacket and one firearm"
- **Automatic Inventory Tracking**: Real-time inventory updates and low-stock alerts
- **Gun Assignment Tracking**: Special handling and highlighting for firearm assignments
- **Complete Audit Trail**: Every action logged with timestamp and user
- **No Infrastructure Required**: Runs entirely on Google's free services
- **Mobile Responsive**: Works on desktop, tablet, and mobile devices

## Quick Start

### 1. Prerequisites

- Google Workspace account (or personal Google account)
- Permission to create Google Sheets and deploy Apps Script web apps

### 2. Installation (5 minutes)

1. **Create a Google Spreadsheet**
   - Go to [sheets.google.com](https://sheets.google.com)
   - Create a new spreadsheet named "Equipment Management System"

2. **Set Up the Backend**
   - Click **Extensions** > **Apps Script**
   - Copy all `.gs` files from this project to Apps Script editor
   - Update the `SPREADSHEET_ID` in `Code.gs` with your Sheet ID
   - Run the `initializeSheets()` function

3. **Set Up the Frontend**
   - In Apps Script, create HTML files for `index.html`, `styles.css`, and `app.js`
   - Copy the content from this project

4. **Deploy**
   - Click **Deploy** > **New deployment**
   - Choose **Web app**
   - Set access permissions
   - Click **Deploy** and save the URL

5. **Done!**
   - Open the web app URL
   - Start assigning equipment

**Detailed instructions**: See [DEPLOYMENT.md](DEPLOYMENT.md)

## Documentation

### Core Documentation

- **[ARCHITECTURE.md](ARCHITECTURE.md)** - System architecture, design decisions, and data flow
- **[DEPLOYMENT.md](DEPLOYMENT.md)** - Complete step-by-step deployment guide
- **[SHEET_SCHEMAS.md](SHEET_SCHEMAS.md)** - Google Sheets structure and formulas
- **[PROJECT_STRUCTURE.md](PROJECT_STRUCTURE.md)** - File organization and descriptions

### Security & Operations

- **[SECURITY.md](SECURITY.md)** - Security best practices, compliance, and incident response
- **[EXTENSION_GUIDE.md](EXTENSION_GUIDE.md)** - How to extend features and scale the system

## System Architecture

```
┌─────────────────┐
│   Web Browser   │  HTML/CSS/JavaScript UI
└────────┬────────┘
         │ HTTPS
         ▼
┌─────────────────┐
│ Apps Script API │  Business logic layer
│  - Validation   │  (Code.gs, Services)
│  - Processing   │
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│ Google Sheets   │  Database
│ - Employees     │  - Employee Equipment
│ - Inventory     │  - Equipment Rollup
│ - Transactions  │  - Transactions Log
└─────────────────┘
```

**Technologies Used:**
- Frontend: HTML5, CSS3, Vanilla JavaScript
- Backend: Google Apps Script (JavaScript/V8)
- Database: Google Sheets
- Hosting: Google Apps Script Web App

## Features in Detail

### 1. Form-Based Equipment Assignment

Intuitive form with:
- Employee information (name, rank, city)
- Equipment selection with sizes and quantities
- Special handling for firearm assignments
- Real-time validation

### 2. Natural Language Commands

Parse commands like:
- "Give Officer John Smith one large jacket"
- "Assign Sergeant Jane Doe 2 medium shirts and 1 firearm"
- "Officer Mike Johnson needs XL windbreaker and one gun serial SN123456"

**Parser Options:**
- **Regex-based** (included): Simple, fast, works offline
- **LLM-based** (optional): Advanced understanding, handles complex commands
  - Supports OpenAI GPT, Google Gemini, or Anthropic Claude
  - Instructions in [EXTENSION_GUIDE.md](EXTENSION_GUIDE.md)

### 3. Inventory Management

- Automatic inventory tracking
- Real-time availability checks
- Low-stock alerts
- Reorder point notifications
- Visual inventory status dashboard

### 4. Firearm Tracking

Special features for firearms:
- Serial number recording
- Automatic employee highlighting (red background)
- Separate audit logging
- Enhanced security controls

### 5. Audit Trail

Complete transaction logging:
- Who assigned what equipment
- When it was assigned
- Previous and new quantities
- Natural language command used
- All changes tracked permanently

### 6. Security

Multiple security layers:
- Google Workspace authentication
- Sheet-level permissions
- Protected ranges for auto-calculated fields
- OAuth scopes properly limited
- Input validation and sanitization
- Role-based access control (optional)

## Project Structure

```
equipment-assignment-system/
│
├── Frontend
│   ├── index.html          # Main UI
│   ├── styles.css          # Styling
│   └── app.js              # Frontend logic
│
├── Backend (Google Apps Script)
│   ├── Code.gs                    # Main entry point
│   ├── EmployeeService.gs         # Employee operations
│   ├── EquipmentService.gs        # Inventory operations
│   ├── TransactionLogger.gs       # Audit logging
│   └── NaturalLanguageParser.gs   # NL command parsing
│
├── Documentation
│   ├── README.md              # This file
│   ├── ARCHITECTURE.md        # Architecture details
│   ├── DEPLOYMENT.md          # Deployment guide
│   ├── SHEET_SCHEMAS.md       # Database schema
│   ├── SECURITY.md            # Security practices
│   └── EXTENSION_GUIDE.md     # Extension guide
│
└── Configuration
    ├── appsscript.json        # Apps Script manifest
    └── PROJECT_STRUCTURE.md   # Project overview
```

## Use Cases

### Law Enforcement Agency
- Track uniform assignments
- Manage firearm assignments with serial numbers
- Audit trail for compliance
- Multi-location support

### Security Company
- Equipment issuance tracking
- Inventory management
- Employee onboarding
- Equipment returns/transfers

### Corporate Facilities
- Safety equipment assignments
- PPE distribution
- Tools and equipment checkout
- Compliance documentation

### Educational Institutions
- Athletic equipment
- Lab equipment assignments
- Facility access items
- Student accountability

## Screenshots

**Main Assignment Form:**
- Clean, intuitive interface
- Dropdown menus for sizes
- Quantity selectors
- Special firearm section

**Natural Language Input:**
- Text area for commands
- Parsed result preview
- Success/error feedback

**Inventory Dashboard:**
- Real-time stock levels
- Color-coded alerts
- Low stock warnings
- Quick overview

## Technology Details

### Why Google Sheets as Database?

**Advantages:**
- No infrastructure setup or costs
- Built-in UI for data viewing/editing
- Automatic backups and version history
- Familiar to non-technical users
- Easy data export and reporting
- Built-in access control

**Limitations:**
- Maximum 5 million cells per spreadsheet
- Slower than traditional databases
- Limited to ~10,000 employees
- No complex SQL queries

**When to Scale:**
See [EXTENSION_GUIDE.md](EXTENSION_GUIDE.md) for migration to Cloud SQL or Firebase.

### Performance

**Expected Response Times:**
- Simple reads: 200-500ms
- Equipment assignment: 1-3 seconds
- Bulk operations: 3-10 seconds
- Natural language parsing: 500ms-1s

**Optimization:**
- Caching for frequently accessed data
- Batch operations for multiple updates
- Lazy loading for large datasets
- Named ranges for faster access

## Extending the System

The system is designed to be easily extended. See [EXTENSION_GUIDE.md](EXTENSION_GUIDE.md) for:

### Adding Features
- New equipment types
- Email notifications
- Dashboard and reporting
- Mobile app integration
- Barcode scanning
- Bulk import/export

### Scaling
- Upgrading to LLM-based parser
- Migrating to Cloud SQL
- Firebase/Firestore integration
- Performance optimization
- Caching strategies

### Integrations
- HR system integration
- Active Directory sync
- Third-party APIs
- Custom workflows

## Security & Compliance

### Security Features
- Multi-layer security (Google + Apps Script + Sheets)
- Authentication via Google accounts
- HTTPS encryption for all traffic
- Audit logging for all actions
- Protected ranges for critical data
- Input validation and sanitization

### Compliance
- GDPR-ready (data export, deletion)
- CCPA-compliant
- ATF firearm record requirements
- 7-year audit trail retention
- Role-based access control

**Full details**: [SECURITY.md](SECURITY.md)

## Maintenance

### Daily
- Review transaction log
- Check for errors or anomalies

### Weekly
- Verify inventory counts
- Review low stock items

### Monthly
- Run inventory reconciliation
- Archive old transactions
- Review access permissions
- Update reorder points

### Automated (Optional)
- Daily low-stock email alerts
- Weekly summary reports
- Monthly backup exports
- Gun assignment notifications

## Troubleshooting

### Common Issues

**"Authorization Required" Error:**
- Run any function manually in Apps Script
- Complete the authorization flow
- Redeploy the web app

**Web App Shows Old Version:**
- Deploy a new version
- Clear browser cache
- Use the new deployment URL

**Inventory Counts Don't Match:**
- Run `reconcileInventory()` function
- Review discrepancies report
- Manually correct if needed

**Natural Language Parser Not Working:**
- Verify command format
- Include rank in command
- Include sizes for clothing
- Consider upgrading to LLM parser

**Full troubleshooting guide**: [DEPLOYMENT.md](DEPLOYMENT.md)

## Support

### Documentation
- Review the comprehensive documentation in this repository
- Check code comments for implementation details
- See [Google Apps Script documentation](https://developers.google.com/apps-script)

### Issues
- Review the DEPLOYMENT.md troubleshooting section
- Check the SECURITY.md for security-related questions
- Consult EXTENSION_GUIDE.md for customization help

## License

This project is provided as-is for educational and internal use. Modify and extend as needed for your organization.

## Version History

### v1.0 (Current)
- Initial release
- Form-based equipment assignment
- Natural language command support (regex-based)
- Inventory tracking
- Transaction logging
- Gun assignment tracking with serial numbers
- Mobile-responsive UI
- Complete documentation

### Future Versions (Planned)
- LLM-based natural language parser
- Advanced dashboards with Data Studio
- Email notification system
- Mobile app (iOS/Android)
- Barcode scanner integration
- Advanced reporting features

## Credits

Built with:
- Google Apps Script
- Google Sheets
- Modern web technologies (HTML5, CSS3, ES6+)

Designed for:
- Law enforcement agencies
- Security companies
- Corporate facilities management
- Any organization tracking equipment assignments

## Getting Started

Ready to deploy? Follow these steps:

1. **Read the [DEPLOYMENT.md](DEPLOYMENT.md)** guide
2. **Create your Google Spreadsheet**
3. **Copy the code files** to Apps Script
4. **Run initialization** and deploy
5. **Test the system** with sample data
6. **Review [SECURITY.md](SECURITY.md)** and implement best practices
7. **Train your users** on the system
8. **Go live!**

**Questions?** Review the documentation or check the troubleshooting sections.

---

## Quick Links

- [Architecture Overview](ARCHITECTURE.md)
- [Deployment Guide](DEPLOYMENT.md)
- [Security Best Practices](SECURITY.md)
- [Extension Guide](EXTENSION_GUIDE.md)
- [Database Schema](SHEET_SCHEMAS.md)

---

**Equipment Assignment System v1.0**
A professional, production-ready solution for equipment management.
#   E q u i p m e n t - A s s i g n m e n t - S y s t e m  
 