import React from 'react';
import { 
  LayoutDashboard, 
  Users, 
  GraduationCap, 
  CalendarCheck, 
  Receipt, 
  FileCheck, 
  BarChart3, 
  Settings, 
  DatabaseBackup, 
  Code,
  LogOut,
  Moon,
  Sun,
  Globe
} from 'lucide-react';
import { UserRole } from '../types';

interface SidebarProps {
  currentTab: string;
  setCurrentTab: (tab: string) => void;
  lang: 'en' | 'ur';
  setLang: (lang: 'en' | 'ur') => void;
  darkMode: boolean;
  setDarkMode: (mode: boolean) => void;
  currentUser: { fullName: string; role: UserRole } | null;
  onLogout: () => void;
  isOpen?: boolean;
  onClose?: () => void;
}

export default function Sidebar({
  currentTab,
  setCurrentTab,
  lang,
  setLang,
  darkMode,
  setDarkMode,
  currentUser,
  onLogout,
  isOpen = false,
  onClose
}: SidebarProps) {
  const isRtl = lang === 'ur';

  const menuItems = [
    { id: 'dashboard', labelEn: 'Dashboard', labelUr: 'ڈیش بورڈ', icon: LayoutDashboard },
    { id: 'students', labelEn: 'Students', labelUr: 'طالبِ علم', icon: GraduationCap },
    { id: 'teachers', labelEn: 'Teachers', labelUr: 'اساتذہ', icon: Users },
    { id: 'attendance', labelEn: 'Attendance', labelUr: 'حاضری', icon: CalendarCheck },
    ...(currentUser?.role === 'Teacher' ? [] : [{ id: 'fees', labelEn: 'Fees', labelUr: 'فیس محاسب', icon: Receipt }]),
    { id: 'results', labelEn: 'Results', labelUr: 'امتحانات و نتائج', icon: FileCheck },
    ...(currentUser?.role === 'Teacher' ? [] : [
      { id: 'reports', labelEn: 'Reports', labelUr: 'رپورٹس', icon: BarChart3 },
      { id: 'settings', labelEn: 'Settings', labelUr: 'ترتیبات', icon: Settings },
      { id: 'backup', labelEn: 'Backup', labelUr: 'بیک اپ', icon: DatabaseBackup },
      { id: 'integration', labelEn: 'Sheets Sync API', labelUr: 'گوگل شیٹس اے پی آئی', icon: Code },
    ]),
  ];

  const logoUrl = 'https://drive.google.com/uc?export=view&id=15vMAr0d5r0XYW9ph-J3QMVFa3m1wdY_H';

  return (
    <aside className={`fixed inset-y-0 z-40 md:relative md:z-10 flex flex-col w-64 bg-primary text-white transition-all duration-300 shadow-2xl ${isRtl ? 'border-l border-gold/20' : 'border-r border-gold/20'} ${isRtl ? (isOpen ? 'right-0 translate-x-0' : 'right-0 translate-x-full md:translate-x-0') : (isOpen ? 'left-0 translate-x-0' : 'left-0 -translate-x-full md:translate-x-0')} ${isOpen ? 'flex' : 'hidden md:flex'}`}>
      {/* Brand Logo & Name */}
      <div className="p-5 border-b border-white/10 flex flex-col items-center text-center space-y-3 bg-gradient-to-b from-black/20 to-transparent">
        <img 
          src={logoUrl} 
          alt="Madrasa Logo" 
          referrerPolicy="no-referrer"
          className="w-16 h-16 rounded-full border-2 border-gold shadow-lg bg-white object-contain p-0.5"
        />
        <div>
          <h1 className={`text-lg font-bold tracking-wide text-gold ${isRtl ? 'font-urdu leading-relaxed' : 'font-sans'}`}>
            {isRtl ? 'مدرسہ الحرمین العربیۃ' : 'Madrasa Al-Haramain'}
          </h1>
          <p className="text-xs text-white/70">
            {isRtl ? 'ککی روڈ سرائے نورنگ' : 'Kakki Road Serai Naurang'}
          </p>
          <span className="inline-block mt-1 px-2 py-0.5 text-[10px] bg-gold/20 text-gold font-mono rounded-full border border-gold/30">
            Reg No: 01-04-20986
          </span>
        </div>
      </div>

      {/* User Status Card */}
      {currentUser && (
        <div className="px-4 py-3 mx-3 my-3 bg-white/5 rounded-xl border border-white/10 flex items-center space-x-3 rtl:space-x-reverse">
          <div className="w-10 h-10 rounded-full bg-gold/10 border border-gold flex items-center justify-center font-bold text-gold text-lg">
            {currentUser.fullName.charAt(0)}
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-xs text-white/50">{isRtl ? 'خوش آمدید' : 'Welcome'}</p>
            <h4 className="text-sm font-semibold text-white truncate">{currentUser.fullName}</h4>
            <span className="inline-block px-1.5 py-0.2 text-[9px] bg-white/10 text-white rounded font-mono uppercase mt-0.5">
              {currentUser.role}
            </span>
          </div>
        </div>
      )}

      {/* Navigation Menu */}
      <nav className="flex-1 px-2 py-3 space-y-1 overflow-y-auto">
        {menuItems.map((item) => {
          const Icon = item.icon;
          const isActive = currentTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => {
                setCurrentTab(item.id);
                if (onClose) onClose();
              }}
              className={`w-full flex items-center px-4 py-3 text-sm rounded-xl transition-all duration-200 group relative ${
                isActive 
                  ? 'bg-gold text-primary font-bold shadow-md shadow-black/10' 
                  : 'text-white/80 hover:bg-white/5 hover:text-white'
              } ${isRtl ? 'flex-row-reverse text-right' : 'text-left'}`}
            >
              <Icon className={`w-5 h-5 ${isActive ? 'text-primary' : 'text-white/70 group-hover:text-gold'} ${isRtl ? 'ml-3' : 'mr-3'}`} />
              <span className={`flex-1 ${isRtl ? 'font-urdu' : 'font-sans'}`}>
                {isRtl ? item.labelUr : item.labelEn}
              </span>
              {isActive && (
                <span className={`absolute top-1/2 -translate-y-1/2 w-1.5 h-6 bg-primary rounded-full ${isRtl ? 'left-2' : 'right-2'}`} />
              )}
            </button>
          );
        })}
      </nav>

      {/* Controls & Footer */}
      <div className="p-4 border-t border-white/10 space-y-3 bg-black/10">
        <div className="grid grid-cols-3 gap-2">
          {/* Language Switch */}
          <button
            onClick={() => setLang(lang === 'en' ? 'ur' : 'en')}
            title="Toggle Language"
            className="flex flex-col items-center justify-center p-2 rounded-xl bg-white/5 hover:bg-white/10 text-white transition-all cursor-pointer border border-white/5"
          >
            <Globe className="w-4 h-4 text-gold mb-1" />
            <span className="text-[9px] font-semibold">{lang === 'en' ? 'اردو' : 'ENG'}</span>
          </button>

          {/* Theme Switch */}
          <button
            onClick={() => setDarkMode(!darkMode)}
            title="Toggle Theme"
            className="flex flex-col items-center justify-center p-2 rounded-xl bg-white/5 hover:bg-white/10 text-white transition-all cursor-pointer border border-white/5"
          >
            {darkMode ? (
              <>
                <Sun className="w-4 h-4 text-gold mb-1" />
                <span className="text-[9px] font-semibold">{isRtl ? 'روشن' : 'Light'}</span>
              </>
            ) : (
              <>
                <Moon className="w-4 h-4 text-gold mb-1" />
                <span className="text-[9px] font-semibold">{isRtl ? 'تاریک' : 'Dark'}</span>
              </>
            )}
          </button>

          {/* Logout */}
          <button
            onClick={onLogout}
            title="Logout"
            className="flex flex-col items-center justify-center p-2 rounded-xl bg-red-600/20 hover:bg-red-600/30 text-red-300 transition-all cursor-pointer border border-red-500/20"
          >
            <LogOut className="w-4 h-4 text-red-400 mb-1" />
            <span className="text-[9px] font-semibold">{isRtl ? 'لاگ آؤٹ' : 'Logout'}</span>
          </button>
        </div>

        {/* Branding Footer */}
        <div className="text-center">
          <p className="text-[10px] text-white/50 leading-tight">
            {isRtl ? 'تیارکردہ شاہ کمپیوٹرز نورنگ' : 'Built by Shah Computers Naurang'}
          </p>
          <p className="text-[9px] text-gold/60 mt-1 font-mono">
            v1.0.0 (Stable)
          </p>
        </div>
      </div>
    </aside>
  );
}
