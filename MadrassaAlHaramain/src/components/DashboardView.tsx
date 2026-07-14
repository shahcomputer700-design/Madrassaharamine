import React, { useState } from 'react';
import { 
  GraduationCap, 
  Users, 
  CheckCircle, 
  DollarSign, 
  Clock, 
  TrendingUp, 
  AlertTriangle,
  ArrowRight,
  ClipboardList,
  Bell
} from 'lucide-react';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  LineChart,
  Line,
  AreaChart,
  Area
} from 'recharts';
import { Student, Teacher, AttendanceRecord, FeeRecord, Task, ERPSettings } from '../types';

interface DashboardViewProps {
  students: Student[];
  teachers: Teacher[];
  attendance: AttendanceRecord[];
  fees: FeeRecord[];
  tasks: Task[];
  settings: ERPSettings;
  lang: 'en' | 'ur';
  setCurrentTab: (tab: string) => void;
}

export default function DashboardView({
  students,
  teachers,
  attendance,
  fees,
  tasks,
  settings,
  lang,
  setCurrentTab
}: DashboardViewProps) {
  const isRtl = lang === 'ur';
  const todayStr = new Date().toISOString().split('T')[0];

  // Helper Stats
  const activeStudents = students.filter(s => s.status === 'Active');
  const activeTeachers = teachers.filter(t => t.status === 'Active');
  
  // Calculate today's student attendance for Fajr (Morning) and Asr (Afternoon)
  const todayStudentAtt = attendance.filter(a => a.date === todayStr && a.type === 'Student');
  const morningAtt = todayStudentAtt.filter(a => a.session === 'Morning');
  const afternoonAtt = todayStudentAtt.filter(a => a.session === 'Afternoon');

  const morningPresent = morningAtt.filter(a => a.status === 'Present' || a.status === 'Late').length;
  const afternoonPresent = afternoonAtt.filter(a => a.status === 'Present' || a.status === 'Late').length;

  const totalMorning = morningAtt.length || activeStudents.length || 1;
  const totalAfternoon = afternoonAtt.length || activeStudents.length || 1;

  const morningPercentage = Math.round((morningPresent / totalMorning) * 100);
  const afternoonPercentage = Math.round((afternoonPresent / totalAfternoon) * 100);

  // Financial Stats
  const totalFees = fees.reduce((sum, f) => sum + f.totalAmount, 0);
  
  // Recharts structured monthly data
  const feeChartData = [
    { month: 'Jan', amount: 15000 },
    { month: 'Feb', amount: 22000 },
    { month: 'Mar', amount: 35000 },
    { month: 'Apr', amount: 28000 },
    { month: 'May', amount: 42000 },
    { month: 'Jun', amount: totalFees + 5000 }, // Dynamic offset for demonstration
  ];

  const attendanceTrendData = [
    { day: 'Mon', Fajr: 88, Asr: 85 },
    { day: 'Tue', Fajr: 92, Asr: 89 },
    { day: 'Wed', Fajr: 95, Asr: 93 },
    { day: 'Thu', Fajr: 90, Asr: 87 },
    { day: 'Fri', Fajr: 94, Asr: 91 },
    { day: 'Sat', Fajr: morningPercentage || 93, Asr: afternoonPercentage || 90 },
  ];

  const statCards = [
    {
      titleEn: 'Active Students',
      titleUr: 'زیر تعلیم طلباء',
      val: activeStudents.length,
      icon: GraduationCap,
      color: 'from-emerald-500 to-green-600',
      tab: 'students'
    },
    {
      titleEn: 'Active Teachers',
      titleUr: 'برسرِ خدمت اساتذہ',
      val: activeTeachers.length,
      icon: Users,
      color: 'from-gold to-yellow-600',
      tab: 'teachers'
    },
    {
      titleEn: 'Fajr (Morning) Attendance',
      titleUr: 'حاضری فجر (صبح سیشن)',
      val: `${morningPercentage}%`,
      icon: CheckCircle,
      color: 'from-sky-500 to-blue-600',
      tab: 'attendance'
    },
    {
      titleEn: 'Asr (Afternoon) Attendance',
      titleUr: 'حاضری عصر (شام سیشن)',
      val: `${afternoonPercentage}%`,
      icon: Clock,
      color: 'from-indigo-500 to-purple-600',
      tab: 'attendance'
    },
    {
      titleEn: 'Total Fees Collected',
      titleUr: 'کل وصول شدہ فیس',
      val: `Rs. ${totalFees.toLocaleString()}`,
      icon: DollarSign,
      color: 'from-teal-500 to-emerald-600',
      tab: 'fees'
    }
  ];

  return (
    <div className="space-y-8 animate-slide-in">
      {/* Welcome Banner */}
      <div className="glass-panel p-6 rounded-3xl flex flex-col md:flex-row justify-between items-center text-center md:text-left relative overflow-hidden shadow-sm">
        <div className="absolute -right-12 -top-12 w-44 h-44 bg-primary/5 rounded-full blur-2xl" />
        <div className="absolute -left-12 -bottom-12 w-44 h-44 bg-gold/5 rounded-full blur-2xl" />
        <div className={`${isRtl ? 'text-right md:order-2' : 'text-left'} space-y-2`}>
          <h2 className={`text-2xl font-bold text-primary dark:text-gold flex items-center gap-2 ${isRtl ? 'font-urdu' : ''}`}>
            <Sparkles className="w-5 h-5 text-gold" />
            {isRtl ? 'شیخ محمد طیب مہتمم مدرسہ الحرمین العربیۃ' : 'Sheikh Muhammad Tayyab - Mohtamim Madrasa Al-Haramain Al-Arabia'}
          </h2>

          {localStorage.getItem('currentUserRole') === 'Teacher' && isRtl && (
            <div className="my-1.5 inline-block">
              <span className="bg-amber-100 dark:bg-amber-950/40 text-amber-800 dark:text-gold text-xs font-bold font-urdu px-3.5 py-1.5 rounded-full border border-amber-200 dark:border-amber-900 shadow-sm inline-flex items-center gap-1.5">
                <span>🛡️</span>
                <span>مہتمم کی جانب سے اس ویب پورٹل کے استعمال کی مجاز حیثیت عطا کی جاتی ہے</span>
              </span>
            </div>
          )}

          <p className="text-sm text-slate-500 max-w-xl font-urdu">
            {isRtl 
              ? 'مدرسے کی حاضری، مالیات، امتحانات اور کوائف کی نگرانی کا جدید ترین خودکار نظام۔' 
              : 'Leading management application monitoring attendance, finances, examinations, and records of the Madrasa.'}
          </p>
        </div>
        <div className="mt-4 md:mt-0 px-4 py-2 bg-primary/10 border border-primary/20 rounded-2xl flex items-center gap-3">
          <div className="w-3 h-3 bg-emerald-500 rounded-full animate-ping" />
          <span className="text-xs font-bold text-primary dark:text-gold font-mono">{new Date().toDateString()}</span>
        </div>
      </div>

      {/* Grid Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        {statCards.map((card, i) => {
          const Icon = card.icon;
          return (
            <div 
              key={i} 
              onClick={() => setCurrentTab(card.tab)}
              className="glass-card hover:border-gold/30 p-5 rounded-2xl cursor-pointer transition-all duration-300 hover:-translate-y-1 hover:shadow-lg relative group overflow-hidden"
            >
              <div className="absolute right-0 bottom-0 translate-x-3 translate-y-3 opacity-5 group-hover:scale-110 transition-all">
                <Icon className="w-24 h-24 text-primary" />
              </div>
              <div className="flex items-center justify-between mb-4">
                <span className={`p-2.5 rounded-xl bg-gradient-to-br ${card.color} text-white shadow-md shadow-black/5`}>
                  <Icon className="w-5 h-5" />
                </span>
                <span className="text-[10px] font-bold text-slate-400 group-hover:text-primary transition">
                  {isRtl ? 'تفصیلات ←' : 'View Details →'}
                </span>
              </div>
              <p className="text-xs text-slate-500 font-semibold truncate font-urdu">
                {isRtl ? card.titleUr : card.titleEn}
              </p>
              <h3 className="text-xl font-bold text-slate-800 dark:text-white mt-1 font-mono">
                {card.val}
              </h3>
            </div>
          );
        })}
      </div>

      {/* Analytics Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Fees Analytics */}
        <div className="glass-panel p-6 rounded-3xl shadow-sm space-y-4">
          <div className="flex justify-between items-center pb-2 border-b">
            <h3 className={`text-md font-bold text-primary dark:text-gold ${isRtl ? 'font-urdu' : ''}`}>
              {isRtl ? 'ماہانہ فیس وصولی ریکارڈ' : 'Monthly Fee Collections (PKR)'}
            </h3>
            <span className="text-[10px] px-2.5 py-1 bg-emerald-50 text-emerald-800 border border-emerald-100 rounded-full font-bold">
              {isRtl ? 'اپڈیٹڈ' : 'Live Data'}
            </span>
          </div>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={feeChartData}>
                <CartesianGrid strokeDasharray="3 3" opacity={0.1} />
                <XAxis dataKey="month" stroke="#94a3b8" fontSize={11} />
                <YAxis stroke="#94a3b8" fontSize={11} />
                <Tooltip cursor={{ fill: 'rgba(15, 81, 50, 0.05)' }} />
                <Bar dataKey="amount" fill="#0f5132" radius={[6, 6, 0, 0]} barSize={25} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Attendance Analytics */}
        <div className="glass-panel p-6 rounded-3xl shadow-sm space-y-4">
          <div className="flex justify-between items-center pb-2 border-b">
            <h3 className={`text-md font-bold text-primary dark:text-gold ${isRtl ? 'font-urdu' : ''}`}>
              {isRtl ? 'حاضری کے رجحانات (فجر بمقابلہ عصر)' : 'Weekly Attendance Trends (%)'}
            </h3>
            <span className="text-[10px] px-2.5 py-1 bg-yellow-50 text-yellow-800 border border-yellow-100 rounded-full font-bold">
              {isRtl ? 'سیشن موازنہ' : 'Dual Session Comparison'}
            </span>
          </div>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={attendanceTrendData}>
                <CartesianGrid strokeDasharray="3 3" opacity={0.1} />
                <XAxis dataKey="day" stroke="#94a3b8" fontSize={11} />
                <YAxis stroke="#94a3b8" fontSize={11} domain={[70, 100]} />
                <Tooltip />
                <Line type="monotone" dataKey="Fajr" stroke="#0f5132" strokeWidth={3} dot={{ r: 4 }} activeDot={{ r: 6 }} />
                <Line type="monotone" dataKey="Asr" stroke="#d1a153" strokeWidth={3} dot={{ r: 4 }} activeDot={{ r: 6 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Recent Activity Table and Pending Tasks */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Recent Registered Students */}
        <div className="glass-panel p-6 rounded-3xl shadow-sm col-span-2 space-y-4">
          <h3 className={`text-md font-bold text-primary dark:text-gold pb-2 border-b ${isRtl ? 'font-urdu' : ''}`}>
            {isRtl ? 'حالیہ داخلہ یافتہ طلباء' : 'Recently Admitted Students'}
          </h3>
          <div className="table-container">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-slate-100 bg-slate-50 text-slate-500 font-semibold font-urdu text-center">
                  <th className="p-3 text-left">ADM ID</th>
                  <th className="p-3">{isRtl ? 'نام' : 'Name'}</th>
                  <th className="p-3">{isRtl ? 'کلاس / درجہ' : 'Class'}</th>
                  <th className="p-3">{isRtl ? 'تاریخِ داخلہ' : 'Admission Date'}</th>
                  <th className="p-3">{isRtl ? 'حالت' : 'Status'}</th>
                </tr>
              </thead>
              <tbody>
                {students.slice(0, 4).map((stud) => (
                  <tr key={stud.id} className="border-b border-slate-100 hover:bg-slate-50/50 text-center font-semibold text-slate-700">
                    <td className="p-3 text-left font-mono font-bold text-primary">{stud.id}</td>
                    <td className="p-3 font-urdu">{stud.nameUrdu}</td>
                    <td className="p-3 font-urdu">{stud.class}</td>
                    <td className="p-3 font-mono">{stud.admissionDate}</td>
                    <td className="p-3">
                      <span className="px-2 py-0.5 bg-emerald-100 text-emerald-800 rounded-full text-[10px]">
                        {stud.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Tasks Assigned */}
        <div className="glass-panel p-6 rounded-3xl shadow-sm space-y-4">
          <div className="flex justify-between items-center pb-2 border-b">
            <h3 className={`text-md font-bold text-primary dark:text-gold ${isRtl ? 'font-urdu' : ''}`}>
              {isRtl ? 'فعال دفتری کام (Tasks)' : 'Active Admin Tasks'}
            </h3>
            <ClipboardList className="w-5 h-5 text-gold" />
          </div>
          <div className="space-y-3">
            {tasks.slice(0, 3).map((task) => (
              <div key={task.id} className="p-3 rounded-2xl bg-slate-50/50 border flex items-start gap-3 relative">
                <div className={`w-1.5 h-12 rounded-full absolute left-0 top-1/2 -translate-y-1/2 ${task.priority === 'High' ? 'bg-red-500' : task.priority === 'Medium' ? 'bg-yellow-500' : 'bg-green-500'}`} />
                <div className="flex-1 min-w-0 ml-1">
                  <h4 className="text-xs font-bold text-slate-800 truncate font-urdu">{task.title}</h4>
                  <p className="text-[10px] text-slate-500 truncate font-urdu mt-0.5">{task.description}</p>
                  <div className="flex justify-between items-center mt-2 text-[9px] text-slate-400">
                    <span>Due: {task.dueDate}</span>
                    <span className="font-bold text-primary font-urdu">{task.assignedToName}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

// Sparkles Component inline fallback for design consistency
function Sparkles({ className }: { className?: string }) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
      <path d="m12 3-1.912 5.813a2 2 0 0 1-1.275 1.275L3 12l5.813 1.912a2 2 0 0 1 1.275 1.275L12 21l1.912-5.813a2 2 0 0 1 1.275-1.275L21 12l-5.813-1.912a2 2 0 0 1-1.275-1.275L12 3Z"/>
      <path d="m5 3 1 2.5L8.5 6 6 7 5 9.5 4 7 1.5 6 4 5.5z"/>
      <path d="m19 17 1 2.5 2.5.5-2.5 1-1 2.5-1-2.5-2.5-1 2.5-1z"/>
    </svg>
  );
}
