import React from 'react';
import { X, Printer, Download, Sparkles, QrCode } from 'lucide-react';
import { Student, Teacher, FeeRecord, ExamResult, ERPSettings } from '../types';

interface PDFModalProps {
  type: 'StudentProfile' | 'FeeReceipt' | 'ResultCard' | 'TeacherProfile' | 'ClassResultSheet';
  data: {
    student?: Student;
    teacher?: Teacher;
    fee?: FeeRecord;
    result?: ExamResult;
    classResults?: ExamResult[];
    allStudents?: Student[];
  };
  settings: ERPSettings;
  onClose: () => void;
  lang: 'en' | 'ur';
}

export default function PDFModals({ type, data, settings, onClose, lang }: PDFModalProps) {
  const isRtl = lang === 'ur';

  const handlePrint = () => {
    window.print();
  };

  const Letterhead = () => (
    <div className="border-b-4 border-double border-primary pb-4 mb-6 flex flex-col md:flex-row justify-between items-center text-center md:text-left bg-gradient-to-b from-primary/5 to-transparent p-4 rounded-2xl relative">
      <div className="absolute right-4 top-2 text-[10px] text-slate-400 font-mono hidden md:block">
        Reg No: {settings.registrationNo}
      </div>
      <div className="flex flex-col md:flex-row items-center space-y-3 md:space-y-0 md:space-x-4 rtl:space-x-reverse">
        <img 
          src="https://lh3.googleusercontent.com/d/15vMAr0d5r0XYW9ph-J3QMVFa3m1wdY_H=s500" 
          alt="Madrasa Logo" 
          referrerPolicy="no-referrer"
          className="w-20 h-20 bg-white p-1 rounded-full border border-gold shadow"
        />
        <div className={isRtl ? 'text-right md:mr-2' : 'text-left md:ml-2'}>
          <h1 className="text-2xl font-bold text-primary font-nastaleeq leading-normal">
            مدرسہ الحرمین العربیۃ
          </h1>
          <h2 className="text-lg font-bold text-gold tracking-wider">
            Madrasa Al-Haramain Al-Arabia
          </h2>
          <p className="text-xs text-slate-500 font-urdu mt-1">
            ککی روڈ، سرائے نورنگ، لکی مروت | مہتمم: {settings.mohtamimName} | فون: {settings.contactPhone}
          </p>
        </div>
      </div>
      <div className="mt-4 md:mt-0 text-center md:text-right flex flex-col items-center md:items-end">
        <span className="px-4 py-1.5 bg-primary/10 text-primary border border-primary/20 text-xs font-bold rounded-full font-urdu">
          شعبہ امتحانات و ریکارڈز
        </span>
        <span className="text-[10px] text-slate-400 mt-1 font-mono">
          Date: {new Date().toLocaleDateString()}
        </span>
      </div>
    </div>
  );

  const FooterBranding = () => (
    <div className="mt-8 pt-4 border-t border-slate-200 flex flex-row justify-between items-center text-[10px] text-slate-400">
      <p>تیارکردہ شاہ کمپیوٹرز نورنگ (0333-9876543)</p>
      <p className="font-mono">Page 1 of 1</p>
      <p>© مدرسہ الحرمین العربیۃ 2026</p>
    </div>
  );

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm overflow-y-auto no-print">
      <div className="bg-white dark:bg-slate-900 rounded-3xl w-full max-w-4xl shadow-2xl border border-slate-200 dark:border-slate-800 flex flex-col max-h-[95vh] animate-slide-in">
        
        {/* Controls Toolbar */}
        <div className="p-4 bg-slate-50 dark:bg-slate-800 border-b border-slate-200 dark:border-slate-700 flex justify-between items-center rounded-t-3xl">
          <div className="flex items-center space-x-2">
            <button
              onClick={handlePrint}
              className="px-4 py-2 bg-primary hover:bg-emerald-800 text-white text-xs font-bold rounded-xl shadow-md flex items-center space-x-2 transition cursor-pointer"
            >
              <Printer className="w-4 h-4" />
              <span>{isRtl ? 'پرنٹ کریں (Print)' : 'Print / Save PDF'}</span>
            </button>
          </div>
          <div className="flex items-center space-x-2">
            <span className="text-xs text-slate-500 font-mono">
              Mode: ERP Standard Letterhead
            </span>
            <button
              onClick={onClose}
              className="p-2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-white/10 rounded-full transition cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* PDF Document Container */}
        <div className="overflow-y-auto p-8 bg-white text-slate-800 printable-document min-h-[500px]" id="printable-doc">
          
          {/* 1. Student Profile Card PDF Layout */}
          {type === 'StudentProfile' && data.student && (
            <div className="relative">
              <Letterhead />
              <div className="text-center mb-6">
                <h3 className="text-xl font-bold border-b-2 border-gold/40 pb-1 inline-block font-urdu px-6">
                  تعلیمی شناختی کارڈ و داخلہ فارم ریکارڈ
                </h3>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                {/* Photo & QR Code */}
                <div className="flex flex-col items-center space-y-4 col-span-1 border-r border-slate-100 pr-4">
                  <div className="w-36 h-36 rounded-2xl overflow-hidden border-4 border-primary shadow-md">
                    <img 
                      src={data.student.photoUrl} 
                      alt={data.student.nameEnglish} 
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                  </div>
                  {data.student.qrCodeUrl ? (
                    <div className="flex flex-col items-center">
                      <img 
                        src={data.student.qrCodeUrl} 
                        alt="QR Code" 
                        referrerPolicy="no-referrer"
                        className="w-24 h-24 border p-1 rounded bg-white shadow-sm"
                      />
                      <span className="text-[9px] text-slate-400 font-mono mt-1">{data.student.id}</span>
                    </div>
                  ) : (
                    <div className="w-24 h-24 border flex flex-col items-center justify-center rounded text-slate-300">
                      <QrCode className="w-10 h-10" />
                      <span className="text-[9px]">No QR Code</span>
                    </div>
                  )}
                </div>

                {/* Profile Details Grid */}
                <div className="col-span-3 space-y-6">
                  {/* Student Credentials */}
                  <div className="grid grid-cols-2 md:grid-cols-3 gap-4 bg-slate-50 p-4 rounded-2xl border text-left" dir="ltr">
                    <div>
                      <p className="text-[10px] text-slate-400 font-bold uppercase">{isRtl ? 'رجسٹریشن نمبر' : 'Admission ID'}</p>
                      <p className="text-sm font-bold text-primary font-mono">{data.student.id}</p>
                    </div>
                    <div>
                      <p className="text-[10px] text-slate-400 font-bold uppercase">{isRtl ? 'داخلہ نمبر' : 'Admission No.'}</p>
                      <p className="text-sm font-bold text-slate-800 font-mono">{data.student.admissionNo}</p>
                    </div>
                    <div>
                      <p className="text-[10px] text-slate-400 font-bold uppercase">{isRtl ? 'رول نمبر' : 'Roll No.'}</p>
                      <p className="text-sm font-bold text-slate-800 font-mono">{data.student.rollNo}</p>
                    </div>
                  </div>

                  {/* Personal Bio */}
                  <div className="space-y-3">
                    <h4 className="text-sm font-bold text-gold border-b pb-1 font-urdu">ذاتی و تعلیمی کوائف (Personal & Academic Bio)</h4>
                    <div className="grid grid-cols-2 md:grid-cols-3 gap-4 text-sm">
                      <div className="text-left" dir="ltr">
                        <p className="text-xs text-slate-400">{isRtl ? 'طالبِ علم کا نام (انگلش)' : 'Name (English)'}</p>
                        <p className="font-semibold text-slate-700">{data.student.nameEnglish}</p>
                      </div>
                      <div className="text-right">
                        <p className="text-xs text-slate-400">{isRtl ? 'طالبِ علم کا نام (اردو)' : 'Name (Urdu)'}</p>
                        <p className="font-bold text-slate-800 font-urdu text-base">{data.student.nameUrdu}</p>
                      </div>
                      <div>
                        <p className="text-xs text-slate-400">{isRtl ? 'دینی تعلیم کا درجہ' : 'Religious Edu Class'}</p>
                        <p className="font-bold text-emerald-800 font-urdu">{data.student.class}</p>
                      </div>
                      <div className="text-left" dir="ltr">
                        <p className="text-xs text-slate-400">{isRtl ? 'ولدیت کا نام (انگلش)' : 'Father Name (English)'}</p>
                        <p className="font-semibold text-slate-700">{data.student.fatherNameEnglish}</p>
                      </div>
                      <div className="text-right">
                        <p className="text-xs text-slate-400">{isRtl ? 'ولدیت کا نام (اردو)' : 'Father Name (Urdu)'}</p>
                        <p className="font-bold text-slate-800 font-urdu text-base">{data.student.fatherNameUrdu}</p>
                      </div>
                      <div>
                        <p className="text-xs text-slate-400">{isRtl ? 'عصری تعلیم کا درجہ' : 'Academic Class'}</p>
                        <p className="font-bold text-slate-800 font-urdu">{data.student.academicLevel || 'عربی زبان'}</p>
                      </div>
                      <div className="text-left" dir="ltr">
                        <p className="text-xs text-slate-400">{isRtl ? 'تاریخِ پیدائش' : 'Date of Birth'}</p>
                        <p className="font-semibold text-slate-700 font-mono">{data.student.dob}</p>
                      </div>
                      <div>
                        <p className="text-xs text-slate-400">{isRtl ? 'رہائشی کیفیت' : 'Residential Status'}</p>
                        <p className="font-bold text-slate-800 font-urdu">{data.student.residentialStatus || 'رہائشی'}</p>
                      </div>
                      <div>
                        <p className="text-xs text-slate-400">{isRtl ? 'کیفیت (حالت)' : 'Student Status/Quality'}</p>
                        <p className="font-bold text-slate-800 font-urdu">{data.student.quality || 'اعلیٰ'}</p>
                      </div>
                      <div>
                        <p className="text-xs text-slate-400">{isRtl ? 'مستحق زکواۃ' : 'Zakat Eligible'}</p>
                        <p className="font-bold text-slate-800 font-urdu">{data.student.zakatEligible || 'نہیں'}</p>
                      </div>
                      <div>
                        <p className="text-xs text-slate-400">{isRtl ? 'مرض (اگر کوئی ہو)' : 'Medical Condition'}</p>
                        <p className="font-bold text-slate-800 font-urdu">{data.student.medicalCondition || 'کوئی نہیں'}</p>
                      </div>
                      <div className="text-left" dir="ltr">
                        <p className="text-xs text-slate-400">{isRtl ? 'ماہانہ فیس' : 'Monthly Fee'}</p>
                        <p className="font-bold text-slate-800 font-mono">Rs. {data.student.fee || 0}</p>
                      </div>
                      <div className="col-span-3">
                        <p className="text-xs text-slate-400">{isRtl ? 'مستقل رہائشی پتا' : 'Residential Address'}</p>
                        <p className="font-semibold text-slate-700 font-urdu leading-relaxed">{data.student.address}</p>
                      </div>
                      {data.student.remarks && (
                        <div className="col-span-3 bg-slate-50 p-2 rounded-xl border">
                          <p className="text-[10px] text-slate-400 font-bold uppercase">{isRtl ? 'خصوصی ریمارکس' : 'Remarks / Comments'}</p>
                          <p className="text-xs text-slate-700 font-urdu">{data.student.remarks}</p>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Guardian Contacts */}
                  <div className="space-y-3 bg-slate-50 p-4 rounded-2xl border">
                    <h4 className="text-sm font-bold text-gold border-b pb-1 font-urdu">سرپرست کی تفصیلات (Guardian Details)</h4>
                    <div className="grid grid-cols-4 gap-4 text-sm">
                      <div>
                        <p className="text-xs text-slate-400">{isRtl ? 'نامِ سرپرست' : 'Guardian Name'}</p>
                        <p className="font-semibold text-slate-800 font-urdu">{data.student.guardianName}</p>
                      </div>
                      <div>
                        <p className="text-xs text-slate-400">{isRtl ? 'رشتہ سرپرست' : 'Relation'}</p>
                        <p className="font-semibold text-slate-800 font-urdu">{data.student.guardianRelation}</p>
                      </div>
                      <div>
                        <p className="text-xs text-slate-400">{isRtl ? 'سرپرست کا پیشہ' : 'Profession'}</p>
                        <p className="font-semibold text-slate-800 font-urdu">{data.student.guardianProfession || 'مزدوری'}</p>
                      </div>
                      <div className="text-left" dir="ltr">
                        <p className="text-xs text-slate-400">{isRtl ? 'رابطہ نمبر / واٹس ایپ' : 'WhatsApp Contact'}</p>
                        <p className="font-semibold text-slate-800 font-mono">{data.student.guardianContact}</p>
                      </div>
                    </div>
                  </div>

                  {/* Shariah Covenant Text display in PDF form */}
                  <div className="p-4 rounded-xl bg-amber-50/50 border border-amber-200 text-[11px] leading-relaxed text-slate-700 font-urdu text-justify shadow-inner">
                    <strong className="block text-xs text-amber-800 mb-1">شرعی عہد نامہ (وکالتِ عامہ):</strong>
                    میں، بحیثیتِ طالبِ علم/سرپرست، اس عہد نامہ کے ذریعے مدرسہ کے محترم مہتمم صاحب یا ان کی جانب سے مجاز کردہ نمائندہ کو اپنا وکیلِ عام مقرر کرتا ہوں، اور انہیں اختیار دیتا ہوں کہ وہ میری طرف سے زکوٰۃ، صدقاتِ واجبہ اور دیگر شرعی عطیات وصول کرکے میرے ذمے واجب الادا فیس یا دیگر مالی واجبات کی ادائیگی کے لیے ادارہ کے حساب میں جمع کر دیں۔ اس ضمن میں ان کا یہ عمل میری طرف سے درست، نافذ اور قابلِ قبول تصور ہوگا۔ {data.student.disclaimerAccepted ? <span className="text-emerald-700 font-bold">(قبول کیا گیا ✔)</span> : ''}
                  </div>

                </div>
              </div>

              {/* Signatures */}
              <div className="grid grid-cols-3 gap-4 mt-8 pt-6 border-t border-dashed border-slate-200 text-center text-xs">
                <div>
                  <div className="h-12 w-32 border-b mx-auto border-slate-300 flex items-end justify-center">
                    <span className="text-[10px] text-slate-400 italic">Verified in ERP</span>
                  </div>
                  <p className="mt-1 text-slate-500 font-urdu font-bold">دستخط ناظمِ داخلہ</p>
                </div>
                <div>
                  <div className="h-12 w-32 border-b mx-auto border-slate-300 flex items-center justify-center overflow-hidden">
                    {data.student.guardianSignature ? (
                      <img 
                        src={data.student.guardianSignature} 
                        alt="Guardian Signature" 
                        className="max-h-12 object-contain"
                      />
                    ) : (
                      <div className="h-6"></div>
                    )}
                  </div>
                  <p className="mt-1 text-slate-500 font-urdu font-bold">دستخط سرپرست</p>
                </div>
                <div>
                  <div className="h-12 w-32 border-b mx-auto border-slate-300 flex items-end justify-center">
                    <span className="text-[10px] text-slate-400 font-mono">STAMP HERE</span>
                  </div>
                  <p className="mt-1 text-slate-500 font-urdu font-bold">مہر و دستخط مہتمم</p>
                </div>
              </div>

              <FooterBranding />
            </div>
          )}

          {/* 2. Fee Receipt PDF Layout (DUAL COPY: Office Copy & Student Copy) */}
          {type === 'FeeReceipt' && data.fee && (
            <div className="space-y-8">
              {/* COPY 1: STUDENT COPY */}
              <div className="relative border-b-2 border-dashed border-slate-400 pb-8">
                <span className="absolute top-0 right-0 px-2 py-0.5 bg-gold/20 text-gold border border-gold/40 text-[9px] font-bold uppercase rounded">
                  طالبِ علم کاپی (Student Copy)
                </span>
                <Letterhead />
                
                <div className="flex justify-between items-center bg-slate-50 p-4 rounded-xl border mb-4 text-xs font-mono">
                  <div>
                    <span className="text-slate-400 font-bold uppercase">Receipt No:</span> {data.fee.id}
                  </div>
                  <div>
                    <span className="text-slate-400 font-bold uppercase">Date:</span> {data.fee.date}
                  </div>
                  <div>
                    <span className="text-slate-400 font-bold uppercase">For Month:</span> {data.fee.month}
                  </div>
                </div>

                {/* Student Details in Receipt */}
                {data.allStudents && (() => {
                  const stud = data.allStudents.find((s) => s.id === data.fee?.studentId);
                  return stud ? (
                    <div className="grid grid-cols-4 gap-4 bg-slate-50/50 p-3 rounded-xl border mb-6 text-xs">
                      <div>
                        <p className="text-slate-400 font-bold uppercase">Student ID</p>
                        <p className="font-bold font-mono text-primary">{stud.id}</p>
                      </div>
                      <div>
                        <p className="text-slate-400 font-bold uppercase">Student Name</p>
                        <p className="font-bold font-urdu">{stud.nameUrdu}</p>
                      </div>
                      <div>
                        <p className="text-slate-400 font-bold uppercase">Father Name</p>
                        <p className="font-bold font-urdu">{stud.fatherNameUrdu}</p>
                      </div>
                      <div>
                        <p className="text-slate-400 font-bold uppercase">Class</p>
                        <p className="font-bold font-urdu">{stud.class}</p>
                      </div>
                    </div>
                  ) : null;
                })()}

                {/* Financial Ledger Table */}
                <table className="w-full text-left text-xs border border-collapse">
                  <thead>
                    <tr className="bg-primary text-white text-center font-urdu">
                      <th className="p-2 border">تفصیلات فیس (Description)</th>
                      <th className="p-2 border">رقم (Amount PKR)</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr className="text-center font-urdu">
                      <td className="p-2 border text-right">داخلہ فیس (Admission Fee)</td>
                      <td className="p-2 border font-mono">Rs. {data.fee.admissionFee}</td>
                    </tr>
                    <tr className="text-center font-urdu">
                      <td className="p-2 border text-right">ماہانہ فیس (Monthly Tuition Fee)</td>
                      <td className="p-2 border font-mono">Rs. {data.fee.monthlyFee}</td>
                    </tr>
                    <tr className="text-center font-urdu">
                      <td className="p-2 border text-right">امتحانی فیس (Examination Fee)</td>
                      <td className="p-2 border font-mono">Rs. {data.fee.examFee}</td>
                    </tr>
                    <tr className="text-center font-urdu">
                      <td className="p-2 border text-right">دیگر اخراجات / متفرق فیس (Other/Misc Charges)</td>
                      <td className="p-2 border font-mono">Rs. {data.fee.otherCharges}</td>
                    </tr>
                    <tr className="bg-slate-50 text-center font-bold">
                      <td className="p-2 border text-right font-urdu text-primary">کل میزان (Grand Total Amount Paid)</td>
                      <td className="p-2 border font-mono text-primary text-lg">Rs. {data.fee.totalAmount}</td>
                    </tr>
                  </tbody>
                </table>

                {/* Meta details & Signature */}
                <div className="flex justify-between items-center mt-6 text-xs font-urdu">
                  <div>
                    <p className="text-slate-500">پیمنٹ طریقہ: <span className="font-sans font-bold text-slate-700">{data.fee.paymentMethod}</span></p>
                    <p className="text-slate-500 mt-1">وصول کنندہ: <span className="font-bold text-slate-700">{data.fee.receivedBy}</span></p>
                  </div>
                  <div className="text-center">
                    <div className="h-8 w-32 border-b border-slate-300"></div>
                    <p className="mt-1 text-slate-500">دستخط دفتر محاسب / مہر</p>
                  </div>
                </div>
              </div>

              {/* COPY 2: OFFICE COPY */}
              <div className="relative pt-4">
                <span className="absolute top-0 right-0 px-2 py-0.5 bg-primary/20 text-primary border border-primary/40 text-[9px] font-bold uppercase rounded">
                  دفتر کاپی (Office Copy)
                </span>
                <Letterhead />
                
                <div className="flex justify-between items-center bg-slate-50 p-4 rounded-xl border mb-4 text-xs font-mono">
                  <div>
                    <span className="text-slate-400 font-bold uppercase">Receipt No:</span> {data.fee.id}
                  </div>
                  <div>
                    <span className="text-slate-400 font-bold uppercase">Date:</span> {data.fee.date}
                  </div>
                  <div>
                    <span className="text-slate-400 font-bold uppercase">For Month:</span> {data.fee.month}
                  </div>
                </div>

                {/* Student Details in Receipt */}
                {data.allStudents && (() => {
                  const stud = data.allStudents.find((s) => s.id === data.fee?.studentId);
                  return stud ? (
                    <div className="grid grid-cols-4 gap-4 bg-slate-50/50 p-3 rounded-xl border mb-6 text-xs">
                      <div>
                        <p className="text-slate-400 font-bold uppercase">Student ID</p>
                        <p className="font-bold font-mono text-primary">{stud.id}</p>
                      </div>
                      <div>
                        <p className="text-slate-400 font-bold uppercase">Student Name</p>
                        <p className="font-bold font-urdu">{stud.nameUrdu}</p>
                      </div>
                      <div>
                        <p className="text-slate-400 font-bold uppercase">Father Name</p>
                        <p className="font-bold font-urdu">{stud.fatherNameUrdu}</p>
                      </div>
                      <div>
                        <p className="text-slate-400 font-bold uppercase">Class</p>
                        <p className="font-bold font-urdu">{stud.class}</p>
                      </div>
                    </div>
                  ) : null;
                })()}

                {/* Financial Ledger Table */}
                <table className="w-full text-left text-xs border border-collapse">
                  <thead>
                    <tr className="bg-primary text-white text-center font-urdu">
                      <th className="p-2 border">تفصیلات فیس (Description)</th>
                      <th className="p-2 border">رقم (Amount PKR)</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr className="text-center font-urdu">
                      <td className="p-2 border text-right">داخلہ فیس (Admission Fee)</td>
                      <td className="p-2 border font-mono">Rs. {data.fee.admissionFee}</td>
                    </tr>
                    <tr className="text-center font-urdu">
                      <td className="p-2 border text-right">ماہانہ فیس (Monthly Tuition Fee)</td>
                      <td className="p-2 border font-mono">Rs. {data.fee.monthlyFee}</td>
                    </tr>
                    <tr className="text-center font-urdu">
                      <td className="p-2 border text-right">امتحانی فیس (Examination Fee)</td>
                      <td className="p-2 border font-mono">Rs. {data.fee.examFee}</td>
                    </tr>
                    <tr className="text-center font-urdu">
                      <td className="p-2 border text-right">دیگر اخراجات / متفرق فیس (Other/Misc Charges)</td>
                      <td className="p-2 border font-mono">Rs. {data.fee.otherCharges}</td>
                    </tr>
                    <tr className="bg-slate-50 text-center font-bold">
                      <td className="p-2 border text-right font-urdu text-primary">کل میزان (Grand Total Amount Paid)</td>
                      <td className="p-2 border font-mono text-primary text-lg">Rs. {data.fee.totalAmount}</td>
                    </tr>
                  </tbody>
                </table>

                {/* Meta details & Signature */}
                <div className="flex justify-between items-center mt-6 text-xs font-urdu">
                  <div>
                    <p className="text-slate-500">پیمنٹ طریقہ: <span className="font-sans font-bold text-slate-700">{data.fee.paymentMethod}</span></p>
                    <p className="text-slate-500 mt-1">وصول کنندہ: <span className="font-bold text-slate-700">{data.fee.receivedBy}</span></p>
                  </div>
                  <div className="text-center">
                    <div className="h-8 w-32 border-b border-slate-300"></div>
                    <p className="mt-1 text-slate-500">دستخط دفتر محاسب / مہر</p>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* 3. Result Card PDF Layout */}
          {type === 'ResultCard' && data.result && (
            <div>
              <Letterhead />
              <div className="text-center mb-6">
                <h3 className="text-xl font-bold border-b-2 border-gold/40 pb-1 inline-block font-urdu px-6">
                  امتحانی رزلٹ کارڈ (Academic Result Sheet)
                </h3>
                <p className="text-xs text-slate-400 mt-1 font-mono">Exam Term: {data.result.examType} ({data.result.examDate})</p>
              </div>

              {/* Student Identification */}
              {data.allStudents && (() => {
                const stud = data.allStudents.find((s) => s.id === data.result?.studentId);
                return stud ? (
                  <div className="grid grid-cols-4 gap-4 bg-slate-50 p-4 rounded-2xl border mb-6 text-xs">
                    <div>
                      <p className="text-slate-400 font-bold uppercase">{isRtl ? 'رجسٹریشن نمبر' : 'Registration ID'}</p>
                      <p className="font-bold font-mono text-primary text-sm">{stud.id}</p>
                    </div>
                    <div>
                      <p className="text-slate-400 font-bold uppercase">{isRtl ? 'نام طالب علم' : 'Student Name'}</p>
                      <p className="font-bold font-urdu text-sm">{stud.nameUrdu}</p>
                    </div>
                    <div>
                      <p className="text-slate-400 font-bold uppercase">{isRtl ? 'والد کا نام' : 'Father Name'}</p>
                      <p className="font-bold font-urdu text-sm">{stud.fatherNameUrdu}</p>
                    </div>
                    <div>
                      <p className="text-slate-400 font-bold uppercase">{isRtl ? 'کلاس / درجہ' : 'Class'}</p>
                      <p className="font-bold font-urdu text-sm">{stud.class}</p>
                    </div>
                  </div>
                ) : null;
              })()}

              {/* Subject Wise Marks Table */}
              <table className="w-full text-center text-xs border border-collapse mb-6">
                <thead>
                  <tr className="bg-primary text-white font-urdu font-bold">
                    <th className="p-3 border">#</th>
                    <th className="p-3 border text-right">مضمون (Subject)</th>
                    <th className="p-3 border">کل نمبر (Total Marks)</th>
                    <th className="p-3 border">حاصل کردہ نمبر (Obtained Marks)</th>
                    <th className="p-3 border">کیفیت (Remarks)</th>
                  </tr>
                </thead>
                <tbody>
                  {data.result.marks.map((sub, index) => {
                    const passPercent = (sub.obtainedMarks / sub.totalMarks) * 100;
                    const isPass = passPercent >= 40;
                    return (
                      <tr key={index} className="hover:bg-slate-50 font-semibold font-urdu">
                        <td className="p-2.5 border font-mono">{index + 1}</td>
                        <td className="p-2.5 border text-right font-bold text-slate-700">{sub.subject}</td>
                        <td className="p-2.5 border font-mono">{sub.totalMarks}</td>
                        <td className="p-2.5 border font-mono text-primary text-sm font-bold">{sub.obtainedMarks}</td>
                        <td className="p-2.5 border">
                          <span className={`px-2 py-0.5 rounded text-[10px] ${isPass ? 'bg-emerald-100 text-emerald-800' : 'bg-red-100 text-red-800'}`}>
                            {isPass ? 'کامیاب (Pass)' : 'ناکام (Fail)'}
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                  <tr className="bg-slate-100 font-bold font-urdu text-sm text-primary">
                    <td className="p-3 border" colSpan={2}>میزانِ کل (Aggregate Summary)</td>
                    <td className="p-3 border font-mono">{data.result.totalMarks}</td>
                    <td className="p-3 border font-mono">{data.result.totalObtained}</td>
                    <td className="p-3 border font-mono">
                      Percentage: {data.result.percentage}%
                    </td>
                  </tr>
                </tbody>
              </table>

              {/* Grading and Position Statistics */}
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4 bg-slate-50 p-4 rounded-2xl border text-center mb-8">
                <div>
                  <p className="text-[10px] text-slate-400 font-bold uppercase">مجموعی پوزیشن (Class Rank)</p>
                  <p className="text-lg font-bold text-gold font-urdu">{data.result.meritPosition || 'کامیاب'}</p>
                </div>
                <div>
                  <p className="text-[10px] text-slate-400 font-bold uppercase">گریڈ (Grade)</p>
                  <p className="text-lg font-bold text-primary font-mono">{data.result.grade}</p>
                </div>
                <div>
                  <p className="text-[10px] text-slate-400 font-bold uppercase">نتیجہ (Status)</p>
                  <p className={`text-lg font-bold uppercase ${data.result.status === 'Pass' ? 'text-emerald-600' : 'text-red-600'}`}>
                    {data.result.status === 'Pass' ? 'پاس (PASS)' : 'فیل (FAIL)'}
                  </p>
                </div>
                <div>
                  <p className="text-[10px] text-slate-400 font-bold uppercase">فیصد کارکردگی (Performance)</p>
                  <p className="text-lg font-bold text-slate-800 font-mono">{data.result.percentage}%</p>
                </div>
              </div>

              {/* Result Signature block */}
              <div className="grid grid-cols-3 gap-4 mt-12 pt-6 border-t border-dashed border-slate-200 text-center text-xs">
                <div>
                  <div className="h-10 w-32 border-b mx-auto border-slate-300"></div>
                  <p className="mt-1 text-slate-500 font-urdu">دستخط استادِ نگران</p>
                </div>
                <div>
                  <div className="h-10 w-32 border-b mx-auto border-slate-300"></div>
                  <p className="mt-1 text-slate-500 font-urdu">دستخط ناظمِ امتحانات</p>
                </div>
                <div>
                  <div className="h-10 w-32 border-b mx-auto border-slate-300"></div>
                  <p className="mt-1 text-slate-500 font-urdu">مہر و دستخط مہتمم</p>
                </div>
              </div>

              <FooterBranding />
            </div>
          )}

          {/* 4. Teacher Profile PDF Layout */}
          {type === 'TeacherProfile' && data.teacher && (
            <div className="relative">
              <Letterhead />
              <div className="text-center mb-6">
                <h3 className="text-xl font-bold border-b-2 border-gold/40 pb-1 inline-block font-urdu px-6">
                  مدرسہ ہذا کے اساتذہ کے سرکاری کوائف و ریکارڈ
                </h3>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                {/* Photo Section */}
                <div className="flex flex-col items-center space-y-4 col-span-1 border-r border-slate-100 pr-4">
                  <div className="w-36 h-36 rounded-full overflow-hidden border-4 border-gold shadow-md bg-slate-50 flex items-center justify-center">
                    {data.teacher.photoUrl ? (
                      <img 
                        src={data.teacher.photoUrl} 
                        alt={data.teacher.nameEnglish} 
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="w-full h-full bg-primary/10 flex items-center justify-center font-bold text-primary text-4xl">
                        {data.teacher.nameEnglish.charAt(0)}
                      </div>
                    )}
                  </div>
                  <div className="text-center">
                    <p className="font-bold text-slate-800 font-urdu text-lg">{data.teacher.nameUrdu}</p>
                    <p className="text-xs text-slate-500 font-mono text-center" dir="ltr">{data.teacher.id}</p>
                  </div>
                </div>

                {/* Profile Details Grid */}
                <div className="col-span-3 space-y-6">
                  {/* Teacher Credentials */}
                  <div className="grid grid-cols-2 md:grid-cols-3 gap-4 bg-slate-50 p-4 rounded-2xl border text-left" dir="ltr">
                    <div>
                      <p className="text-[10px] text-slate-400 font-bold uppercase">ID / شناخت نمبر</p>
                      <p className="text-sm font-bold text-primary font-mono">{data.teacher.id}</p>
                    </div>
                    <div>
                      <p className="text-[10px] text-slate-400 font-bold uppercase">Username / صارف نام</p>
                      <p className="text-sm font-bold text-slate-700 font-mono">{data.teacher.username || 'N/A'}</p>
                    </div>
                    <div>
                      <p className="text-[10px] text-slate-400 font-bold uppercase">Password / پاس ورڈ</p>
                      <p className="text-sm font-bold text-slate-700 font-mono">{data.teacher.password || 'N/A'}</p>
                    </div>
                  </div>

                  {/* Personal & Professional Bio */}
                  <div className="space-y-3">
                    <h4 className="text-sm font-bold text-gold border-b pb-1 font-urdu">ذاتی و پیشہ ورانہ کوائف (Teacher Bio & Professional Info)</h4>
                    <div className="grid grid-cols-2 md:grid-cols-3 gap-4 text-sm">
                      <div className="text-left" dir="ltr">
                        <p className="text-xs text-slate-400">Name (English)</p>
                        <p className="font-semibold text-slate-700">{data.teacher.nameEnglish}</p>
                      </div>
                      <div className="text-right">
                        <p className="text-xs text-slate-400">نام (اردو)</p>
                        <p className="font-bold text-slate-800 font-urdu">{data.teacher.nameUrdu}</p>
                      </div>
                      <div className="text-right">
                        <p className="text-xs text-slate-400">عہدہ / Designation</p>
                        <p className="font-bold text-emerald-800 font-urdu">{data.teacher.designation}</p>
                      </div>
                      <div className="text-left" dir="ltr">
                        <p className="text-xs text-slate-400">Father's Name (English)</p>
                        <p className="font-semibold text-slate-700">{data.teacher.fatherNameEnglish || 'N/A'}</p>
                      </div>
                      <div className="text-right">
                        <p className="text-xs text-slate-400">والد کا نام (اردو)</p>
                        <p className="font-bold text-slate-800 font-urdu">{data.teacher.fatherNameUrdu || 'عدم دستیاب'}</p>
                      </div>
                      <div className="text-left" dir="ltr">
                        <p className="text-xs text-slate-400">Contact / رابطہ نمبر</p>
                        <p className="font-semibold text-slate-700 font-mono">{data.teacher.contactNo}</p>
                      </div>
                      <div className="text-left" dir="ltr">
                        <p className="text-xs text-slate-400">Email Address</p>
                        <p className="font-semibold text-slate-700 font-mono">{data.teacher.email || 'N/A'}</p>
                      </div>
                      <div className="text-right">
                        <p className="text-xs text-slate-400">تعلیمی اسناد / Qualifications</p>
                        <p className="font-bold text-slate-800 font-urdu">{data.teacher.qualification}</p>
                      </div>
                      <div className="text-right">
                        <p className="text-xs text-slate-400">درجہ انچارج / Class Incharge</p>
                        <p className="font-bold text-slate-800 font-urdu">{data.teacher.classTeacherOf || 'None'}</p>
                      </div>
                      <div className="text-left" dir="ltr">
                        <p className="text-xs text-slate-400">Salary Package / تنخواہ پیکج</p>
                        <p className="font-bold text-primary font-mono">Rs. {data.teacher.salary} / Month</p>
                      </div>
                      <div className="text-left" dir="ltr">
                        <p className="text-xs text-slate-400">Joining Date / تاریخِ شمولیت</p>
                        <p className="font-semibold text-slate-700 font-mono">{data.teacher.joiningDate}</p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Signatures Row */}
              <div className="mt-12 text-center text-xs text-slate-400 font-urdu border-t pt-6">
                <p className="mb-4 text-slate-500">یہ ریکارڈ دفتری کارروائی کے لیے محفوظ کر لیا گیا ہے۔</p>
                <div className="grid grid-cols-2 gap-8 mt-6">
                  <div>
                    <p className="font-bold text-slate-700">دستخط استاد (Teacher Signature)</p>
                    <div className="h-20 w-44 border-b mx-auto border-slate-300 mt-2 flex items-center justify-center bg-slate-50/50 rounded-xl border border-dashed">
                      {data.teacher.signature ? (
                        <img src={data.teacher.signature} alt="Teacher Signature" referrerPolicy="no-referrer" className="max-h-16 object-contain" />
                      ) : (
                        <span className="text-[10px] text-slate-300">دستخط دستیاب نہیں</span>
                      )}
                    </div>
                  </div>
                  <div>
                    <p className="font-bold text-slate-700">دستخط ناظمِ دفتر اہتمام (Office Superintendent)</p>
                    <div className="h-20 w-44 border-b mx-auto border-slate-300 mt-2 flex items-center justify-center bg-slate-50/50 rounded-xl border border-dashed">
                      <span className="text-[10px] text-slate-300">تصدیقِ دفتر</span>
                    </div>
                  </div>
                </div>
              </div>

              <FooterBranding />
            </div>
          )}

        </div>

      </div>
    </div>
  );
}
