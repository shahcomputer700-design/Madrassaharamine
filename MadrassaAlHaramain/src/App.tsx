import React, { useState, useEffect } from 'react';
import { 
  Menu, 
  Bell, 
  User, 
  Clock, 
  Globe, 
  Moon, 
  Sun, 
  AlertCircle,
  Database,
  Lock,
  ChevronRight,
  ShieldAlert,
  Sparkles
} from 'lucide-react';

// Types and Service Layers
import { Student, Teacher, AttendanceRecord, FeeRecord, ExamResult, Task, ERPSettings, User as ERPUser, UserRole } from './types';
import { ERPApiService } from './utils/api';

// Sub Views
import Sidebar from './components/Sidebar';
import DashboardView from './components/DashboardView';
import StudentsView from './components/StudentsView';
import TeachersView from './components/TeachersView';
import AttendanceView from './components/AttendanceView';
import FeesView from './components/FeesView';
import ResultsView from './components/ResultsView';
import ReportsView from './components/ReportsView';
import SettingsView from './components/SettingsView';
import BackupView from './components/BackupView';

// Overlay Modals
import StudentForm from './components/StudentForm';
import TeacherForm from './components/TeacherForm';
import PDFModals from './components/PDFModals';
import WelcomeScreen from './components/WelcomeScreen';

