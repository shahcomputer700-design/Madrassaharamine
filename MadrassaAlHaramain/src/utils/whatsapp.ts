import { ERPApiService } from './api';

export interface WhatsAppTemplate {
  id: string;
  name: string;
  type: 'Attendance' | 'Fee' | 'Exam' | 'Admission' | 'Custom';
  templateUrdu: string;
  templateEnglish: string;
}

export const WHATSAPP_TEMPLATES: WhatsAppTemplate[] = [
  {
    id: 'tpl-admission',
    name: 'Admission Confirmation (داخلہ تصدیق)',
    type: 'Admission',
    templateUrdu: 'محترم سرپرست! السلام علیکم۔ آپ کے بچے {StudentName} کا داخلہ مدرسہ الحرمین العربیۃ میں کلاس {Class} میں کامیابی سے ہو گیا ہے۔ رجسٹریشن نمبر: {AdmissionNo}۔ شکریہ۔ مہتمم: شیخ محمد طیب۔',
    templateEnglish: 'Dear Parent! Assalamu Alaikum. Your child {StudentName} has been successfully admitted to Madrasa Al-Haramain Al-Arabia in class {Class}. Registration No: {AdmissionNo}. Thank you. Principal: Sheikh Muhammad Tayyab.'
  },
  {
    id: 'tpl-absent',
    name: 'Student Absent Alert (غیر حاضری کی اطلاع)',
    type: 'Attendance',
    templateUrdu: 'محترم سرپرست! السلام علیکم۔ آپ کا بچہ {StudentName} آج مورخہ {Date} کو مدرسہ سے غیر حاضر رہا ہے۔ براہ کرم اس کی غیر حاضری کی وجہ بتائیں۔ شکریہ۔ مدرسہ الحرمین العربیۃ۔',
    templateEnglish: 'Dear Parent! Assalamu Alaikum. Your child {StudentName} was ABSENT today ({Date}) from Madrasa. Please state the reason for absence. Thank you. Madrasa Al-Haramain Al-Arabia.'
  },
  {
    id: 'tpl-fee-reminder',
    name: 'Fee Due Reminder (بقایا فیس یاددہانی)',
    type: 'Fee',
    templateUrdu: 'محترم سرپرست! السلام علیکم۔ آپ کے بچے {StudentName} کی ماہ {Month} کی فیس مبلغ {Amount} روپے واجب الادا ہے۔ براہ کرم جلد از جلد فیس جمع کروا کر رسید حاصل کریں۔ شکریہ۔ دفتر محاسب: مدرسہ الحرمین العربیۃ۔',
    templateEnglish: 'Dear Parent! Assalamu Alaikum. The fee for {StudentName} for the month of {Month} amounting to Rs. {Amount} is overdue. Please submit it soon. Thank you. Accountant: Madrasa Al-Haramain.'
  },
  {
    id: 'tpl-exam-result',
    name: 'Exam Result Announcement (امتحانی نتیجہ)',
    type: 'Exam',
    templateUrdu: 'محترم سرپرست! السلام علیکم۔ امتحانی نتیجہ برائے {ExamType}۔ طالب علم: {StudentName}، کلاس: {Class}، حاصل کردہ نمبر: {Marks}/{TotalMarks}، فیصد: {Percentage}%، پوزیشن: {Rank}۔ مبارک ہو۔ مدرسہ الحرمین العربیۃ۔',
    templateEnglish: 'Dear Parent! Assalamu Alaikum. Exam Result for {ExamType}. Student: {StudentName}, Class: {Class}, Marks: {Marks}/{TotalMarks}, Percentage: {Percentage}%, Rank: {Rank}. Congratulations. Madrasa Al-Haramain.'
  }
];

export class WhatsAppGateway {
  static formatMessage(
    template: string,
    variables: { [key: string]: string }
  ): string {
    let formatted = template;
    Object.keys(variables).forEach((key) => {
      formatted = formatted.replace(new RegExp(`{${key}}`, 'g'), variables[key]);
    });
    return formatted;
  }

  static async sendWhatsAppMessage(
    phone: string,
    message: string,
    type: 'Attendance' | 'Fee' | 'Exam' | 'Admission' | 'Custom'
  ): Promise<{ success: boolean; message: string }> {
    const settings = ERPApiService.getERPSettings();
    
    // Simulate API calling or forward to real WhatsApp API if configured
    console.log(`[WhatsApp API Webhook] Sending to ${phone} type ${type}: ${message}`);
    
    // If the user has custom webhooks or instance set up, we could trigger a real fetch:
    let isSuccess = true;
    let apiResponseMessage = 'Simulated Message Sent Successfully (Local Gateway Logged)';

    if (settings.whatsappInstanceId && settings.whatsappToken && settings.whatsappToken !== 'wa_token_secret_89282') {
      try {
        // Example integration with a standard WhatsApp Cloud API or Green-API/UltraMsg:
        const response = await fetch(`https://api.ultramsg.com/${settings.whatsappInstanceId}/messages/chat`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
          body: new URLSearchParams({
            token: settings.whatsappToken,
            to: phone.startsWith('0') ? '92' + phone.substring(1) : phone,
            body: message
          })
        });
        
        if (response.ok) {
          apiResponseMessage = 'Sent via UltraMsg API Webhook Gateway!';
        } else {
          isSuccess = false;
          apiResponseMessage = 'UltraMsg API returned an error status.';
        }
      } catch (e) {
        isSuccess = false;
        apiResponseMessage = 'Network error while calling WhatsApp API gateway.';
        console.error('WhatsApp API Failure:', e);
      }
    }

    // Log the event to WhatsApp database logs
    ERPApiService.logWhatsApp(
      phone,
      message,
      type,
      isSuccess ? 'Sent' : 'Failed'
    );

    return { success: isSuccess, message: apiResponseMessage };
  }
}
