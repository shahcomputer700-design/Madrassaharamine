import React, { useState, useEffect } from 'react';
import { 
  Search, 
  Plus, 
  Receipt, 
  DollarSign, 
  Trash2, 
  Printer, 
  Send,
  AlertCircle,
  FileText,
  Mail,
  Calendar,
  User,
  Signature,
  CheckCircle2,
  Share2
} from 'lucide-react';
import { Student, FeeRecord, Teacher } from '../types';
import { WhatsAppGateway } from '../utils/whatsapp';

interface SalaryRecord {
  id: string;
  teacherId: string;
  teacherNameEnglish: string;
  teacherNameUrdu: string;
  date: string;
  month: string;
  amount: number;
  paymentMethod: 'Cash' | 'Bank' | 'EasyPaisa' | 'JazzCash';
  remarks?: string;
}

interface FeesViewProps {
  students: Student[];
  fees: FeeRecord[];
  teachers: Teacher[];
  onAddFeeRecord: (record: FeeRecord) => void;
  onDeleteFeeRecord: (id: string) => void;
  onOpenPDF: (type: 'FeeReceipt', data: { fee: FeeRecord; allStudents: Student[] }) => void;
  lang: 'en' | 'ur';
}

export default function FeesView({
  students,
  fees,
  teachers,
  onAddFeeRecord,
  onDeleteFeeRecord,
  onOpenPDF,
  lang
}: FeesViewProps) {
  const isRtl = lang === 'ur';

  // Active Tab: 'student' or 'salary'
  const [activeTab, setActiveTab] = useState<'student' | 'salary'>('student');

  // Shared Filters
  const [searchTerm, setSearchTerm] = useState('');
  const [monthFilter, setMonthFilter] = useState('All');
  const [alertInfo, setAlertInfo] = useState<{ success: boolean; message: string } | null>(null);

  // --- Student Fees State ---
  const [showPayModal, setShowPayModal] = useState(false);
  const [selectedStudentId, setSelectedStudentId] = useState('');
  const [admFee, setAdmFee] = useState(0);
  const [monthlyFee, setMonthlyFee] = useState(1500);
  const [examFee, setExamFee] = useState(0);
  const [otherFee, setOtherFee] = useState(0);
  const [payMethod, setPayMethod] = useState<'Cash' | 'Bank' | 'EasyPaisa' | 'JazzCash'>('Cash');
  const [feeMonth, setFeeMonth] = useState('July 2026');
  const [remarks, setRemarks] = useState('');

  // --- Teacher Salaries State ---
  const [salaries, setSalaries] = useState<SalaryRecord[]>([]);
  const [showSalaryModal, setShowSalaryModal] = useState(false);
  const [selectedTeacherId, setSelectedTeacherId] = useState('');
  const [salaryAmount, setSalaryAmount] = useState(30000);
  const [salaryMonth, setSalaryMonth] = useState('July 2026');
  const [salaryPayMethod, setSalaryPayMethod] = useState<'Cash' | 'Bank' | 'EasyPaisa' | 'JazzCash'>('Cash');
  const [salaryRemarks, setSalaryRemarks] = useState('');

  // --- Madrasa Pad Slip State ---
  const [selectedSlip, setSelectedSlip] = useState<SalaryRecord | null>(null);
  const [showPadModal, setShowPadModal] = useState(false);

  const monthsList = [
    'All',
    'January 2026',
    'February 2026',
    'March 2026',
    'April 2026',
    'May 2026',
    'June 2026',
    'July 2026',
    'August 2026',
    'September 2026',
    'October 2026',
    'November 2026',
    'December 2026'
  ];

  // Load salaries from localStorage on mount
  useEffect(() => {
    const savedSalaries = localStorage.getItem('madrasa_salaries');
    if (savedSalaries) {
      try {
        setSalaries(JSON.parse(savedSalaries));
      } catch (e) {
        console.error('Error parsing salaries:', e);
      }
    } else {
      // Seed initial dummy salary payments
      const dummySalaries: SalaryRecord[] = [
        {
          id: 'SAL-2026-1024',
          teacherId: teachers[0]?.id || 'TCH-512',
          teacherNameEnglish: teachers[0]?.nameEnglish || 'Qari Usman',
          teacherNameUrdu: teachers[0]?.nameUrdu || 'قاری عثمان غنی',
          date: '2026-07-05',
          month: 'July 2026',
          amount: teachers[0]?.salary || 32000,
          paymentMethod: 'Cash',
          remarks: 'مکمل تنخواہ ادا کر دی گئی'
        }
      ];
      setSalaries(dummySalaries);
      localStorage.setItem('madrasa_salaries', JSON.stringify(dummySalaries));
    }
  }, [teachers]);

  // Sync salaries to localstorage
  const saveSalariesToStorage = (newSalaries: SalaryRecord[]) => {
    setSalaries(newSalaries);
    localStorage.setItem('madrasa_salaries', JSON.stringify(newSalaries));
  };

  // --- Filtered lists ---
  const filteredFees = fees.filter((f) => {
    const student = students.find((s) => s.id === f.studentId);
    const studentName = student ? (student.nameEnglish + student.nameUrdu).toLowerCase() : '';
    const matchesSearch = 
      f.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
      studentName.includes(searchTerm.toLowerCase()) ||
      f.studentId.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesMonth = monthFilter === 'All' || f.month === monthFilter;
    return matchesSearch && matchesMonth;
  });

  const filteredSalaries = salaries.filter((s) => {
    const teacher = teachers.find((t) => t.id === s.teacherId);
    const teacherName = s.teacherNameUrdu + s.teacherNameEnglish + (teacher?.fatherNameUrdu || '');
    const matchesSearch = 
      s.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
      teacherName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      s.teacherId.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesMonth = monthFilter === 'All' || s.month === monthFilter;
    return matchesSearch && matchesMonth;
  });

  // --- Student Fee Actions ---
  const handleOpenPayModal = () => {
    setSelectedStudentId(students[0]?.id || '');
    setAdmFee(0);
    setMonthlyFee(1500);
    setExamFee(0);
    setOtherFee(0);
    setPayMethod('Cash');
    setFeeMonth('July 2026');
    setRemarks('');
    setShowPayModal(true);
  };

  const handlePaySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedStudentId) return;

    const total = admFee + monthlyFee + examFee + otherFee;
    const randNo = Math.floor(1000 + Math.random() * 9000);
    
    const newFee: FeeRecord = {
      id: `RCP-2026-${randNo}`,
      studentId: selectedStudentId,
      date: new Date().toISOString().split('T')[0],
      month: feeMonth,
      admissionFee: admFee,
      monthlyFee: monthlyFee,
      examFee: examFee,
      otherCharges: otherFee,
      totalAmount: total,
      receivedBy: localStorage.getItem('currentUserFullName') || 'شیخ محمد طیب',
      paymentMethod: payMethod,
      remarks: remarks
    };

    onAddFeeRecord(newFee);
    setShowPayModal(false);

    setAlertInfo({
      success: true,
      message: isRtl ? `فیس وصولی درج کر لی گئی ہے! رسید نمبر: ${newFee.id}` : `Fee registered successfully! Receipt: ${newFee.id}`
    });
    setTimeout(() => setAlertInfo(null), 4000);
  };

  const handleWhatsAppReminder = async (student: Student) => {
    const templateMsg = 'محترم سرپرست! السلام علیکم۔ آپ کے بچے {StudentName} کی ماہ {Month} کی فیس مبلغ {Amount} روپے واجب الادا ہے۔ براہ کرم جلد از جلد فیس جمع کروا کر رسید حاصل کریں۔ شکریہ۔ دفتر محاسب: مدرسہ الحرمین العربیۃ۔';
    
    const formatted = WhatsAppGateway.formatMessage(templateMsg, {
      StudentName: student.nameUrdu,
      Month: 'July 2026',
      Amount: '1500'
    });

    const res = await WhatsAppGateway.sendWhatsAppMessage(student.guardianContact, formatted, 'Fee');
    setAlertInfo({
      success: res.success,
      message: isRtl 
        ? `بقایا فیس کا الرٹ سرپرست (${student.guardianName}) کو بھیج دیا گیا ہے!`
        : `Outstanding fee WhatsApp reminder dispatched to guardian of ${student.nameEnglish}!`
    });
    setTimeout(() => setAlertInfo(null), 4000);
  };

  // --- Teacher Salary Actions ---
  const handleOpenSalaryModal = () => {
    if (teachers.length === 0) {
      alert(isRtl ? 'پہلے اساتذہ کو رجسٹر کریں!' : 'Please register teachers first!');
      return;
    }
    const initialTeacher = teachers[0];
    setSelectedTeacherId(initialTeacher.id);
    setSalaryAmount(initialTeacher.salary || 30000);
    setSalaryMonth('July 2026');
    setSalaryPayMethod('Cash');
    setSalaryRemarks('');
    setShowSalaryModal(true);
  };

  const handleTeacherSelectChange = (id: string) => {
    setSelectedTeacherId(id);
    const selected = teachers.find(t => t.id === id);
    if (selected) {
      setSalaryAmount(selected.salary || 30000);
    }
  };

  const handleSalarySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedTeacherId) return;

    const teacher = teachers.find(t => t.id === selectedTeacherId);
    if (!teacher) return;

    const randNo = Math.floor(1000 + Math.random() * 9000);
    const newSalary: SalaryRecord = {
      id: `SAL-2026-${randNo}`,
      teacherId: selectedTeacherId,
      teacherNameEnglish: teacher.nameEnglish,
      teacherNameUrdu: teacher.nameUrdu,
      date: new Date().toISOString().split('T')[0],
      month: salaryMonth,
      amount: salaryAmount,
      paymentMethod: salaryPayMethod,
      remarks: salaryRemarks
    };

    const updated = [newSalary, ...salaries];
    saveSalariesToStorage(updated);
    setShowSalaryModal(false);

    setAlertInfo({
      success: true,
      message: isRtl 
        ? `استاد کو تنخواہ کی ادائیگی کامیابی سے درج کر لی گئی ہے!` 
        : `Teacher salary paid and logged successfully!`
    });
    setTimeout(() => setAlertInfo(null), 4000);

    // Auto-trigger WhatsApp option
    triggerSalaryWhatsApp(teacher, newSalary);
  };

  // WhatsApp salary notification
  const triggerSalaryWhatsApp = async (teacher: Teacher, record: SalaryRecord) => {
    const templateMsg = 'محترم استاد {TeacherName}! السلام علیکم۔ مدرسہ الحرمین العربیۃ کی جانب سے آپ کی ماہ {Month} کی تنخواہ مبلغ {Amount} روپے بذریعہ {Method} ادا کر دی گئی ہے۔ جزاک اللہ خیرا۔ شیخ محمد طیب، مہتمم مدرسہ الحرمین العربیۃ۔';
    
    const formatted = WhatsAppGateway.formatMessage(templateMsg, {
      TeacherName: teacher.nameUrdu,
      Month: record.month,
      Amount: record.amount.toString(),
      Method: record.paymentMethod === 'Cash' ? 'نقد (Cash)' : record.paymentMethod
    });

    const res = await WhatsAppGateway.sendWhatsAppMessage(teacher.contactNo, formatted, 'Custom');
    
    setAlertInfo({
      success: res.success,
      message: isRtl 
        ? `تنخواہ کی اطلاع کا واٹس ایپ پیغام استاد (${teacher.nameUrdu}) کو کامیابی سے بھیج دیا گیا ہے!`
        : `Salary payment WhatsApp alert successfully dispatched to ${teacher.nameEnglish}!`
    });
    setTimeout(() => setAlertInfo(null), 5000);
  };

  const handleDeleteSalary = (id: string) => {
    if (window.confirm(isRtl ? 'کیا آپ اس تنخواہ کا ریکارڈ حذف کرنا چاہتے ہیں؟' : 'Are you sure you want to delete this salary record?')) {
      const updated = salaries.filter(s => s.id !== id);
      saveSalariesToStorage(updated);
    }
  };

  // Open official slip
  const handleOpenSlipModal = (record: SalaryRecord) => {
    setSelectedSlip(record);
    setShowPadModal(true);
  };

  // Compose Email action (mailto:)
  const triggerEmailSlip = (record: SalaryRecord, teacher: Teacher | undefined) => {
    const subject = encodeURIComponent(`مدرسہ الحرمین العربیۃ - تنخواہ کی ادائیگی کا تفصیل - ${record.month}`);
    const emailTo = teacher?.email || 'teacher@madrasa.edu';
    const body = encodeURIComponent(
`محترم استاد ${record.teacherNameUrdu} صاحب!
السلام علیکم و رحمۃ اللہ و برکاتہ۔

امید ہے آپ خیریت سے ہوں گے۔ مدرسہ الحرمین العربیۃ، سرائے نورنگ کی جانب سے درج ذیل تنخواہ کی تفصیل باضابطہ جاری کی جا رہی ہے:

--------------------------------------------------
مدرسہ الحرمین العربیۃ - آفیشل تنخواہ پرچی (Salary Receipt)
--------------------------------------------------
استاد کا نام: ${record.teacherNameUrdu} (${record.teacherNameEnglish})
ولدیت: ${teacher?.fatherNameUrdu || 'عدم دستیاب'}
شناختی نمبر: ${record.teacherId}
عہدہ: ${teacher?.designation || 'مدرس'}
ادائیگی کا مہینہ: ${record.month}
تاریخِ ادائیگی: ${record.date}
تنخواہ کی رقم: Rs. ${record.amount.toLocaleString()}
ادائیگی کا طریقہ: ${record.paymentMethod}
تفصیل/ریمارکس: ${record.remarks || 'مکمل ادائیگی'}
--------------------------------------------------

یہ رسید کمپیوٹر سے تیار کی گئی ہے اور دفتری ریکارڈز میں محفوظ ہے۔

شکریہ و جزاک اللہ،
شیخ محمد طیب
مہتمم مدرسہ الحرمین العربیۃ، سرائے نورنگ
Reg No: 01-04-20986`
    );

    window.open(`mailto:${emailTo}?subject=${subject}&body=${body}`);
  };

  return (
    <div className="space-y-6 animate-slide-in">
      
      {/* Tab Swapping Header */}
      <div className="flex flex-col md:flex-row justify-between items-center bg-white dark:bg-slate-900 p-6 rounded-3xl border shadow-sm gap-4">
        <div className={`${isRtl ? 'text-right' : 'text-left'} space-y-1`}>
          <h2 className={`text-xl font-bold text-primary dark:text-gold flex items-center gap-2 ${isRtl ? 'font-urdu' : ''}`}>
            <Receipt className="w-5 h-5 text-gold" />
            {isRtl ? 'مالیاتی امور و فیس محاسب پورٹل' : 'Financial Management & Fee Ledger'}
          </h2>
          <p className="text-xs text-slate-500">
            {isRtl 
              ? 'مدرسہ کے مالیاتی امور: طلبہ کی فیس کی وصولی اور اساتذہ کی تنخواہوں کا انتظام یہاں سے کریں' 
              : 'Manage student academic fee collections and official teacher monthly salary disbursements.'}
          </p>
        </div>

        {/* Tab Buttons */}
        <div className="flex bg-slate-100 dark:bg-slate-800 p-1 rounded-2xl border">
          <button
            onClick={() => { setActiveTab('student'); setSearchTerm(''); }}
            className={`px-4 py-2 text-xs font-bold rounded-xl transition-all cursor-pointer font-urdu ${
              activeTab === 'student' 
                ? 'bg-primary text-white shadow' 
                : 'text-slate-600 dark:text-slate-300 hover:text-slate-800'
            }`}
          >
            {isRtl ? 'طالب علم فیس محاسب' : 'Student Fees'}
          </button>
          
          <button
            onClick={() => { setActiveTab('salary'); setSearchTerm(''); }}
            className={`px-4 py-2 text-xs font-bold rounded-xl transition-all cursor-pointer font-urdu ${
              activeTab === 'salary' 
                ? 'bg-primary text-white shadow' 
                : 'text-slate-600 dark:text-slate-300 hover:text-slate-800'
            }`}
          >
            {isRtl ? 'اساتذہ کی تنخواہیں' : 'Teacher Salaries'}
          </button>
        </div>
      </div>

      {alertInfo && (
        <div className={`p-4 rounded-xl flex items-center space-x-2 rtl:space-x-reverse text-xs font-semibold ${alertInfo.success ? 'bg-emerald-100 text-emerald-800 border border-emerald-200' : 'bg-red-100 text-red-800 border border-red-200'}`}>
          <AlertCircle className="w-5 h-5 flex-shrink-0" />
          <span>{alertInfo.message}</span>
        </div>
      )}

      {/* Action Buttons & Filters */}
      <div className="glass-panel p-4 rounded-2xl flex flex-col md:flex-row gap-4 items-center shadow-sm">
        <div className="relative w-full md:flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder={
              activeTab === 'student'
                ? (isRtl ? 'طالب علم کا نام، رجسٹریشن آئی ڈی یا رسید نمبر سے تلاش کریں...' : 'Search fees by Receipt ID, student name, ID...')
                : (isRtl ? 'استاد کا نام، والد کا نام یا شناختی کوڈ سے تلاش کریں...' : 'Search salaries by ID, teacher name, father...')
            }
            className={`w-full pl-10 pr-4 py-2.5 border rounded-xl bg-white dark:bg-slate-800 dark:border-slate-700 dark:text-white text-sm focus:outline-none ${isRtl ? 'text-right font-urdu' : 'text-left'}`}
          />
        </div>

        <div className="flex items-center space-x-2 rtl:space-x-reverse w-full md:w-auto">
          <label className="text-xs font-semibold text-slate-500 whitespace-nowrap">
            {isRtl ? 'ماہانہ فلٹر:' : 'Filter Month:'}
          </label>
          <select
            value={monthFilter}
            onChange={(e) => setMonthFilter(e.target.value)}
            className="w-full md:w-48 px-3 py-2 border rounded-xl bg-white dark:bg-slate-800 dark:border-slate-700 dark:text-white text-sm font-bold"
          >
            {monthsList.map((m) => (
              <option key={m} value={m}>{m}</option>
            ))}
          </select>
        </div>

        <div>
          {activeTab === 'student' ? (
            <button
              onClick={handleOpenPayModal}
              className="w-full md:w-auto px-4 py-2.5 bg-primary hover:bg-emerald-800 text-white text-xs font-bold rounded-xl shadow-md transition flex items-center justify-center space-x-2 rtl:space-x-reverse cursor-pointer border border-emerald-950/20 font-urdu"
            >
              <Plus className="w-4 h-4" />
              <span>{isRtl ? 'فیس وصولی فارم' : 'New Fee Payment'}</span>
            </button>
          ) : (
            <button
              onClick={handleOpenSalaryModal}
              className="w-full md:w-auto px-4 py-2.5 bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold rounded-xl shadow-md transition flex items-center justify-center space-x-2 rtl:space-x-reverse cursor-pointer border border-amber-950/20 font-urdu"
            >
              <DollarSign className="w-4 h-4" />
              <span>{isRtl ? 'ماہانہ تنخواہ پٹ فارم' : 'New Salary Pay'}</span>
            </button>
          )}
        </div>
      </div>

      {/* --- TAB CONTENT: STUDENT FEES --- */}
      {activeTab === 'student' && (
        <div className="glass-panel rounded-3xl shadow-sm border overflow-hidden">
          <div className="table-container">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 text-slate-500 font-bold font-urdu text-center uppercase">
                  <th className="p-4 text-left">Receipt No</th>
                  <th className="p-4">Student</th>
                  <th className="p-4">Month</th>
                  <th className="p-4">Paid Date</th>
                  <th className="p-4">Monthly Fee</th>
                  <th className="p-4">Total Received</th>
                  <th className="p-4">Method</th>
                  <th className="p-4">Receipt</th>
                  <th className="p-4">Action</th>
                </tr>
              </thead>
              <tbody>
                {filteredFees.length > 0 ? (
                  filteredFees.map((fee) => {
                    const student = students.find((s) => s.id === fee.studentId);
                    return (
                      <tr key={fee.id} className="border-b border-slate-100 hover:bg-slate-50/50 text-center font-semibold text-slate-700 dark:text-slate-300">
                        <td className="p-4 text-left font-mono font-bold text-primary">{fee.id}</td>
                        <td className="p-4">
                          <div className="flex flex-col items-center">
                            <span className="font-urdu text-sm font-bold text-slate-800 dark:text-white">{student?.nameUrdu || 'Deleted'}</span>
                            <span className="font-mono text-[9px] text-slate-400">{fee.studentId}</span>
                          </div>
                        </td>
                        <td className="p-4 font-urdu text-xs">{fee.month}</td>
                        <td className="p-4 font-mono">{fee.date}</td>
                        <td className="p-4 font-mono">Rs. {fee.monthlyFee}</td>
                        <td className="p-4 font-mono font-bold text-primary">Rs. {fee.totalAmount}</td>
                        <td className="p-4 font-mono">
                          <span className="px-2 py-0.5 bg-slate-100 dark:bg-slate-800 rounded font-bold uppercase text-[9px]">
                            {fee.paymentMethod}
                          </span>
                        </td>
                        <td className="p-4">
                          <button
                            onClick={() => onOpenPDF('FeeReceipt', { fee, allStudents: students })}
                            className="px-3 py-1.5 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 text-slate-700 dark:text-white text-[10px] font-bold rounded-lg shadow-sm transition flex items-center space-x-1 rtl:space-x-reverse mx-auto cursor-pointer border"
                          >
                            <Printer className="w-3.5 h-3.5 text-primary" />
                            <span>{isRtl ? 'رسید کاپی' : 'Print Dual'}</span>
                          </button>
                        </td>
                        <td className="p-4">
                          <div className="flex items-center justify-center space-x-2 rtl:space-x-reverse">
                            {student && (
                              <button
                                onClick={() => handleWhatsAppReminder(student)}
                                title="Send Reminder Alert"
                                className="p-1.5 bg-green-100 hover:bg-green-200 text-green-800 rounded-lg transition cursor-pointer"
                              >
                                <Send className="w-3.5 h-3.5" />
                              </button>
                            )}
                            <button
                              onClick={() => onDeleteFeeRecord(fee.id)}
                              title="Delete Ledger Row"
                              className="p-1.5 bg-red-100 hover:bg-red-200 text-red-800 rounded-lg transition cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })
                ) : (
                  <tr>
                    <td colSpan={9} className="p-8 text-center text-slate-400 font-urdu text-sm">
                      {isRtl ? 'کوئی ادائیگی ریکارڈ موجود نہیں ہے!' : 'No payment history logs.'}
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* --- TAB CONTENT: TEACHER SALARIES --- */}
      {activeTab === 'salary' && (
        <div className="glass-panel rounded-3xl shadow-sm border overflow-hidden">
          <div className="table-container">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 text-slate-500 font-bold font-urdu text-center uppercase">
                  <th className="p-4 text-left">Salary Slip ID</th>
                  <th className="p-4">Teacher Name & Father Name</th>
                  <th className="p-4">Designation</th>
                  <th className="p-4">Month</th>
                  <th className="p-4">Disbursed Date</th>
                  <th className="p-4">Paid Amount</th>
                  <th className="p-4">Payment Method</th>
                  <th className="p-4">Digital Signature</th>
                  <th className="p-4">Madrasa Pad Detail</th>
                  <th className="p-4">Action</th>
                </tr>
              </thead>
              <tbody>
                {filteredSalaries.length > 0 ? (
                  filteredSalaries.map((salary) => {
                    const teacher = teachers.find((t) => t.id === salary.teacherId);
                    return (
                      <tr key={salary.id} className="border-b border-slate-100 hover:bg-slate-50/50 text-center font-semibold text-slate-700 dark:text-slate-300">
                        <td className="p-4 text-left font-mono font-bold text-amber-700">{salary.id}</td>
                        <td className="p-4">
                          <div className="flex flex-col items-center">
                            <span className="font-urdu text-sm font-bold text-slate-800 dark:text-white">
                              {salary.teacherNameUrdu}
                            </span>
                            <span className="font-urdu text-xs text-slate-500 font-semibold">
                              ولد: {teacher?.fatherNameUrdu || 'عبد الحی'}
                            </span>
                            <span className="font-mono text-[9px] text-slate-400">{salary.teacherId}</span>
                          </div>
                        </td>
                        <td className="p-4 font-urdu text-xs">
                          {teacher?.designation || 'استادِ شعبہ کتب'}
                        </td>
                        <td className="p-4 font-urdu text-xs text-emerald-800 font-bold">{salary.month}</td>
                        <td className="p-4 font-mono">{salary.date}</td>
                        <td className="p-4 font-mono font-bold text-emerald-700 text-sm">Rs. {salary.amount.toLocaleString()}</td>
                        <td className="p-4 font-mono">
                          <span className="px-2 py-0.5 bg-amber-50 dark:bg-amber-950/40 text-amber-800 dark:text-amber-300 rounded font-bold uppercase text-[9px]">
                            {salary.paymentMethod}
                          </span>
                        </td>
                        <td className="p-4">
                          {teacher?.signature ? (
                            <div className="border border-dashed p-1 rounded bg-white flex items-center justify-center max-w-[100px] mx-auto">
                              <img 
                                src={teacher.signature} 
                                alt="Signature" 
                                className="max-h-8 object-contain"
                              />
                            </div>
                          ) : (
                            <span className="text-[10px] text-slate-400 italic font-urdu">غیر مہیّا</span>
                          )}
                        </td>
                        <td className="p-4">
                          <button
                            onClick={() => handleOpenSlipModal(salary)}
                            className="px-3 py-1.5 bg-amber-50 dark:bg-slate-800 hover:bg-amber-100 text-amber-800 dark:text-amber-300 text-[10px] font-bold rounded-lg shadow-sm transition flex items-center space-x-1 rtl:space-x-reverse mx-auto cursor-pointer border border-amber-200/50"
                          >
                            <FileText className="w-3.5 h-3.5" />
                            <span>{isRtl ? 'مدرسہ پیڈ رسید' : 'View Slip'}</span>
                          </button>
                        </td>
                        <td className="p-4">
                          <div className="flex items-center justify-center space-x-2 rtl:space-x-reverse">
                            {teacher && (
                              <button
                                onClick={() => triggerSalaryWhatsApp(teacher, salary)}
                                title="Send WhatsApp Receipt"
                                className="p-1.5 bg-green-100 hover:bg-green-200 text-green-800 rounded-lg transition cursor-pointer"
                              >
                                <Send className="w-3.5 h-3.5" />
                              </button>
                            )}
                            <button
                              onClick={() => triggerEmailSlip(salary, teacher)}
                              title="Email Slip to Teacher"
                              className="p-1.5 bg-blue-100 hover:bg-blue-200 text-blue-800 rounded-lg transition cursor-pointer"
                            >
                              <Mail className="w-3.5 h-3.5" />
                            </button>
                            <button
                              onClick={() => handleDeleteSalary(salary.id)}
                              title="Delete Salary record"
                              className="p-1.5 bg-red-100 hover:bg-red-200 text-red-800 rounded-lg transition cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })
                ) : (
                  <tr>
                    <td colSpan={10} className="p-8 text-center text-slate-400 font-urdu text-sm">
                      {isRtl ? 'کوئی تنخواہ کی ادائیگی کا ریکارڈ موجود نہیں ہے!' : 'No salary payment logs.'}
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* --- DIALOG MODAL: STUDENT FEE PAYMENT --- */}
      {showPayModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm overflow-y-auto no-print">
          <div className="bg-white dark:bg-slate-900 rounded-3xl w-full max-w-md shadow-2xl border flex flex-col p-6 animate-slide-in">
            <h3 className="text-lg font-bold text-primary mb-4 font-urdu">
              {isRtl ? 'نیا طالب علم فیس وصولی ریکارڈ' : 'New Student Fee Collection'}
            </h3>

            <form onSubmit={handlePaySubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-500 mb-1">
                  {isRtl ? 'طالب علم کا انتخاب کریں:' : 'Select Student:'}
                </label>
                <select
                  value={selectedStudentId}
                  onChange={(e) => setSelectedStudentId(e.target.value)}
                  className="w-full px-3 py-2 border rounded-xl bg-white dark:bg-slate-800 dark:border-slate-700 dark:text-white text-sm"
                >
                  {students.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.nameEnglish} ({s.id})
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-500 mb-1">
                    {isRtl ? 'داخلہ فیس' : 'Admission Fee'}
                  </label>
                  <input
                    type="number"
                    value={admFee}
                    onChange={(e) => setAdmFee(parseInt(e.target.value) || 0)}
                    className="w-full px-3 py-2 border rounded-xl bg-white dark:bg-slate-800 dark:border-slate-700 dark:text-white text-sm"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-500 mb-1">
                    {isRtl ? 'ماہانہ فیس' : 'Monthly Tuition Fee'}
                  </label>
                  <input
                    type="number"
                    value={monthlyFee}
                    onChange={(e) => setMonthlyFee(parseInt(e.target.value) || 0)}
                    className="w-full px-3 py-2 border rounded-xl bg-white dark:bg-slate-800 dark:border-slate-700 dark:text-white text-sm"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-500 mb-1">
                    {isRtl ? 'امتحانی فیس' : 'Exam Fee'}
                  </label>
                  <input
                    type="number"
                    value={examFee}
                    onChange={(e) => setExamFee(parseInt(e.target.value) || 0)}
                    className="w-full px-3 py-2 border rounded-xl bg-white dark:bg-slate-800 dark:border-slate-700 dark:text-white text-sm"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-500 mb-1">
                    {isRtl ? 'دیگر چارجز' : 'Other Charges'}
                  </label>
                  <input
                    type="number"
                    value={otherFee}
                    onChange={(e) => setOtherFee(parseInt(e.target.value) || 0)}
                    className="w-full px-3 py-2 border rounded-xl bg-white dark:bg-slate-800 dark:border-slate-700 dark:text-white text-sm"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-500 mb-1">
                    {isRtl ? 'ادائیگی کا مہینہ:' : 'Fee Month:'}
                  </label>
                  <select
                    value={feeMonth}
                    onChange={(e) => setFeeMonth(e.target.value)}
                    className="w-full px-3 py-2 border rounded-xl bg-white dark:bg-slate-800 dark:border-slate-700 dark:text-white text-sm font-bold"
                  >
                    {monthsList.slice(1).map((m) => (
                      <option key={m} value={m}>{m}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-500 mb-1">
                    {isRtl ? 'ادائیگی کا طریقہ:' : 'Payment Method:'}
                  </label>
                  <select
                    value={payMethod}
                    onChange={(e) => setPayMethod(e.target.value as any)}
                    className="w-full px-3 py-2 border rounded-xl bg-white dark:bg-slate-800 dark:border-slate-700 dark:text-white text-sm"
                  >
                    <option value="Cash">Cash / نقد</option>
                    <option value="EasyPaisa">EasyPaisa / ایزی پیسہ</option>
                    <option value="JazzCash">JazzCash / جیز کیش</option>
                    <option value="Bank">Bank / بنک ٹرانسفر</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-500 mb-1">
                  {isRtl ? 'تفصیل / ریمارکس' : 'Remarks'}
                </label>
                <input
                  type="text"
                  value={remarks}
                  onChange={(e) => setRemarks(e.target.value)}
                  placeholder={isRtl ? 'مثلاً: بقایا جات ادا کر دیئے گئے ہیں' : 'e.g. Cleared all outstanding dues'}
                  className="w-full px-3 py-2 border rounded-xl bg-white dark:bg-slate-800 dark:border-slate-700 dark:text-white text-sm"
                />
              </div>

              <div className="p-3 bg-primary/5 border border-primary/20 rounded-xl text-center text-xs font-bold text-primary flex justify-between items-center">
                <span>Grand Total Amount Due:</span>
                <span className="font-mono text-lg text-primary">Rs. {(admFee + monthlyFee + examFee + otherFee).toLocaleString()}</span>
              </div>

              <div className="flex justify-end space-x-3 rtl:space-x-reverse pt-4 border-t">
                <button
                  type="button"
                  onClick={() => setShowPayModal(false)}
                  className="px-4 py-2 text-xs font-semibold border rounded-xl hover:bg-slate-50 dark:text-white transition cursor-pointer font-urdu"
                >
                  منسوخ کریں
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-primary hover:bg-emerald-800 text-white text-xs font-bold rounded-xl transition cursor-pointer font-urdu"
                >
                  {isRtl ? 'وصول کریں' : 'Collect Dues'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* --- DIALOG MODAL: TEACHER SALARY PAYMENT --- */}
      {showSalaryModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm overflow-y-auto no-print">
          <div className="bg-white dark:bg-slate-900 rounded-3xl w-full max-w-md shadow-2xl border flex flex-col p-6 animate-slide-in">
            <h3 className="text-lg font-bold text-primary mb-4 font-urdu flex items-center gap-1.5 border-b pb-2">
              <DollarSign className="w-5 h-5 text-gold" />
              <span>{isRtl ? 'استاد ماہانہ تنخواہ ادائیگی فارم' : 'Teacher Monthly Salary Payment'}</span>
            </h3>

            <form onSubmit={handleSalarySubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-500 mb-1">
                  {isRtl ? 'استاد منتخب کریں:' : 'Select Teacher:'}
                </label>
                <select
                  value={selectedTeacherId}
                  onChange={(e) => handleTeacherSelectChange(e.target.value)}
                  className="w-full px-3 py-2 border rounded-xl bg-white dark:bg-slate-800 dark:border-slate-700 dark:text-white text-sm font-bold font-urdu text-right"
                >
                  {teachers.map((t) => (
                    <option key={t.id} value={t.id}>
                      {t.nameUrdu} ({t.designation})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-500 mb-1">
                  {isRtl ? 'تنخواہ کی رقم (PKR):' : 'Salary Amount (PKR):'}
                </label>
                <input
                  type="number"
                  required
                  value={salaryAmount}
                  onChange={(e) => setSalaryAmount(parseInt(e.target.value) || 0)}
                  className="w-full px-3 py-2 border rounded-xl bg-white dark:bg-slate-800 dark:border-slate-700 dark:text-white text-sm font-bold font-mono"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-500 mb-1">
                    {isRtl ? 'ادائیگی کا مہینہ:' : 'Salary Month:'}
                  </label>
                  <select
                    value={salaryMonth}
                    onChange={(e) => setSalaryMonth(e.target.value)}
                    className="w-full px-3 py-2 border rounded-xl bg-white dark:bg-slate-800 dark:border-slate-700 dark:text-white text-sm font-bold"
                  >
                    {monthsList.slice(1).map((m) => (
                      <option key={m} value={m}>{m}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-500 mb-1">
                    {isRtl ? 'ادائیگی کا طریقہ:' : 'Payment Method:'}
                  </label>
                  <select
                    value={salaryPayMethod}
                    onChange={(e) => setSalaryPayMethod(e.target.value as any)}
                    className="w-full px-3 py-2 border rounded-xl bg-white dark:bg-slate-800 dark:border-slate-700 dark:text-white text-sm"
                  >
                    <option value="Cash">Cash / نقد</option>
                    <option value="Bank">Bank / بنک ٹرانسفر</option>
                    <option value="EasyPaisa">EasyPaisa / ایزی پیسہ</option>
                    <option value="JazzCash">JazzCash / جیز کیش</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-500 mb-1">
                  {isRtl ? 'تفصیل / اضافی نوٹس:' : 'Remarks/Notes:'}
                </label>
                <input
                  type="text"
                  value={salaryRemarks}
                  onChange={(e) => setSalaryRemarks(e.target.value)}
                  placeholder={isRtl ? 'جیسے: ماہانہ مکمل تنخواہ جاری کی گئی' : 'e.g. Issued full salary'}
                  className="w-full px-3 py-2 border rounded-xl bg-white dark:bg-slate-800 dark:border-slate-700 dark:text-white text-sm"
                />
              </div>

              <div className="p-4 bg-emerald-50 dark:bg-emerald-950/20 border border-emerald-200/50 rounded-xl text-center text-xs leading-relaxed text-emerald-800 dark:text-emerald-300">
                <strong>{isRtl ? 'اطلاعِ ادائیگی (WhatsApp):' : 'Automatic Notification:'}</strong>
                <p className="mt-1">
                  {isRtl 
                    ? 'تنخواہ محفوظ کرنے کے ساتھ ہی استاد کے واٹس ایپ پر ایک باضابطہ تصدیقی پیغام فورا بھیجا جائے گا۔' 
                    : 'Personalized WhatsApp confirmation receipt will be auto-dispatched to the teacher.'}
                </p>
              </div>

              <div className="flex justify-end space-x-3 rtl:space-x-reverse pt-4 border-t">
                <button
                  type="button"
                  onClick={() => setShowSalaryModal(false)}
                  className="px-4 py-2 text-xs font-semibold border rounded-xl hover:bg-slate-50 dark:text-white transition cursor-pointer font-urdu"
                >
                  منسوخ کریں
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-primary hover:bg-emerald-800 text-white text-xs font-bold rounded-xl transition cursor-pointer font-urdu"
                >
                  تنخواہ ادا کریں
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* --- DIALOG MODAL: OFFICIAL MADRASA LETTERHEAD PAD SLIP (مدرسہ لیٹر پیڈ) --- */}
      {showPadModal && selectedSlip && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm overflow-y-auto no-print">
          <div className="bg-white rounded-3xl w-full max-w-2xl shadow-2xl border border-slate-300 flex flex-col p-8 relative animate-slide-in">
            
            {/* Control Panel inside PDF */}
            <div className="absolute top-4 right-4 flex items-center space-x-2 rtl:space-x-reverse no-print">
              <button
                onClick={() => {
                  const teacher = teachers.find(t => t.id === selectedSlip.teacherId);
                  triggerEmailSlip(selectedSlip, teacher);
                }}
                className="px-3 py-1.5 bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold rounded-xl shadow transition flex items-center space-x-1 rtl:space-x-reverse cursor-pointer"
              >
                <Mail className="w-3.5 h-3.5" />
                <span>{isRtl ? 'بذریعہ ای میل بھیجیں' : 'Email Slip'}</span>
              </button>
              
              <button
                onClick={() => window.print()}
                className="px-3 py-1.5 bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold rounded-xl shadow transition flex items-center space-x-1 rtl:space-x-reverse cursor-pointer"
              >
                <Printer className="w-3.5 h-3.5" />
                <span>{isRtl ? 'پرنٹ سلپ' : 'Print Slip'}</span>
              </button>

              <button
                onClick={() => { setShowPadModal(false); setSelectedSlip(null); }}
                className="p-1.5 bg-slate-100 hover:bg-slate-200 text-slate-800 rounded-full cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* THE OFFICIAL MADRASA LETTERHEAD PAD */}
            <div className="border-[6px] border-double border-emerald-800 p-6 rounded-2xl bg-white text-slate-800 font-sans shadow-inner mt-4">
              
              {/* Pad Header */}
              <div className="flex justify-between items-center border-b-2 border-emerald-800 pb-4">
                <div className="text-left">
                  <p className="text-[10px] text-slate-500 font-mono uppercase tracking-wider">OFFICIAL LETTERHEAD</p>
                  <p className="text-xs font-bold text-slate-700">MADRASA AL-HARAMAIN</p>
                  <p className="text-[10px] text-slate-400 font-mono">Reg No: 01-04-20986</p>
                </div>

                <div className="text-center space-y-1">
                  <img
                    src="https://drive.google.com/uc?export=view&id=15vMAr0d5r0XYW9ph-J3QMVFa3m1wdY_H"
                    alt="Madrasa Logo"
                    referrerPolicy="no-referrer"
                    className="w-14 h-14 rounded-full border border-gold mx-auto bg-white p-0.5 object-contain"
                  />
                  <h1 className="text-xl font-black text-emerald-900 font-urdu tracking-wide">مدرسہ الحرمین العربیۃ</h1>
                  <p className="text-[10px] font-bold text-amber-700 font-urdu">سرائے نورنگ، لکی مروت، خیبر پختونخوا</p>
                </div>

                <div className="text-right text-xs">
                  <p className="font-bold text-emerald-800 font-urdu">دفترِ اہتمام و مالیات</p>
                  <p className="text-slate-500 font-mono text-[10px]">Date: {selectedSlip.date}</p>
                  <p className="text-slate-500 font-mono text-[10px]">Slip: {selectedSlip.id}</p>
                </div>
              </div>

              {/* Pad Watermark Background Body */}
              <div className="py-6 space-y-6 relative">
                
                {/* Visual Watermark */}
                <div className="absolute inset-0 flex items-center justify-center opacity-5 pointer-events-none">
                  <img
                    src="https://drive.google.com/uc?export=view&id=15vMAr0d5r0XYW9ph-J3QMVFa3m1wdY_H"
                    alt="Watermark"
                    referrerPolicy="no-referrer"
                    className="w-72 h-72 object-contain"
                  />
                </div>

                <h2 className="text-center text-lg font-bold text-emerald-900 border-b border-dashed pb-1 font-urdu max-w-xs mx-auto">
                  تنخواہ ادائیگی باضابطہ رسید (Salary Slip)
                </h2>

                <div className="grid grid-cols-2 gap-y-4 gap-x-8 text-sm pt-2">
                  <div className="flex justify-between border-b pb-1">
                    <span className="text-xs text-slate-400 font-urdu">{isRtl ? 'نامِ استاد (انگلش):' : 'Teacher Name (En):'}</span>
                    <span className="font-semibold text-slate-800">{selectedSlip.teacherNameEnglish}</span>
                  </div>

                  <div className="flex justify-between border-b pb-1 rtl:flex-row-reverse">
                    <span className="text-xs text-slate-400 font-urdu">{isRtl ? 'نامِ استاد (اردو):' : 'Teacher Name (Ur):'}</span>
                    <span className="font-bold text-emerald-900 font-urdu text-base">{selectedSlip.teacherNameUrdu}</span>
                  </div>

                  <div className="flex justify-between border-b pb-1">
                    <span className="text-xs text-slate-400 font-urdu">{isRtl ? 'ولدیت (اردو):' : 'Father Name:'}</span>
                    <span className="font-bold text-slate-800 font-urdu">
                      {teachers.find(t => t.id === selectedSlip.teacherId)?.fatherNameUrdu || 'عبد الحی'}
                    </span>
                  </div>

                  <div className="flex justify-between border-b pb-1">
                    <span className="text-xs text-slate-400 font-urdu">{isRtl ? 'استاد شناختی آئی ڈی:' : 'Teacher ID:'}</span>
                    <span className="font-mono font-bold text-amber-700">{selectedSlip.teacherId}</span>
                  </div>

                  <div className="flex justify-between border-b pb-1">
                    <span className="text-xs text-slate-400 font-urdu">{isRtl ? 'عہدہ / فریضہ:' : 'Designation:'}</span>
                    <span className="font-bold text-slate-700 font-urdu">
                      {teachers.find(t => t.id === selectedSlip.teacherId)?.designation || 'مدرسِ شعبہ کتب'}
                    </span>
                  </div>

                  <div className="flex justify-between border-b pb-1">
                    <span className="text-xs text-slate-400 font-urdu">{isRtl ? 'ادائیگی کا طریقہ:' : 'Payment Method:'}</span>
                    <span className="font-bold text-slate-800 font-urdu">{selectedSlip.paymentMethod}</span>
                  </div>

                  <div className="flex justify-between border-b pb-1">
                    <span className="text-xs text-slate-400 font-urdu">{isRtl ? 'ادائیگی کا مہینہ:' : 'Salary Month:'}</span>
                    <span className="font-bold text-emerald-800 font-urdu">{selectedSlip.month}</span>
                  </div>

                  <div className="flex justify-between border-b pb-1">
                    <span className="text-xs text-slate-400 font-urdu">{isRtl ? 'رابطہ نمبر / واٹس ایپ:' : 'WhatsApp Contact:'}</span>
                    <span className="font-mono font-semibold text-slate-800">
                      {teachers.find(t => t.id === selectedSlip.teacherId)?.contactNo || 'عدم دستیاب'}
                    </span>
                  </div>
                </div>

                {/* Big Paid Amount Plate */}
                <div className="bg-emerald-50 border border-emerald-200 p-4 rounded-xl flex justify-between items-center shadow-inner mt-4">
                  <span className="text-sm font-bold text-emerald-900 font-urdu">کل ادا شدہ رقم (Paid Net Salary):</span>
                  <div className="text-right">
                    <p className="text-xl font-black text-emerald-800 font-mono">Rs. {selectedSlip.amount.toLocaleString()}</p>
                    <p className="text-[10px] text-slate-500 font-urdu leading-none mt-0.5">باہتمام دفترِ خزانہ مدرسہ الحرمین</p>
                  </div>
                </div>

                {/* Remarks Block */}
                {selectedSlip.remarks && (
                  <div className="bg-amber-50/40 p-3 rounded-xl border border-amber-200/50 text-xs font-urdu text-slate-700">
                    <strong>تفصیل / خصوصی نوٹ:</strong> {selectedSlip.remarks}
                  </div>
                )}

              </div>

              {/* Signature Blocks in Pad */}
              <div className="grid grid-cols-2 gap-8 mt-12 pt-6 border-t border-dashed border-slate-300 text-center text-xs">
                <div>
                  <div className="h-14 border-b border-slate-300 flex items-center justify-center">
                    {teachers.find(t => t.id === selectedSlip.teacherId)?.signature ? (
                      <img 
                        src={teachers.find(t => t.id === selectedSlip.teacherId)?.signature} 
                        alt="Teacher Signature" 
                        className="max-h-12 object-contain"
                      />
                    ) : (
                      <span className="text-[10px] text-slate-300 italic">No Digital Sign</span>
                    )}
                  </div>
                  <p className="mt-1 font-bold text-slate-600 font-urdu">دستخط وصول کنندہ (استاد)</p>
                </div>
                <div>
                  <div className="h-14 border-b border-slate-300 flex items-end justify-center">
                    <span className="text-[9px] text-slate-400 font-mono uppercase">OFFICIAL SEAL STAMP</span>
                  </div>
                  <p className="mt-1 font-bold text-emerald-900 font-urdu">مہر و دستخط مہتمم (شیخ محمد طیب)</p>
                </div>
              </div>

            </div>

            {/* Close footer */}
            <div className="mt-6 flex justify-end space-x-2 rtl:space-x-reverse no-print">
              <button
                onClick={() => { setShowPadModal(false); setSelectedSlip(null); }}
                className="px-5 py-2 bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold rounded-xl transition cursor-pointer font-urdu border"
              >
                بند کریں
              </button>
            </div>

          </div>
        </div>
      )}

    </div>
  );
}

// Icon wrapper
function X(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      {...props}
    >
      <path d="M18 6 6 18" />
      <path d="m6 6 12 12" />
    </svg>
  );
}
