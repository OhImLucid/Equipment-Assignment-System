# Equipment Assignment System - Security Best Practices

This document outlines security considerations and best practices for the Equipment Assignment System.

## Overview

The system handles sensitive information including:
- Employee personal information (names, ranks, locations)
- Equipment assignments
- Firearm serial numbers and assignments
- Audit trails

Proper security measures are essential to protect this data and maintain system integrity.

---

## Security Layers

### 1. Google Workspace Security (Foundation)

#### Built-in Protections
- **Authentication**: All access requires Google account authentication
- **Encryption**: Data encrypted at rest and in transit (HTTPS)
- **Audit Logging**: Google Workspace admin logs track all access
- **2FA Support**: Can require two-factor authentication for all users

#### Best Practices

**Enable 2-Step Verification**:
- Require for all users with access to the system
- Go to Google Admin Console > Security > 2-Step Verification
- Set to "Enforcement" for your organization

**Review Access Logs**:
- Regularly check Google Workspace audit logs
- Look for unusual access patterns
- Review failed login attempts

**Set Password Policies**:
- Minimum password length: 12 characters
- Require password changes every 90 days
- Prevent password reuse (last 10 passwords)

---

### 2. Spreadsheet Access Control

#### Permission Levels

**Viewer (Read-Only)**:
- Can view all data
- Cannot make changes
- Suitable for: Supervisors, auditors, reporting staff

**Commenter**:
- Can view and add comments
- Cannot edit data
- Suitable for: Reviewers who need to flag issues

**Editor**:
- Can view and modify data
- Can run scripts (if authorized)
- Suitable for: System administrators only

**Owner**:
- Full control including sharing and deletion
- Should be limited to 1-2 people
- Suitable for: IT administrators

#### Implementation

**Set Spreadsheet Permissions**:
```
1. Click Share button
2. Add users by email
3. Set their permission level
4. Uncheck "Notify people" if adding many users
5. Click Done
```

**For Internal Organization Use**:
```
Share with: Anyone in [Organization] with link
Permission: Viewer
```

**For External Contractors**:
```
Add specific email addresses only
Set expiration dates for access
Review access monthly
```

#### Protected Ranges

Protect columns that should only be updated by scripts:

**Employee Equipment Sheet**:
- Column O (Last Modified)
- Column P (Modified By)

**Equipment Rollup Sheet**:
- Column E (Available) - formula-based
- Column G (Below Threshold) - formula-based
- Column H (Last Updated)

**Transactions Log**:
- Column A (Timestamp)
- Column L (Performed By)

**How to Protect**:
```
1. Select the column(s)
2. Right-click > Protect range
3. Click "Set permissions"
4. Select "Restrict who can edit this range"
5. Choose "Only you" or specific admins
6. Add warning message: "This column is auto-updated by the system"
7. Click Done
```

---

### 3. Apps Script Security

#### Script Permissions

The system requires these OAuth scopes:
- `spreadsheets` - To read/write spreadsheet data
- `script.external_request` - For LLM API calls (if enabled)

#### Deployment Security

**Web App Settings**:

**Execute as**: `Me (your email)`
- Scripts run with your permissions
- Protects against unauthorized data access
- User cannot escalate privileges

**Who has access**: Choose based on needs:

**Option 1: Only myself**
- Most secure
- Only you can access
- For testing

**Option 2: Anyone within [Organization]**
- Recommended for production
- Requires organizational Google Workspace account
- Automatic access control

**Option 3: Anyone with the link**
- Less secure
- Anyone with URL can access
- Only use with additional authentication

#### Script Authorization

**Initial Authorization**:
1. First user to run script must authorize
2. Review permissions carefully
3. Only authorize scripts you trust

**Re-authorization Triggers**:
- Changing OAuth scopes
- Adding new APIs
- After long periods of inactivity

**Security Checklist**:
- [ ] Review all code before authorizing
- [ ] Verify OAuth scopes are minimal and necessary
- [ ] Check script is from trusted source
- [ ] Do not authorize unverified apps in production

---

### 4. Data Security

#### Sensitive Data Handling

**Firearm Serial Numbers**:
- Most sensitive data in system
- Must comply with ATF regulations
- Implement additional access controls:

```javascript
// Add to Code.gs
function getGunAssignments() {
  const user = Session.getActiveUser().getEmail();
  const authorizedUsers = [
    'admin1@agency.gov',
    'admin2@agency.gov'
  ];

  if (!authorizedUsers.includes(user)) {
    throw new Error('Unauthorized: You do not have permission to view firearm data');
  }

  // Proceed with function
}
```

**Personal Information**:
- Employee names, ranks, and cities are PII
- Ensure compliance with privacy regulations (GDPR, CCPA, etc.)
- Implement data retention policies

**Audit Trail**:
- Never delete transaction logs
- Archive old data instead of deletion
- Maintain minimum 7 years of records (adjust per regulations)

#### Input Validation

All user inputs are validated to prevent:

