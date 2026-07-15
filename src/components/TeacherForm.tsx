import React, { useState, useEffect, useRef } from 'react';
import { X, Save, UserCheck, Phone, Mail, Award, Calendar, DollarSign, Signature, Trash2, Lock, User, Camera } from 'lucide-react';
import { Teacher } from '../types';

interface TeacherFormProps {
  teacher?: Teacher | null;
  onSave: (teacher: Teacher) => void;
  onClose: () => void;
  lang: 'en' | 'ur';
}

export default function TeacherForm({ teacher, onSave, onClose, lang }: TeacherFormProps) {
  const isRtl = lang === 'ur';
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [isDrawing, setIsDrawing] = useState(false);

  const defaultTeacher: Teacher = {
    id: '',
    nameEnglish: '',
    nameUrdu: '',
    fatherNameEnglish: '',
    fatherNameUrdu: '',
    contactNo: '',
    email: '',
    qualification: 'الشهادة العالمية (وفاق المدارس)',
    designation: 'استادِ شعبہ کتب',
    joiningDate: new Date().toISOString().split('T')[0],
    salary: 30000,
    status: 'Active',
    username: '',
    password: '',
    signature: '',
    photoUrl: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=150&h=150&q=80',
  };

  const [formData, setFormData] = useState<Teacher>(defaultTeacher);

  useEffect(() => {
    if (teacher) {
      setFormData({
        ...defaultTeacher,
        ...teacher,
      });

      // Render existing signature to canvas if exists
      if (teacher.signature) {
        setTimeout(() => {
          const canvas = canvasRef.current;
          if (canvas) {
            const ctx = canvas.getContext('2d');
            if (ctx) {
              const img = new Image();
              img.onload = () => {
                ctx.clearRect(0, 0, canvas.width, canvas.height);
                ctx.drawImage(img, 0, 0);
              };
              img.src = teacher.signature || '';
            }
          }
        }, 300);
      }
    } else {
      const randNo = Math.floor(100 + Math.random() * 900);
      setFormData({
        ...defaultTeacher,
        id: `TCH-${randNo}`,
        username: `teacher${randNo}`,
        password: `tch${randNo}123`,
      });
    }
  }, [teacher]);

  const classesList = [
    'None',
    'قاعدہ کارڈ',
    'قاعدہ بغدادی',
    'قاعدہ نورانی',
    'ناظرہ',
    'حفظ',
    'گردان',
    'تجوید',
    'دیگر'
  ];

  // Signature Pad Handlers
  const startDrawing = (e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.strokeStyle = '#022c22'; // Deep emerald
    ctx.lineWidth = 3;
    ctx.lineCap = 'round';

    const rect = canvas.getBoundingClientRect();
    const x = ('touches' in e) ? e.touches[0].clientX - rect.left : e.clientX - rect.left;
    const y = ('touches' in e) ? e.touches[0].clientY - rect.top : e.clientY - rect.top;

    ctx.beginPath();
    ctx.moveTo(x, y);
    setIsDrawing(true);
  };

  const draw = (e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>) => {
    if (!isDrawing) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Prevent scrolling for touch actions
    if ('touches' in e) {
      if (e.cancelable) e.preventDefault();
    }

    const rect = canvas.getBoundingClientRect();
    const x = ('touches' in e) ? e.touches[0].clientX - rect.left : e.clientX - rect.left;
    const y = ('touches' in e) ? e.touches[0].clientY - rect.top : e.clientY - rect.top;

    ctx.lineTo(x, y);
    ctx.stroke();
  };

  const stopDrawing = () => {
    if (isDrawing) {
      setIsDrawing(false);
      const canvas = canvasRef.current;
      if (canvas) {
        const signatureData = canvas.toDataURL('image/png');
        setFormData(prev => ({ ...prev, signature: signatureData }));
      }
    }
  };

  const clearSignature = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    setFormData(prev => ({ ...prev, signature: '' }));
  };

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        const img = new Image();
        img.onload = () => {
          const canvas = document.createElement('canvas');
          const max_size = 150;
          let width = img.width;
          let height = img.height;
          if (width > height) {
            if (width > max_size) {
              height = Math.round((height * max_size) / width);
              width = max_size;
            }
          } else {
            if (height > max_size) {
              width = Math.round((width * max_size) / height);
              height = max_size;
            }
          }
          canvas.width = width;
          canvas.height = height;
          const ctx = canvas.getContext('2d');
          if (ctx) {
            ctx.drawImage(img, 0, 0, width, height);
            const dataUrl = canvas.toDataURL('image/jpeg', 0.7);
            setFormData(prev => ({ ...prev, photoUrl: dataUrl }));
          } else {
            setFormData(prev => ({ ...prev, photoUrl: reader.result as string }));
          }
        };
        img.src = reader.result as string;
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave(formData);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm overflow-y-auto">
      <div className="bg-white dark:bg-slate-900 rounded-3xl w-full max-w-2xl shadow-2xl border border-slate-200 dark:border-slate-800 flex flex-col max-h-[90vh] animate-slide-in">
        
        {/* Header */}
        <div className="p-6 border-b border-slate-200 dark:border-slate-800 flex justify-between items-center bg-gradient-to-r from-primary/5 to-transparent">
          <div className={`${isRtl ? 'text-right' : 'text-left'}`}>
            <h3 className={`text-xl font-bold text-primary dark:text-gold ${isRtl ? 'font-urdu' : ''}`}>
              {teacher 
                ? (isRtl ? 'ترمیم کوائفِ استاد' : 'Edit Teacher Profile') 
                : (isRtl ? 'نیا استاد رجسٹر فارم' : 'Register New Teacher')}
            </h3>
            <p className="text-xs text-slate-500">
              {isRtl ? 'مدرسہ الحرمین العربیۃ - دفتر اہتمام' : 'Madrasa Al-Haramain - Central Administration Office'}
            </p>
          </div>
          <button 
            onClick={onClose}
            className="p-2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-full transition-all cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="overflow-y-auto p-6 space-y-5 flex-1">
          
          {/* Circular Photo Upload Section */}
          <div className="flex flex-col items-center justify-center p-5 bg-emerald-50/40 dark:bg-slate-800/40 rounded-3xl border border-primary/10 dark:border-slate-700 max-w-xs mx-auto text-center shadow-inner">
            <label className="block text-xs font-bold text-emerald-800 dark:text-gold mb-2 font-urdu">
              {isRtl ? 'استاد کی تصویر' : 'Teacher Photo (Circular)'}
            </label>
            <div className="relative group w-28 h-28">
              <img
                src={formData.photoUrl || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=150&h=150&q=80'}
                alt="Teacher circular preview"
                className="w-28 h-28 rounded-full object-cover border-4 border-gold dark:border-primary/50 shadow-md group-hover:brightness-90 transition"
              />
              <label className="absolute inset-0 flex flex-col items-center justify-center bg-black/50 text-white rounded-full opacity-0 group-hover:opacity-100 transition duration-200 cursor-pointer">
                <Camera className="w-5 h-5 mb-1 text-gold" />
                <span className="text-[10px] font-bold">{isRtl ? 'اپلوڈ کریں' : 'Upload File'}</span>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handlePhotoUpload}
                  className="hidden"
                />
              </label>
            </div>
            <p className="text-[10px] text-slate-400 mt-2 font-urdu">
              {isRtl ? 'گول دائرے میں تصویر اپلوڈ کرنے کے لیے اوپر کلک کریں' : 'Click circle to upload computer image'}
            </p>
          </div>

          {/* Section 1: Basic Information */}
          <div className="space-y-4">
            <h4 className={`text-sm font-bold text-gold border-b border-gold/25 pb-1 ${isRtl ? 'font-urdu text-right' : ''}`}>
              {isRtl ? 'بنیادی کوائف' : 'Basic Information'}
            </h4>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-500 mb-1">
                  {isRtl ? 'نام (انگلش)' : 'Full Name (English)'}
                </label>
                <input
                  type="text"
                  required
                  value={formData.nameEnglish}
                  onChange={(e) => setFormData({ ...formData, nameEnglish: e.target.value })}
                  className="w-full px-3 py-2 border rounded-xl bg-white dark:bg-slate-800 dark:border-slate-700 dark:text-white"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-500 mb-1">
                  {isRtl ? 'نام (اردو)' : 'Full Name (Urdu)'}
                </label>
                <input
                  type="text"
                  required
                  value={formData.nameUrdu}
                  onChange={(e) => setFormData({ ...formData, nameUrdu: e.target.value })}
                  className="w-full px-3 py-2 border rounded-xl font-urdu text-right bg-white dark:bg-slate-800 dark:border-slate-700 dark:text-white"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-500 mb-1">
                  {isRtl ? 'والد کا نام (انگلش)' : 'Father\'s Name (English)'}
                </label>
                <input
                  type="text"
                  required
                  value={formData.fatherNameEnglish || ''}
                  onChange={(e) => setFormData({ ...formData, fatherNameEnglish: e.target.value })}
                  className="w-full px-3 py-2 border rounded-xl bg-white dark:bg-slate-800 dark:border-slate-700 dark:text-white"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-500 mb-1">
                  {isRtl ? 'ولدیت / والد کا نام (اردو)' : 'Father\'s Name (Urdu)'}
                </label>
                <input
                  type="text"
                  required
                  value={formData.fatherNameUrdu || ''}
                  onChange={(e) => setFormData({ ...formData, fatherNameUrdu: e.target.value })}
                  className="w-full px-3 py-2 border rounded-xl font-urdu text-right bg-white dark:bg-slate-800 dark:border-slate-700 dark:text-white"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-500 mb-1">
                  {isRtl ? 'فون نمبر / واٹس ایپ' : 'Contact No / WhatsApp'}
                </label>
                <input
                  type="tel"
                  required
                  value={formData.contactNo}
                  onChange={(e) => setFormData({ ...formData, contactNo: e.target.value })}
                  placeholder="e.g. 0300-1234567"
                  className="w-full px-3 py-2 border rounded-xl bg-white dark:bg-slate-800 dark:border-slate-700 dark:text-white"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-500 mb-1">
                  {isRtl ? 'ای میل ایڈریس' : 'Email Address'}
                </label>
                <input
                  type="email"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  placeholder="e.g. teacher@madrasa.edu"
                  className="w-full px-3 py-2 border rounded-xl bg-white dark:bg-slate-800 dark:border-slate-700 dark:text-white"
                />
              </div>
            </div>
          </div>

          {/* Section 2: Professional & Class Supervision */}
          <div className="space-y-4">
            <h4 className={`text-sm font-bold text-gold border-b border-gold/25 pb-1 ${isRtl ? 'font-urdu text-right' : ''}`}>
              {isRtl ? 'پیشہ ورانہ کوائف اور کلاس نگرانی' : 'Professional & Supervision Details'}
            </h4>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="md:col-span-2">
                <label className="block text-xs font-semibold text-slate-500 mb-1">
                  {isRtl ? 'تعلیمی اسناد و اسنادِ قرآءت' : 'Qualifications'}
                </label>
                <input
                  type="text"
                  required
                  value={formData.qualification}
                  onChange={(e) => setFormData({ ...formData, qualification: e.target.value })}
                  placeholder="e.g. الشهادة العالمية / تجوید و قرآءت"
                  className="w-full px-3 py-2 border rounded-xl bg-white dark:bg-slate-800 dark:border-slate-700 dark:text-white"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-500 mb-1">
                  {isRtl ? 'عہدہ / فریضہ' : 'Designation'}
                </label>
                <input
                  type="text"
                  required
                  value={formData.designation}
                  onChange={(e) => setFormData({ ...formData, designation: e.target.value })}
                  placeholder="e.g. مدرسِ حدیث / صدر مدرس"
                  className="w-full px-3 py-2 border rounded-xl bg-white dark:bg-slate-800 dark:border-slate-700 dark:text-white"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-emerald-800 dark:text-gold font-bold mb-1">
                  {isRtl ? 'نگرانِ کلاس (مطلوبہ درجہ دینی تعلیم)' : 'Class Supervised'}
                </label>
                <select
                  value={formData.classTeacherOf || 'None'}
                  onChange={(e) => setFormData({ ...formData, classTeacherOf: e.target.value === 'None' ? undefined : e.target.value })}
                  className="w-full px-3 py-2 border rounded-xl bg-white dark:bg-slate-800 dark:border-slate-700 dark:text-white font-bold"
                >
                  {classesList.map((cls) => (
                    <option key={cls} value={cls}>{cls}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-500 mb-1">
                  {isRtl ? 'ماہانہ تنخواہ (Salary)' : 'Monthly Salary (PKR)'}
                </label>
                <input
                  type="number"
                  required
                  value={formData.salary}
                  onChange={(e) => setFormData({ ...formData, salary: parseInt(e.target.value) || 0 })}
                  className="w-full px-3 py-2 border rounded-xl bg-white dark:bg-slate-800 dark:border-slate-700 dark:text-white"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-500 mb-1">
                  {isRtl ? 'تاریخِ شمولیت' : 'Joining Date'}
                </label>
                <input
                  type="date"
                  required
                  value={formData.joiningDate}
                  onChange={(e) => setFormData({ ...formData, joiningDate: e.target.value })}
                  className="w-full px-3 py-2 border rounded-xl bg-white dark:bg-slate-800 dark:border-slate-700 dark:text-white"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-500 mb-1">
                  {isRtl ? 'حالتِ روزگار (Status)' : 'Status'}
                </label>
                <select
                  value={formData.status}
                  onChange={(e) => setFormData({ ...formData, status: e.target.value as any })}
                  className="w-full px-3 py-2 border rounded-xl bg-white dark:bg-slate-800 dark:border-slate-700 dark:text-white"
                >
                  <option value="Active">Active / برسرِ خدمت</option>
                  <option value="Inactive">Inactive / فارغ</option>
                </select>
              </div>
            </div>
          </div>

          {/* Section 3: Teacher Login Credentials */}
          <div className="space-y-4 bg-emerald-50/30 dark:bg-slate-800/20 p-4 rounded-2xl border border-primary/10">
            <h4 className={`text-sm font-bold text-emerald-800 dark:text-gold flex items-center gap-1.5 border-b border-primary/10 pb-1 ${isRtl ? 'font-urdu flex-row-reverse text-right' : ''}`}>
              <Lock className="w-4 h-4 text-gold" />
              <span>{isRtl ? 'استاد لاگ ان تفصیلات (Login System)' : 'Teacher Login Credentials'}</span>
            </h4>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-500 mb-1 flex items-center gap-1 rtl:flex-row-reverse">
                  <User className="w-3.5 h-3.5 text-slate-400" />
                  <span>{isRtl ? 'صارف کا نام (Username)' : 'Username'}</span>
                </label>
                <input
                  type="text"
                  required
                  value={formData.username || ''}
                  onChange={(e) => setFormData({ ...formData, username: e.target.value.trim() })}
                  className="w-full px-3 py-2 border rounded-xl bg-white dark:bg-slate-800 dark:border-slate-700 dark:text-white font-mono"
                  placeholder="username"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-500 mb-1 flex items-center gap-1 rtl:flex-row-reverse">
                  <Lock className="w-3.5 h-3.5 text-slate-400" />
                  <span>{isRtl ? 'پاس ورڈ (Password)' : 'Password'}</span>
                </label>
                <input
                  type="text"
                  required
                  value={formData.password || ''}
                  onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                  className="w-full px-3 py-2 border rounded-xl bg-white dark:bg-slate-800 dark:border-slate-700 dark:text-white font-mono"
                  placeholder="password123"
                />
              </div>
            </div>
          </div>

          {/* Section 4: Digital Signature Pad */}
          <div className="space-y-3 bg-amber-50/20 dark:bg-slate-800/10 p-4 rounded-2xl border border-amber-200/40">
            <h4 className={`text-xs font-bold text-slate-600 dark:text-slate-300 flex items-center space-x-2 rtl:space-x-reverse mb-2 ${isRtl ? 'font-urdu text-right' : ''}`}>
              <Signature className="w-4 h-4 text-emerald-800 dark:text-gold" />
              <span>{isRtl ? 'استاد کے ڈیجیٹل دستخط (Digital Signature Pad)' : 'Teacher Digital Signature (Draw below)'}</span>
            </h4>

            <div className="flex flex-col sm:flex-row items-center gap-4 bg-white dark:bg-slate-950 p-4 rounded-2xl border border-slate-200 dark:border-slate-800">
              <div className="relative">
                <canvas
                  ref={canvasRef}
                  width={350}
                  height={120}
                  onMouseDown={startDrawing}
                  onMouseMove={draw}
                  onMouseUp={stopDrawing}
                  onMouseLeave={stopDrawing}
                  onTouchStart={startDrawing}
                  onTouchMove={draw}
                  onTouchEnd={stopDrawing}
                  className="border border-dashed border-emerald-800/30 rounded-xl bg-slate-50 dark:bg-slate-900 cursor-crosshair"
                />
                {!formData.signature && (
                  <div className="absolute inset-0 flex items-center justify-center pointer-events-none text-[10px] text-slate-400 font-urdu">
                    {isRtl ? 'یہاں انگلی یا ماؤس سے استاد کے دستخط کریں' : 'Draw your signature here with touch/mouse'}
                  </div>
                )}
              </div>

              <div className="flex flex-row sm:flex-col gap-2 w-full sm:w-auto">
                <button
                  type="button"
                  onClick={clearSignature}
                  className="flex-1 px-3 py-1.5 text-xs font-bold text-red-600 border border-red-200 hover:bg-red-50 dark:hover:bg-red-950/20 rounded-lg transition-colors flex items-center justify-center space-x-1 rtl:space-x-reverse cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>{isRtl ? 'دستخط صاف کریں' : 'Clear'}</span>
                </button>
                
                {formData.signature && (
                  <div className="flex items-center justify-center bg-emerald-50 dark:bg-emerald-950/20 px-3 py-1.5 rounded-lg border border-emerald-100 dark:border-emerald-900">
                    <span className="text-[10px] text-emerald-700 font-bold font-urdu">
                      {isRtl ? 'دستخط محفوظ شدہ' : 'Signature Saved ✔'}
                    </span>
                  </div>
                )}
              </div>
            </div>
          </div>

        </form>

        {/* Footer */}
        <div className="p-6 border-t border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/50 flex justify-end space-x-3 rtl:space-x-reverse rounded-b-3xl">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-sm font-semibold border rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 dark:text-white dark:border-slate-700 transition cursor-pointer font-urdu"
          >
            {isRtl ? 'منسوخ کریں' : 'Cancel'}
          </button>
          
          <button
            type="button"
            onClick={handleSubmit}
            className="px-5 py-2 text-sm font-bold bg-primary hover:bg-emerald-800 text-white rounded-xl shadow-md transition-all flex items-center space-x-2 rtl:space-x-reverse cursor-pointer border border-emerald-950/20 font-urdu"
          >
            <Save className="w-4 h-4" />
            <span>{isRtl ? 'محفوظ کریں' : 'Save Details'}</span>
          </button>
        </div>

      </div>
    </div>
  );
}
