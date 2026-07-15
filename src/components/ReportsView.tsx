import React, { useState } from 'react';
import { 
  BarChart3, 
  Printer, 
  Download, 
  FileSpreadsheet, 
  Briefcase, 
  Search, 
  Grid,
  CheckCircle,
  XCircle,
  Award
} from 'lucide-react';
import { Student, Teacher, FeeRecord, ExamResult } from '../types';

interface ReportsViewProps {
  students: Student[];
  teachers: Teacher[];
  fees: FeeRecord[];
  results: ExamResult[];
  lang: 'en' | 'ur';
}

export default function ReportsView({
  students,
  teachers,
  fees,
  results,
  lang
}: ReportsViewProps) {
  const isRtl = lang === 'ur';

  // Report Queries
  const [reportType, setReportType] = useState<'Students' | 'Teachers' | 'Finances' | 'Results'>('Students');

  // Excel/CSV Exporter Utility
  const downloadCSV = (headers: string[], rows: string[][], filename: string) => {
    let csvContent = 'data:text/csv;charset=utf-8,\uFEFF' // adding BOM for Excel Arabic/Urdu support!
      + [headers.join(','), ...rows.map(e => e.join(','))].join('\n');
    
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', filename);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleExportStudents = () => {
    const headers = ['ID', 'Admission No', 'Name (English)', 'Name (Urdu)', 'Father (Urdu)', 'Class', 'Guardian contact', 'Status'];
    const rows = students.map((s) => [
      s.id, s.admissionNo, s.nameEnglish, s.nameUrdu, s.fatherNameUrdu, s.class, s.guardianContact, s.status
    ]);
    downloadCSV(headers, rows, `students_report_${new Date().toISOString().split('T')[0]}.csv`);
  };

  const handleExportFees = () => {
    const headers = ['Receipt No', 'Student ID', 'Date', 'Month', 'Monthly Fee', 'Total Paid', 'Method'];
    const rows = fees.map((f) => [
      f.id, f.studentId, f.date, f.month, f.monthlyFee.toString(), f.totalAmount.toString(), f.paymentMethod
    ]);
    downloadCSV(headers, rows, `financials_report_${new Date().toISOString().split('T')[0]}.csv`);
  };

  const handleExportTeachers = () => {
    const headers = ['Teacher ID', 'Name (English)', 'Name (Urdu)', 'Designation', 'Class Teacher of', 'Salary', 'Contact'];
    const rows = teachers.map((t) => [
      t.id, t.nameEnglish, t.nameUrdu, t.designation, t.classTeacherOf || 'None', t.salary.toString(), t.contactNo
    ]);
    downloadCSV(headers, rows, `teachers_report_${new Date().toISOString().split('T')[0]}.csv`);
  };

  return (
    <div className="space-y-6 animate-slide-in">
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-center bg-white dark:bg-slate-900 p-6 rounded-3xl border shadow-sm gap-4">
        <div className={`${isRtl ? 'text-right' : 'text-left'}`}>
          <h2 className={`text-xl font-bold text-primary dark:text-gold ${isRtl ? 'font-urdu' : ''}`}>
            {isRtl ? 'مجموعی دفتری رپورٹس و آڈٹ' : 'Audit Logs & Custom Reports'}
          </h2>
          <p className="text-xs text-slate-500">
            {isRtl ? 'مالی، تعلیمی، اور ملازمین کی تفصیلی رپورٹس مرتب کر کے ایکسل فائل ڈاؤن لوڈ کریں' : 'Query academic catalogs, filter ledger sheets, and export database tables into Excel format.'}
          </p>
        </div>

        <div className="flex items-center gap-2">
          {reportType === 'Students' && (
            <button
              onClick={handleExportStudents}
              className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-xl shadow-md transition flex items-center space-x-2 cursor-pointer"
            >
              <FileSpreadsheet className="w-4 h-4" />
              <span>{isRtl ? 'ایکسل فائل ڈاؤن لوڈ' : 'Export Students CSV'}</span>
            </button>
          )}

          {reportType === 'Finances' && (
            <button
              onClick={handleExportFees}
              className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-xl shadow-md transition flex items-center space-x-2 cursor-pointer"
            >
              <FileSpreadsheet className="w-4 h-4" />
              <span>{isRtl ? 'فنانس فائل ڈاؤن لوڈ' : 'Export Finances CSV'}</span>
            </button>
          )}

          {reportType === 'Teachers' && (
            <button
              onClick={handleExportTeachers}
              className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-xl shadow-md transition flex items-center space-x-2 cursor-pointer"
            >
              <FileSpreadsheet className="w-4 h-4" />
              <span>{isRtl ? 'ریکارڈ فائل ڈاؤن لوڈ' : 'Export Teachers CSV'}</span>
            </button>
          )}
        </div>
      </div>

      {/* Query Selector Tabs */}
      <div className="flex bg-slate-100 p-1.5 rounded-2xl max-w-xl mx-auto gap-1">
        {(['Students', 'Teachers', 'Finances', 'Results'] as const).map((type) => (
          <button
            key={type}
            onClick={() => setReportType(type)}
            className={`flex-1 py-2 text-xs font-bold rounded-xl transition cursor-pointer ${reportType === type ? 'bg-primary text-white shadow-sm' : 'text-slate-600 hover:bg-slate-200'}`}
          >
            {type === 'Students' ? (isRtl ? 'طلباء' : 'Students') :
             type === 'Teachers' ? (isRtl ? 'اساتذہ' : 'Teachers') :
             type === 'Finances' ? (isRtl ? 'فیس و مالیات' : 'Finances') :
             (isRtl ? 'نتائج امتحانات' : 'Exam Results')}
          </button>
        ))}
      </div>

      {/* Custom Report Display Grid */}
      <div className="glass-panel p-6 rounded-3xl border shadow-sm">
        
        {/* STUDENTS QUERY */}
        {reportType === 'Students' && (
          <div className="space-y-4">
            <h3 className="text-md font-bold text-primary dark:text-gold border-b pb-2 font-urdu">
              طالبِ علم تعلیمی سمری (Active Students Summary)
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-center text-xs">
              <div className="p-4 bg-slate-50 rounded-2xl border">
                <p className="text-slate-400 font-bold uppercase">Total Admissions</p>
                <p className="text-2xl font-bold font-mono text-slate-800 mt-1">{students.length}</p>
              </div>
              <div className="p-4 bg-slate-50 rounded-2xl border">
                <p className="text-slate-400 font-bold uppercase">Active Students</p>
                <p className="text-2xl font-bold font-mono text-emerald-600 mt-1">{students.filter(s => s.status === 'Active').length}</p>
              </div>
              <div className="p-4 bg-slate-50 rounded-2xl border">
                <p className="text-slate-400 font-bold uppercase">Inactive/Graduated</p>
                <p className="text-2xl font-bold font-mono text-red-600 mt-1">{students.filter(s => s.status !== 'Active').length}</p>
              </div>
            </div>
          </div>
        )}

        {/* TEACHERS QUERY */}
        {reportType === 'Teachers' && (
          <div className="space-y-4">
            <h3 className="text-md font-bold text-primary dark:text-gold border-b pb-2 font-urdu">
              اساتذہ تنخواہ سمری (Teachers Payroll Audit)
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-center text-xs">
              <div className="p-4 bg-slate-50 rounded-2xl border">
                <p className="text-slate-400 font-bold uppercase">Total Teachers</p>
                <p className="text-2xl font-bold font-mono text-slate-800 mt-1">{teachers.length}</p>
              </div>
              <div className="p-4 bg-slate-50 rounded-2xl border">
                <p className="text-slate-400 font-bold uppercase">Total Monthly Payroll</p>
                <p className="text-2xl font-bold font-mono text-primary mt-1">Rs. {teachers.reduce((sum, t) => sum + t.salary, 0).toLocaleString()}</p>
              </div>
              <div className="p-4 bg-slate-50 rounded-2xl border">
                <p className="text-slate-400 font-bold uppercase">Average Teacher Salary</p>
                <p className="text-2xl font-bold font-mono text-gold mt-1">Rs. {Math.round(teachers.reduce((sum, t) => sum + t.salary, 0) / (teachers.length || 1)).toLocaleString()}</p>
              </div>
            </div>
          </div>
        )}

        {/* FINANCES QUERY */}
        {reportType === 'Finances' && (
          <div className="space-y-4">
            <h3 className="text-md font-bold text-primary dark:text-gold border-b pb-2 font-urdu">
              مالیاتی آمدن سمری (Fee Collection Ledger Dues)
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4 text-center text-xs">
              <div className="p-4 bg-slate-50 rounded-2xl border">
                <p className="text-slate-400 font-bold uppercase">Total Collected</p>
                <p className="text-xl font-bold font-mono text-emerald-600 mt-1">Rs. {fees.reduce((sum, f) => sum + f.totalAmount, 0).toLocaleString()}</p>
              </div>
              <div className="p-4 bg-slate-50 rounded-2xl border">
                <p className="text-slate-400 font-bold uppercase">Admission Fees</p>
                <p className="text-xl font-bold font-mono text-slate-700 mt-1">Rs. {fees.reduce((sum, f) => sum + f.admissionFee, 0).toLocaleString()}</p>
              </div>
              <div className="p-4 bg-slate-50 rounded-2xl border">
                <p className="text-slate-400 font-bold uppercase">Monthly Tuition</p>
                <p className="text-xl font-bold font-mono text-slate-700 mt-1">Rs. {fees.reduce((sum, f) => sum + f.monthlyFee, 0).toLocaleString()}</p>
              </div>
              <div className="p-4 bg-slate-50 rounded-2xl border">
                <p className="text-slate-400 font-bold uppercase">Exam & Other charges</p>
                <p className="text-xl font-bold font-mono text-slate-700 mt-1">Rs. {fees.reduce((sum, f) => sum + (f.examFee + f.otherCharges), 0).toLocaleString()}</p>
              </div>
            </div>
          </div>
        )}

        {/* RESULTS QUERY */}
        {reportType === 'Results' && (
          <div className="space-y-4">
            <h3 className="text-md font-bold text-primary dark:text-gold border-b pb-2 font-urdu">
              تعلیمی نتائج سمری (Examinations Grading Distribution)
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-center text-xs">
              <div className="p-4 bg-slate-50 rounded-2xl border">
                <p className="text-slate-400 font-bold uppercase">Exams Logs Graded</p>
                <p className="text-2xl font-bold font-mono text-slate-800 mt-1">{results.length}</p>
              </div>
              <div className="p-4 bg-slate-50 rounded-2xl border">
                <p className="text-slate-400 font-bold uppercase">Passed Candidates</p>
                <p className="text-2xl font-bold font-mono text-emerald-600 mt-1">{results.filter(r => r.status === 'Pass').length}</p>
              </div>
              <div className="p-4 bg-slate-50 rounded-2xl border">
                <p className="text-slate-400 font-bold uppercase">Failed/Absent Candidates</p>
                <p className="text-2xl font-bold font-mono text-red-600 mt-1">{results.filter(r => r.status !== 'Pass').length}</p>
              </div>
            </div>
          </div>
        )}

      </div>

    </div>
  );
}
