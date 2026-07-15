import { Student, Teacher, AttendanceRecord, FeeRecord, ExamResult, Task, ERPSettings, User } from '../types';

export const INITIAL_USERS: User[] = [
  { id: 'usr-001', username: 'admin', fullName: 'شیخ محمد طیب', role: 'Super Admin', email: 'tayyab@madrasa.edu', status: 'Active' },
  { id: 'usr-002', username: 'teacher1', fullName: 'مولانا عبدالرحمٰن', role: 'Teacher', email: 'rahman@madrasa.edu', status: 'Active' },
  { id: 'usr-003', username: 'reception', fullName: 'حافظ ساجد علی', role: 'Reception', email: 'sajid@madrasa.edu', status: 'Active' },
  { id: 'usr-004', username: 'accountant', fullName: 'قاری عثمان', role: 'Accountant', email: 'usman@madrasa.edu', status: 'Active' },
];

export const INITIAL_SETTINGS: ERPSettings = {
  institutionNameUrdu: 'مدرسہ الحرمین العربیۃ',
  institutionNameEnglish: 'Madrasa Al-Haramain Al-Arabia',
  registrationNo: '01-04-20986',
  addressUrdu: 'ککی روڈ، سرائے نورنگ، لکی مروت',
  addressEnglish: 'Kakki Road, Serai Naurang, Lakki Marwat',
  mohtamimName: 'شیخ محمد طیب',
  contactPhone: '0333-9876543',
  email: 'info@haramain.edu.pk',
  whatsappInstanceId: 'inst_8892',
  whatsappToken: 'wa_token_secret_89282',
  googleAppsScriptUrl: '', // To be filled by user
  googleSheetId: '', // To be filled by user
  primaryColor: '#0f5132', // Emerald Green
  secondaryColor: '#d1a153', // Gold
  accentColor: '#141b2d', // Navy slate
  darkMode: false
};