export default function App() {
  // Localization & Theme States
  const [lang, setLang] = useState<'en' | 'ur'>('ur'); // Default to Urdu for authentic Madrasa theme
  const [darkMode, setDarkMode] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const isRtl = lang === 'ur';

  // Active Navigation Tab
  const [currentTab, setCurrentTab] = useState('dashboard');

  // Authentication State
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [showWelcomeScreen, setShowWelcomeScreen] = useState(true);
  const [usernameInput, setUsernameInput] = useState('admin');
  const [passwordInput, setPasswordInput] = useState('admin123');
  const [loginError, setLoginError] = useState<string | null>(null);
  const [currentUser, setCurrentUser] = useState<{ id: string; fullName: string; role: UserRole } | null>(null);

  // Core Database States
  const [students, setStudents] = useState<Student[]>([]);
  const [teachers, setTeachers] = useState<Teacher[]>([]);
  const [attendance, setAttendance] = useState<AttendanceRecord[]>([]);
  const [fees, setFees] = useState<FeeRecord[]>([]);
  const [results, setResults] = useState<ExamResult[]>([]);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [settings, setSettings] = useState<ERPSettings>(ERPApiService.getERPSettings());

  // Modal Dialog Overlays Trigger States
  const [showStudentModal, setShowStudentModal] = useState(false);
  const [editingStudent, setEditingStudent] = useState<Student | null>(null);

  const [showTeacherModal, setShowTeacherModal] = useState(false);
  const [editingTeacher, setEditingTeacher] = useState<Teacher | null>(null);

  const [showPDFModal, setShowPDFModal] = useState(false);
  const [pdfModalConfig, setPdfModalConfig] = useState<{
    type: 'StudentProfile' | 'FeeReceipt' | 'ResultCard' | 'TeacherProfile' | 'ClassResultSheet';
    data: any;
  } | null>(null);

  // Time-of-day clock state
  const [timeStr, setTimeStr] = useState('');

  // 1. Initial configuration load & authentication persistent checks
  useEffect(() => {
    // Sync clock ticks
    const updateClock = () => {
      const now = new Date();
      setTimeStr(now.toLocaleTimeString(lang === 'ur' ? 'ur-PK' : 'en-US', { hour12: true }));
    };
    updateClock();
    const interval = setInterval(updateClock, 1000);

    // Read active user session from localStorage
    const savedUser = localStorage.getItem('currentUserFullName');
    const savedRole = localStorage.getItem('currentUserRole');
    const savedId = localStorage.getItem('currentUserId');
    if (savedUser && savedRole && savedId) {
      setCurrentUser({
        id: savedId,
        fullName: savedUser,
        role: savedRole as UserRole
      });
      setIsAuthenticated(true);
    }

    return () => clearInterval(interval);
  }, [lang]);

  // Load all records from the DB service (localStorage with automated remote fallback)
  const refreshDatabase = async () => {
    try {
      const [allStudents, allTeachers, allAttendance, allFees, allResults, allTasks] = await Promise.all([
        ERPApiService.getStudents(),
        ERPApiService.getTeachers(),
        ERPApiService.getAttendance(),
        ERPApiService.getFees(),
        ERPApiService.getResults(),
        ERPApiService.getTasks(),
      ]);

      setStudents(allStudents);
      setTeachers(allTeachers);
      setAttendance(allAttendance);
      setFees(allFees);
      setResults(allResults);
      setTasks(allTasks);
      setSettings(ERPApiService.getERPSettings());
    } catch (e) {
      console.error('Failed to pre-fetch database values:', e);
    }
  };

  useEffect(() => {
    if (isAuthenticated) {
      refreshDatabase();
    }
  }, [isAuthenticated]);

  // Apply dark mode theme class to document body
  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [darkMode]);

  // Authenticate User Login Trigger
  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError(null);

    // Simple robust credentials matching for Madrasa ERP operator
    if (usernameInput === 'admin' && passwordInput === 'admin123') {
      const fullName = 'شیخ محمد طیب';
      const role: UserRole = 'Super Admin';
      const userId = 'usr-001';

      localStorage.setItem('currentUserFullName', fullName);
      localStorage.setItem('currentUserRole', role);
      localStorage.setItem('currentUserId', userId);

      setCurrentUser({ id: userId, fullName, role });
      setIsAuthenticated(true);
      ERPApiService.addLoginLog('admin', role, 'Success');
      ERPApiService.logActivity('System Login', 'Authentication', 'Admin logged in successfully to ERP Panel.');
    } else {
      // Check teachers
      try {
        const allTeachers = await ERPApiService.getTeachers();
        const teacherMatch = allTeachers.find(
          t => t.username === usernameInput && t.password === passwordInput
        );
        if (teacherMatch) {
          const fullName = teacherMatch.nameUrdu || teacherMatch.nameEnglish;
          const role: UserRole = 'Teacher';
          const userId = teacherMatch.id;

          localStorage.setItem('currentUserFullName', fullName);
          localStorage.setItem('currentUserRole', role);
          localStorage.setItem('currentUserId', userId);

          setCurrentUser({ id: userId, fullName, role });
          setIsAuthenticated(true);
          ERPApiService.addLoginLog(usernameInput, role, 'Success');
          ERPApiService.logActivity('System Login', 'Authentication', `Teacher ${fullName} logged in successfully.`);
          return;
        }
      } catch (err) {
        console.error("Error reading teachers during login:", err);
      }

      setLoginError(isRtl ? 'صارف کا نام یا پاس ورڈ غلط ہے!' : 'Incorrect username or secure password key.');
      ERPApiService.addLoginLog(usernameInput, 'Guest', 'Failed');
    }
  };

  const handleLogout = () => {
    ERPApiService.logActivity('System Logout', 'Authentication', 'Admin logged out from current active session.');
    localStorage.removeItem('currentUserFullName');
    localStorage.removeItem('currentUserRole');
    localStorage.removeItem('currentUserId');
    setIsAuthenticated(false);
    setShowWelcomeScreen(true);
    setCurrentUser(null);
  };

  // ----------------------------------------------------
  // MUTATION WORKFLOW ACTIONS
  // ----------------------------------------------------

  // Students Save/Edit
  const handleSaveStudent = async (student: Student) => {
    const success = await ERPApiService.saveStudent(student);
    if (success) {
      refreshDatabase();
      setShowStudentModal(false);
      setEditingStudent(null);
    }
  };

  const handleDeleteStudent = async (id: string) => {
    if (window.confirm(isRtl ? 'کیا آپ اس طالب علم کا ریکارڈ حذف کرنا چاہتے ہیں؟' : 'Are you sure you want to delete this student record?')) {
      const success = await ERPApiService.deleteStudent(id);
      if (success) refreshDatabase();
    }
  };

  // Teachers Save/Edit
  const handleSaveTeacher = async (teacher: Teacher) => {
    const success = await ERPApiService.saveTeacher(teacher);
    if (success) {
      refreshDatabase();
      setShowTeacherModal(false);
      setEditingTeacher(null);
    }
  };

  const handleDeleteTeacher = async (id: string) => {
    if (window.confirm(isRtl ? 'کیا آپ اس استاد کا ریکارڈ حذف کرنا چاہتے ہیں؟' : 'Are you sure you want to delete this teacher?')) {
      const success = await ERPApiService.deleteTeacher(id);
      if (success) refreshDatabase();
    }
  };

  // Attendance Save/Batch
  const handleSaveAttendance = async (records: AttendanceRecord[]) => {
    const success = await ERPApiService.saveAttendanceBatch(records);
    if (success) refreshDatabase();
  };

  // Fees Save/Edit
  const handleSaveFee = async (record: FeeRecord) => {
    const success = await ERPApiService.saveFeeRecord(record);
    if (success) refreshDatabase();
  };

  const handleDeleteFee = async (id: string) => {
    if (window.confirm(isRtl ? 'کیا آپ اس فیس کا ریکارڈ حذف کرنا چاہتے ہیں؟' : 'Are you sure you want to delete this payment receipt?')) {
      const success = await ERPApiService.deleteFeeRecord(id);
      if (success) refreshDatabase();
    }
  };

  // Exam Results Save/Edit
  const handleSaveResult = async (result: ExamResult) => {
    const success = await ERPApiService.saveResult(result);
    if (success) refreshDatabase();
  };

  const handleDeleteResult = async (id: string) => {
    if (window.confirm(isRtl ? 'کیا آپ اس رزلٹ کو حذف کرنا چاہتے ہیں؟' : 'Are you sure you want to delete this result?')) {
      const success = await ERPApiService.deleteResult(id);
      if (success) refreshDatabase();
    }
  };

  // Task delegation Save
  const handleAddTask = async (task: Task) => {
    const success = await ERPApiService.saveTask(task);
    if (success) refreshDatabase();
  };

  // Settings Save
  const handleSaveSettings = async (updatedSettings: ERPSettings) => {
    const success = await ERPApiService.saveERPSettings(updatedSettings);
    if (success) {
      setSettings(updatedSettings);
    }
  };

  // ----------------------------------------------------
  // OVERLAY RENDER HANDLERS
  // ----------------------------------------------------
  const handleOpenPDFModal = (
    type: 'StudentProfile' | 'FeeReceipt' | 'ResultCard' | 'TeacherProfile' | 'ClassResultSheet', 
    data: any
  ) => {
    setPdfModalConfig({ type, data });
    setShowPDFModal(true);
  };

  // View Routing Manager
  const renderTabContent = () => {
    switch (currentTab) {
      case 'dashboard':
        return (
          <DashboardView
            students={students}
            teachers={teachers}
            attendance={attendance}
            fees={fees}
            tasks={tasks}
            settings={settings}
            lang={lang}
            setCurrentTab={setCurrentTab}
          />
        );
      case 'students':
        return (
          <StudentsView
            students={students}
            onAddStudent={() => {
              setEditingStudent(null);
              setShowStudentModal(true);
            }}
            onEditStudent={(stud) => {
              setEditingStudent(stud);
              setShowStudentModal(true);
            }}
            onDeleteStudent={handleDeleteStudent}
            onOpenPDF={(type, data) => handleOpenPDFModal(type, data)}
            lang={lang}
          />
        );
      case 'teachers':
        return (
          <TeachersView
            teachers={teachers}
            tasks={tasks}
            onAddTeacher={() => {
              setEditingTeacher(null);
              setShowTeacherModal(true);
            }}
            onEditTeacher={(teach) => {
              setEditingTeacher(teach);
              setShowTeacherModal(true);
            }}
            onDeleteTeacher={handleDeleteTeacher}
            onAddTask={handleAddTask}
            onOpenPDF={(type, data) => handleOpenPDFModal(type, data)}
            lang={lang}
          />
        );
      case 'attendance':
        return (
          <AttendanceView
            students={students}
            teachers={teachers}
            attendance={attendance}
            onSaveAttendance={handleSaveAttendance}
            lang={lang}
          />
        );
      case 'fees':
        if (currentUser?.role === 'Teacher') {
          return (
            <div className="p-8 text-center bg-red-50 border border-red-200 rounded-3xl text-red-700 font-bold font-urdu max-w-lg mx-auto mt-12 shadow-lg">
              آپ کو اس صفحہ (فیس محاسب) تک رسائی حاصل کرنے کی اجازت نہیں ہے۔
            </div>
          );
        }
        return (
          <FeesView
            students={students}
            fees={fees}
            teachers={teachers}
            onAddFeeRecord={handleSaveFee}
            onDeleteFeeRecord={handleDeleteFee}
            onOpenPDF={(type, data) => handleOpenPDFModal(type, data)}
            lang={lang}
          />
        );
      case 'results':
        return (
          <ResultsView
            students={students}
            results={results}
            onAddResult={handleSaveResult}
            onDeleteResult={handleDeleteResult}
            onOpenPDF={(type, data) => handleOpenPDFModal(type, data)}
            lang={lang}
            onSaveStudent={handleSaveStudent}
          />
        );
      case 'reports':
        return (
          <ReportsView
            students={students}
            teachers={teachers}
            fees={fees}
            results={results}
            lang={lang}
          />
        );
      case 'settings':
        return (
          <SettingsView
            settings={settings}
            onSaveSettings={handleSaveSettings}
            lang={lang}
          />
        );
      case 'backup':
        return <BackupView lang={lang} />;
      case 'integration':
        return (
          <SettingsView
            settings={settings}
            onSaveSettings={handleSaveSettings}
            lang={lang}
          />
        );
      default:
        return (
          <div className="p-8 text-center text-slate-400">
            View under active construction.
          </div>
        );
    }
  };

  // ----------------------------------------------------
  // RENDER INTERACTIVE SECTIONS
  // ----------------------------------------------------

  // Security Login Screen
  if (!isAuthenticated) {
    if (showWelcomeScreen) {
      return (
        <WelcomeScreen 
          onUnlock={() => setShowWelcomeScreen(false)} 
          lang={lang} 
        />
      );
    }

    return (
      <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex flex-col justify-center py-12 px-4 sm:px-6 lg:px-8 font-sans relative">
        {/* Floating Back to Welcome Button */}
        <button
          onClick={() => setShowWelcomeScreen(true)}
          className="absolute top-6 right-6 px-4 py-2 bg-white dark:bg-slate-900 hover:bg-slate-100 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-800 rounded-xl text-xs font-bold font-urdu text-slate-700 dark:text-gold cursor-pointer transition flex items-center gap-1 shadow-sm"
        >
          <span>پیچھے جائیں (Welcome Screen)</span>
          <span>←</span>
        </button>

        <div className="sm:mx-auto sm:w-full sm:max-w-md text-center space-y-4">
          <img
            src="https://drive.google.com/uc?export=view&id=15vMAr0d5r0XYW9ph-J3QMVFa3m1wdY_H"
            alt="Madrasa Logo"
            referrerPolicy="no-referrer"
            className="w-24 h-24 rounded-full border-4 border-gold shadow-xl bg-white object-contain p-1.5 mx-auto cursor-pointer"
            onClick={() => setShowWelcomeScreen(true)}
            title="Click to view Welcome Screen"
          />
          <div>
            <h2 className="text-3xl font-bold text-primary dark:text-gold font-urdu leading-normal">
              مدرسہ الحرمین العربیۃ
            </h2>
            <h3 className="text-md font-semibold text-slate-600 tracking-wider">
              Madrasa Al-Haramain Al-Arabia
            </h3>
            <p className="text-xs text-slate-400 mt-1 font-mono">Reg No: 01-04-20986 | Serai Naurang</p>
          </div>
        </div>

        <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md">
          <div className="glass-panel py-8 px-6 shadow-2xl rounded-3xl border border-slate-200/50">
            <h3 className="text-center font-bold text-primary mb-6 flex items-center justify-center space-x-2 rtl:space-x-reverse font-urdu">
              <Lock className="w-5 h-5 text-gold" />
              <span>دفتری لاگ ان پورٹل (ERP Gateway)</span>
            </h3>

            {loginError && (
              <div className="p-3 bg-red-100 text-red-800 border border-red-200 rounded-xl mb-4 text-xs font-semibold flex items-center space-x-2 rtl:space-x-reverse">
                <ShieldAlert className="w-4 h-4 flex-shrink-0 text-red-600" />
                <span className="font-urdu">{loginError}</span>
              </div>
            )}

            <form onSubmit={handleLoginSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-500 mb-1">صارف کا نام (Username)</label>
                <input
                  type="text"
                  required
                  value={usernameInput}
                  onChange={(e) => setUsernameInput(e.target.value)}
                  className="w-full px-3 py-2 border rounded-xl bg-white dark:bg-slate-800 dark:border-slate-700 dark:text-white focus:outline-none focus:ring-2 focus:ring-primary text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-500 mb-1">پاس ورڈ (Security Password)</label>
                <input
                  type="password"
                  required
                  value={passwordInput}
                  onChange={(e) => setPasswordInput(e.target.value)}
                  className="w-full px-3 py-2 border rounded-xl bg-white dark:bg-slate-800 dark:border-slate-700 dark:text-white focus:outline-none focus:ring-2 focus:ring-primary text-sm font-mono"
                />
              </div>

              <div className="flex items-center justify-between text-xs pt-1">
                <label className="flex items-center space-x-1 cursor-pointer">
                  <input type="checkbox" defaultChecked className="rounded border-slate-300 text-primary" />
                  <span className="text-slate-500">{isRtl ? 'یاد رکھیں' : 'Remember me'}</span>
                </label>
                <span className="text-primary hover:underline cursor-pointer">{isRtl ? 'پاس ورڈ بھول گئے؟' : 'Forgot Password?'}</span>
              </div>

              <button
                type="submit"
                className="w-full py-2.5 bg-primary hover:bg-emerald-800 text-white font-bold rounded-xl shadow-md transition-all cursor-pointer font-urdu"
              >
                لاگ ان کریں (Secure Login)
              </button>
            </form>

            <div className="mt-6 pt-4 border-t border-slate-100 text-center text-[10px] text-slate-400">
              <p>Demo Login: <strong className="font-mono">admin / admin123</strong></p>
              <p className="mt-1">تیارکردہ شاہ کمپیوٹرز نورنگ</p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Active ERP Dashboard Layout
  return (
    <div className={`min-h-screen flex ${isRtl ? 'flex-row-reverse' : 'flex-row'} bg-slate-50 dark:bg-slate-950 text-slate-800 dark:text-slate-100`}>
      
      {/* Mobile Sidebar Backdrop */}
      {isMobileMenuOpen && (
        <div 
          className="fixed inset-0 bg-black/60 backdrop-blur-sm z-30 md:hidden"
          onClick={() => setIsMobileMenuOpen(false)}
        />
      )}

      {/* 1. Navigation Sidebar */}
      <Sidebar
        currentTab={currentTab}
        setCurrentTab={setCurrentTab}
        lang={lang}
        setLang={setLang}
        darkMode={darkMode}
        setDarkMode={setDarkMode}
        currentUser={currentUser}
        onLogout={handleLogout}
        isOpen={isMobileMenuOpen}
        onClose={() => setIsMobileMenuOpen(false)}
      />

      {/* 2. Main Body Container */}
      <div className="flex-1 flex flex-col min-w-0 min-h-screen">
        
        {/* Top Header */}
        <header className="no-print sticky top-0 z-20 glass-panel border-b border-slate-200/50 p-4 flex justify-between items-center bg-white/70 dark:bg-slate-900/70 shadow-sm">
          <div className="flex items-center space-x-3 rtl:space-x-reverse">
            <Menu 
              className="w-5 h-5 text-slate-500 md:hidden cursor-pointer hover:text-primary dark:hover:text-gold transition-all" 
              onClick={() => setIsMobileMenuOpen(true)}
            />
            <div className={`${isRtl ? 'text-right' : 'text-left'}`}>
              <h2 className={`text-md font-bold text-primary dark:text-gold ${isRtl ? 'font-urdu' : ''}`}>
                {isRtl ? 'مدرسہ الحرمین العربیۃ - دفتری ریکارڈز' : 'Madrasa Al-Haramain Al-Arabia'}
              </h2>
              <p className="text-[10px] text-slate-400 font-mono">
                Reg No: {settings.registrationNo} | Sheikh Muhammad Tayyab
              </p>
            </div>
          </div>

          {/* Sync status, alerts, clock widgets */}
          <div className="flex items-center space-x-4 rtl:space-x-reverse text-xs">
            {/* Database pipeline Status Indicator */}
            <div className="hidden lg:flex items-center space-x-1.5 rtl:space-x-reverse bg-emerald-50 text-emerald-800 border border-emerald-100 px-3 py-1 rounded-full font-bold">
              <Database className="w-3.5 h-3.5 text-primary" />
              <span className="text-[10px]">
                {settings.googleAppsScriptUrl ? 'Sheets Online' : 'Local Offline Mode'}
              </span>
            </div>

            {/* Simulated Live Clock */}
            <div className="hidden md:flex items-center space-x-1.5 rtl:space-x-reverse font-mono text-slate-500 font-bold">
              <Clock className="w-4 h-4 text-slate-400" />
              <span>{timeStr}</span>
            </div>

            <Bell className="w-5 h-5 text-slate-400 cursor-pointer hover:text-slate-600 transition" />
          </div>
        </header>

        {/* Central Content Canvas */}
        <main className="flex-1 p-6 overflow-y-auto relative z-10 max-w-7xl w-full mx-auto">
          {renderTabContent()}
        </main>

        {/* Footer */}
        <footer className="no-print border-t border-slate-200/50 p-4 text-center text-[10px] text-slate-400 flex flex-row justify-between items-center px-8 bg-white dark:bg-slate-900">
          <p>© مدرسہ الحرمین العربیۃ 2026. All rights reserved.</p>
          <p className="font-bold text-slate-500 font-urdu">تیارکردہ شاہ کمپیوٹرز نورنگ</p>
        </footer>

      </div>

      {/* ----------------------------------------------------
         MODALS & OVERLAYS INJECTION
         ---------------------------------------------------- */}

      {/* 1. Student Form Modal */}
      {showStudentModal && (
        <StudentForm
          student={editingStudent}
          onSave={handleSaveStudent}
          onClose={() => {
            setShowStudentModal(false);
            setEditingStudent(null);
          }}
          lang={lang}
        />
      )}

      {/* 2. Teacher Form Modal */}
      {showTeacherModal && (
        <TeacherForm
          teacher={editingTeacher}
          onSave={handleSaveTeacher}
          onClose={() => {
            setShowTeacherModal(false);
            setEditingTeacher(null);
          }}
          lang={lang}
        />
      )}

      {/* 3. Printable PDF Modal Document Viewer */}
      {showPDFModal && pdfModalConfig && (
        <PDFModals
          type={pdfModalConfig.type}
          data={{
            ...pdfModalConfig.data,
            allStudents: students
          }}
          settings={settings}
          onClose={() => {
            setShowPDFModal(false);
            setPdfModalConfig(null);
          }}
          lang={lang}
        />
      )}

    </div>
  );
}
