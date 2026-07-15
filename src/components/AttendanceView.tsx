import React, { useState, useEffect } from 'react';
import { 
  Calendar, 
  Users, 
  GraduationCap, 
  CheckCircle, 
  XCircle, 
  Clock, 
  CalendarRange, 
  Send,
  AlertCircle,
  FolderOpen
} from 'lucide-react';
import { Student, Teacher, AttendanceRecord } from '../types';
import { WhatsAppGateway } from '../utils/whatsapp';

interface AttendanceViewProps {
  students: Student[];
  teachers: Teacher[];
  attendance: AttendanceRecord[];
  onSaveAttendance: (records: AttendanceRecord[]) => void;
  lang: 'en' | 'ur';
}

export default function AttendanceView({
  students,
  teachers,
  attendance,
  onSaveAttendance,
  lang
}: AttendanceViewProps) {
  const isRtl = lang === 'ur';

  // Filters
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
  const [targetType, setTargetType] = useState<'Student' | 'Teacher'>('Student');
  const [selectedSession, setSelectedSession] = useState<'Morning' | 'Afternoon' | 'FullDay'>(
    targetType === 'Student' ? 'Morning' : 'FullDay'
  );

  // Class Selection state
  const [selectedClass, setSelectedClass] = useState<string>('');

  // Buffer state to keep modified attendance records before saving
  const [batchBuffer, setBatchBuffer] = useState<{ [id: string]: AttendanceRecord['status'] }>({});
  const [alertInfo, setAlertInfo] = useState<{ success: boolean; message: string } | null>(null);

  const activeStudents = students.filter(s => s.status === 'Active');
  const activeTeachers = teachers.filter(t => t.status === 'Active');

  // Dynamically extract unique classes of active students
  const studentClasses = Array.from(new Set(activeStudents.map(s => s.class))).filter(Boolean);

  // Automatically select the first class if none selected or invalid
  useEffect(() => {
    if (studentClasses.length > 0 && (!selectedClass || !studentClasses.includes(selectedClass))) {
      setSelectedClass(studentClasses[0]);
    }
  }, [students, targetType]);

  // Triggering the change of type should update session defaults
  const handleTypeChange = (type: 'Student' | 'Teacher') => {
    setTargetType(type);
    setSelectedSession(type === 'Student' ? 'Morning' : 'FullDay');
    setBatchBuffer({});
  };

  // Filter students based on selected class
  const filteredStudents = activeStudents.filter(s => s.class === selectedClass);

  // Find existing record state
  const getStatus = (refId: string): AttendanceRecord['status'] => {
    if (batchBuffer[refId]) {
      return batchBuffer[refId];
    }
    
    // Check in database records passed via props
    const match = attendance.find(
      a => a.date === selectedDate && 
      a.referenceId === refId && 
      a.session === selectedSession && 
      a.type === targetType
    );
    return match ? match.status : 'Present'; // default to present on load
  };

  const handleStatusChange = (refId: string, status: AttendanceRecord['status']) => {
    setBatchBuffer(prev => ({
      ...prev,
      [refId]: status
    }));
  };

  const handleSaveAll = () => {
    const listToSave: AttendanceRecord[] = [];
    const subjectsList = targetType === 'Student' ? filteredStudents : activeTeachers;

    if (subjectsList.length === 0) {
      setAlertInfo({
        success: false,
        message: isRtl 
          ? 'حاضری محفوظ کرنے کے لیے کوئی بھی فرد دستیاب نہیں ہے۔' 
          : 'No individuals available to save attendance for.'
      });
      setTimeout(() => setAlertInfo(null), 4000);
      return;
    }

    subjectsList.forEach((sub) => {
      const currentStatus = getStatus(sub.id);
      listToSave.push({
        id: `att-${sub.id}-${selectedDate}-${selectedSession}`,
        date: selectedDate,
        referenceId: sub.id,
        type: targetType,
        session: selectedSession,
        status: currentStatus,
      });
    });

    onSaveAttendance(listToSave);
    setBatchBuffer({});
    
    setAlertInfo({
      success: true,
      message: isRtl 
        ? `${targetType === 'Student' ? selectedClass : 'اساتذہ'} کی حاضری کامیابی سے محفوظ کر لی گئی ہے!` 
        : `Attendance for ${targetType === 'Student' ? selectedClass : 'Teachers'} registered successfully!`
    });
    setTimeout(() => setAlertInfo(null), 4000);
  };

  // WhatsApp Absent Reminder Trigger
  const handleSendAbsentAlert = async (student: Student) => {
    const dateFormatted = new Date(selectedDate).toLocaleDateString();
    const templateMsg = 'محترم سرپرست! السلام علیکم۔ آپ کا بچہ {StudentName} آج مورخہ {Date} کو مدرسہ سے غیر حاضر رہا ہے۔ براہ کرم اس کی غیر حاضری کی وجہ بتائیں۔ شکریہ۔ مدرسہ الحرمین العربیۃ۔';
    
    const formattedMessage = WhatsAppGateway.formatMessage(templateMsg, {
      StudentName: student.nameUrdu,
      Date: dateFormatted
    });

    const res = await WhatsAppGateway.sendWhatsAppMessage(student.guardianContact, formattedMessage, 'Attendance');
    setAlertInfo({
      success: res.success,
      message: isRtl 
        ? `حاضری الرٹ سرپرست (${student.guardianName}) کو بھیج دیا گیا ہے!`
        : `WhatsApp alert dispatched to guardian for ${student.nameEnglish}!`
    });
    setTimeout(() => setAlertInfo(null), 4000);
  };

  return (
    <div className="space-y-6 animate-slide-in">
      
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-center bg-white dark:bg-slate-900 p-6 rounded-3xl border shadow-sm gap-4">
        <div className={`${isRtl ? 'text-right' : 'text-left'}`}>
          <h2 className={`text-xl font-bold text-primary dark:text-gold ${isRtl ? 'font-urdu' : ''}`}>
            {isRtl ? 'روزانہ کی حاضری کا پورٹل' : 'Daily Attendance Management'}
          </h2>
          <p className="text-xs text-slate-500">
            {isRtl 
              ? 'کلاس اور درجہ منتخب کر کے طلباء اور اساتذہ کی روزانہ کی حاضری درج کریں' 
              : 'Log daily attendances by class and section, and send automated absence alerts.'}
          </p>
        </div>

        {/* Save button */}
        <button
          onClick={handleSaveAll}
          className="px-5 py-2.5 bg-primary hover:bg-emerald-800 text-white text-xs font-bold rounded-xl shadow-md transition flex items-center space-x-2 cursor-pointer"
        >
          <CheckCircle className="w-4 h-4" />
          <span>{isRtl ? 'حاضری رجسٹر میں درج کریں (محفوظ کریں)' : 'Save Attendance Register'}</span>
        </button>
      </div>

      {/* Sync State Alert Feedback */}
      {alertInfo && (
        <div className={`p-4 rounded-xl flex items-center space-x-2 rtl:space-x-reverse text-xs font-semibold ${alertInfo.success ? 'bg-emerald-100 text-emerald-800 border border-emerald-200' : 'bg-red-100 text-red-800 border border-red-200'}`}>
          <AlertCircle className="w-5 h-5 flex-shrink-0" />
          <span>{alertInfo.message}</span>
        </div>
      )}

      {/* Selector Filters Panel */}
      <div className="glass-panel p-5 rounded-2xl grid grid-cols-1 md:grid-cols-4 gap-4 items-center shadow-sm">
        <div>
          <label className="block text-xs font-semibold text-slate-500 mb-1">
            {isRtl ? 'تاریخ کا انتخاب کریں:' : 'Select Date:'}
          </label>
          <input
            type="date"
            value={selectedDate}
            onChange={(e) => setSelectedDate(e.target.value)}
            className="w-full px-3 py-2 border rounded-xl bg-white dark:bg-slate-800 dark:border-slate-700 dark:text-white text-sm focus:outline-none"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-500 mb-1">
            {isRtl ? 'درجہ منتخب کریں:' : 'Target Audience:'}
          </label>
          <div className="grid grid-cols-2 gap-1 bg-slate-100 dark:bg-slate-800 p-1 rounded-xl">
            <button
              onClick={() => handleTypeChange('Student')}
              className={`py-1.5 text-xs font-bold rounded-lg cursor-pointer transition ${targetType === 'Student' ? 'bg-primary text-white shadow-sm' : 'text-slate-600 dark:text-slate-300 hover:bg-slate-200'}`}
            >
              {isRtl ? 'طالبِ علم' : 'Student'}
            </button>
            <button
              onClick={() => handleTypeChange('Teacher')}
              className={`py-1.5 text-xs font-bold rounded-lg cursor-pointer transition ${targetType === 'Teacher' ? 'bg-primary text-white shadow-sm' : 'text-slate-600 dark:text-slate-300 hover:bg-slate-200'}`}
            >
              {isRtl ? 'استاد' : 'Teacher'}
            </button>
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-500 mb-1">
            {isRtl ? 'حاضری سیشن:' : 'Attendance Session:'}
          </label>
          {targetType === 'Student' ? (
            <div className="grid grid-cols-2 gap-1 bg-slate-100 dark:bg-slate-800 p-1 rounded-xl">
              <button
                onClick={() => setSelectedSession('Morning')}
                className={`py-1.5 text-xs font-bold rounded-lg cursor-pointer transition ${selectedSession === 'Morning' ? 'bg-gold text-primary shadow-sm' : 'text-slate-600 dark:text-slate-300 hover:bg-slate-200'}`}
              >
                {isRtl ? 'فجر (صبح)' : 'Fajr (Morning)'}
              </button>
              <button
                onClick={() => setSelectedSession('Afternoon')}
                className={`py-1.5 text-xs font-bold rounded-lg cursor-pointer transition ${selectedSession === 'Afternoon' ? 'bg-gold text-primary shadow-sm' : 'text-slate-600 dark:text-slate-300 hover:bg-slate-200'}`}
              >
                {isRtl ? 'عصر (شام)' : 'Asr (Afternoon)'}
              </button>
            </div>
          ) : (
            <div className="px-3 py-2 border rounded-xl bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-300 text-sm font-bold text-center">
              {isRtl ? 'مکمل دن' : 'Full Day Session'}
            </div>
          )}
        </div>

        <div className="text-center md:text-right pt-4 md:pt-0">
          <span className="inline-block px-4 py-2 bg-primary/10 border border-primary/20 rounded-full text-xs font-bold text-primary dark:text-gold font-urdu">
            {targetType === 'Student' 
              ? `اس کلاس کے طلباء: ${filteredStudents.length} / کل: ${activeStudents.length}` 
              : `کل فعال اساتذہ: ${activeTeachers.length}`}
          </span>
        </div>
      </div>

      {/* 4. CLASS / SECTION SELECTOR LIST FOR STUDENTS */}
      {targetType === 'Student' && studentClasses.length > 0 && (
        <div className="bg-white dark:bg-slate-900 border rounded-3xl p-5 shadow-sm space-y-3">
          <h3 className="text-xs font-bold text-slate-600 dark:text-slate-300 flex items-center gap-2 font-urdu">
            <FolderOpen className="w-4 h-4 text-primary" />
            <span>مطلوبہ کلاس منتخب کریں (حاضری کے لیے):</span>
          </h3>
          <div className="flex flex-wrap gap-2">
            {studentClasses.map((cls) => (
              <button
                key={cls}
                onClick={() => {
                  setSelectedClass(cls);
                  setBatchBuffer({}); // reset changes buffer
                }}
                className={`px-4 py-2 text-xs font-bold rounded-xl transition cursor-pointer font-urdu ${
                  selectedClass === cls
                    ? 'bg-primary text-white shadow-md border-2 border-emerald-900'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300'
                }`}
              >
                {cls}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Grid of Subject/Individual Cards for Attendance Logging */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {targetType === 'Student' ? (
          filteredStudents.length > 0 ? (
            filteredStudents.map((stud) => {
              const currentStatus = getStatus(stud.id);
              return (
                <div key={stud.id} className="glass-card p-5 rounded-3xl border shadow-sm flex flex-col justify-between bg-white dark:bg-slate-900">
                  <div className="flex items-center space-x-3 rtl:space-x-reverse">
                    <img 
                      src={stud.photoUrl} 
                      alt={stud.nameEnglish} 
                      referrerPolicy="no-referrer"
                      className="w-12 h-12 rounded-full object-cover border-2 border-gold/40 shadow-sm"
                    />
                    <div>
                      <h4 className="text-sm font-bold text-slate-800 dark:text-white font-urdu">{stud.nameUrdu}</h4>
                      <p className="text-[10px] text-slate-400 font-mono">ID: {stud.id} | Class: {stud.class}</p>
                    </div>
                  </div>

                  {/* Status Toggle Badges */}
                  <div className="grid grid-cols-4 gap-1 mt-4">
                    {(['Present', 'Absent', 'Late', 'Leave'] as const).map((status) => {
                      const activeColor = 
                        status === 'Present' ? 'bg-emerald-600 text-white' :
                        status === 'Absent' ? 'bg-red-600 text-white' :
                        status === 'Late' ? 'bg-yellow-500 text-white' :
                        'bg-sky-600 text-white';

                      return (
                        <button
                          key={status}
                          onClick={() => handleStatusChange(stud.id, status)}
                          className={`py-1.5 rounded-xl text-[10px] font-bold cursor-pointer transition ${
                            currentStatus === status 
                              ? activeColor + ' shadow-sm' 
                              : 'bg-slate-100 text-slate-500 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-400'
                          }`}
                        >
                          {status === 'Present' ? (isRtl ? 'حاضر' : 'Present') :
                           status === 'Absent' ? (isRtl ? 'غیر حاضر' : 'Absent') :
                           status === 'Late' ? (isRtl ? 'لیٹ' : 'Late') :
                           (isRtl ? 'رخصت' : 'Leave')}
                        </button>
                      );
                    })}
                  </div>

                  {/* One Click Alert Trigger for Absent Students */}
                  {currentStatus === 'Absent' && (
                    <div className="mt-3 pt-3 border-t border-dashed flex justify-between items-center text-[10px] border-slate-200 dark:border-slate-800">
                      <span className="text-red-500 font-bold font-urdu">سرپرست کو الرٹ بھیجیں</span>
                      <button
                        onClick={() => handleSendAbsentAlert(stud)}
                        className="px-2.5 py-1 bg-red-100 hover:bg-red-200 text-red-800 font-bold rounded-lg flex items-center gap-1 cursor-pointer transition-all"
                      >
                        <Send className="w-3 h-3" />
                        <span>{isRtl ? 'واٹس ایپ الرٹ' : 'Send WA Alert'}</span>
                      </button>
                    </div>
                  )}

                </div>
              );
            })
          ) : (
            <div className="col-span-full p-8 text-center bg-white dark:bg-slate-900 border rounded-3xl text-slate-400 font-urdu">
              {isRtl ? `منتخب کلاس "${selectedClass}" میں کوئی فعال طلباء موجود نہیں ہیں!` : `No active students found in "${selectedClass}".`}
            </div>
          )
        ) : (
          activeTeachers.map((teach) => {
            const currentStatus = getStatus(teach.id);
            return (
              <div key={teach.id} className="glass-card p-5 rounded-3xl border shadow-sm flex flex-col justify-between bg-white dark:bg-slate-900">
                <div className="flex items-center space-x-3 rtl:space-x-reverse">
                  <div className="w-10 h-10 rounded-full bg-gold/10 flex items-center justify-center font-bold text-gold border border-gold">
                    {teach.nameEnglish.charAt(0)}
                  </div>
                  <div>
                    <h4 className="text-sm font-bold text-slate-800 dark:text-white font-urdu">{teach.nameUrdu}</h4>
                    <p className="text-[10px] text-slate-400 font-mono">ID: {teach.id} | {teach.designation}</p>
                  </div>
                </div>

                {/* Status Toggles */}
                <div className="grid grid-cols-4 gap-1 mt-4">
                  {(['Present', 'Absent', 'Late', 'Leave'] as const).map((status) => {
                    const activeColor = 
                      status === 'Present' ? 'bg-emerald-600 text-white' :
                      status === 'Absent' ? 'bg-red-600 text-white' :
                      status === 'Late' ? 'bg-yellow-500 text-white' :
                      'bg-sky-600 text-white';

                    return (
                      <button
                        key={status}
                        onClick={() => handleStatusChange(teach.id, status)}
                        className={`py-1 rounded-xl text-[10px] font-bold cursor-pointer transition ${
                          currentStatus === status 
                            ? activeColor + ' shadow-sm' 
                            : 'bg-slate-100 text-slate-500 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-400'
                        }`}
                      >
                        {status === 'Present' ? (isRtl ? 'حاضر' : 'Present') :
                         status === 'Absent' ? (isRtl ? 'غیر حاضر' : 'Absent') :
                         status === 'Late' ? (isRtl ? 'لیٹ' : 'Late') :
                         (isRtl ? 'رخصت' : 'Leave')}
                      </button>
                    );
                  })}
                </div>
              </div>
            );
          })
        )}
      </div>

    </div>
  );
}