export const INITIAL_STUDENTS: Student[] = [
  {
    id: 'ADM-2026-001',
    admissionNo: '2026-001',
    rollNo: '101',
    nameEnglish: 'Muhammad Abdullah',
    nameUrdu: 'محمد عبداللہ',
    fatherNameEnglish: 'Sajid Mahmood',
    fatherNameUrdu: 'ساجد محمود',
    dob: '2012-04-12',
    class: 'حفظ القرآن (سالِ دوم)',
    contactNo: '0345-1234567',
    address: 'محلہ فاروقیہ، سرائے نورنگ',
    guardianName: 'Sajid Mahmood',
    guardianRelation: 'والد',
    guardianContact: '0345-1234567',
    admissionDate: '2025-03-01',
    status: 'Active',
    photoUrl: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=150&h=150&q=80',
    qrCodeUrl: 'https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=ADM-2026-001'
  },
  {
    id: 'ADM-2026-002',
    admissionNo: '2026-002',
    rollNo: '102',
    nameEnglish: 'Ahmad Khan',
    nameUrdu: 'احمد خان',
    fatherNameEnglish: 'Fazal Muhammad',
    fatherNameUrdu: 'فضل محمد',
    dob: '2011-08-22',
    class: 'تجوید و قرآءت',
    contactNo: '0312-9876543',
    address: 'ککی روڈ، سرائے نورنگ',
    guardianName: 'Fazal Muhammad',
    guardianRelation: 'والد',
    guardianContact: '0312-9876543',
    admissionDate: '2025-05-15',
    status: 'Active',
    photoUrl: 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&w=150&h=150&q=80',
    qrCodeUrl: 'https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=ADM-2026-002'
  },
  {
    id: 'ADM-2026-003',
    admissionNo: '2026-003',
    rollNo: '103',
    nameEnglish: 'Zubair Ahmad',
    nameUrdu: 'زبیر احمد',
    fatherNameEnglish: 'Gul Rahman',
    fatherNameUrdu: 'گل رحمان',
    dob: '2010-01-10',
    class: 'عربیہ اولیٰ (درسِ نظامی)',
    contactNo: '0333-8889922',
    address: 'ڈیرہ اسماعیل خان روڈ، سرائے نورنگ',
    guardianName: 'Gul Rahman',
    guardianRelation: 'والد',
    guardianContact: '0333-8889922',
    admissionDate: '2025-08-01',
    status: 'Active',
    photoUrl: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=150&h=150&q=80',
    qrCodeUrl: 'https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=ADM-2026-003'
  },
  {
    id: 'ADM-2026-004',
    admissionNo: '2026-004',
    rollNo: '104',
    nameEnglish: 'Anas Bilal',
    nameUrdu: 'انس بلال',
    fatherNameEnglish: 'Muhammad Qasim',
    fatherNameUrdu: 'محمد قاسم',
    dob: '2013-11-05',
    class: 'حفظ القرآن (سالِ اول)',
    contactNo: '0315-5554433',
    address: 'مروت کالونی، لکی مروت',
    guardianName: 'Muhammad Qasim',
    guardianRelation: 'والد',
    guardianContact: '0315-5554433',
    admissionDate: '2026-01-10',
    status: 'Active',
    photoUrl: 'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?auto=format&fit=crop&w=150&h=150&q=80',
    qrCodeUrl: 'https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=ADM-2026-004'
  },
  {
    id: 'ADM-2026-005',
    admissionNo: '2026-005',
    rollNo: '105',
    nameEnglish: 'Usama Bin Tariq',
    nameUrdu: 'اسامہ بن طارق',
    fatherNameEnglish: 'Tariq Mehmood',
    fatherNameUrdu: 'طارق محمود',
    dob: '2009-05-30',
    class: 'عربیہ ثانیہ (درسِ نظامی)',
    contactNo: '0321-7778811',
    address: 'شاہ کوٹ، سرائے نورنگ',
    guardianName: 'Tariq Mehmood',
    guardianRelation: 'والد',
    guardianContact: '0321-7778811',
    admissionDate: '2024-08-15',
    status: 'Active',
    photoUrl: 'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?auto=format&fit=crop&w=150&h=150&q=80',
    qrCodeUrl: 'https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=ADM-2026-005'
  }
];

export const INITIAL_TEACHERS: Teacher[] = [
  {
    id: 'TCH-001',
    nameEnglish: 'Maulana Abdur Rahman',
    nameUrdu: 'مولانا عبدالرحمٰن',
    fatherNameEnglish: 'Saeed-ur-Rahman',
    fatherNameUrdu: 'سعید الرحمٰن',
    contactNo: '0334-1122334',
    email: 'rahman@madrasa.edu',
    qualification: 'الشهادة العالمية (وفاق المدارس)',
    designation: 'استادِ حدیث و فقہ',
    classTeacherOf: 'عربیہ اولیٰ (درسِ نظامی)',
    joiningDate: '2020-09-01',
    salary: 45000,
    status: 'Active'
  },
  {
    id: 'TCH-002',
    nameEnglish: 'Qari Muhammad Bilal',
    nameUrdu: 'قاری محمد بلال',
    fatherNameEnglish: 'Muhammad Jamil',
    fatherNameUrdu: 'محمد جمیل',
    contactNo: '0346-9988776',
    email: 'bilal@madrasa.edu',
    qualification: 'تجوید و قرآءت کورس، حفظ القرآن',
    designation: 'استادِ تجوید و حفظ',
    classTeacherOf: 'حفظ القرآن (سالِ دوم)',
    joiningDate: '2021-02-15',
    salary: 35000,
    status: 'Active'
  },
  {
    id: 'TCH-003',
    nameEnglish: 'Mufti Sajid Rahman',
    nameUrdu: 'مفتی ساجد الرحمٰن',
    fatherNameEnglish: 'Abdur Rauf',
    fatherNameUrdu: 'عبد الرؤف',
    contactNo: '0300-5551122',
    email: 'sajid@madrasa.edu',
    qualification: 'تخصص فی الافتاء (دارالعلوم)',
    designation: 'مفتی و استادِ عربیہ ثانیہ',
    classTeacherOf: 'عربیہ ثانیہ (درسِ نظامی)',
    joiningDate: '2019-01-10',
    salary: 55000,
    status: 'Active'
  },
  {
    id: 'TCH-004',
    nameEnglish: 'Qari Usman Ahmad',
    nameUrdu: 'قاری عثمان احمد',
    fatherNameEnglish: 'Bashir Ahmad',
    fatherNameUrdu: 'بشیر احمد',
    contactNo: '0313-4455667',
    email: 'usman@madrasa.edu',
    qualification: 'حفظ القرآن، تجوید و قرآءت',
    designation: 'استادِ ناظرہ و تجوید',
    classTeacherOf: 'حفظ القرآن (سالِ اول)',
    joiningDate: '2023-05-01',
    salary: 32000,
    status: 'Active'
  }
];

