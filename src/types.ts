/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export type UserRole = 'Super Admin' | 'Admin' | 'Teacher' | 'Reception' | 'Accountant' | 'Read Only';

export interface User {
  id: string;
  username: string;
  fullName: string;
  role: UserRole;
  email: string;
  status: 'Active' | 'Inactive';
}

export interface Student {
  id: string; // Unique Admission ID (e.g. ADM-2026-001)
  admissionNo: string;
  rollNo: string;
  nameEnglish: string;
  nameUrdu: string;
  fatherNameEnglish: string;
  fatherNameUrdu: string;
  dob: string;
  class: string;
  contactNo: string;
  address: string;
  guardianName: string;
  guardianRelation: string;
  guardianContact: string;
  admissionDate: string;
  status: 'Active' | 'Inactive' | 'Suspended' | 'Graduated';
  photoUrl: string;
  qrCodeUrl?: string;
  // New customized fields
  quality?: 'اعلیٰ' | 'اوسط' | 'ادنیٰ';
  residentialStatus?: 'رہائشی' | 'غیررہایشی' | 'دن' | 'ظہر';
  academicLevel?: 'عربی زبان' | 'انگریزی زبان' | 'اردو زبان' | 'پرائمری' | 'مڈل' | 'ہائی';
  zakatEligible?: 'ہاں' | 'نہیں';
  medicalCondition?: string;
  guardianProfession?: string;
  fee?: number;
  remarks?: string;
  disclaimerAccepted?: boolean;
  guardianSignature?: string;
}

export interface Teacher {
  id: string;
  nameEnglish: string;
  nameUrdu: string;
  fatherNameEnglish?: string;
  fatherNameUrdu?: string;
  contactNo: string;
  email: string;
  qualification: string;
  designation: string;
  classTeacherOf?: string;
  joiningDate: string;
  salary: number;
  status: 'Active' | 'Inactive';
  username?: string;
  password?: string;
  signature?: string;
  photoUrl?: string;
}

export interface AttendanceRecord {
  id: string;
  date: string; // YYYY-MM-DD
  referenceId: string; // Student ID or Teacher ID
  type: 'Student' | 'Teacher';
  session: 'Morning' | 'Afternoon' | 'FullDay'; // Morning = Fajr, Afternoon = Asr
  status: 'Present' | 'Absent' | 'Late' | 'Leave';
  remarks?: string;
}

export interface FeeRecord {
  id: string; // Receipt Number (e.g. RCP-0001)
  studentId: string;
  date: string;
  month: string; // e.g. "July 2026"
  admissionFee: number;
  monthlyFee: number;
  examFee: number;
  otherCharges: number;
  totalAmount: number;
  receivedBy: string;
  paymentMethod: 'Cash' | 'Bank' | 'EasyPaisa' | 'JazzCash';
  remarks?: string;
}

export interface SubjectMarks {
  subject: string;
  totalMarks: number;
  obtainedMarks: number;
}

export interface ExamResult {
  id: string;
  studentId: string;
  examType: 'Mid-Term' | 'Annual' | 'Monthly Test';
  examDate: string;
  class: string;
  marks: SubjectMarks[];
  totalObtained: number;
  totalMarks: number;
  percentage: number;
  grade: string;
  rank?: number;
  meritPosition?: string;
  status: 'Pass' | 'Fail';
}

export interface Task {
  id: string;
  title: string;
  description: string;
  assignedToId: string; // Teacher or Admin ID
  assignedToName: string;
  dueDate: string;
  status: 'Pending' | 'In Progress' | 'Completed' | 'Deferred';
  priority: 'High' | 'Medium' | 'Low';
  createdAt: string;
}

export interface ERPSettings {
  institutionNameUrdu: string;
  institutionNameEnglish: string;
  registrationNo: string;
  addressUrdu: string;
  addressEnglish: string;
  mohtamimName: string;
  contactPhone: string;
  email: string;
  whatsappInstanceId: string;
  whatsappToken: string;
  googleAppsScriptUrl: string;
  googleSheetId: string;
  primaryColor: string;
  secondaryColor: string;
  accentColor: string;
  darkMode: boolean;
}

export interface LoginLog {
  id: string;
  username: string;
  role: string;
  dateTime: string;
  ipAddress: string;
  status: 'Success' | 'Failed';
}

export interface ActivityLog {
  id: string;
  username: string;
  action: string;
  module: string;
  dateTime: string;
  details: string;
}

export interface WhatsAppLog {
  id: string;
  recipient: string;
  message: string;
  type: 'Attendance' | 'Fee' | 'Exam' | 'Admission' | 'Custom';
  status: 'Sent' | 'Failed';
  dateTime: string;
}

export interface BackupRecord {
  id: string;
  name: string;
  dateTime: string;
  size: string;
  type: 'Manual' | 'Auto';
  driveFileId?: string;
}
