import React, { useState } from 'react';
import { 
  Settings, 
  Save, 
  Code, 
  Sparkles, 
  Palette, 
  Phone, 
  Copy, 
  Check, 
  FileSpreadsheet, 
  Server
} from 'lucide-react';
import { ERPSettings } from '../types';
import { GOOGLE_APPS_SCRIPT_CODE } from '../utils/googleAppsScriptCode';

interface SettingsViewProps {
  settings: ERPSettings;
  onSaveSettings: (settings: ERPSettings) => void;
  lang: 'en' | 'ur';
}

export default function SettingsView({
  settings,
  onSaveSettings,
  lang
}: SettingsViewProps) {
  const isRtl = lang === 'ur';

  // Local state
  const [formData, setFormData] = useState<ERPSettings>(settings);
  const [copiedCode, setCopiedCode] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [activeSubTab, setActiveSubTab] = useState<'General' | 'API' | 'GASCode'>('General');

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    onSaveSettings(formData);
    setSaveSuccess(true);
    setTimeout(() => setSaveSuccess(false), 4000);
  };

  const handleCopyCode = () => {
    navigator.clipboard.writeText(GOOGLE_APPS_SCRIPT_CODE);
    setCopiedCode(true);
    setTimeout(() => setCopiedCode(false), 3000);
  };

  return (
    <div className="space-y-6 animate-slide-in">
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-center bg-white dark:bg-slate-900 p-6 rounded-3xl border shadow-sm gap-4">
        <div className={`${isRtl ? 'text-right' : 'text-left'}`}>
          <h2 className={`text-xl font-bold text-primary dark:text-gold ${isRtl ? 'font-urdu' : ''}`}>
            {isRtl ? 'سسٹم سیٹنگز و کنفیگریشن' : 'ERP System Configurations'}
          </h2>
          <p className="text-xs text-slate-500">
            {isRtl ? 'مدرسے کی معلومات تبدیل کریں، گوگل شیٹ اے پی آئی سیٹ کریں، اور واٹس ایپ گیٹ وے کنفیگر کریں' : 'Configure Madrasa profile branding, link Google sheets database pipelines and WhatsApp API keys.'}
          </p>
        </div>

        <button
          onClick={handleSave}
          className="px-5 py-2.5 bg-primary hover:bg-emerald-800 text-white text-xs font-bold rounded-xl shadow-md transition flex items-center space-x-2 cursor-pointer border border-emerald-950/20"
        >
          <Save className="w-4 h-4" />
          <span>{isRtl ? 'ترتیبات محفوظ کریں' : 'Save Configurations'}</span>
        </button>
      </div>

      {saveSuccess && (
        <div className="p-4 rounded-xl bg-emerald-100 text-emerald-800 border border-emerald-200 text-xs font-bold flex items-center gap-2">
          <Check className="w-5 h-5 text-emerald-600 flex-shrink-0" />
          <span>{isRtl ? 'ترتیبات کامیابی سے اپڈیٹ کر دی گئی ہیں۔' : 'ERP Settings successfully saved and synchronized!'}</span>
        </div>
      )}

      {/* Sub Tabs */}
      <div className="flex bg-slate-100 p-1 rounded-2xl max-w-md mx-auto gap-1 border">
        {(['General', 'API', 'GASCode'] as const).map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveSubTab(tab)}
            className={`flex-1 py-2 text-xs font-bold rounded-xl transition cursor-pointer ${activeSubTab === tab ? 'bg-primary text-white shadow-sm' : 'text-slate-600 hover:bg-slate-200'}`}
          >
            {tab === 'General' ? (isRtl ? 'جنرل کوائف' : 'General') :
             tab === 'API' ? (isRtl ? 'اے پی آئی لنک' : 'API Link') :
             (isRtl ? 'کوڈ کاپی کریں' : 'Apps Script Code')}
          </button>
        ))}
      </div>

      {/* Forms body */}
      <div className="glass-panel p-6 rounded-3xl border shadow-sm">
        
        {/* TAB 1: GENERAL SETTINGS */}
        {activeSubTab === 'General' && (
          <form onSubmit={handleSave} className="space-y-6">
            <h3 className="text-md font-bold text-primary dark:text-gold border-b pb-2 flex items-center gap-2 font-urdu">
              <Sparkles className="w-5 h-5 text-gold" />
              <span>مدرسے کے دفتری کوائف (Branding & Identity)</span>
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-500 mb-1">Institution Name (Urdu)</label>
                <input
                  type="text"
                  required
                  value={formData.institutionNameUrdu}
                  onChange={(e) => setFormData({ ...formData, institutionNameUrdu: e.target.value })}
                  className="w-full px-3 py-2 border rounded-xl bg-white dark:bg-slate-800 dark:border-slate-700 dark:text-white text-sm font-urdu text-right"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-500 mb-1">Institution Name (English)</label>
                <input
                  type="text"
                  required
                  value={formData.institutionNameEnglish}
                  onChange={(e) => setFormData({ ...formData, institutionNameEnglish: e.target.value })}
                  className="w-full px-3 py-2 border rounded-xl bg-white dark:bg-slate-800 dark:border-slate-700 dark:text-white text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-500 mb-1">Registration Certificate No</label>
                <input
                  type="text"
                  required
                  value={formData.registrationNo}
                  onChange={(e) => setFormData({ ...formData, registrationNo: e.target.value })}
                  className="w-full px-3 py-2 border rounded-xl bg-white dark:bg-slate-800 dark:border-slate-700 dark:text-white text-sm font-mono"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-500 mb-1">مهتمم / سربراہ کا نام (Principal)</label>
                <input
                  type="text"
                  required
                  value={formData.mohtamimName}
                  onChange={(e) => setFormData({ ...formData, mohtamimName: e.target.value })}
                  className="w-full px-3 py-2 border rounded-xl bg-white dark:bg-slate-800 dark:border-slate-700 dark:text-white text-sm font-urdu"
                />
              </div>

              <div className="md:col-span-2">
                <label className="block text-xs font-semibold text-slate-500 mb-1">مستقل پتا مدرسہ (Address Urdu)</label>
                <input
                  type="text"
                  required
                  value={formData.addressUrdu}
                  onChange={(e) => setFormData({ ...formData, addressUrdu: e.target.value })}
                  className="w-full px-3 py-2 border rounded-xl bg-white dark:bg-slate-800 dark:border-slate-700 dark:text-white text-sm font-urdu text-right"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-500 mb-1">Contact Phone Number</label>
                <input
                  type="tel"
                  required
                  value={formData.contactPhone}
                  onChange={(e) => setFormData({ ...formData, contactPhone: e.target.value })}
                  className="w-full px-3 py-2 border rounded-xl bg-white dark:bg-slate-800 dark:border-slate-700 dark:text-white text-sm font-mono"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-500 mb-1">Official Email ID</label>
                <input
                  type="email"
                  required
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  className="w-full px-3 py-2 border rounded-xl bg-white dark:bg-slate-800 dark:border-slate-700 dark:text-white text-sm font-mono"
                />
              </div>
            </div>
          </form>
        )}

        {/* TAB 2: API & INTEGRATION */}
        {activeSubTab === 'API' && (
          <form onSubmit={handleSave} className="space-y-6">
            <h3 className="text-md font-bold text-primary dark:text-gold border-b pb-2 flex items-center gap-2 font-urdu">
              <Server className="w-5 h-5 text-gold" />
              <span>گوگل شیٹس ڈیٹا بیس پائپ لائنز (Spreadsheet DB Pipeline)</span>
            </h3>

            <div className="p-4 bg-slate-50 rounded-2xl border text-xs text-slate-500 space-y-2 font-urdu leading-relaxed">
              <p className="font-bold text-slate-700">مرحلہ وار گائیڈ:</p>
              <p>1. گوگل ڈرائیو میں جاکر ایک نئی **گوگل شیٹ (Google Sheet)** بنائیں۔</p>
              <p>2. شیٹ کا یو آر ایل بار چیک کریں۔ اس میں `spreadsheet/d/` کے بعد لمبا کوڈ **Google Spreadsheet ID** ہوتا ہے۔ اس کو کاپی کر کے نیچے متعلقہ کالم میں پیسٹ کریں۔</p>
              <p>3. اوپر موجود **"Apps Script Code"** کے ٹیب میں جاکر مکمل کوڈ کاپی کریں۔</p>
              <p>4. گوگل شیٹ میں **Extensions &rarr; Apps Script** پر کلک کریں۔ موجودہ کوڈ ہٹا کر کاپی کیا ہوا کوڈ پیسٹ کریں اور سیو کریں۔</p>
              <p>5. **Deploy &rarr; New deployment** پر کلک کریں۔ Web App کو منتخب کریں، Execute as "Me" اور access "Anyone" کر کے ڈپلائے کریں۔ حاصل کردہ یو آر ایل کو نیچے پیسٹ کریں!</p>
            </div>

            <div className="grid grid-cols-1 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-500 mb-1">Google Apps Script Web App URL</label>
                <input
                  type="url"
                  placeholder="e.g. https://script.google.com/macros/s/.../exec"
                  value={formData.googleAppsScriptUrl}
                  onChange={(e) => setFormData({ ...formData, googleAppsScriptUrl: e.target.value })}
                  className="w-full px-3 py-2 border rounded-xl bg-white dark:bg-slate-800 dark:border-slate-700 dark:text-white text-sm font-mono"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-500 mb-1">Google Spreadsheet ID</label>
                <input
                  type="text"
                  placeholder="e.g. 15vMAr0d5r0XYW9ph-J3QMVFa3m1wdY_H"
                  value={formData.googleSheetId}
                  onChange={(e) => setFormData({ ...formData, googleSheetId: e.target.value })}
                  className="w-full px-3 py-2 border rounded-xl bg-white dark:bg-slate-800 dark:border-slate-700 dark:text-white text-sm font-mono"
                />
              </div>
            </div>

            {/* WhatsApp Integration */}
            <h3 className="text-md font-bold text-primary dark:text-gold border-b pb-2 flex items-center gap-2 font-urdu pt-4">
              <Phone className="w-5 h-5 text-gold" />
              <span>واٹس ایپ گیٹ وے کنفیگریشن (WhatsApp API Gateway)</span>
            </h3>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-500 mb-1">UltraMsg Instance ID</label>
                <input
                  type="text"
                  placeholder="e.g. inst_8892"
                  value={formData.whatsappInstanceId}
                  onChange={(e) => setFormData({ ...formData, whatsappInstanceId: e.target.value })}
                  className="w-full px-3 py-2 border rounded-xl bg-white dark:bg-slate-800 dark:border-slate-700 dark:text-white text-sm font-mono"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-500 mb-1">UltraMsg Token Key</label>
                <input
                  type="password"
                  placeholder="Token key"
                  value={formData.whatsappToken}
                  onChange={(e) => setFormData({ ...formData, whatsappToken: e.target.value })}
                  className="w-full px-3 py-2 border rounded-xl bg-white dark:bg-slate-800 dark:border-slate-700 dark:text-white text-sm font-mono"
                />
              </div>
            </div>
          </form>
        )}

        {/* TAB 3: APPS SCRIPT CODE VIEWER */}
        {activeSubTab === 'GASCode' && (
          <div className="space-y-4">
            <div className="flex justify-between items-center pb-2 border-b">
              <h3 className="text-md font-bold text-primary dark:text-gold flex items-center gap-2 font-urdu">
                <Code className="w-5 h-5 text-gold" />
                <span>گوگل ایپس اسکرپٹ کوڈ (Apps Script Rest API Code)</span>
              </h3>
              
              <button
                onClick={handleCopyCode}
                className="px-4 py-2 bg-primary hover:bg-emerald-800 text-white text-xs font-bold rounded-xl shadow transition flex items-center space-x-1.5 cursor-pointer"
              >
                {copiedCode ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
                <span>{copiedCode ? 'Copied!' : 'Copy Code to Clipboard'}</span>
              </button>
            </div>

            <p className="text-xs text-slate-400 font-urdu leading-relaxed">
              ذیل میں مکمل تعلیمی ڈیٹا بیس کا کنٹرول کوڈ پیش کیا گیا ہے جسے آپ اپنے گوگل ایپس اسکرپٹ میں براہِ راست پیسٹ کر سکتے ہیں۔ یہ کوڈ تمام دفتری کالمز اور شیٹس کو مکمل خودکار طریقے سے آپ کے گوگل شیٹ ڈیٹا بیس میں تخلیق کرتا ہے۔
            </p>

            <div className="relative">
              <pre className="p-4 rounded-2xl bg-slate-900 text-slate-100 text-[11px] font-mono overflow-auto max-h-96 select-all">
                {GOOGLE_APPS_SCRIPT_CODE}
              </pre>
            </div>
          </div>
        )}

      </div>

    </div>
  );
}