export const INITIAL_ATTENDANCE: AttendanceRecord[] = [
  // Today's attendance simulation for Students
  { id: 'att-s1m', date: '2026-07-12', referenceId: 'ADM-2026-001', type: 'Student', session: 'Morning', status: 'Present' },
  { id: 'att-s1a', date: '2026-07-12', referenceId: 'ADM-2026-001', type: 'Student', session: 'Afternoon', status: 'Present' },
  { id: 'att-s2m', date: '2026-07-12', referenceId: 'ADM-2026-002', type: 'Student', session: 'Morning', status: 'Present' },
  { id: 'att-s2a', date: '2026-07-12', referenceId: 'ADM-2026-002', type: 'Student', session: 'Afternoon', status: 'Late' },
  { id: 'att-s3m', date: '2026-07-12', referenceId: 'ADM-2026-003', type: 'Student', session: 'Morning', status: 'Leave' },
  { id: 'att-s3a', date: '2026-07-12', referenceId: 'ADM-2026-003', type: 'Student', session: 'Afternoon', status: 'Leave' },
  { id: 'att-s4m', date: '2026-07-12', referenceId: 'ADM-2026-004', type: 'Student', session: 'Morning', status: 'Present' },
  { id: 'att-s4a', date: '2026-07-12', referenceId: 'ADM-2026-004', type: 'Student', session: 'Afternoon', status: 'Present' },
  { id: 'att-s5m', date: '2026-07-12', referenceId: 'ADM-2026-005', type: 'Student', session: 'Morning', status: 'Absent' },
  { id: 'att-s5a', date: '2026-07-12', referenceId: 'ADM-2026-005', type: 'Student', session: 'Afternoon', status: 'Absent' },

  // Teachers Attendance
  { id: 'att-t1', date: '2026-07-12', referenceId: 'TCH-001', type: 'Teacher', session: 'FullDay', status: 'Present' },
  { id: 'att-t2', date: '2026-07-12', referenceId: 'TCH-002', type: 'Teacher', session: 'FullDay', status: 'Present' },
  { id: 'att-t3', date: '2026-07-12', referenceId: 'TCH-003', type: 'Teacher', session: 'FullDay', status: 'Late' },
  { id: 'att-t4', date: '2026-07-12', referenceId: 'TCH-004', type: 'Teacher', session: 'FullDay', status: 'Present' },
];

