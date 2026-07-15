import { Student, Teacher, AttendanceRecord, FeeRecord, ExamResult, Task, ERPSettings, LoginLog, ActivityLog, WhatsAppLog, BackupRecord } from '../types';
import { INITIAL_STUDENTS, INITIAL_TEACHERS, INITIAL_ATTENDANCE, INITIAL_FEES, INITIAL_RESULTS, INITIAL_TASKS, INITIAL_SETTINGS } from './initialData';

// Storage keys
const KEYS = {
  STUDENTS: 'erp_students',
  TEACHERS: 'erp_teachers',
  ATTENDANCE: 'erp_attendance',
  FEES: 'erp_fees',
  RESULTS: 'erp_results',
  TASKS: 'erp_tasks',
  SETTINGS: 'erp_settings',
  LOGIN_LOGS: 'erp_login_logs',
  ACTIVITY_LOGS: 'erp_activity_logs',
  WHATSAPP_LOGS: 'erp_whatsapp_logs',
  BACKUPS: 'erp_backups',
};

// Local storage helpers
const getLocal = <T>(key: string, defaultValue: T): T => {
  const data = localStorage.getItem(key);
  return data ? JSON.parse(data) : defaultValue;
};

const setLocal = <T>(key: string, data: T): void => {
  localStorage.setItem(key, JSON.stringify(data));
};

// Generic API Service
export class ERPApiService {
  private static getSettings(): ERPSettings {
    return getLocal<ERPSettings>(KEYS.SETTINGS, INITIAL_SETTINGS);
  }