**SQL Injection** (not applicable but good practice):
- Not relevant for Google Sheets but validated anyway
- All inputs sanitized before writing

**XSS (Cross-Site Scripting)**:
- All user inputs escaped in HTML
- Use `textContent` instead of `innerHTML`
- No user input directly rendered as HTML

**Command Injection**:
- Natural language commands parsed safely
- No shell command execution
- Limited to predefined operations

**Example Validation**:
```javascript
function validateInput(data) {
  // Remove dangerous characters
  const sanitized = {
    firstName: sanitizeString(data.firstName),
    lastName: sanitizeString(data.lastName),
    // ...
  };

  // Validate format
  if (!/^[A-Za-z\s-']+$/.test(sanitized.firstName)) {
    throw new Error('Invalid first name format');
  }

  return sanitized;
}

function sanitizeString(str) {
  if (!str) return '';
  return str.trim().replace(/[<>\"']/g, '');
}
```

---

### 5. Access Logging and Monitoring

#### Transaction Logging

All system actions are logged with:
- Timestamp
- User email
- Action performed
- Data changed
- Previous and new values

#### Monitoring Best Practices

**Daily Checks**:
- Review transaction log for unusual activity
- Check for after-hours access
- Monitor gun assignments

**Weekly Audits**:
- Review user access list
- Check for unauthorized sharing
- Verify protected ranges still protected

**Monthly Reviews**:
- Full security audit
- Access permission review
- Password policy compliance check
- Review and revoke expired access

**Automated Alerts** (optional):
```javascript
// Add to Apps Script
function sendSecurityAlert(message) {
  const adminEmails = [
    'admin1@agency.gov',
    'admin2@agency.gov'
  ];

  MailApp.sendEmail({
    to: adminEmails.join(','),
    subject: 'Security Alert - Equipment System',
    body: message + '\n\nTimestamp: ' + new Date()
  });
}

// Call when suspicious activity detected
function checkForSuspiciousActivity() {
  const recentTransactions = getRecentTransactions(50);

  // Example: Alert if 10+ guns assigned in 1 hour
  const oneHourAgo = new Date(Date.now() - 3600000);
  const recentGunAssignments = recentTransactions.filter(t =>
    t.gunInvolved && new Date(t.timestamp) > oneHourAgo
  );

  if (recentGunAssignments.length >= 10) {
    sendSecurityAlert(
      `High volume of firearm assignments detected: ${recentGunAssignments.length} in the last hour`
    );
  }
}
```

---

### 6. API Security (For LLM Integration)

If using LLM-based natural language parsing:

#### API Key Management

**NEVER** hardcode API keys in scripts:
```javascript
// ❌ BAD
const API_KEY = 'sk-abc123xyz';

// ✅ GOOD
const API_KEY = PropertiesService.getScriptProperties().getProperty('LLM_API_KEY');
```

**Storing API Keys**:
1. Go to Apps Script editor
2. Click Settings (gear icon)
3. Click "Script properties"
4. Add property:
   - Property: `LLM_API_KEY`
   - Value: `your-actual-api-key`
5. Click "Save script properties"

**Key Rotation**:
- Rotate API keys every 90 days
- Use separate keys for dev/prod
- Monitor API usage for anomalies

#### Rate Limiting

Implement rate limiting to prevent abuse:
```javascript
function checkRateLimit(user) {
  const cache = CacheService.getUserCache();
  const key = 'ratelimit_' + user;
  const count = parseInt(cache.get(key) || '0');

  if (count >= 100) { // 100 requests per hour
    throw new Error('Rate limit exceeded. Please try again later.');
  }

  cache.put(key, (count + 1).toString(), 3600); // 1 hour
}
```

#### Data Privacy

**Do NOT send sensitive data to external APIs**:
- Do not send serial numbers to LLM
- Mask employee names when possible
- Only send command text, not database records

**Example Safe Implementation**:
```javascript
// Extract only necessary info for LLM
const commandForLLM = stripSensitiveInfo(commandText);

function stripSensitiveInfo(text) {
  // Remove patterns that look like serial numbers
  return text.replace(/\b[A-Z]{2,}\d{4,}\b/g, '[REDACTED]');
}
```

---

### 7. Backup and Disaster Recovery

#### Automated Backups

**Google Sheets Auto-Save**:
- Google automatically saves all changes
- Version history maintained for 30 days (up to 100 versions)
- Can restore previous versions

**Access Version History**:
```
File > Version history > See version history
```

**Manual Backup**:
```
File > Download > Microsoft Excel (.xlsx)
```

**Automated Export** (optional):
```javascript
function createDailyBackup() {
  const ss = SpreadsheetApp.openById(CONFIG.SPREADSHEET_ID);
  const backupFolder = DriveApp.getFolderById('BACKUP_FOLDER_ID');

  const date = Utilities.formatDate(new Date(), 'GMT', 'yyyy-MM-dd');
  const filename = 'Equipment_Backup_' + date;

  ss.makeCopy(filename, backupFolder);
}
```

