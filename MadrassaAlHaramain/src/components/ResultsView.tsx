import React, { useState, useEffect } from 'react';
import { 
  Search, 
  Plus, 
  Trash2, 
  Printer, 
  Award, 
  CheckCircle,
  TrendingUp,
  Save,
  AlertCircle,
  Users,
  LogOut,
  UserCheck
} from 'lucide-react';
import { Student, ExamResult, SubjectMarks } from '../types';

interface ResultsViewProps {
  students: Student[];
  results: ExamResult[];
  onAddResult: (result: ExamResult) => void;
  onDeleteResult: (id: string) => void;
  onOpenPDF: (type: 'ResultCard', data: { result: ExamResult; allStudents: Student[] }) => void;
  lang: 'en' | 'ur';
  onSaveStudent?: (student: Student) => Promise<void>;
}

export default function ResultsView({
  students,
  results,
  onAddResult,
  onDeleteResult,
  onOpenPDF,
  lang,
  onSaveStudent
}: ResultsViewProps) {
  const isRtl = lang === 'ur';

  // Sub-tabs
  const [activeSubTab, setActiveSubTab] = useState<'results' | 'promotion'>('results');

  // General Filters
  const [searchTerm, setSearchTerm] = useState('');
  const [classFilter, setClassFilter] = useState('All');
  const [showAddModal, setShowAddModal] = useState(false);
  const [alertInfo, setAlertInfo] = useState<{ success: boolean; message: string } | null>(null);

  // Results Form state
  const [selectedStudentId, setSelectedStudentId] = useState('');
  const [examType, setExamType] = useState<'Mid-Term' | 'Annual' | 'Monthly Test'>('Annual');
  const [subjects, setSubjects] = useState<SubjectMarks[]>([
    { subject: 'تلاوت و مخارج', totalMarks: 100, obtainedMarks: 90 },
    { subject: 'قواعد التجوید', totalMarks: 50, obtainedMarks: 45 },
    { subject: 'حفظ و امتحاناتِ کتب', totalMarks: 100, obtainedMarks: 85 }
  ]);
  const [meritPos, setMeritPos] = useState('پہلی پوزیشن');

  const classesList = [
    'All',
    'ناظرہ قرآن کریم',
    'حفظ القرآن (سالِ اول)',
    'حفظ القرآن (سالِ دوم)',
    'تجوید و قرآءت',
    'عربیہ اولیٰ (درسِ نظامی)',
    'عربیہ ثانیہ (درسِ نظامی)',
    'عربیہ ثالثہ (درسِ نظامی)',
    'عربیہ رابعہ (درسِ نظامی)',
    'دورہ حدیث'
  ];

  const availableClassesForPromo = classesList.filter(c => c !== 'All');

  // Promotion & Discharge Form State
  const [fromClass, setFromClass] = useState<string>('');
  const [toClass, setToClass] = useState<string>('');
  const [selectedStudentsForPromo, setSelectedStudentsForPromo] = useState<{ [id: string]: boolean }>({});
  const [promoMessage, setPromoMessage] = useState<{ success: boolean; text: string } | null>(null);

  // Initialize fromClass and toClass
  useEffect(() => {
    if (availableClassesForPromo.length > 0) {
      if (!fromClass) setFromClass(availableClassesForPromo[0]);
      if (!toClass) setToClass(availableClassesForPromo[1] || availableClassesForPromo[0]);
    }
  }, [students]);

  // List of active students in the selected "From" class
  const activeStudentsInFromClass = students.filter(
    s => s.class === fromClass && s.status === 'Active'
  );

  const filteredResults = results.filter((r) => {
    const student = students.find((s) => s.id === r.studentId);
    const studentName = student ? (student.nameEnglish + student.nameUrdu).toLowerCase() : '';
    const matchesSearch = 
      r.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
      studentName.includes(searchTerm.toLowerCase()) ||
      r.studentId.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesClass = classFilter === 'All' || r.class === classFilter;
    return matchesSearch && matchesClass;
  });

  const handleOpenAddModal = () => {
    // Only select active students for adding results
    const activeOnes = students.filter(s => s.status === 'Active');
    setSelectedStudentId(activeOnes[0]?.id || '');
    setExamType('Annual');
    setMeritPos('پہلی پوزیشن');
    setSubjects([
      { subject: 'تلاوت و مخارج', totalMarks: 100, obtainedMarks: 90 },
      { subject: 'قواعد التجوید', totalMarks: 50, obtainedMarks: 45 },
      { subject: 'حفظ و امتحاناتِ کتب', totalMarks: 100, obtainedMarks: 85 }
    ]);
    setShowAddModal(true);
  };

  const handleSubjectMarkChange = (index: number, val: number) => {
    const updated = [...subjects];
    updated[index].obtainedMarks = val;
    setSubjects(updated);
  };

  const handleAddSubjectField = () => {
    setSubjects(prev => [...prev, { subject: 'نیا مضمون', totalMarks: 100, obtainedMarks: 0 }]);
  };

  const handleRemoveSubjectField = (index: number) => {
    setSubjects(prev => prev.filter((_, i) => i !== index));
  };

  const handleResultSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedStudentId) return;

    const student = students.find(s => s.id === selectedStudentId);
    if (!student) return;

    const totalMarks = subjects.reduce((sum, s) => sum + s.totalMarks, 0);
    const totalObtained = subjects.reduce((sum, s) => sum + s.obtainedMarks, 0);
    const percentage = Math.round((totalObtained / totalMarks) * 100 * 10) / 10;

    // Standard Islamic Grading Scale
    let grade = 'مقبول (Average)';
    if (percentage >= 90) grade = 'ممتاز (Excellent)';
    else if (percentage >= 80) grade = 'جید جداً (Very Good)';
    else if (percentage >= 70) grade = 'جید (Good)';
    else if (percentage >= 50) grade = 'مقبول (Pass)';
    else grade = 'راسب (Fail)';

    const status = percentage >= 50 ? 'Pass' : 'Fail';

    const newResult: ExamResult = {
      id: `RES-${Date.now().toString().slice(-4)}`,
      studentId: selectedStudentId,
      examType: examType,
      examDate: new Date().toISOString().split('T')[0],
      class: student.class,
      marks: subjects,
      totalMarks: totalMarks,
      totalObtained: totalObtained,
      percentage: percentage,
      grade: grade,
      status: status,
      meritPosition: meritPos,
    };

    onAddResult(newResult);
    setShowAddModal(false);

    setAlertInfo({
      success: true,
      message: isRtl ? `رزلٹ کارڈ کامیابی سے محفوظ کر لیا گیا ہے!` : `Exam result card posted successfully!`
    });
    setTimeout(() => setAlertInfo(null), 4000);
  };

  // Checkbox handlers for batch promotion
  const handleTogglePromoStudent = (id: string) => {
    setSelectedStudentsForPromo(prev => ({
      ...prev,
      [id]: !prev[id]
    }));
  };

  const handleToggleSelectAllPromo = (checked: boolean) => {
    const updated: { [id: string]: boolean } = {};
    if (checked) {
      activeStudentsInFromClass.forEach(s => {
        updated[s.id] = true;
      });
    }
    setSelectedStudentsForPromo(updated);
  };

  // Perform bulk promotion of selected students
  const handleBatchPromote = async () => {
    if (!onSaveStudent) {
      alert("System Callback Error: Student saving hook is missing.");
      return;
    }

    if (!fromClass || !toClass) {
      setPromoMessage({
        success: false,
        text: isRtl ? 'برائے مہربانی ترقی کی موجودہ اور اگلی کلاس منتخب کریں۔' : 'Please select both current and destination classes.'
      });
      return;
    }

    if (fromClass === toClass) {
      setPromoMessage({
        success: false,
        text: isRtl ? 'موجودہ کلاس اور اگلی کلاس ایک ہی نہیں ہونی چاہیے!' : 'Destination class must be different from current class!'
      });
      return;
    }

    const studentsToPromote = activeStudentsInFromClass.filter(s => selectedStudentsForPromo[s.id]);

    if (studentsToPromote.length === 0) {
      setPromoMessage({
        success: false,
        text: isRtl ? 'برائے مہربانی کم از کم ایک طالب علم منتخب کریں!' : 'Please check at least one student from the list.'
      });
      return;
    }

    try {
      setPromoMessage({
        success: true,
        text: isRtl ? 'پروموشن جاری ہے، برائے مہربانی انتظار کریں...' : 'Promotions processing, please wait...'
      });

      for (const student of studentsToPromote) {
        const updatedStudent: Student = {
          ...student,
          class: toClass
        };
        await onSaveStudent(updatedStudent);
      }

      setPromoMessage({
        success: true,
        text: isRtl 
          ? `ماشاء اللہ! کامیابی کے ساتھ ${studentsToPromote.length} طلباء کو درجہ "${fromClass}" سے درجہ "${toClass}" میں پروموٹ کر دیا گیا ہے۔` 
          : `Alhamdulillah! ${studentsToPromote.length} students promoted to "${toClass}" successfully.`
      });

      setSelectedStudentsForPromo({});
      setTimeout(() => setPromoMessage(null), 7000);
    } catch (err) {
      console.error(err);
      setPromoMessage({
        success: false,
        text: isRtl ? 'موبائل سرور یا انٹرنیٹ کنکشن کا مسئلہ، دوبارہ کوشش کریں۔' : 'Failed to promote some students. Please retry.'
      });
    }
  };

  // Perform student discharge (خارج)
  const handleDischarge = async (student: Student) => {
    if (!onSaveStudent) return;

    const confirmMsg = isRtl
      ? `کیا آپ واقعی طالب علم "${student.nameUrdu}" (رجسٹریشن نمبر: ${student.id}) کو مدرسہ سے خارج کرنا چاہتے ہیں؟\nترمیم کے بعد ان کی کیفیت "خارج شدہ / غیر فعال" ہو جائے گی۔`
      : `Are you sure you want to discharge student "${student.nameEnglish}" (${student.id})?\nTheir status will be changed to Inactive.`;

    if (window.confirm(confirmMsg)) {
      try {
        const updatedStudent: Student = {
          ...student,
          status: 'Inactive',
          remarks: student.remarks 
            ? `${student.remarks} | خارج شدہ بموجب سالانہ امتحانی فیصلہ` 
            : 'خارج شدہ بموجب سالانہ امتحانی فیصلہ'
        };
        await onSaveStudent(updatedStudent);

        setPromoMessage({
          success: true,
          text: isRtl 
            ? `طالب علم "${student.nameUrdu}" کو کامیابی کے ساتھ خارج کر دیا گیا ہے۔` 
            : `Student ${student.nameEnglish} has been successfully discharged.`
        });
        setTimeout(() => setPromoMessage(null), 5000);
      } catch (err) {
        console.error(err);
        setPromoMessage({
          success: false,
          text: isRtl ? 'خارج کرنے کے عمل میں کوئی غلطی ہوئی ہے۔' : 'Failed to discharge student. Please try again.'
        });
      }
    }
  };

  return (
    <div className="space-y-6 animate-slide-in">
      
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-center bg-white dark:bg-slate-900 p-6 rounded-3xl border shadow-sm gap-4">
        <div className={`${isRtl ? 'text-right' : 'text-left'}`}>
          <h2 className={`text-xl font-bold text-primary dark:text-gold ${isRtl ? 'font-urdu' : ''}`}>
            {isRtl ? 'امتحانات، مجموعی نتائج و سالانہ ترقی' : 'Examinations, Results & Annual Promotion'}
          </h2>
          <p className="text-xs text-slate-500">
            {isRtl 
              ? 'طلباء کے امتحانی کارڈز، پوزیشنز، سالانہ کلاس پروموشن (ترقی) اور اخراجِ طلباء کا انتظام' 
              : 'Log academic marks, manage position sheets, bulk class promotions, and exit procedures.'}
          </p>
        </div>

        {/* Action Button */}
        <div className="flex items-center gap-2">
          {activeSubTab === 'results' && (
            <button
              onClick={handleOpenAddModal}
              className="px-4 py-2 bg-primary hover:bg-emerald-800 text-white text-xs font-bold rounded-xl shadow-md transition flex items-center space-x-2 rtl:space-x-reverse cursor-pointer border border-emerald-950/20"
            >
              <Award className="w-4 h-4" />
              <span>{isRtl ? 'نیا رزلٹ کارڈ' : 'Add Exam Result'}</span>
            </button>
          )}
        </div>
      </div>

      {/* Sub-Tabs Control */}
      <div className="flex bg-slate-100 dark:bg-slate-800 p-1.5 rounded-2xl w-full max-w-md mx-auto shadow-inner">
        <button
          onClick={() => setActiveSubTab('results')}
          className={`flex-1 py-2 text-xs font-bold rounded-xl transition flex items-center justify-center gap-2 cursor-pointer ${
            activeSubTab === 'results'
              ? 'bg-primary text-white shadow-md'
              : 'text-slate-600 dark:text-slate-300 hover:bg-slate-200'
          }`}
        >
          <Award className="w-4 h-4" />
          <span className="font-urdu">{isRtl ? 'امتحانی نتائج' : 'Exam Results'}</span>
        </button>
        <button
          onClick={() => setActiveSubTab('promotion')}
          className={`flex-1 py-2 text-xs font-bold rounded-xl transition flex items-center justify-center gap-2 cursor-pointer ${
            activeSubTab === 'promotion'
              ? 'bg-primary text-white shadow-md'
              : 'text-slate-600 dark:text-slate-300 hover:bg-slate-200'
          }`}
        >
          <TrendingUp className="w-4 h-4" />
          <span className="font-urdu">{isRtl ? 'سالانہ پروموشن و اخراج' : 'Class Promotion & Exit'}</span>
        </button>
      </div>

      {alertInfo && (
        <div className={`p-4 rounded-xl flex items-center space-x-2 rtl:space-x-reverse text-xs font-semibold ${alertInfo.success ? 'bg-emerald-100 text-emerald-800 border border-emerald-200' : 'bg-red-100 text-red-800 border border-red-200'}`}>
          <AlertCircle className="w-5 h-5 flex-shrink-0" />
          <span>{alertInfo.message}</span>
        </div>
      )}

      {promoMessage && (
        <div className={`p-4 rounded-xl flex items-center space-x-2 rtl:space-x-reverse text-xs font-semibold ${promoMessage.success ? 'bg-emerald-100 text-emerald-800 border border-emerald-200' : 'bg-red-100 text-red-800 border border-red-200'} animate-pulse`}>
          <AlertCircle className="w-5 h-5 flex-shrink-0" />
          <span className="font-urdu">{promoMessage.text}</span>
        </div>
      )}

      {/* RENDER ACTIVE SUBTAB CONTENT */}
      {activeSubTab === 'results' ? (
        <>
          {/* Filters */}
          <div className="glass-panel p-4 rounded-2xl flex flex-col md:flex-row gap-4 items-center shadow-sm bg-white dark:bg-slate-900 border">
            <div className="relative w-full md:flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder={isRtl ? 'طالب علم کا نام، رجسٹریشن نمبر یا کیفیت سے تلاش کریں...' : 'Search exams by student ID, name...'}
                className={`w-full pl-10 pr-4 py-2.5 border rounded-xl bg-white dark:bg-slate-800 dark:border-slate-700 dark:text-white text-sm focus:outline-none ${isRtl ? 'text-right' : 'text-left'}`}
              />
            </div>

            <div className="flex items-center space-x-2 rtl:space-x-reverse w-full md:w-auto">
              <label className="text-xs font-semibold text-slate-500 whitespace-nowrap">
                {isRtl ? 'کلاس سے فلٹر:' : 'Filter Class:'}
              </label>
              <select
                value={classFilter}
                onChange={(e) => setClassFilter(e.target.value)}
                className="w-full md:w-48 px-3 py-2 border rounded-xl bg-white dark:bg-slate-800 dark:border-slate-700 dark:text-white text-sm focus:outline-none"
              >
                {classesList.map((cls) => (
                  <option key={cls} value={cls}>{cls}</option>
                ))}
              </select>
            </div>
          </div>

          {/* Results Table */}
          <div className="glass-panel rounded-3xl shadow-sm border overflow-hidden bg-white dark:bg-slate-900">
            <div className="table-container">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50 dark:bg-slate-850 text-slate-500 dark:text-slate-400 font-bold font-urdu text-center uppercase">
                    <th className="p-4 text-left">Record ID</th>
                    <th className="p-4">Student</th>
                    <th className="p-4">Exam Type</th>
                    <th className="p-4">Obtained / Total Marks</th>
                    <th className="p-4">Percentage</th>
                    <th className="p-4">Grade</th>
                    <th className="p-4">Class Rank</th>
                    <th className="p-4">Result Card</th>
                    <th className="p-4">Action</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredResults.length > 0 ? (
                    filteredResults.map((res) => {
                      const student = students.find((s) => s.id === res.studentId);
                      return (
                        <tr key={res.id} className="border-b border-slate-100 hover:bg-slate-50/50 dark:border-slate-800 text-center font-semibold text-slate-700 dark:text-slate-300">
                          <td className="p-4 text-left font-mono font-bold text-primary dark:text-gold">{res.id}</td>
                          <td className="p-4">
                            <div className="flex flex-col items-center">
                              <span className="font-urdu text-sm font-bold text-slate-800 dark:text-white">{student?.nameUrdu || 'Deleted'}</span>
                              <span className="font-mono text-[9px] text-slate-400">{res.studentId}</span>
                            </div>
                          </td>
                          <td className="p-4 font-urdu text-xs">{res.examType}</td>
                          <td className="p-4 font-mono font-bold text-slate-800 dark:text-white">
                            {res.totalObtained} / {res.totalMarks}
                          </td>
                          <td className="p-4 font-mono text-primary dark:text-gold font-bold">{res.percentage}%</td>
                          <td className="p-4 font-urdu text-xs text-primary dark:text-gold font-bold">{res.grade}</td>
                          <td className="p-4 font-urdu text-amber-600 font-bold text-xs">{res.meritPosition || 'کامیاب'}</td>
                          <td className="p-4">
                            <button
                              onClick={() => onOpenPDF('ResultCard', { result: res, allStudents: students })}
                              className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:text-white text-slate-700 text-[10px] font-bold rounded-lg shadow-sm transition flex items-center space-x-1 rtl:space-x-reverse mx-auto cursor-pointer"
                            >
                              <Printer className="w-3.5 h-3.5 text-primary" />
                              <span>{isRtl ? 'کارڈ پرنٹ' : 'Print Card'}</span>
                            </button>
                          </td>
                          <td className="p-4">
                            <button
                              onClick={() => onDeleteResult(res.id)}
                              title="Delete Marks Row"
                              className="p-1.5 bg-red-100 hover:bg-red-200 text-red-800 rounded-lg transition cursor-pointer mx-auto"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </td>
                        </tr>
                      );
                    })
                  ) : (
                    <tr>
                      <td colSpan={9} className="p-8 text-center text-slate-400 font-urdu text-sm">
                        {isRtl ? 'کوئی امتحانی نتیجہ ریکارڈ دستیاب نہیں ہے!' : 'No exam records logged.'}
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </>
      ) : (
        /* PROMOTION & STUDENT DISCHARGE VIEW */
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          
          {/* Controls Panel */}
          <div className="bg-white dark:bg-slate-900 border p-6 rounded-3xl shadow-sm space-y-6 h-fit lg:col-span-1">
            <h3 className="text-md font-bold text-primary dark:text-gold font-urdu border-b pb-3 flex items-center gap-2">
              <TrendingUp className="w-5 h-5" />
              <span>سالانہ ترقی (کلاس وائز پروموشن)</span>
            </h3>

            {/* Current Class Selection */}
            <div>
              <label className="block text-xs font-semibold text-slate-500 mb-1.5 font-urdu">
                موجودہ کلاس / درجہ منتخب کریں (جہاں سے ترقی دینی ہے):
              </label>
              <select
                value={fromClass}
                onChange={(e) => {
                  setFromClass(e.target.value);
                  setSelectedStudentsForPromo({}); // reset selected check marks
                }}
                className="w-full px-3 py-2 border rounded-xl bg-slate-50 dark:bg-slate-800 dark:text-white text-sm focus:outline-none"
              >
                {availableClassesForPromo.map((cls) => (
                  <option key={cls} value={cls}>{cls}</option>
                ))}
              </select>
            </div>

            {/* Target Class Selection */}
            <div>
              <label className="block text-xs font-semibold text-slate-500 mb-1.5 font-urdu">
                اگلا درجہ / نئی کلاس منتخب کریں (جہاں ترقی دینی ہے):
              </label>
              <select
                value={toClass}
                onChange={(e) => setToClass(e.target.value)}
                className="w-full px-3 py-2 border rounded-xl bg-slate-50 dark:bg-slate-800 dark:text-white text-sm focus:outline-none"
              >
                {availableClassesForPromo.map((cls) => (
                  <option key={cls} value={cls}>{cls}</option>
                ))}
              </select>
            </div>

            <div className="pt-4 border-t border-dashed">
              <button
                onClick={handleBatchPromote}
                className="w-full py-3 bg-primary hover:bg-emerald-800 text-white font-bold rounded-xl shadow-md transition flex items-center justify-center gap-2 cursor-pointer font-urdu text-xs"
              >
                <CheckCircle className="w-4 h-4" />
                <span>منتخب طلباء کو پروموٹ کریں</span>
              </button>
              <p className="text-[10px] text-slate-400 mt-2 text-center font-urdu">
                نوٹ: پروموٹ بٹن دبانے کے بعد تمام منتخب طلباء کی کلاس تبدیل ہو کر اگلی کلاس میں محفوظ ہو جائے گی۔
              </p>
            </div>
          </div>

          {/* Student List Grid */}
          <div className="bg-white dark:bg-slate-900 border p-6 rounded-3xl shadow-sm lg:col-span-2 space-y-4">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 border-b pb-3">
              <div>
                <h3 className="text-md font-bold text-slate-800 dark:text-white font-urdu">
                  کلاس کے فعال طلباء: {fromClass}
                </h3>
                <p className="text-xs text-slate-400">
                  اس لسٹ میں اس وقت کلاس میں موجود تمام سرگرم طلباء آ رہے ہیں
                </p>
              </div>

              {activeStudentsInFromClass.length > 0 && (
                <div className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    id="select-all-promo"
                    onChange={(e) => handleToggleSelectAllPromo(e.target.checked)}
                    className="w-4 h-4 text-primary rounded focus:ring-primary cursor-pointer"
                  />
                  <label htmlFor="select-all-promo" className="text-xs font-bold font-urdu text-slate-700 dark:text-slate-300 cursor-pointer">
                    سب منتخب کریں
                  </label>
                </div>
              )}
            </div>

            {/* List */}
            <div className="space-y-2 max-h-[500px] overflow-y-auto pr-1">
              {activeStudentsInFromClass.length > 0 ? (
                activeStudentsInFromClass.map((stud) => {
                  const isChecked = !!selectedStudentsForPromo[stud.id];
                  return (
                    <div 
                      key={stud.id} 
                      className={`flex justify-between items-center p-3 rounded-2xl border transition-all ${
                        isChecked 
                          ? 'bg-emerald-50/60 dark:bg-emerald-950/20 border-emerald-300' 
                          : 'bg-slate-50 hover:bg-slate-100/70 dark:bg-slate-800/50'
                      }`}
                    >
                      {/* Checkbox and student details */}
                      <div className="flex items-center gap-3">
                        <input
                          type="checkbox"
                          checked={isChecked}
                          onChange={() => handleTogglePromoStudent(stud.id)}
                          className="w-4.5 h-4.5 text-primary border-slate-300 rounded focus:ring-primary cursor-pointer"
                        />
                        <img 
                          src={stud.photoUrl} 
                          alt={stud.nameEnglish} 
                          referrerPolicy="no-referrer"
                          className="w-10 h-10 rounded-full object-cover border border-slate-300"
                        />
                        <div>
                          <span className="font-bold font-urdu text-sm text-slate-800 dark:text-white block">
                            {stud.nameUrdu}
                          </span>
                          <span className="font-mono text-[9px] text-slate-400 block">
                            ID: {stud.id} | Roll: {stud.rollNo}
                          </span>
                        </div>
                      </div>

                      {/* Action discharge */}
                      <div className="flex items-center gap-2">
                        <span className="px-2 py-0.5 bg-emerald-100 text-emerald-800 text-[9px] font-bold rounded-md font-urdu">
                          فعال
                        </span>
                        <button
                          onClick={() => handleDischarge(stud)}
                          className="p-2 bg-red-50 hover:bg-red-100 text-red-600 dark:bg-red-950/30 dark:text-red-400 rounded-xl transition flex items-center justify-center gap-1 cursor-pointer"
                          title="خارج کریں (Discharge)"
                        >
                          <LogOut className="w-3.5 h-3.5" />
                          <span className="text-[10px] font-bold font-urdu">خارج کریں</span>
                        </button>
                      </div>
                    </div>
                  );
                })
              ) : (
                <div className="p-12 text-center text-slate-400 font-urdu border-2 border-dashed rounded-2xl bg-slate-50 dark:bg-slate-850">
                  کلاس {fromClass} میں کوئی فعال طالب علم نہیں مل سکا۔ یا تو طلباء پہلے ہی پروموٹ ہو چکے ہیں یا کوئی طالب علم درج نہیں ہے۔
                </div>
              )}
            </div>
          </div>

        </div>
      )}

      {/* Add Results Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm overflow-y-auto no-print">
          <div className="bg-white dark:bg-slate-900 rounded-3xl w-full max-w-lg shadow-2xl border flex flex-col p-6 animate-slide-in max-h-[90vh]">
            
            <div className="flex justify-between items-center pb-3 border-b">
              <h3 className="text-md font-bold text-primary font-urdu">
                {isRtl ? 'طالب علم امتحانی نمبرات اندراج' : 'Enter Student Marks'}
              </h3>
            </div>

            <form onSubmit={handleResultSubmit} className="space-y-4 mt-4 overflow-y-auto pr-1">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-500 mb-1">
                    {isRtl ? 'طالب علم کا انتخاب:' : 'Select Student:'}
                  </label>
                  <select
                    value={selectedStudentId}
                    onChange={(e) => setSelectedStudentId(e.target.value)}
                    className="w-full px-3 py-2 border rounded-xl bg-white dark:bg-slate-800 dark:border-slate-700 dark:text-white text-sm"
                  >
                    {students.filter(s => s.status === 'Active').map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.nameUrdu} ({s.id})
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-500 mb-1">
                    {isRtl ? 'امتحان کی قسم:' : 'Exam Type:'}
                  </label>
                  <select
                    value={examType}
                    onChange={(e) => setExamType(e.target.value as any)}
                    className="w-full px-3 py-2 border rounded-xl bg-white dark:bg-slate-800 dark:border-slate-700 dark:text-white text-sm"
                  >
                    <option value="Annual">Annual / سالانہ امتحان</option>
                    <option value="Mid-Term">Mid-Term / ششماہی امتحان</option>
                    <option value="Monthly Test">Monthly Test / ماہانہ ٹیسٹ</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-500 mb-1">
                  {isRtl ? 'مجموعی پوزیشن:' : 'Merit Position (Rank):'}
                </label>
                <input
                  type="text"
                  value={meritPos}
                  onChange={(e) => setMeritPos(e.target.value)}
                  placeholder="مثلاً: پہلی پوزیشن"
                  className="w-full px-3 py-2 border rounded-xl bg-white dark:bg-slate-800 dark:border-slate-700 dark:text-white text-sm"
                />
              </div>

              {/* Dynamic Subjects List */}
              <div className="space-y-3">
                <div className="flex justify-between items-center">
                  <span className="text-xs font-bold text-slate-500">{isRtl ? 'مضامین کے نمبرز:' : 'Subjects & Marks:'}</span>
                  <button
                    type="button"
                    onClick={handleAddSubjectField}
                    className="text-xs text-primary font-bold hover:underline cursor-pointer"
                  >
                    + Add Subject Row
                  </button>
                </div>

                {subjects.map((sub, idx) => (
                  <div key={idx} className="grid grid-cols-3 gap-2 items-center bg-slate-50 dark:bg-slate-850 p-2 rounded-xl border">
                    <input
                      type="text"
                      value={sub.subject}
                      onChange={(e) => {
                        const updated = [...subjects];
                        updated[idx].subject = e.target.value;
                        setSubjects(updated);
                      }}
                      className="w-full px-2 py-1 text-xs border rounded-lg bg-white dark:bg-slate-800 font-urdu"
                    />
                    <div className="flex items-center space-x-1">
                      <span className="text-[10px] text-slate-400">Obt:</span>
                      <input
                        type="number"
                        value={sub.obtainedMarks}
                        onChange={(e) => handleSubjectMarkChange(idx, parseInt(e.target.value) || 0)}
                        className="w-full px-2 py-1 text-xs border rounded-lg bg-white dark:bg-slate-800 font-mono"
                      />
                    </div>
                    <div className="flex items-center space-x-1">
                      <span className="text-[10px] text-slate-400">Tot:</span>
                      <input
                        type="number"
                        value={sub.totalMarks}
                        onChange={(e) => {
                          const updated = [...subjects];
                          updated[idx].totalMarks = parseInt(e.target.value) || 100;
                          setSubjects(updated);
                        }}
                        className="w-full px-2 py-1 text-xs border rounded-lg bg-white dark:bg-slate-800 font-mono"
                      />
                      <button
                        type="button"
                        onClick={() => handleRemoveSubjectField(idx)}
                        className="p-1 text-red-500 hover:text-red-700"
                      >
                        ×
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              <div className="flex justify-end space-x-3 rtl:space-x-reverse pt-4 border-t">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-4 py-2 text-xs font-semibold border rounded-xl hover:bg-slate-50 dark:text-white transition cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-primary hover:bg-emerald-800 text-white text-xs font-bold rounded-xl transition cursor-pointer"
                >
                  {isRtl ? 'نتیجہ محفوظ کریں' : 'Post Result'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
