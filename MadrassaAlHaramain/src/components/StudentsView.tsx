import React, { useState } from 'react';
import { 
  Search, 
  Plus, 
  Printer, 
  Trash2, 
  Edit, 
  FileSpreadsheet, 
  Download, 
  ChevronRight, 
  ChevronLeft,
  RefreshCw,
  QrCode
} from 'lucide-react';
import { Student } from '../types';

interface StudentsViewProps {
  students: Student[];
  onAddStudent: () => void;
  onEditStudent: (student: Student) => void;
  onDeleteStudent: (id: string) => void;
  onOpenPDF: (type: 'StudentProfile' | 'FeeReceipt' | 'ResultCard', data: { student: Student }) => void;
  lang: 'en' | 'ur';
}

export default function StudentsView({
  students,
  onAddStudent,
  onEditStudent,
  onDeleteStudent,
  onOpenPDF,
  lang
}: StudentsViewProps) {
  const isRtl = lang === 'ur';

  // State Management
  const [searchTerm, setSearchTerm] = useState('');
  const [classFilter, setClassFilter] = useState('All');
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 6;

  // Bulk simulated Excel Import State
  const [showImportModal, setShowImportModal] = useState(false);
  const [importText, setImportText] = useState('');

  const classesList = [
    'All',
    'قاعدہ کارڈ',
    'قاعدہ بغدادی',
    'قاعدہ نورانی',
    'ناظرہ',
    'حفظ',
    'گردان',
    'تجوید',
    'دیگر'
  ];

  // Filtering & Search
  const filteredStudents = students.filter((s) => {
    const matchesSearch = 
      s.nameEnglish.toLowerCase().includes(searchTerm.toLowerCase()) ||
      s.nameUrdu.includes(searchTerm) ||
      s.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
      s.admissionNo.includes(searchTerm);
    const matchesClass = classFilter === 'All' || s.class === classFilter;
    return matchesSearch && matchesClass;
  });

  // Pagination
  const totalPages = Math.ceil(filteredStudents.length / itemsPerPage) || 1;
  const paginatedStudents = filteredStudents.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  const handleExcelImport = () => {
    // Process CSV/TSV simulated spreadsheet rows: "NameEn, NameUr, FatherEn, FatherUr, Class, Contact, Address"
    if (!importText.trim()) return;
    
    const lines = importText.split('\n');
    lines.forEach((line) => {
      const parts = line.split(',');
      if (parts.length >= 5) {
        const [nameEn, nameUr, fatherEn, fatherUr, cls, contact, addr] = parts.map(p => p.trim());
        const randNo = Math.floor(100 + Math.random() * 900);
        const newStud: Student = {
          id: `ADM-2026-${randNo}`,
          admissionNo: `2026-${randNo}`,
          rollNo: randNo.toString(),
          nameEnglish: nameEn || 'Muhammad Khan',
          nameUrdu: nameUr || 'محمد خان',
          fatherNameEnglish: fatherEn || 'Khan Sahab',
          fatherNameUrdu: fatherUr || 'خان صاحب',
          dob: '2012-01-01',
          class: cls || 'حفظ القرآن (سالِ اول)',
          contactNo: contact || '0300-1122334',
          address: addr || 'سرائے نورنگ',
          guardianName: fatherEn || 'Khan Sahab',
          guardianRelation: 'والد',
          guardianContact: contact || '0300-1122334',
          admissionDate: new Date().toISOString().split('T')[0],
          status: 'Active',
          photoUrl: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=150&h=150&q=80',
          qrCodeUrl: `https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=ADM-2026-${randNo}`
        };
        // Trigger saveStudent inside parental state
        onEditStudent(newStud);
      }
    });

    setImportText('');
    setShowImportModal(false);
  };

  return (
    <div className="space-y-6 animate-slide-in">
      {/* Header Panel */}
      <div className="flex flex-col md:flex-row justify-between items-center bg-white dark:bg-slate-900 p-6 rounded-3xl border shadow-sm gap-4">
        <div className={`${isRtl ? 'text-right' : 'text-left'}`}>
          <h2 className={`text-xl font-bold text-primary dark:text-gold ${isRtl ? 'font-urdu' : ''}`}>
            {isRtl ? 'طالب علم ریکارڈ و کوائف' : 'Students Management Directory'}
          </h2>
          <p className="text-xs text-slate-500">
            {isRtl ? 'نئے طلباء کا داخلہ، شناختی کارڈ کا پرنٹ، اور ریکارڈ میں ترمیم کریں' : 'Manage student enrollments, print profiles, generate school cards.'}
          </p>
        </div>

        {/* Top Actions */}
        <div className="flex flex-wrap items-center gap-2">
          {/* Simulated Bulk Import */}
          <button
            onClick={() => setShowImportModal(true)}
            className="px-4 py-2 bg-emerald-100 hover:bg-emerald-200 text-emerald-800 text-xs font-bold rounded-xl shadow-sm transition flex items-center space-x-2 rtl:space-x-reverse cursor-pointer border border-emerald-300/30"
          >
            <FileSpreadsheet className="w-4 h-4" />
            <span>{isRtl ? 'ایکسل امپورٹ' : 'Bulk Import (Excel)'}</span>
          </button>

          {/* Add Student */}
          <button
            onClick={onAddStudent}
            className="px-4 py-2 bg-primary hover:bg-emerald-800 text-white text-xs font-bold rounded-xl shadow-md transition flex items-center space-x-2 rtl:space-x-reverse cursor-pointer border border-emerald-950/20"
          >
            <Plus className="w-4 h-4" />
            <span>{isRtl ? 'جدید داخلہ فارم' : 'New Admission'}</span>
          </button>
        </div>
      </div>

      {/* Search and Filters */}
      <div className="glass-panel p-4 rounded-2xl flex flex-col md:flex-row gap-4 items-center shadow-sm">
        <div className="relative w-full md:flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder={isRtl ? 'طالب علم کا نام، داخلہ نمبر یا رجسٹریشن آئی ڈی سے تلاش کریں...' : 'Search by name, Admission ID, register number...'}
            className={`w-full pl-10 pr-4 py-2.5 border rounded-xl bg-white dark:bg-slate-800 dark:border-slate-700 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-primary ${isRtl ? 'text-right' : 'text-left'}`}
          />
        </div>

        <div className="flex items-center space-x-2 rtl:space-x-reverse w-full md:w-auto">
          <label className="text-xs font-semibold text-slate-500 whitespace-nowrap">
            {isRtl ? 'کلاس سے فلٹر:' : 'Filter Class:'}
          </label>
          <select
            value={classFilter}
            onChange={(e) => setClassFilter(e.target.value)}
            className="w-full md:w-48 px-3 py-2 border rounded-xl bg-white dark:bg-slate-800 dark:border-slate-700 dark:text-white text-sm"
          >
            {classesList.map((cls) => (
              <option key={cls} value={cls}>{cls}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Students Data Grid Table */}
      <div className="glass-panel rounded-3xl shadow-sm border overflow-hidden">
        <div className="table-container">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-slate-500 font-bold font-urdu text-center text-xs uppercase">
                <th className="p-4 text-left">ID</th>
                <th className="p-4">{isRtl ? 'تصویر' : 'Photo'}</th>
                <th className="p-4">{isRtl ? 'طالب علم کا نام' : 'Student Name'}</th>
                <th className="p-4">{isRtl ? 'والد کا نام' : 'Father Name'}</th>
                <th className="p-4">{isRtl ? 'کلاس / درجہ' : 'Class / Course'}</th>
                <th className="p-4">{isRtl ? 'رابطہ سرپرست' : 'Guardian Phone'}</th>
                <th className="p-4">{isRtl ? 'پروفائل پرنٹ' : 'Print Profile'}</th>
                <th className="p-4">{isRtl ? 'کارروائی' : 'Actions'}</th>
              </tr>
            </thead>
            <tbody>
              {paginatedStudents.length > 0 ? (
                paginatedStudents.map((stud) => (
                  <tr key={stud.id} className="border-b border-slate-100 hover:bg-slate-50/50 text-center font-semibold text-slate-700 dark:text-slate-300">
                    <td className="p-4 text-left font-mono font-bold text-primary">{stud.id}</td>
                    <td className="p-4 flex justify-center">
                      <img 
                        src={stud.photoUrl} 
                        alt={stud.nameEnglish}
                        referrerPolicy="no-referrer"
                        className="w-10 h-10 rounded-full object-cover border border-slate-200"
                      />
                    </td>
                    <td className="p-4">
                      <div className="flex flex-col items-center">
                        <span className="font-urdu text-slate-950 dark:text-white font-bold text-sm">{stud.nameUrdu}</span>
                        <span className="text-[10px] text-slate-400 font-mono">{stud.nameEnglish}</span>
                      </div>
                    </td>
                    <td className="p-4">
                      <div className="flex flex-col items-center">
                        <span className="font-urdu text-slate-800 dark:text-white font-bold text-sm">{stud.fatherNameUrdu}</span>
                        <span className="text-[10px] text-slate-400 font-mono">{stud.fatherNameEnglish}</span>
                      </div>
                    </td>
                    <td className="p-4 font-urdu text-primary text-sm font-bold">{stud.class}</td>
                    <td className="p-4 font-mono">{stud.guardianContact}</td>
                    <td className="p-4">
                      <button
                        onClick={() => onOpenPDF('StudentProfile', { student: stud })}
                        className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 text-[10px] font-bold rounded-lg shadow-sm transition flex items-center space-x-1 rtl:space-x-reverse mx-auto cursor-pointer"
                      >
                        <Printer className="w-3.5 h-3.5 text-primary" />
                        <span>{isRtl ? 'فائل پرنٹ' : 'View PDF'}</span>
                      </button>
                    </td>
                    <td className="p-4">
                      <div className="flex items-center justify-center space-x-2 rtl:space-x-reverse">
                        <button
                          onClick={() => onEditStudent(stud)}
                          title="Edit Student Profile"
                          className="p-1.5 bg-yellow-100 hover:bg-yellow-200 text-yellow-800 rounded-lg transition cursor-pointer"
                        >
                          <Edit className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => onDeleteStudent(stud.id)}
                          title="Delete Record"
                          className="p-1.5 bg-red-100 hover:bg-red-200 text-red-800 rounded-lg transition cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={8} className="p-8 text-center text-slate-400 font-urdu text-sm">
                    {isRtl ? 'کوئی طالب علم دستیاب نہیں ہے!' : 'No matching student records found.'}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination Toolbar */}
        <div className="p-4 bg-slate-50 dark:bg-slate-900 border-t flex justify-between items-center text-xs">
          <button
            onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
            disabled={currentPage === 1}
            className="px-3 py-1.5 border rounded-lg bg-white dark:bg-slate-800 dark:border-slate-700 hover:bg-slate-50 transition flex items-center space-x-1 cursor-pointer disabled:opacity-40"
          >
            <ChevronLeft className="w-3.5 h-3.5" />
            <span>{isRtl ? 'پیچھے' : 'Previous'}</span>
          </button>

          <span className="font-semibold text-slate-500 font-mono">
            Page {currentPage} of {totalPages}
          </span>

          <button
            onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
            disabled={currentPage === totalPages}
            className="px-3 py-1.5 border rounded-lg bg-white dark:bg-slate-800 dark:border-slate-700 hover:bg-slate-50 transition flex items-center space-x-1 cursor-pointer disabled:opacity-40"
          >
            <span>{isRtl ? 'آگے' : 'Next'}</span>
            <ChevronRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Simulated Bulk Excel Import Modal */}
      {showImportModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm overflow-y-auto no-print">
          <div className="bg-white dark:bg-slate-900 rounded-3xl w-full max-w-lg shadow-2xl border flex flex-col p-6 animate-slide-in">
            <h3 className="text-lg font-bold text-primary mb-2 font-urdu">
              {isRtl ? 'ایکسل یا سی ایس وی ڈیٹا امپورٹ' : 'Excel/CSV Bulk Import Simulator'}
            </h3>
            <p className="text-xs text-slate-400 mb-4 font-urdu">
              {isRtl 
                ? 'درج ذیل فارمیٹ میں ڈیٹا داخل کریں (ہر طالب علم نئی لائن پر): نام، نام (اردو)، والد، والد (اردو)، کلاس، فون، پتا' 
                : 'Enter rows separating values by commas (Name En, Name Ur, Father En, Father Ur, Class, Phone, Address)'}
            </p>
            <textarea
              rows={6}
              value={importText}
              onChange={(e) => setImportText(e.target.value)}
              placeholder="Zubair, زبیر, Gul Rahman, گل رحمان, حفظ القرآن (سالِ اول), 0300-1122334, سرائے نورنگ"
              className="w-full p-3 border rounded-xl bg-white dark:bg-slate-800 dark:border-slate-700 dark:text-white text-sm font-mono focus:outline-none"
            />
            <div className="flex justify-end space-x-3 rtl:space-x-reverse mt-6">
              <button
                onClick={() => setShowImportModal(false)}
                className="px-4 py-2 text-xs font-semibold border rounded-xl hover:bg-slate-50 dark:text-white transition cursor-pointer"
              >
                Cancel
              </button>
              <button
                onClick={handleExcelImport}
                className="px-4 py-2 bg-primary hover:bg-emerald-800 text-white text-xs font-bold rounded-xl transition cursor-pointer"
              >
                {isRtl ? 'ریکارڈ امپورٹ کریں' : 'Import Students'}
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
