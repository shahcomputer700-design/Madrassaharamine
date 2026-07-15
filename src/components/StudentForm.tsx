import React, { useState, useEffect, useRef } from 'react';
import { 
  X, 
  Save, 
  UserCheck, 
  Phone, 
  MapPin, 
  Calendar, 
  CreditCard, 
  GraduationCap, 
  BookOpen, 
  Heart, 
  Briefcase, 
  Coins, 
  FileText, 
  Signature, 
  Trash2,
  Camera
} from 'lucide-react';
import { Student } from '../types';

interface StudentFormProps {
  student?: Student | null;
  onSave: (student: Student) => void;
  onClose: () => void;
  lang: 'en' | 'ur';
}

export default function StudentForm({ student, onSave, onClose, lang }: StudentFormProps) {
  const isRtl = lang === 'ur';
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [isDrawing, setIsDrawing] = useState(false);

  const defaultStudent: Student = {
    id: '',
    admissionNo: '',
    rollNo: '',
    nameEnglish: '',
    nameUrdu: '',
    fatherNameEnglish: '',
    fatherNameUrdu: '',
    dob: '',
    class: 'قاعدہ کارڈ', // Default to religious edu first choice
    contactNo: '',
    address: '',
    guardianName: '',
    guardianRelation: 'والد',
    guardianContact: '',
    admissionDate: new Date().toISOString().split('T')[0],
    status: 'Active',
    photoUrl: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=150&h=150&q=80',
    quality: 'اعلیٰ',
    residentialStatus: 'رہائشی',
    academicLevel: 'عربی زبان',
    zakatEligible: 'نہیں',
    medicalCondition: '',
    guardianProfession: '',
    fee: 0,
    remarks: '',
    disclaimerAccepted: false,
    guardianSignature: '',
  };

  const [formData, setFormData] = useState<Student>(defaultStudent);

  useEffect(() => {
    if (student) {
      setFormData({
        ...defaultStudent,
        ...student,
      });

      // Render existing signature to canvas if exists
      if (student.guardianSignature) {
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
              img.src = student.guardianSignature || '';
            }
          }
        }, 300);
      }
    } else {
      // Auto generate a unique admission and roll number
      const randNo = Math.floor(100 + Math.random() * 900);
      setFormData({
        ...defaultStudent,
        id: `ADM-2026-${randNo}`,
        admissionNo: `2026-${randNo}`,
        rollNo: randNo.toString(),
        qrCodeUrl: `https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=ADM-2026-${randNo}`
      });
    }
  }, [student]);

  // Classes / Religious Education degrees
  const religiousEducationList = [
    'قاعدہ کارڈ',
    'قاعدہ بغدادی',
    'قاعدہ نورانی',
    'ناظرہ',
    'حفظ',
    'گردان',
    'تجوید',
    'دیگر'
  ];

  // Contemporary Education levels
  const academicLevelList = [
    'عربی زبان',
    'انگریزی زبان',
    'اردو زبان',
    'پرائمری',
    'مڈل',
    'ہائی'
  ];

  // Residential Status levels
  const residentialStatusList = [
    'رہائشی',
    'غیررہایشی',
    'دن',
    'ظہر'
  ];

  // Student quality/evaluation level
  const qualityList = [
    'اعلیٰ',
    'اوسط',
    'ادنیٰ'
  ];

  const relationsList = ['والد', 'بھائی', 'چچا', 'ماموں', 'دادا', 'سرپرست'];

  // Handle local image file upload & convert to Base64 data URL
  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setFormData(prev => ({
          ...prev,
          photoUrl: reader.result as string
        }));
      };
      reader.readAsDataURL(file);
    }
  };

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

    const rect = canvas.getBoundingClientRect();
    const x = ('touches' in e) ? e.touches[0].clientX - rect.left : e.clientX - rect.left;
    const y = ('touches' in e) ? e.touches[0].clientY - rect.top : e.clientY - rect.top;

    ctx.lineTo(x, y);
    ctx.stroke();

    const signatureData = canvas.toDataURL('image/png');
    setFormData(prev => ({ ...prev, guardianSignature: signatureData }));
  };

  const stopDrawing = () => {
    setIsDrawing(false);
  };

  const clearSignature = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    setFormData(prev => ({ ...prev, guardianSignature: '' }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.disclaimerAccepted) {
      alert(isRtl ? 'براہ کرم داخلہ جاری رکھنے کے لیے عہد نامہ قبول کریں۔' : 'Please accept the legal disclaimer to proceed.');
      return;
    }
    onSave(formData);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm overflow-y-auto">
      <div className="bg-white dark:bg-slate-900 rounded-3xl w-full max-w-4xl shadow-2xl border border-slate-200 dark:border-slate-800 flex flex-col max-h-[90vh] animate-slide-in">
        
        {/* Modal Header */}
        <div className="p-6 border-b border-slate-200 dark:border-slate-800 flex justify-between items-center bg-gradient-to-r from-primary/5 to-transparent">
          <div className={`${isRtl ? 'text-right' : 'text-left'}`}>
            <h3 className={`text-xl font-bold text-primary dark:text-gold ${isRtl ? 'font-urdu' : ''}`}>
              {student 
                ? (isRtl ? 'ترمیم طالب علم' : 'Edit Student Profile') 
                : (isRtl ? 'نیا طالب علم داخلہ فارم' : 'New Student Admission Form')}
            </h3>
            <p className="text-xs text-slate-500">
              {isRtl ? 'شیخ محمد طیب مہتمم مدرسہ الحرمین العربیۃ' : 'Sheikh Muhammad Tayyab - Mohtamim Madrasa Al-Haramain Al-Arabia'}
            </p>
          </div>
          <button 
            onClick={onClose}
            className="p-2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-full transition-all cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body / Form */}
        <form onSubmit={handleSubmit} className="overflow-y-auto p-6 space-y-8 flex-1">
          
          {/* Circular Photo Upload Section */}
          <div className="flex flex-col items-center justify-center p-5 bg-emerald-50/40 dark:bg-slate-800/40 rounded-3xl border border-primary/10 dark:border-slate-700 max-w-xs mx-auto text-center shadow-inner">
            <label className="block text-xs font-bold text-emerald-800 dark:text-gold mb-2 font-urdu">
              {isRtl ? 'طالب علم کی تصویر' : 'Student Photo (Circular)'}
            </label>
            <div className="relative group w-28 h-28">
              <img
                src={formData.photoUrl || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=150&h=150&q=80'}
                alt="Student circular preview"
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

          {/* Section 1: Academic & Admission details */}
          <div>
            <h4 className={`text-sm font-semibold text-gold border-b border-gold/20 pb-2 mb-4 flex items-center space-x-2 rtl:space-x-reverse ${isRtl ? 'font-urdu' : ''}`}>
              <GraduationCap className="w-4 h-4 text-primary dark:text-gold" />
              <span>{isRtl ? 'داخلہ و تعلیمی تفصیلات' : 'Admission & Academic Details'}</span>
            </h4>
            
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-500 mb-1">
                  {isRtl ? 'داخلہ نمبر' : 'Admission No.'}
                </label>
                <input
                  type="text"
                  required
                  value={formData.admissionNo}
                  onChange={(e) => setFormData({ ...formData, admissionNo: e.target.value })}
                  className="w-full px-3 py-2 border rounded-xl bg-slate-50 dark:bg-slate-800 dark:border-slate-700 dark:text-white"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-500 mb-1">
                  {isRtl ? 'رول نمبر' : 'Roll No.'}
                </label>
                <input
                  type="text"
                  required
                  value={formData.rollNo}
                  onChange={(e) => setFormData({ ...formData, rollNo: e.target.value })}
                  className="w-full px-3 py-2 border rounded-xl bg-slate-50 dark:bg-slate-800 dark:border-slate-700 dark:text-white"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-500 mb-1">
                  {isRtl ? 'تاریخِ داخلہ' : 'Admission Date'}
                </label>
                <input
                  type="date"
                  required
                  value={formData.admissionDate}
                  onChange={(e) => setFormData({ ...formData, admissionDate: e.target.value })}
                  className="w-full px-3 py-2 border rounded-xl bg-white dark:bg-slate-800 dark:border-slate-700 dark:text-white"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-500 mb-1 text-emerald-800 dark:text-gold font-bold">
                  {isRtl ? 'مطلوبہ درجہ دینی تعلیم' : 'Req. Religious Education'}
                </label>
                <select
                  value={formData.class}
                  onChange={(e) => setFormData({ ...formData, class: e.target.value })}
                  className="w-full px-3 py-2 border rounded-xl bg-white dark:bg-slate-800 dark:border-slate-700 dark:text-white text-emerald-900 dark:text-gold font-bold"
                >
                  {religiousEducationList.map((cls) => (
                    <option key={cls} value={cls}>{cls}</option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          {/* Section 2: Student Personal details */}
          <div>
            <h4 className={`text-sm font-semibold text-gold border-b border-gold/20 pb-2 mb-4 flex items-center space-x-2 rtl:space-x-reverse ${isRtl ? 'font-urdu' : ''}`}>
              <UserCheck className="w-4 h-4 text-primary dark:text-gold" />
              <span>{isRtl ? 'طالبِ علم کی ذاتی تفصیلات' : 'Student Personal Details'}</span>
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
                <label className="block text-xs font-semibold text-slate-500 mb-1 font-urdu">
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
                  {isRtl ? 'ولدیت (انگلش)' : 'Father Name (English)'}
                </label>
                <input
                  type="text"
                  required
                  value={formData.fatherNameEnglish}
                  onChange={(e) => setFormData({ ...formData, fatherNameEnglish: e.target.value })}
                  className="w-full px-3 py-2 border rounded-xl bg-white dark:bg-slate-800 dark:border-slate-700 dark:text-white"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-500 mb-1 font-urdu">
                  {isRtl ? 'ولدیت (اردو)' : 'Father Name (Urdu)'}
                </label>
                <input
                  type="text"
                  required
                  value={formData.fatherNameUrdu}
                  onChange={(e) => setFormData({ ...formData, fatherNameUrdu: e.target.value })}
                  className="w-full px-3 py-2 border rounded-xl font-urdu text-right bg-white dark:bg-slate-800 dark:border-slate-700 dark:text-white"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-500 mb-1">
                  {isRtl ? 'تاریخِ پیدائش' : 'Date of Birth'}
                </label>
                <input
                  type="date"
                  required
                  value={formData.dob}
                  onChange={(e) => setFormData({ ...formData, dob: e.target.value })}
                  className="w-full px-3 py-2 border rounded-xl bg-white dark:bg-slate-800 dark:border-slate-700 dark:text-white"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-500 mb-1">
                  {isRtl ? 'فون نمبر' : 'Student Contact No.'}
                </label>
                <input
                  type="tel"
                  value={formData.contactNo}
                  onChange={(e) => setFormData({ ...formData, contactNo: e.target.value })}
                  placeholder="e.g. 0300-1234567"
                  className="w-full px-3 py-2 border rounded-xl bg-white dark:bg-slate-800 dark:border-slate-700 dark:text-white"
                />
              </div>

              <div className="md:col-span-2">
                <label className="block text-xs font-semibold text-slate-500 mb-1">
                  {isRtl ? 'مستقل پتا (رہائشی)' : 'Residential Address'}
                </label>
                <textarea
                  value={formData.address}
                  required
                  onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                  rows={2}
                  className={`w-full px-3 py-2 border rounded-xl bg-white dark:bg-slate-800 dark:border-slate-700 dark:text-white ${isRtl ? 'text-right' : ''}`}
                />
              </div>

              {/* Dynamic replacement row */}
              <div>
                <label className="block text-xs font-bold text-emerald-800 dark:text-gold mb-1 font-urdu">
                  {isRtl ? 'رہائشی کیفیت' : 'Residential Status'}
                </label>
                <select
                  value={formData.residentialStatus || 'رہائشی'}
                  onChange={(e) => setFormData({ ...formData, residentialStatus: e.target.value as any })}
                  className="w-full px-3 py-2 border rounded-xl bg-white dark:bg-slate-800 dark:border-slate-700 dark:text-white font-bold"
                >
                  {residentialStatusList.map((st) => (
                    <option key={st} value={st}>{st}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-emerald-800 dark:text-gold mb-1 font-urdu">
                  {isRtl ? 'کیفیت (طالب علم کی حالت)' : 'Evaluation quality (Status)'}
                </label>
                <select
                  value={formData.quality || 'اعلیٰ'}
                  onChange={(e) => setFormData({ ...formData, quality: e.target.value as any })}
                  className="w-full px-3 py-2 border rounded-xl bg-white dark:bg-slate-800 dark:border-slate-700 dark:text-white font-bold"
                >
                  {qualityList.map((q) => (
                    <option key={q} value={q}>{q}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-500 mb-1 font-urdu">
                  {isRtl ? 'مطلوبہ درجہ عصری تعلیم' : 'Academic Level (Contemporary)'}
                </label>
                <select
                  value={formData.academicLevel || 'عربی زبان'}
                  onChange={(e) => setFormData({ ...formData, academicLevel: e.target.value as any })}
                  className="w-full px-3 py-2 border rounded-xl bg-white dark:bg-slate-800 dark:border-slate-700 dark:text-white"
                >
                  {academicLevelList.map((lvl) => (
                    <option key={lvl} value={lvl}>{lvl}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-500 mb-1 font-urdu">
                  {isRtl ? 'مستحق زکواۃ' : 'Zakat Eligible'}
                </label>
                <select
                  value={formData.zakatEligible || 'نہیں'}
                  onChange={(e) => setFormData({ ...formData, zakatEligible: e.target.value as any })}
                  className="w-full px-3 py-2 border rounded-xl bg-white dark:bg-slate-800 dark:border-slate-700 dark:text-white"
                >
                  <option value="نہیں">{isRtl ? 'نہیں' : 'No'}</option>
                  <option value="ہاں">{isRtl ? 'ہاں' : 'Yes'}</option>
                </select>
              </div>

              <div className="md:col-span-2">
                <label className="block text-xs font-semibold text-slate-500 mb-1 font-urdu">
                  {isRtl ? 'مرض (اگر کوئی بیماری ہو)' : 'Medical Condition (If any disease)'}
                </label>
                <input
                  type="text"
                  value={formData.medicalCondition || ''}
                  onChange={(e) => setFormData({ ...formData, medicalCondition: e.target.value })}
                  placeholder={isRtl ? 'مثلاً شوگر، سانس کا مسئلہ یا کوئی بھی نہیں' : 'e.g. Asthma, allergies or None'}
                  className="w-full px-3 py-2 border rounded-xl bg-white dark:bg-slate-800 dark:border-slate-700 dark:text-white font-urdu text-right"
                />
              </div>
            </div>
          </div>

          {/* Section 3: Guardian Details */}
          <div>
            <h4 className={`text-sm font-semibold text-gold border-b border-gold/20 pb-2 mb-4 flex items-center space-x-2 rtl:space-x-reverse ${isRtl ? 'font-urdu' : ''}`}>
              <Phone className="w-4 h-4 text-primary dark:text-gold" />
              <span>{isRtl ? 'سرپرست کی تفصیلات' : 'Guardian Details'}</span>
            </h4>

            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-500 mb-1">
                  {isRtl ? 'نامِ سرپرست' : 'Guardian Name'}
                </label>
                <input
                  type="text"
                  required
                  value={formData.guardianName}
                  onChange={(e) => setFormData({ ...formData, guardianName: e.target.value })}
                  className="w-full px-3 py-2 border rounded-xl bg-white dark:bg-slate-800 dark:border-slate-700 dark:text-white"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-500 mb-1">
                  {isRtl ? 'رشتہ سرپرست' : 'Relation with Student'}
                </label>
                <select
                  value={formData.guardianRelation}
                  onChange={(e) => setFormData({ ...formData, guardianRelation: e.target.value })}
                  className="w-full px-3 py-2 border rounded-xl bg-white dark:bg-slate-800 dark:border-slate-700 dark:text-white"
                >
                  {relationsList.map((rel) => (
                    <option key={rel} value={rel}>{rel}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-500 mb-1">
                  {isRtl ? 'موبائل نمبر (سرپرست)' : 'Guardian Contact'}
                </label>
                <input
                  type="tel"
                  required
                  value={formData.guardianContact}
                  onChange={(e) => setFormData({ ...formData, guardianContact: e.target.value })}
                  placeholder="e.g. 0345-1234567"
                  className="w-full px-3 py-2 border rounded-xl bg-white dark:bg-slate-800 dark:border-slate-700 dark:text-white"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-500 mb-1 font-urdu">
                  {isRtl ? 'سرپرست کا پیشہ' : 'Guardian Profession'}
                </label>
                <input
                  type="text"
                  value={formData.guardianProfession || ''}
                  onChange={(e) => setFormData({ ...formData, guardianProfession: e.target.value })}
                  placeholder={isRtl ? 'مثلاً بزنس، نوکری، مزدوری' : 'e.g. Business, Farmer, Teacher'}
                  className="w-full px-3 py-2 border rounded-xl bg-white dark:bg-slate-800 dark:border-slate-700 dark:text-white"
                />
              </div>
            </div>
          </div>

          {/* Section 4: Fee & Financial Details */}
          <div>
            <h4 className={`text-sm font-semibold text-gold border-b border-gold/20 pb-2 mb-4 flex items-center space-x-2 rtl:space-x-reverse ${isRtl ? 'font-urdu' : ''}`}>
              <Coins className="w-4 h-4 text-primary dark:text-gold" />
              <span>{isRtl ? 'مالی تفصیلات و ریمارکس' : 'Financial Details & Remarks'}</span>
            </h4>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-500 mb-1 font-urdu">
                  {isRtl ? 'تعیین شدہ ماہانہ فیس (روپے میں)' : 'Monthly Fee (PKR)'}
                </label>
                <input
                  type="number"
                  min="0"
                  value={formData.fee || 0}
                  onChange={(e) => setFormData({ ...formData, fee: parseFloat(e.target.value) || 0 })}
                  className="w-full px-3 py-2 border rounded-xl bg-white dark:bg-slate-800 dark:border-slate-700 dark:text-white"
                />
              </div>

              <div className="md:col-span-2">
                <label className="block text-xs font-semibold text-slate-500 mb-1 font-urdu">
                  {isRtl ? 'ریمارکس (تفصیلات)' : 'Remarks'}
                </label>
                <input
                  type="text"
                  value={formData.remarks || ''}
                  onChange={(e) => setFormData({ ...formData, remarks: e.target.value })}
                  placeholder={isRtl ? 'طالب علم کے متعلق کوئی اضافی خاص بات' : 'Any extra comments about student'}
                  className="w-full px-3 py-2 border rounded-xl bg-white dark:bg-slate-800 dark:border-slate-700 dark:text-white"
                />
              </div>
            </div>
          </div>

          {/* Section 5: Legal Disclaimer & Guardian Signature */}
          <div className="p-5 rounded-3xl bg-amber-50/40 dark:bg-slate-800/20 border border-amber-200/50 dark:border-slate-800 space-y-6">
            <div>
              <h4 className={`text-sm font-bold text-amber-800 dark:text-gold flex items-center space-x-2 rtl:space-x-reverse mb-3 ${isRtl ? 'font-urdu' : ''}`}>
                <FileText className="w-4 h-4 text-amber-700 dark:text-gold" />
                <span>{isRtl ? 'شرعی عہد نامہ (وکالتِ عامہ)' : 'Legal & Financial Disclaimer (Shariah Covenant)'}</span>
              </h4>
              
              <div className="bg-white/80 dark:bg-slate-900/60 p-4 rounded-2xl border border-amber-100 dark:border-slate-800 text-xs leading-relaxed text-slate-700 dark:text-slate-300 font-urdu text-justify shadow-inner">
                میں، بحیثیتِ طالبِ علم/سرپرست، اس عہد نامہ کے ذریعے مدرسہ کے محترم مہتمم صاحب یا ان کی جانب سے مجاز کردہ نمائندہ کو اپنا وکیلِ عام مقرر کرتا ہوں، اور انہیں اختیار دیتا ہوں کہ وہ میری طرف سے زکوٰۃ، صدقاتِ واجبہ اور دیگر شرعی عطیات وصول کرکے میرے ذمے واجب الادا فیس یا دیگر مالی واجبات کی ادائیگی کے لیے ادارہ کے حساب میں جمع کر دیں۔ اس ضمن میں ان کا یہ عمل میری طرف سے درست، نافذ اور قابلِ قبول تصور ہوگا۔
              </div>
              
              <label className="flex items-center space-x-2 rtl:space-x-reverse mt-3 cursor-pointer select-none">
                <input
                  type="checkbox"
                  required
                  checked={formData.disclaimerAccepted || false}
                  onChange={(e) => setFormData({ ...formData, disclaimerAccepted: e.target.checked })}
                  className="w-4.5 h-4.5 rounded border-amber-300 text-primary focus:ring-primary focus:ring-offset-0"
                />
                <span className="text-xs font-bold text-amber-950 dark:text-gold font-urdu">
                  {isRtl ? 'میں اس شرعی عہد نامہ کو مکمل طور پر قبول کرتا ہوں اور متفق ہوں۔' : 'I fully accept this Shariah covenant and authorize the administration.'}
                </span>
              </label>
            </div>

            {/* Signature Draw Area */}
            <div>
              <h4 className={`text-xs font-bold text-slate-600 dark:text-slate-300 flex items-center space-x-2 rtl:space-x-reverse mb-2 ${isRtl ? 'font-urdu' : ''}`}>
                <Signature className="w-4 h-4 text-emerald-800 dark:text-gold" />
                <span>{isRtl ? 'سرپرست کے دستخط (ڈیجیٹل سگنیچر پیڈ)' : 'Guardian Digital Signature (Draw below)'}</span>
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
                  {!formData.guardianSignature && (
                    <div className="absolute inset-0 flex items-center justify-center pointer-events-none text-[10px] text-slate-400 font-urdu">
                      {isRtl ? 'یہاں انگلی یا ماؤس سے اپنے دستخط کریں' : 'Draw your signature here with touch/mouse'}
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
                    <span>{isRtl ? 'دستخط صاف کریں' : 'Clear Signature'}</span>
                  </button>
                  
                  {formData.guardianSignature && (
                    <div className="flex items-center justify-center bg-emerald-50 dark:bg-emerald-950/20 px-3 py-1.5 rounded-lg border border-emerald-100 dark:border-emerald-900">
                      <span className="text-[10px] text-emerald-700 font-bold font-urdu">
                        {isRtl ? 'دستخط محفوظ شدہ' : 'Signature Saved ✔'}
                      </span>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </form>

        {/* Modal Footer */}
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
            <span>{isRtl ? 'داخلہ محفوظ کریں' : 'Save Admission'}</span>
          </button>
        </div>

      </div>
    </div>
  );
}