export const INITIAL_FEES: FeeRecord[] = [
  {
    id: 'RCP-2026-001',
    studentId: 'ADM-2026-001',
    date: '2026-07-01',
    month: 'July 2026',
    admissionFee: 0,
    monthlyFee: 1500,
    examFee: 0,
    otherCharges: 200,
    totalAmount: 1700,
    receivedBy: 'قاری عثمان',
    paymentMethod: 'Cash',
    remarks: 'ماہانہ فیس مئی'
  },
  {
    id: 'RCP-2026-002',
    studentId: 'ADM-2026-002',
    date: '2026-07-02',
    month: 'July 2026',
    admissionFee: 0,
    monthlyFee: 1500,
    examFee: 0,
    otherCharges: 0,
    totalAmount: 1500,
    receivedBy: 'قاری عثمان',
    paymentMethod: 'EasyPaisa',
    remarks: 'ماہانہ فیس'
  },
  {
    id: 'RCP-2026-003',
    studentId: 'ADM-2026-003',
    date: '2026-07-03',
    month: 'July 2026',
    admissionFee: 5000,
    monthlyFee: 2000,
    examFee: 500,
    otherCharges: 300,
    totalAmount: 7800,
    receivedBy: 'حافظ ساجد علی',
    paymentMethod: 'Cash',
    remarks: 'داخلہ فیس بمعہ ماہانہ فیس'
  }
];

export const INITIAL_RESULTS: ExamResult[] = [
  {
    id: 'RES-001',
    studentId: 'ADM-2026-001',
    examType: 'Mid-Term',
    examDate: '2026-05-10',
    class: 'حفظ القرآن (سالِ دوم)',
    marks: [
      { subject: 'حفظ (قرآن کریم)', totalMarks: 100, obtainedMarks: 95 },
      { subject: 'تجوید النطق', totalMarks: 50, obtainedMarks: 48 },
      { subject: 'مسائل و اسلامی تعلیمات', totalMarks: 50, obtainedMarks: 44 }
    ],
    totalObtained: 187,
    totalMarks: 200,
    percentage: 93.5,
    grade: 'ممتاز (Excellent)',
    rank: 1,
    meritPosition: 'پہلی پوزیشن',
    status: 'Pass'
  },
  {
    id: 'RES-002',
    studentId: 'ADM-2026-002',
    examType: 'Mid-Term',
    examDate: '2026-05-10',
    class: 'تجوید و قرآءت',
    marks: [
      { subject: 'قرآءتِ حفص', totalMarks: 100, obtainedMarks: 88 },
      { subject: 'مخارج الحروف', totalMarks: 50, obtainedMarks: 45 },
      { subject: 'قواعد التجوید', totalMarks: 50, obtainedMarks: 41 }
    ],
    totalObtained: 174,
    totalMarks: 200,
    percentage: 87.0,
    grade: 'جید جداً (Very Good)',
    rank: 2,
    meritPosition: 'دوسری پوزیشن',
    status: 'Pass'
  }
];

export const INITIAL_TASKS: Task[] = [
  {
    id: 'TSK-001',
    title: 'نیا داخلہ فارم کی تیاری',
    description: 'تعلیمی سال 2026-27 کے لیے نئے داخلہ فارم اور معلوماتی کتابچہ مرتب کریں۔',
    assignedToId: 'TCH-001',
    assignedToName: 'مولانا عبدالرحمٰن',
    dueDate: '2026-07-20',
    status: 'In Progress',
    priority: 'High',
    createdAt: '2026-07-10'
  },
  {
    id: 'TSK-002',
    title: 'فیس ریکارڈ چیکنگ',
    description: 'ماہ جون کی بقایا جات کی فیس کی فہرست مرتب کر کے نوٹس بورڈ پر چسپاں کریں۔',
    assignedToId: 'usr-004',
    assignedToName: 'قاری عثمان',
    dueDate: '2026-07-15',
    status: 'Pending',
    priority: 'Medium',
    createdAt: '2026-07-12'
  },
  {
    id: 'TSK-003',
    title: 'ماہانہ تعلیمی اجلاس',
    description: 'اساتذہ کا ماہانہ تعلیمی جائزہ اور کارکردگی پر بحث کے لیے اجلاس بلائیں۔',
    assignedToId: 'usr-001',
    assignedToName: 'شیخ محمد طیب',
    dueDate: '2026-07-25',
    status: 'Pending',
    priority: 'Low',
    createdAt: '2026-07-12'
  }
];