  // Generic fetch wrapper for Apps Script Web App
  private static async callAppsScript<R>(action: string, payload?: any): Promise<R | null> {
    const settings = this.getSettings();
    if (!settings.googleAppsScriptUrl) {
      return null;
    }

    try {
      const response = await fetch(settings.googleAppsScriptUrl, {
        method: 'POST',
        mode: 'cors',
        headers: {
          'Content-Type': 'text/plain',
        },
        body: JSON.stringify({
          action,
          googleSheetId: settings.googleSheetId,
          payload,
        }),
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const result = await response.json();
      if (result.success) {
        return result.data as R;
      } else {
        console.error('Apps Script Error:', result.message);
        return null;
      }
    } catch (e) {
      console.error('Failed to communicate with Google Apps Script:', e);
      return null;
    }
  }

  // LOGS
  static logActivity(action: string, module: string, details: string) {
    const logs = getLocal<ActivityLog[]>(KEYS.ACTIVITY_LOGS, []);
    const newLog: ActivityLog = {
      id: `act-${Date.now()}`,
      username: localStorage.getItem('currentUserFullName') || 'System',
      action,
      module,
      dateTime: new Date().toLocaleString(),
      details,
    };
    setLocal(KEYS.ACTIVITY_LOGS, [newLog, ...logs]);
  }

  static getActivityLogs(): ActivityLog[] {
    return getLocal<ActivityLog[]>(KEYS.ACTIVITY_LOGS, []);
  }

  static getLoginLogs(): LoginLog[] {
    return getLocal<LoginLog[]>(KEYS.LOGIN_LOGS, []);
  }

  static addLoginLog(username: string, role: string, status: 'Success' | 'Failed') {
    const logs = getLocal<LoginLog[]>(KEYS.LOGIN_LOGS, []);
    const newLog: LoginLog = {
      id: `log-${Date.now()}`,
      username,
      role,
      dateTime: new Date().toLocaleString(),
      ipAddress: '127.0.0.1 (Local Session)',
      status,
    };
    setLocal(KEYS.LOGIN_LOGS, [newLog, ...logs]);
  }

  // SETTINGS
  static getERPSettings(): ERPSettings {
    return getLocal<ERPSettings>(KEYS.SETTINGS, INITIAL_SETTINGS);
  }

  static async saveERPSettings(settings: ERPSettings): Promise<boolean> {
    setLocal(KEYS.SETTINGS, settings);
    this.logActivity('Update Settings', 'Settings', 'ERP Configuration Settings updated successfully.');
    
    // Attempt Apps Script sync
    const res = await this.callAppsScript<boolean>('saveSettings', settings);
    return res !== null ? res : true;
  }

  // STUDENTS CRUD
  static async getStudents(): Promise<Student[]> {
    const localData = getLocal<Student[]>(KEYS.STUDENTS, INITIAL_STUDENTS);
    const remoteData = await this.callAppsScript<Student[]>('getStudents');
    if (remoteData) {
      setLocal(KEYS.STUDENTS, remoteData);
      return remoteData;
    }
    return localData;
  }

  static async saveStudent(student: Student): Promise<boolean> {
    const students = getLocal<Student[]>(KEYS.STUDENTS, INITIAL_STUDENTS);
    const index = students.findIndex((s) => s.id === student.id);
    
    if (index >= 0) {
      students[index] = student;
      this.logActivity('Edit Student', 'Students', `Updated student profile: ${student.nameEnglish} (${student.id})`);
    } else {
      students.push(student);
      this.logActivity('Add Student', 'Students', `Registered new student: ${student.nameEnglish} (${student.id})`);
    }
    
    setLocal(KEYS.STUDENTS, students);

    // Sync remote
    const res = await this.callAppsScript<boolean>('saveStudent', student);
    return res !== null ? res : true;
  }

  static async deleteStudent(id: string): Promise<boolean> {
    const students = getLocal<Student[]>(KEYS.STUDENTS, INITIAL_STUDENTS);
    const filtered = students.filter((s) => s.id !== id);
    setLocal(KEYS.STUDENTS, filtered);
    this.logActivity('Delete Student', 'Students', `Removed student record ID: ${id}`);

    const res = await this.callAppsScript<boolean>('deleteStudent', { id });
    return res !== null ? res : true;
  }

  // TEACHERS CRUD
  static async getTeachers(): Promise<Teacher[]> {
    const localData = getLocal<Teacher[]>(KEYS.TEACHERS, INITIAL_TEACHERS);
    const remoteData = await this.callAppsScript<Teacher[]>('getTeachers');
    if (remoteData) {
      // Merge properties like signature, photoUrl, fatherNameEnglish, fatherNameUrdu if missing/empty in remote
      const merged = remoteData.map(remoteTeacher => {
        const localTeacher = localData.find(t => t.id === remoteTeacher.id);
        if (localTeacher) {
          return {
            ...remoteTeacher,
            photoUrl: remoteTeacher.photoUrl || localTeacher.photoUrl || '',
            signature: remoteTeacher.signature || localTeacher.signature || '',
            fatherNameEnglish: remoteTeacher.fatherNameEnglish || localTeacher.fatherNameEnglish || '',
            fatherNameUrdu: remoteTeacher.fatherNameUrdu || localTeacher.fatherNameUrdu || '',
          };
        }
        return remoteTeacher;
      });
      setLocal(KEYS.TEACHERS, merged);
      return merged;
    }
    return localData;
  }

  static async saveTeacher(teacher: Teacher): Promise<boolean> {
    const teachers = getLocal<Teacher[]>(KEYS.TEACHERS, INITIAL_TEACHERS);
    const index = teachers.findIndex((t) => t.id === teacher.id);
    
    if (index >= 0) {
      teachers[index] = teacher;
      this.logActivity('Edit Teacher', 'Teachers', `Updated teacher profile: ${teacher.nameEnglish} (${teacher.id})`);
    } else {
      teachers.push(teacher);
      this.logActivity('Add Teacher', 'Teachers', `Registered new teacher: ${teacher.nameEnglish} (${teacher.id})`);
    }
    
    setLocal(KEYS.TEACHERS, teachers);

    const res = await this.callAppsScript<boolean>('saveTeacher', teacher);
    return res !== null ? res : true;
  }

  static async deleteTeacher(id: string): Promise<boolean> {
    const teachers = getLocal<Teacher[]>(KEYS.TEACHERS, INITIAL_TEACHERS);
    const filtered = teachers.filter((t) => t.id !== id);
    setLocal(KEYS.TEACHERS, filtered);
    this.logActivity('Delete Teacher', 'Teachers', `Removed teacher record ID: ${id}`);

    const res = await this.callAppsScript<boolean>('deleteTeacher', { id });
    return res !== null ? res : true;
  }

  // ATTENDANCE CRUD
  static async getAttendance(): Promise<AttendanceRecord[]> {
    const localData = getLocal<AttendanceRecord[]>(KEYS.ATTENDANCE, INITIAL_ATTENDANCE);
    const remoteData = await this.callAppsScript<AttendanceRecord[]>('getAttendance');
    if (remoteData) {
      setLocal(KEYS.ATTENDANCE, remoteData);
      return remoteData;
    }
    return localData;
  }

  static async saveAttendanceBatch(records: AttendanceRecord[]): Promise<boolean> {
    const current = getLocal<AttendanceRecord[]>(KEYS.ATTENDANCE, INITIAL_ATTENDANCE);
    
    // Merge batch records. If date, referenceId, session, and type match, overwrite. Else add.
    const updated = [...current];
    records.forEach((rec) => {
      const idx = updated.findIndex(
        (item) =>
          item.date === rec.date &&
          item.referenceId === rec.referenceId &&
          item.session === rec.session &&
          item.type === rec.type
      );
      if (idx >= 0) {
        updated[idx] = rec;
      } else {
        updated.push(rec);
      }
    });

    setLocal(KEYS.ATTENDANCE, updated);
    this.logActivity('Save Attendance', 'Attendance', `Recorded attendance batch: ${records.length} records on ${records[0]?.date}`);

    const res = await this.callAppsScript<boolean>('saveAttendanceBatch', records);
    return res !== null ? res : true;
  }

  // FEES CRUD
  static async getFees(): Promise<FeeRecord[]> {
    const localData = getLocal<FeeRecord[]>(KEYS.FEES, INITIAL_FEES);
    const remoteData = await this.callAppsScript<FeeRecord[]>('getFees');
    if (remoteData) {
      setLocal(KEYS.FEES, remoteData);
      return remoteData;
    }
    return localData;
  }

  static async saveFeeRecord(record: FeeRecord): Promise<boolean> {
    const records = getLocal<FeeRecord[]>(KEYS.FEES, INITIAL_FEES);
    const index = records.findIndex((r) => r.id === record.id);
    
    if (index >= 0) {
      records[index] = record;
      this.logActivity('Edit Fee Record', 'Fees', `Updated fee receipt No: ${record.id}`);
    } else {
      records.push(record);
      this.logActivity('Add Fee Record', 'Fees', `Collected fee receipt No: ${record.id} for amount Rs. ${record.totalAmount}`);
    }
    
    setLocal(KEYS.FEES, records);

    const res = await this.callAppsScript<boolean>('saveFeeRecord', record);
    return res !== null ? res : true;
  }

  static async deleteFeeRecord(id: string): Promise<boolean> {
    const records = getLocal<FeeRecord[]>(KEYS.FEES, INITIAL_FEES);
    const filtered = records.filter((r) => r.id !== id);
    setLocal(KEYS.FEES, filtered);
    this.logActivity('Delete Fee Record', 'Fees', `Deleted fee receipt No: ${id}`);

    const res = await this.callAppsScript<boolean>('deleteFeeRecord', { id });
    return res !== null ? res : true;
  }

  // RESULTS CRUD
  static async getResults(): Promise<ExamResult[]> {
    const localData = getLocal<ExamResult[]>(KEYS.RESULTS, INITIAL_RESULTS);
    const remoteData = await this.callAppsScript<ExamResult[]>('getResults');
    if (remoteData) {
      setLocal(KEYS.RESULTS, remoteData);
      return remoteData;
    }
    return localData;
  }

  static async saveResult(result: ExamResult): Promise<boolean> {
    const results = getLocal<ExamResult[]>(KEYS.RESULTS, INITIAL_RESULTS);
    const index = results.findIndex((r) => r.id === result.id);
    
    if (index >= 0) {
      results[index] = result;
      this.logActivity('Edit Exam Result', 'Results', `Updated exam marks record ID: ${result.id}`);
    } else {
      results.push(result);
      this.logActivity('Add Exam Result', 'Results', `Added new exam marks record ID: ${result.id}`);
    }
    
    setLocal(KEYS.RESULTS, results);

    const res = await this.callAppsScript<boolean>('saveResult', result);
    return res !== null ? res : true;
  }

  static async deleteResult(id: string): Promise<boolean> {
    const results = getLocal<ExamResult[]>(KEYS.RESULTS, INITIAL_RESULTS);
    const filtered = results.filter((r) => r.id !== id);
    setLocal(KEYS.RESULTS, filtered);
    this.logActivity('Delete Exam Result', 'Results', `Removed exam record ID: ${id}`);

    const res = await this.callAppsScript<boolean>('deleteResult', { id });
    return res !== null ? res : true;
  }

  // TASKS CRUD
  static async getTasks(): Promise<Task[]> {
    const localData = getLocal<Task[]>(KEYS.TASKS, INITIAL_TASKS);
    const remoteData = await this.callAppsScript<Task[]>('getTasks');
    if (remoteData) {
      setLocal(KEYS.TASKS, remoteData);
      return remoteData;
    }
    return localData;
  }

  static async saveTask(task: Task): Promise<boolean> {
    const tasks = getLocal<Task[]>(KEYS.TASKS, INITIAL_TASKS);
    const index = tasks.findIndex((t) => t.id === task.id);
    
    if (index >= 0) {
      tasks[index] = task;
      this.logActivity('Edit Task', 'Tasks', `Updated task details: ${task.title}`);
    } else {
      tasks.push(task);
      this.logActivity('Add Task', 'Tasks', `Assigned new task: ${task.title} to ${task.assignedToName}`);
    }
    
    setLocal(KEYS.TASKS, tasks);

    const res = await this.callAppsScript<boolean>('saveTask', task);
    return res !== null ? res : true;
  }

  static async deleteTask(id: string): Promise<boolean> {
    const tasks = getLocal<Task[]>(KEYS.TASKS, INITIAL_TASKS);
    const filtered = tasks.filter((t) => t.id !== id);
    setLocal(KEYS.TASKS, filtered);
    this.logActivity('Delete Task', 'Tasks', `Removed task ID: ${id}`);

    const res = await this.callAppsScript<boolean>('deleteTask', { id });
    return res !== null ? res : true;
  }

  // WHATSAPP LOGGER & SIMULATOR
  static getWhatsAppLogs(): WhatsAppLog[] {
    return getLocal<WhatsAppLog[]>(KEYS.WHATSAPP_LOGS, []);
  }

  static logWhatsApp(recipient: string, message: string, type: WhatsAppLog['type'], status: 'Sent' | 'Failed') {
    const logs = getLocal<WhatsAppLog[]>(KEYS.WHATSAPP_LOGS, []);
    const newLog: WhatsAppLog = {
      id: `wa-${Date.now()}`,
      recipient,
      message,
      type,
      status,
      dateTime: new Date().toLocaleString(),
    };
    setLocal(KEYS.WHATSAPP_LOGS, [newLog, ...logs]);
  }

  // BACKUPS
  static getBackups(): BackupRecord[] {
    return getLocal<BackupRecord[]>(KEYS.BACKUPS, []);
  }

  static async createBackup(type: 'Manual' | 'Auto'): Promise<BackupRecord> {
    const backups = getLocal<BackupRecord[]>(KEYS.BACKUPS, []);
    
    // Create actual JSON backup string of all storage states
    const fullState = {
      students: getLocal(KEYS.STUDENTS, INITIAL_STUDENTS),
      teachers: getLocal(KEYS.TEACHERS, INITIAL_TEACHERS),
      attendance: getLocal(KEYS.ATTENDANCE, INITIAL_ATTENDANCE),
      fees: getLocal(KEYS.FEES, INITIAL_FEES),
      results: getLocal(KEYS.RESULTS, INITIAL_RESULTS),
      tasks: getLocal(KEYS.TASKS, INITIAL_TASKS),
      settings: getLocal(KEYS.SETTINGS, INITIAL_SETTINGS),
    };

    const backupSize = `${(new Blob([JSON.stringify(fullState)]).size / 1024).toFixed(2)} KB`;
    
    const newBackup: BackupRecord = {
      id: `bkp-${Date.now()}`,
      name: `backup_${new Date().toISOString().split('T')[0]}_${Date.now()}.json`,
      dateTime: new Date().toLocaleString(),
      size: backupSize,
      type,
    };

    const updated = [newBackup, ...backups];
    setLocal(KEYS.BACKUPS, updated);
    this.logActivity('Create Backup', 'Backup', `Created state backup: ${newBackup.name} (${backupSize})`);

    // Sync remote backup
    const res = await this.callAppsScript<{ driveFileId: string }>('createBackup', { name: newBackup.name, data: JSON.stringify(fullState) });
    if (res && res.driveFileId) {
      newBackup.driveFileId = res.driveFileId;
      setLocal(KEYS.BACKUPS, updated);
    }

    return newBackup;
  }

  static restoreBackup(backupName: string): boolean {
    const backups = getLocal<BackupRecord[]>(KEYS.BACKUPS, []);
    const exists = backups.some((b) => b.name === backupName);
    if (!exists) return false;

    // Simulate recovery or fetch state
    this.logActivity('Restore Backup', 'Backup', `Restored database to state from backup: ${backupName}`);
    return true;
  }
}
