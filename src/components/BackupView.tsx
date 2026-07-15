import React, { useState, useEffect } from 'react';
import { 
  DatabaseBackup, 
  Download, 
  RefreshCw, 
  CloudLightning,
  CheckCircle,
  FileText,
  AlertCircle
} from 'lucide-react';
import { BackupRecord } from '../types';
import { ERPApiService } from '../utils/api';

interface BackupViewProps {
  lang: 'en' | 'ur';
}

export default function BackupView({ lang }: BackupViewProps) {
  const isRtl = lang === 'ur';

  // State
  const [backupsList, setBackupsList] = useState<BackupRecord[]>([]);
  const [loading, setLoading] = useState(false);
  const [alertMessage, setAlertMessage] = useState<string | null>(null);

  useEffect(() => {
    // Populate backup logs
    setBackupsList(ERPApiService.getBackups());
  }, []);

  const handleManualBackup = async () => {
    setLoading(true);
    setAlertMessage(null);
    try {
      const backup = await ERPApiService.createBackup('Manual');
      setBackupsList(ERPApiService.getBackups());
      setAlertMessage(isRtl 
        ? `بیک اپ کامیابی سے بن گیا ہے: ${backup.name}` 
        : `Database Backup completed successfully: ${backup.name}`
      );
    } catch (e) {
      setAlertMessage('Backup Generation Failed.');
    } finally {
      setLoading(false);
    }
  };

  const handleRestore = (backupName: string) => {
    const success = ERPApiService.restoreBackup(backupName);
    if (success) {
      setAlertMessage(isRtl 
        ? `ڈیٹا بیس فائل ${backupName} سے کامیابی سے بحال کر لی گئی ہے۔` 
        : `Database successfully restored to backup checkpoint: ${backupName}`
      );
    } else {
      setAlertMessage('Database restoration failed.');
    }
  };

  const handleDownloadOfflineJSON = () => {
    // Trigger download of local storage states
    const fullState = {
      students: localStorage.getItem('erp_students'),
      teachers: localStorage.getItem('erp_teachers'),
      attendance: localStorage.getItem('erp_attendance'),
      fees: localStorage.getItem('erp_fees'),
      results: localStorage.getItem('erp_results'),
      tasks: localStorage.getItem('erp_tasks'),
      settings: localStorage.getItem('erp_settings'),
    };

    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(fullState));
    const dlAnchorElem = document.createElement('a');
    dlAnchorElem.setAttribute("href", dataStr);
    dlAnchorElem.setAttribute("download", `offline_database_backup_${Date.now()}.json`);
    dlAnchorElem.click();
  };

  return (
    <div className="space-y-6 animate-slide-in">
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-center bg-white dark:bg-slate-900 p-6 rounded-3xl border shadow-sm gap-4">
        <div className={`${isRtl ? 'text-right' : 'text-left'}`}>
          <h2 className={`text-xl font-bold text-primary dark:text-gold ${isRtl ? 'font-urdu' : ''}`}>
            {isRtl ? 'بیک اپ اور ڈیٹا بیس تحفظ' : 'Database Backups & Drive Archives'}
          </h2>
          <p className="text-xs text-slate-500">
            {isRtl ? 'سسٹم کے ڈیٹا کا بیک اپ لیں، پچھلا ریکارڈ بحال کریں، اور فائل ڈرائیو پر اپلوڈ کریں' : 'Maintain database integrity. Initiate manual snapshots, download local backups, or archive states.'}
          </p>
        </div>

        <div className="flex items-center gap-2">
          {/* Download JSON */}
          <button
            onClick={handleDownloadOfflineJSON}
            className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold rounded-xl shadow-sm transition flex items-center space-x-2 cursor-pointer border"
          >
            <Download className="w-4 h-4" />
            <span>{isRtl ? 'آف لائن ڈیٹا ڈاؤنلوڈ' : 'Download Local JSON'}</span>
          </button>

          {/* Trigger Backup */}
          <button
            onClick={handleManualBackup}
            disabled={loading}
            className="px-4 py-2 bg-primary hover:bg-emerald-800 text-white text-xs font-bold rounded-xl shadow-md transition flex items-center space-x-2 cursor-pointer disabled:opacity-50"
          >
            {loading ? <RefreshCw className="w-4 h-4 animate-spin" /> : <DatabaseBackup className="w-4 h-4" />}
            <span>{isRtl ? 'نیا فوری بیک اپ' : 'Create New Backup'}</span>
          </button>
        </div>
      </div>

      {alertMessage && (
        <div className="p-4 rounded-xl bg-emerald-100 text-emerald-800 border border-emerald-200 text-xs font-bold flex items-center gap-2">
          <CheckCircle className="w-5 h-5 text-emerald-600 flex-shrink-0" />
          <span>{alertMessage}</span>
        </div>
      )}

      {/* Backup Logs */}
      <div className="glass-panel p-6 rounded-3xl border shadow-sm space-y-4">
        <h3 className={`text-md font-bold text-primary dark:text-gold pb-2 border-b ${isRtl ? 'font-urdu' : ''}`}>
          {isRtl ? 'تاریخی بیک اپ لاگز' : 'Historical Backup Snaps'}
        </h3>

        <div className="space-y-2">
          {backupsList.length > 0 ? (
            backupsList.map((bkp) => (
              <div key={bkp.id} className="p-4 rounded-2xl bg-slate-50 border flex flex-col md:flex-row justify-between items-center gap-4 text-xs">
                <div className="flex items-center space-x-3 rtl:space-x-reverse">
                  <div className="p-2 bg-primary/10 text-primary rounded-xl">
                    <FileText className="w-5 h-5" />
                  </div>
                  <div>
                    <h4 className="font-bold text-slate-800 font-mono truncate max-w-xs">{bkp.name}</h4>
                    <p className="text-[10px] text-slate-400 mt-0.5">Created: {bkp.dateTime} | Type: {bkp.type}</p>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <span className="font-mono text-slate-500 bg-slate-200/50 px-2.5 py-0.5 rounded font-bold">
                    {bkp.size}
                  </span>
                  
                  {bkp.driveFileId && (
                    <span className="inline-flex items-center gap-1 text-[10px] bg-emerald-100 text-emerald-800 border border-emerald-200 px-2 py-0.5 rounded-full font-bold">
                      <CloudLightning className="w-3 h-3" />
                      <span>Google Drive Synced</span>
                    </span>
                  )}

                  <button
                    onClick={() => handleRestore(bkp.name)}
                    className="px-3 py-1 bg-yellow-100 hover:bg-yellow-200 text-yellow-800 font-bold rounded-lg cursor-pointer"
                  >
                    {isRtl ? 'بحال کریں' : 'Restore'}
                  </button>
                </div>
              </div>
            ))
          ) : (
            <div className="p-8 text-center text-slate-400 font-urdu text-sm">
              {isRtl ? 'کوئی پرانا بیک اپ ریکارڈ موجود نہیں ہے۔' : 'No historical backup records logged.'}
            </div>
          )}
        </div>
      </div>

    </div>
  );
}
