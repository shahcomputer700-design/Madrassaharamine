export const GOOGLE_APPS_SCRIPT_CODE = `/**
 * ====================================================================
 * MADRASA AL-HARAMAIN AL-ARABIA - ERP SYSTEM BACKEND
 * ====================================================================
 * File: Code.gs
 * Description: Main entry point for Google Apps Script Web App API.
 * How to Deploy:
 *   1. Create a Google Sheet and copy its Spreadsheet ID.
 *   2. Go to Extensions -> Apps Script.
 *   3. Create files matching these names and paste this code.
 *   4. Click "Deploy" -> "New deployment" -> Select "Web app".
 *   5. Execute as: "Me" (your email).
 *   6. Who has access: "Anyone".
 *   7. Copy the Web App URL and paste it into the ERP Settings dashboard.
 * ====================================================================
 */

function doGet(e) {
  return ContentService.createTextOutput(JSON.stringify({ 
    success: true, 
    message: "Madrasa Al-Haramain Al-Arabia REST API is Active." 
  })).setMimeType(ContentService.MimeType.JSON);
}

function doPost(e) {
  try {
    var params = JSON.parse(e.postData.contents);
    var action = params.action;
    var sheetId = params.googleSheetId;
    var payload = params.payload;

    if (!sheetId) {
      return response({ success: false, message: "Missing Google Sheet ID configuration." });
    }

    var ss = SpreadsheetApp.openById(sheetId);
    initializeDatabase(ss); // Auto-creates tabs if they don't exist

    var result;
    switch (action) {
      // General Settings
      case "saveSettings":
        result = saveSettings(ss, payload);
        break;

      // Students
      case "getStudents":
        result = getSheetData(ss, "Students");
        break;
      case "saveStudent":
        result = saveRecord(ss, "Students", payload, "id");
        break;
      case "deleteStudent":
        result = deleteRecord(ss, "Students", payload.id, "id");
        break;

      // Teachers
      case "getTeachers":
        result = getSheetData(ss, "Teachers");
        break;
      case "saveTeacher":
        result = saveRecord(ss, "Teachers", payload, "id");
        break;
      case "deleteTeacher":
        result = deleteRecord(ss, "Teachers", payload.id, "id");
        break;

      // Attendance
      case "getAttendance":
        result = getSheetData(ss, "StudentAttendance");
        break;
      case "saveAttendanceBatch":
        result = saveAttendanceBatch(ss, payload);
        break;

      // Fees
      case "getFees":
        result = getSheetData(ss, "Fees");
        break;
      case "saveFeeRecord":
        result = saveRecord(ss, "Fees", payload, "id");
        break;
      case "deleteFeeRecord":
        result = deleteRecord(ss, "Fees", payload.id, "id");
        break;

      // Results
      case "getResults":
        result = getSheetData(ss, "Results");
        break;
      case "saveResult":
        result = saveRecord(ss, "Results", payload, "id");
        break;
      case "deleteResult":
        result = deleteRecord(ss, "Results", payload.id, "id");
        break;

      // Tasks
      case "getTasks":
        result = getSheetData(ss, "Tasks");
        break;
      case "saveTask":
        result = saveRecord(ss, "Tasks", payload, "id");
        break;
      case "deleteTask":
        result = deleteRecord(ss, "Tasks", payload.id, "id");
        break;

      // Backup to Drive
      case "createBackup":
        result = createDriveBackup(sheetId, payload.name, payload.data);
        break;

      default:
        return response({ success: false, message: "Invalid action: " + action });
    }

    return response({ success: true, data: result });
  } catch (error) {
    return response({ success: false, message: "Backend Server Error: " + error.toString() });
  }
}

function response(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}

/**
 * DATABASE INITIALIZATION (Database.gs)
 * Automatically creates sheets and column headers if missing.
 */
function initializeDatabase(ss) {
  var requiredSheets = {
    "Students": ["id", "admissionNo", "rollNo", "nameEnglish", "nameUrdu", "fatherNameEnglish", "fatherNameUrdu", "dob", "class", "contactNo", "address", "guardianName", "guardianRelation", "guardianContact", "admissionDate", "status", "photoUrl", "qrCodeUrl"],
    "Teachers": ["id", "nameEnglish", "nameUrdu", "fatherNameEnglish", "fatherNameUrdu", "contactNo", "email", "qualification", "designation", "classTeacherOf", "joiningDate", "salary", "status", "username", "password", "signature", "photoUrl"],
    "StudentAttendance": ["id", "date", "referenceId", "type", "session", "status", "remarks"],
    "Fees": ["id", "studentId", "date", "month", "admissionFee", "monthlyFee", "examFee", "otherCharges", "totalAmount", "receivedBy", "paymentMethod", "remarks"],
    "Results": ["id", "studentId", "examType", "examDate", "class", "marks", "totalObtained", "totalMarks", "percentage", "grade", "rank", "meritPosition", "status"],
    "Tasks": ["id", "title", "description", "assignedToId", "assignedToName", "dueDate", "status", "priority", "createdAt"],
    "Settings": ["key", "value"]
  };

  for (var sheetName in requiredSheets) {
    var sheet = ss.getSheetByName(sheetName);
    if (!sheet) {
      sheet = ss.insertSheet(sheetName);
      sheet.appendRow(requiredSheets[sheetName]);
    } else {
      var lastCol = sheet.getLastColumn();
      var existingHeaders = lastCol > 0 ? sheet.getRange(1, 1, 1, lastCol).getValues()[0] : [];
      var headersToAdd = [];
      for (var k = 0; k < requiredSheets[sheetName].length; k++) {
        var reqHeader = requiredSheets[sheetName][k];
        if (existingHeaders.indexOf(reqHeader) === -1) {
          headersToAdd.push(reqHeader);
        }
      }
      if (headersToAdd.length > 0) {
        var startCol = lastCol + 1;
        var range = sheet.getRange(1, startCol, 1, headersToAdd.length);
        range.setValues([headersToAdd]);
      }
    }
  }
}

/**
 * GENERIC READ HELPER
 */
function getSheetData(ss, sheetName) {
  var sheet = ss.getSheetByName(sheetName);
  var values = sheet.getDataRange().getValues();
  if (values.length <= 1) return [];

  var headers = values[0];
  var data = [];

  for (var i = 1; i < values.length; i++) {
    var row = values[i];
    var item = {};
    for (var j = 0; j < headers.length; j++) {
      var val = row[j];
      // Safely parse JSON strings (e.g. for Results.marks)
      if (typeof val === "string" && (val.startsWith("[") || val.startsWith("{"))) {
        try {
          val = JSON.parse(val);
        } catch(e) {}
      }
      item[headers[j]] = val;
    }
    data.push(item);
  }
  return data;
}

/**
 * GENERIC WRITE / UPDATE HELPER
 */
function saveRecord(ss, sheetName, payload, keyName) {
  var sheet = ss.getSheetByName(sheetName);
  var values = sheet.getDataRange().getValues();
  var headers = values[0];
  var idIndex = headers.indexOf(keyName);
  
  if (idIndex === -1) throw new Error("Key column not found: " + keyName);

  var rowIndex = -1;
  for (var i = 1; i < values.length; i++) {
    if (values[i][idIndex] === payload[keyName]) {
      rowIndex = i + 1; // 1-based index with offset
      break;
    }
  }

  // Construct row in correct column order
  var rowData = [];
  for (var j = 0; j < headers.length; j++) {
    var header = headers[j];
    var val = payload[header] !== undefined ? payload[header] : "";
    if (typeof val === "object") {
      val = JSON.stringify(val);
    }
    rowData.push(val);
  }

  if (rowIndex > -1) {
    var range = sheet.getRange(rowIndex, 1, 1, headers.length);
    range.setValues([rowData]);
  } else {
    sheet.appendRow(rowData);
  }
  return true;
}

/**
 * GENERIC DELETE HELPER
 */
function deleteRecord(ss, sheetName, idValue, keyName) {
  var sheet = ss.getSheetByName(sheetName);
  var values = sheet.getDataRange().getValues();
  var headers = values[0];
  var idIndex = headers.indexOf(keyName);

  for (var i = 1; i < values.length; i++) {
    if (values[i][idIndex] === idValue) {
      sheet.deleteRow(i + 1);
      return true;
    }
  }
  return false;
}

/**
 * BATCH ATTENDANCE HELPER
 */
function saveAttendanceBatch(ss, records) {
  var sheet = ss.getSheetByName("StudentAttendance");
  var values = sheet.getDataRange().getValues();
  var headers = values[0];

  records.forEach(function(rec) {
    // Find if duplicate exists
    var rowIndex = -1;
    for (var i = 1; i < values.length; i++) {
      var row = values[i];
      if (row[1] === rec.date && row[2] === rec.referenceId && row[4] === rec.session) {
        rowIndex = i + 1;
        break;
      }
    }

    var rowData = [];
    headers.forEach(function(h) {
      rowData.push(rec[h] !== undefined ? rec[h] : "");
    });

    if (rowIndex > -1) {
      sheet.getRange(rowIndex, 1, 1, headers.length).setValues([rowData]);
    } else {
      sheet.appendRow(rowData);
    }
  });
  return true;
}

/**
 * SAVE SETTINGS HELPER
 */
function saveSettings(ss, payload) {
  var sheet = ss.getSheetByName("Settings");
  sheet.clearContents();
  sheet.appendRow(["key", "value"]);
  for (var key in payload) {
    sheet.appendRow([key, JSON.stringify(payload[key])]);
  }
  return true;
}

/**
 * BACKUP FILE CREATOR (Backup.gs)
 * Creates a backup file of the data in the user's Google Drive.
 */
function createDriveBackup(spreadsheetId, backupName, content) {
  var spreadsheet = DriveApp.getFileById(spreadsheetId);
  var parentFolders = spreadsheet.getParents();
  var folder = parentFolders.hasNext() ? parentFolders.next() : DriveApp.getRootFolder();
  
  var file = folder.createFile(backupName, content, "application/json");
  return { driveFileId: file.getId() };
}
`;