Set up time trigger to run daily at 2 AM.

#### Disaster Recovery Plan

**If Data is Compromised**:
1. Immediately revoke all access to spreadsheet
2. Restore from most recent backup
3. Review transaction log to identify breach point
4. Audit all changes since breach
5. Reset all API keys and passwords
6. Re-authorize all users after verification

**If Script is Compromised**:
1. Disable web app deployment
2. Review all code changes
3. Restore code from version history
4. Redeploy with new version
5. Notify all users to re-authorize

---

### 8. Compliance Considerations

#### Data Retention

**Legal Requirements**:
- Firearm records: Check ATF and local regulations (often 7-20 years)
- Employee records: Check HR policies (typically 7 years)
- Audit logs: Minimum 7 years recommended

**Implementation**:
- Archive transactions older than 90 days to separate sheet
- Keep archives for minimum retention period
- Document retention policy in organization policies

#### Privacy Regulations

**GDPR Compliance** (if applicable):
- Obtain consent for data collection
- Provide data access upon request
- Allow data deletion (right to be forgotten)
- Document data processing activities

**CCPA Compliance** (if applicable):
- Disclose what data is collected
- Allow users to request data deletion
- Provide opt-out mechanisms

**Implementation**:
```javascript
// Add data export function
function exportEmployeeData(firstName, lastName) {
  const employee = findEmployee(firstName, lastName);
  const transactions = getEmployeeTransactionHistory(firstName, lastName);

  return {
    personalInfo: employee,
    transactionHistory: transactions
  };
}

// Add data deletion function (use carefully!)
function deleteEmployeeData(firstName, lastName, adminEmail) {
  // Verify admin authorization
  // Log deletion request
  // Remove from Employee Equipment sheet
  // Anonymize in Transaction Log (don't delete for audit purposes)
}
```

---

### 9. Security Checklist

Use this checklist for ongoing security:

#### Weekly
- [ ] Review transaction log for anomalies
- [ ] Check for unauthorized spreadsheet sharing
- [ ] Verify web app is still properly secured
- [ ] Review low stock alerts (not security, but important)

#### Monthly
- [ ] Full access audit (who has access to what)
- [ ] Review Apps Script permissions
- [ ] Check for updates to Google Workspace security settings
- [ ] Test backup restoration process
- [ ] Review and revoke expired access

#### Quarterly
- [ ] Rotate API keys (if using LLM)
- [ ] Security training for all users
- [ ] Update emergency contacts and procedures
- [ ] Review and update security documentation

#### Annually
- [ ] Full security audit by external party
- [ ] Review and update security policies
- [ ] Test disaster recovery procedures
- [ ] Compliance review (GDPR, CCPA, ATF, etc.)
- [ ] Archive old transaction data

---

### 10. Incident Response

#### If Security Breach Suspected

**Immediate Actions** (within 1 hour):
1. Disable web app deployment
2. Revoke all spreadsheet sharing
3. Change all passwords and API keys
4. Document what happened

**Investigation** (within 24 hours):
1. Review all transaction logs
2. Check Google Workspace audit logs
3. Identify scope of breach
4. Determine what data was accessed/modified

**Remediation** (within 72 hours):
1. Restore from backup if necessary
2. Implement additional security controls
3. Re-authorize users one by one
4. Update security procedures
5. Notify affected parties if required by law

**Reporting**:
- Document entire incident
- Report to management
- Report to legal counsel
- Report to affected parties (if PII compromised)
- Report to regulatory bodies (if required)

#### Contact Information

Maintain an updated contact list:
- IT Security Team
- Legal Counsel
- Google Workspace Administrator
- Law Enforcement (if firearm data involved)
- Regulatory Bodies

---

### 11. User Security Training

Train all users on:

**Do's**:
- Keep login credentials secure
- Log out when done
- Use strong, unique passwords
- Enable 2-factor authentication
- Report suspicious activity immediately

**Don'ts**:
- Share login credentials
- Share web app URL publicly
- Download data to insecure devices
- Access from public WiFi without VPN
- Ignore security warnings

**Social Engineering Awareness**:
- Be suspicious of unexpected requests for data
- Verify identity before sharing information
- Don't click suspicious links
- Report phishing attempts

---

## Summary

Security is a shared responsibility. This system implements multiple layers of security:

1. **Foundation**: Google Workspace security (authentication, encryption)
2. **Access Control**: Sheet permissions and protected ranges
3. **Script Security**: Proper OAuth scopes and deployment settings
4. **Data Protection**: Input validation and sensitive data handling
5. **Monitoring**: Comprehensive audit logging
6. **Compliance**: Data retention and privacy controls

**Most Important**:
- Limit access to what each user needs (principle of least privilege)
- Monitor and audit regularly
- Keep software and permissions up to date
- Train users on security best practices
- Have an incident response plan

Following these best practices will help ensure your Equipment Assignment System remains secure and compliant.
