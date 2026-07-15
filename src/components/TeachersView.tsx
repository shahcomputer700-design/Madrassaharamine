import React, { useState } from 'react';
import { 
  Search, 
  Plus, 
  Printer, 
  Trash2, 
  Edit, 
  ClipboardList, 
  DollarSign, 
  Briefcase, 
  Calendar,
  Save
} from 'lucide-react';
import { Teacher, Task } from '../types';

interface TeachersViewProps {
  teachers: Teacher[];
  tasks: Task[];
  onAddTeacher: () => void;
  onEditTeacher: (teacher: Teacher) => void;
  onDeleteTeacher: (id: string) => void;
  onAddTask: (task: Task) => void;
  onOpenPDF: (type: 'TeacherProfile', data: { teacher: Teacher }) => void;
  lang: 'en' | 'ur';
}

export default function TeachersView({
  teachers,
  tasks,
  onAddTeacher,
  onEditTeacher,
  onDeleteTeacher,
  onAddTask,
  onOpenPDF,
  lang
}: TeachersViewProps) {
  const isRtl = lang === 'ur';

  // State
  const [searchTerm, setSearchTerm] = useState('');
  const [showTaskModal, setShowTaskModal] = useState(false);
  const [selectedTeacher, setSelectedTeacher] = useState<Teacher | null>(null);

  // New Task Fields
  const [taskTitle, setTaskTitle] = useState('');
  const [taskDesc, setTaskDesc] = useState('');
  const [taskPriority, setTaskPriority] = useState<'High' | 'Medium' | 'Low'>('Medium');
  const [taskDueDate, setTaskDueDate] = useState('');

  // Filters
  const filteredTeachers = teachers.filter((t) => {
    return (
      t.nameEnglish.toLowerCase().includes(searchTerm.toLowerCase()) ||
      t.nameUrdu.includes(searchTerm) ||
      t.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
      t.designation.includes(searchTerm)
    );
  });

  const handleOpenTaskModal = (teacher: Teacher) => {
    setSelectedTeacher(teacher);
    setTaskTitle('');
    setTaskDesc('');
    setTaskPriority('Medium');
    setTaskDueDate(new Date().toISOString().split('T')[0]);
    setShowTaskModal(true);
  };

  const handleAddTaskSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedTeacher || !taskTitle.trim()) return;

    const newTask: Task = {
      id: `TSK-${Date.now()}`,
      title: taskTitle,
      description: taskDesc,
      assignedToId: selectedTeacher.id,
      assignedToName: selectedTeacher.nameUrdu,
      dueDate: taskDueDate,
      status: 'Pending',
      priority: taskPriority,
      createdAt: new Date().toISOString().split('T')[0]
    };

    onAddTask(newTask);
    setShowTaskModal(false);
  };

  return (
    <div className="space-y-6 animate-slide-in">
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-center bg-white dark:bg-slate-900 p-6 rounded-3xl border shadow-sm gap-4">
        <div className={`${isRtl ? 'text-right' : 'text-left'}`}>
          <h2 className={`text-xl font-bold text-primary dark:text-gold ${isRtl ? 'font-urdu' : ''}`}>
            {isRtl ? 'اساتذہ کے کوائف اور سرگرمیاں' : 'Teachers Directory & Workloads'}
          </h2>
          <p className="text-xs text-slate-500">
            {isRtl ? 'اساتذہ کی نئی رجسٹریشن کریں، تنخواہ تفویض کریں، اور دفتری کام سپرد کریں' : 'Register teachers, allocate salaries, and delegate administrative tasks.'}
          </p>
        </div>

        <button
          onClick={onAddTeacher}
          className="px-4 py-2 bg-primary hover:bg-emerald-800 text-white text-xs font-bold rounded-xl shadow-md transition flex items-center space-x-2 rtl:space-x-reverse cursor-pointer border border-emerald-950/20"
        >
          <Plus className="w-4 h-4" />
          <span>{isRtl ? 'استاد کی رجسٹریشن' : 'Register Teacher'}</span>
        </button>
      </div>

      {/* Search */}
      <div className="glass-panel p-4 rounded-2xl flex shadow-sm">
        <div className="relative w-full">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder={isRtl ? 'استاد کا نام، عہدہ یا اسناد سے تلاش کریں...' : 'Search teachers by name, designation, status...'}
            className={`w-full pl-10 pr-4 py-2.5 border rounded-xl bg-white dark:bg-slate-800 dark:border-slate-700 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-primary ${isRtl ? 'text-right' : 'text-left'}`}
          />
        </div>
      </div>

      {/* Teachers Grid layout */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {filteredTeachers.map((teacher) => {
          // Count active tasks for this teacher
          const activeTasksCount = tasks.filter(t => t.assignedToId === teacher.id && t.status !== 'Completed').length;

          return (
            <div key={teacher.id} className="glass-card p-6 rounded-3xl border shadow-sm relative overflow-hidden flex flex-col justify-between group">
              <div className="absolute -right-8 -top-8 w-24 h-24 bg-primary/5 rounded-full" />
              
              {/* Profile Head */}
              <div className="flex items-start justify-between">
                <div className="flex items-center space-x-3 rtl:space-x-reverse">
                  {teacher.photoUrl ? (
                    <img 
                      src={teacher.photoUrl} 
                      alt={teacher.nameEnglish} 
                      className="w-12 h-12 rounded-full object-cover border-2 border-gold shadow-sm"
                    />
                  ) : (
                    <div className="w-12 h-12 rounded-full bg-primary/10 border-2 border-gold flex items-center justify-center font-bold text-primary dark:text-gold text-lg">
                      {teacher.nameEnglish.charAt(0)}
                    </div>
                  )}
                  <div>
                    <h3 className="text-md font-bold text-slate-800 dark:text-white font-urdu">{teacher.nameUrdu}</h3>
                    <p className="text-xs text-slate-400 font-mono">{teacher.nameEnglish}</p>
                    <span className="inline-block mt-1 px-2 py-0.5 text-[9px] bg-primary/10 text-primary rounded-full font-urdu">
                      {teacher.designation}
                    </span>
                  </div>
                </div>

                <span className={`px-2 py-0.5 rounded-full text-[9px] font-bold font-mono ${teacher.status === 'Active' ? 'bg-emerald-100 text-emerald-800' : 'bg-red-100 text-red-800'}`}>
                  {teacher.status}
                </span>
              </div>

              {/* Stats Block */}
              <div className="grid grid-cols-3 gap-2 my-4 p-3 bg-slate-50 dark:bg-slate-800/50 rounded-2xl text-center text-xs">
                <div>
                  <p className="text-[9px] text-slate-400 font-bold uppercase">{isRtl ? 'کلاس انچارج' : 'Class Incharge'}</p>
                  <p className="font-bold text-slate-700 dark:text-slate-200 font-urdu truncate mt-1">{teacher.classTeacherOf || 'None'}</p>
                </div>
                <div>
                  <p className="text-[9px] text-slate-400 font-bold uppercase">{isRtl ? 'ماہانہ تنخواہ' : 'Salary (PKR)'}</p>
                  <p className="font-bold text-slate-700 dark:text-slate-200 mt-1 font-mono">Rs. {teacher.salary}</p>
                </div>
                <div>
                  <p className="text-[9px] text-slate-400 font-bold uppercase">{isRtl ? 'فعال ذمہ داریاں' : 'Active Tasks'}</p>
                  <p className="font-bold text-slate-700 dark:text-slate-200 mt-1 font-mono">{activeTasksCount}</p>
                </div>
              </div>

              {/* Bio List */}
              <div className="text-xs text-slate-500 space-y-1.5 mb-4 font-urdu">
                <p>والد کا نام: <span className="font-bold text-slate-700 dark:text-slate-300">{teacher.fatherNameUrdu || 'عدم دستیاب'} <span className="font-mono text-[10px] font-normal text-slate-400">({teacher.fatherNameEnglish || 'N/A'})</span></span></p>
                <p>اسناد: <span className="font-semibold text-slate-700 dark:text-slate-300">{teacher.qualification}</span></p>
                <p>رابطہ نمبر: <span className="font-mono text-slate-700 dark:text-slate-300">{teacher.contactNo}</span></p>
                <div className="flex items-center gap-2 mt-1">
                  <span>ڈیجیٹل دستخط:</span>
                  {teacher.signature ? (
                    <div className="inline-block border border-dashed rounded bg-white px-2 py-0.5">
                      <img src={teacher.signature} alt="Sign" className="max-h-6 object-contain inline" />
                    </div>
                  ) : (
                    <span className="text-red-500 font-bold text-[10px]">غیر مہیّا</span>
                  )}
                </div>
              </div>

              {/* Operational Actions */}
              <div className="flex justify-between items-center pt-4 border-t border-dashed border-slate-200">
                <div className="flex items-center space-x-1 rtl:space-x-reverse">
                  <button
                    onClick={() => onOpenPDF('TeacherProfile', { teacher })}
                    className="p-1.5 hover:bg-slate-100 rounded-lg text-slate-500 hover:text-primary transition cursor-pointer"
                    title="Print Profile Sheet"
                  >
                    <Printer className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => onEditTeacher(teacher)}
                    className="p-1.5 hover:bg-slate-100 rounded-lg text-slate-500 hover:text-yellow-600 transition cursor-pointer"
                    title="Edit Teacher"
                  >
                    <Edit className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => onDeleteTeacher(teacher.id)}
                    className="p-1.5 hover:bg-slate-100 rounded-lg text-slate-500 hover:text-red-600 transition cursor-pointer"
                    title="Delete Teacher"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>

                <button
                  onClick={() => handleOpenTaskModal(teacher)}
                  className="px-3 py-1.5 bg-gold/10 hover:bg-gold/20 text-gold text-[10px] font-bold rounded-lg transition-all flex items-center space-x-1 rtl:space-x-reverse cursor-pointer border border-gold/20"
                >
                  <ClipboardList className="w-3.5 h-3.5" />
                  <span>{isRtl ? 'کام تفویض کریں' : 'Assign Task'}</span>
                </button>
              </div>

            </div>
          );
        })}
      </div>

      {/* Task Assignment Modal */}
      {showTaskModal && selectedTeacher && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm overflow-y-auto no-print">
          <div className="bg-white dark:bg-slate-900 rounded-3xl w-full max-w-md shadow-2xl border flex flex-col p-6 animate-slide-in">
            <div className="flex justify-between items-center pb-4 border-b">
              <h3 className="text-md font-bold text-primary font-urdu">
                {isRtl ? 'دفتری ذمہ داری تفویض کریں' : 'Assign Official Task'}
              </h3>
              <span className="text-[10px] font-bold text-gold font-urdu">مدرس: {selectedTeacher.nameUrdu}</span>
            </div>

            <form onSubmit={handleAddTaskSubmit} className="space-y-4 mt-4">
              <div>
                <label className="block text-xs font-semibold text-slate-500 mb-1">
                  {isRtl ? 'کام کا عنوان' : 'Task Title'}
                </label>
                <input
                  type="text"
                  required
                  value={taskTitle}
                  onChange={(e) => setTaskTitle(e.target.value)}
                  placeholder={isRtl ? 'مثلاً: مڈ ٹرم پیپر کی تیاری' : 'e.g. Prepare Question Papers'}
                  className="w-full px-3 py-2 border rounded-xl bg-white dark:bg-slate-800 dark:border-slate-700 dark:text-white text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-500 mb-1">
                  {isRtl ? 'تفصیل کام' : 'Task Description'}
                </label>
                <textarea
                  required
                  value={taskDesc}
                  onChange={(e) => setTaskDesc(e.target.value)}
                  rows={3}
                  className="w-full px-3 py-2 border rounded-xl bg-white dark:bg-slate-800 dark:border-slate-700 dark:text-white text-sm"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-500 mb-1">
                    {isRtl ? 'ترجیح (Priority)' : 'Priority'}
                  </label>
                  <select
                    value={taskPriority}
                    onChange={(e) => setTaskPriority(e.target.value as any)}
                    className="w-full px-3 py-2 border rounded-xl bg-white dark:bg-slate-800 dark:border-slate-700 dark:text-white text-sm"
                  >
                    <option value="High">High / فوری ضرورت</option>
                    <option value="Medium">Medium / درمیانی حد</option>
                    <option value="Low">Low / عام نوعیت</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-500 mb-1">
                    {isRtl ? 'آخری تاریخ' : 'Due Date'}
                  </label>
                  <input
                    type="date"
                    required
                    value={taskDueDate}
                    onChange={(e) => setTaskDueDate(e.target.value)}
                    className="w-full px-3 py-2 border rounded-xl bg-white dark:bg-slate-800 dark:border-slate-700 dark:text-white text-sm"
                  />
                </div>
              </div>

              <div className="flex justify-end space-x-3 rtl:space-x-reverse pt-4 border-t">
                <button
                  type="button"
                  onClick={() => setShowTaskModal(false)}
                  className="px-4 py-2 text-xs font-semibold border rounded-xl hover:bg-slate-50 dark:text-white transition cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-primary hover:bg-emerald-800 text-white text-xs font-bold rounded-xl transition flex items-center space-x-1 cursor-pointer"
                >
                  <Save className="w-3.5 h-3.5" />
                  <span>{isRtl ? 'تفویض کریں' : 'Assign'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
