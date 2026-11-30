// // [NEW FILE] src/api/services.ts
// // One function per backend endpoint. Paths are relative to VITE_API_BASE_URL (/api/v1).
// import { request, download, AuthPayload } from './client';
// import type {
//   AttendanceRecord, Exam, ExamResult, FeeInvoice, Announcement, StudyMaterial,
//   StaffMember, GradingScaleItem, AcademicYearConfig, SmsTemplate, AuditLogItem, ClassSession,
// } from '../types';

// // Backend IDs can be prefixed ("ann-5", "ay-1"). Write endpoints expect the number only.
// export const numId = (id: string | number): string => String(id).replace(/\D/g, '');

// export const authApi = {
//   login: (identifier: string, password: string) =>
//     request<AuthPayload>('/auth/login', { method: 'POST', body: { identifier, password } }),
//   logout: () => request<string>('/auth/logout', { method: 'POST', skipAuthRetry: true }),
// };

// export interface ChildSummary {
//   studentId: string;
//   numericId: number;
//   name: string;
//   grade: string;
//   attendanceRate: number;
//   feesDue: number;
//   nextExam: string;
// }

// export const parentApi = {
//   children: () => request<ChildSummary[]>('/parent/children'),
// };

// export const attendanceApi = {
//   studentRecords: () => request<AttendanceRecord[]>('/student/attendance'),
//   childRecords: (childId: string | number) =>
//     request<AttendanceRecord[]>(`/parent/children/${numId(childId)}/attendance`),
//   saveBatch: (sessionId: string | number, records: Partial<AttendanceRecord>[]) =>
//     request<{ updatedCount: number }>(`/teacher/attendance/sessions/${numId(sessionId)}`, {
//       method: 'POST', body: records,
//     }),
//   scanQr: (sessionId: string | number, qrToken: string) =>
//     request<AttendanceRecord>(`/teacher/attendance/sessions/${numId(sessionId)}/scan`, {
//       method: 'POST', body: { qrToken },
//     }),
//   studentQrPass: () => request<Record<string, unknown>>('/student/qr'),
// };

// export const examApi = {
//   teacherExams: () => request<Exam[]>('/teacher/exams'),
//   createExam: (exam: Omit<Exam, 'id'>) =>
//     request<Exam>('/teacher/exams', { method: 'POST', body: exam }),
//   recordMark: (examId: string | number, studentId: string | number, marks: number, feedback = '') =>
//     request<ExamResult>(`/teacher/exams/${numId(examId)}/results`, {
//       method: 'POST', body: { studentId: numId(studentId), marks, feedback },
//     }),
//   studentResults: () => request<ExamResult[]>('/student/results'),
//   childResults: (childId: string | number) =>
//     request<ExamResult[]>(`/parent/children/${numId(childId)}/results`),
//   downloadReportCard: () => download('/student/report-card', 'report-card.pdf'),
// };

// export const feeApi = {
//   parentInvoices: () => request<FeeInvoice[]>('/parent/fees'),
//   adminInvoices: () => request<FeeInvoice[]>('/admin/fees'),
//   pay: (invoiceId: string | number, paymentMethod: string, transactionRef?: string) =>
//     request<FeeInvoice>(`/parent/fees/${numId(invoiceId)}/pay`, {
//       method: 'POST', body: { paymentMethod, transactionRef },
//     }),
//   downloadReceipt: (invoiceId: string | number) =>
//     download(`/parent/fees/${numId(invoiceId)}/receipt`, `receipt-${numId(invoiceId)}.pdf`),
// };

// export const scheduleApi = {
//   // NOTE: backend currently returns today's sessions only; see "Backend changes".
//   teacher: () => request<ClassSession[]>('/teacher/schedule'),
// };

// export const announcementApi = {
//   list: () => request<Announcement[]>('/announcements'),
//   create: (role: 'institute' | 'teacher', a: Partial<Announcement>) =>
//     request<Announcement>(role === 'institute' ? '/admin/announcements' : '/teacher/announcements', {
//       method: 'POST', body: a,
//     }),
// };

// export const materialApi = {
//   teacher: () => request<StudyMaterial[]>('/teacher/materials'),
//   student: () => request<StudyMaterial[]>('/student/materials'),
//   upload: (form: FormData) =>
//     request<StudyMaterial>('/teacher/materials', { method: 'POST', body: form }),
//   remove: (id: string | number) =>
//     request<string>(`/teacher/materials/${numId(id)}`, { method: 'DELETE' }),
// };

// export const instituteApi = {
//   staff: () => request<StaffMember[]>('/admin/staff'),
//   academicYears: () => request<AcademicYearConfig[]>('/admin/settings/academic-year'),
//   gradingScale: () => request<GradingScaleItem[]>('/admin/settings/grading-scale'),
//   smsTemplates: () => request<SmsTemplate[]>('/admin/settings/sms-templates'),
//   auditLogs: () => request<AuditLogItem[]>('/admin/audit-logs'),
// };



// [NEW FILE] src/api/services.ts
// One function per backend endpoint. Paths are relative to VITE_API_BASE_URL (/api/v1).
import { request, download, requestBlob, AuthPayload } from './client'; // [CHANGED] added requestBlob
import type {
  AttendanceRecord, Exam, ExamResult, FeeInvoice, Announcement, StudyMaterial,
  StaffMember, GradingScaleItem, AcademicYearConfig, SmsTemplate, AuditLogItem, ClassSession, ChatMessage,
  ClassInfo, MarkSheetRow, InstituteSettings, StudentQrPass, StudentNote, // [ADDED]
} from '../types';

// Backend IDs can be prefixed ("ann-5", "ay-1"). Write endpoints expect the number only.
export const numId = (id: string | number): string => String(id).replace(/\D/g, '');

export const authApi = {
  login: (identifier: string, password: string) =>
    request<AuthPayload>('/auth/login', { method: 'POST', body: { identifier, password } }),
  logout: () => request<string>('/auth/logout', { method: 'POST', skipAuthRetry: true }),
};

export interface ChildSummary {
  studentId: string;
  numericId: number;
  name: string;
  grade: string;
  attendanceRate: number | null; // [CHANGED] null = nothing marked yet
  feesDue: number;
  nextExam: string | null; // [CHANGED]
  // [ADDED] real values from DashboardService
  nextExamTitle?: string | null;
  nextFeeDueDate?: string | null;
  gpa?: number | null;
  studentCode?: string;
  avatar?: string | null;
}

export const parentApi = {
  children: () => request<ChildSummary[]>('/parent/children'),
};

export const attendanceApi = {
  studentRecords: () => request<AttendanceRecord[]>('/student/attendance'),
  childRecords: (childId: string | number) =>
    request<AttendanceRecord[]>(`/parent/children/${numId(childId)}/attendance`),
  saveBatch: (sessionId: string | number, records: Partial<AttendanceRecord>[]) =>
    request<{ updatedCount: number }>(`/teacher/attendance/sessions/${numId(sessionId)}`, {
      method: 'POST', body: records,
    }),
  scanQr: (sessionId: string | number, qrToken: string) =>
    request<AttendanceRecord>(`/teacher/attendance/sessions/${numId(sessionId)}/scan`, {
      method: 'POST', body: { qrToken },
    }),
  studentQrPass: () => request<StudentQrPass>('/student/qr'), // [CHANGED] typed
  // [ADDED] the scannable QR code as a PNG blob (needs the login token, so it cannot be a plain <img src>)
  studentQrImage: () => requestBlob('/student/qr/image'),
};

export const examApi = {
  teacherExams: () => request<Exam[]>('/teacher/exams'),
  createExam: (exam: Omit<Exam, 'id'>) =>
    request<Exam>('/teacher/exams', { method: 'POST', body: exam }),
  recordMark: (examId: string | number, studentId: string | number, marks: number, feedback = '') =>
    request<ExamResult>(`/teacher/exams/${numId(examId)}/results`, {
      method: 'POST', body: { studentId: numId(studentId), marks, feedback },
    }),
  studentResults: () => request<ExamResult[]>('/student/results'),
  childResults: (childId: string | number) =>
    request<ExamResult[]>(`/parent/children/${numId(childId)}/results`),
  downloadReportCard: () => download('/student/report-card', 'report-card.pdf'),
  // [ADDED]
  teacherResults: () => request<ExamResult[]>('/teacher/exams/results'),
  markSheet: (examId: string | number) => request<MarkSheetRow[]>(`/teacher/exams/${numId(examId)}/marksheet`),
  studentExams: () => request<Exam[]>('/student/exams'),
  childExams: (childId: string | number) => request<Exam[]>(`/parent/children/${numId(childId)}/exams`),
  downloadChildReportCard: (childId: string | number, childName = 'child') =>
    download(`/parent/children/${numId(childId)}/report-card`, `report-card-${childName.replace(/\s+/g, '-')}.pdf`),
};

export const feeApi = {
  parentInvoices: () => request<FeeInvoice[]>('/parent/fees'),
  adminInvoices: () => request<FeeInvoice[]>('/admin/fees'),
  pay: (invoiceId: string | number, paymentMethod: string, transactionRef?: string) =>
    request<FeeInvoice>(`/parent/fees/${numId(invoiceId)}/pay`, {
      method: 'POST', body: { paymentMethod, transactionRef },
    }),
  downloadReceipt: (invoiceId: string | number) =>
    download(`/parent/fees/${numId(invoiceId)}/receipt`, `receipt-${numId(invoiceId)}.pdf`),
};

export const scheduleApi = {
  // [CHANGED] now the weekly timetable (class_schedules) for the teacher's classes
  teacher: () => request<ClassSession[]>('/teacher/schedule'),
  // [ADDED]
  student: () => request<ClassSession[]>('/student/schedule'),
  child: (childId: string | number) => request<ClassSession[]>(`/parent/children/${numId(childId)}/schedule`),
  addSlot: (slot: {
    classId: string;
    title: string;
    dayOfWeek: string;
    startTime: string; // "14:30"
    endTime: string;
    room: string;
  }) => request<ClassSession>('/teacher/schedule', { method: 'POST', body: slot }),
  removeSlot: (slotId: string | number) =>
    request<string>(`/teacher/schedule/${numId(slotId)}`, { method: 'DELETE' }),
};

// [ADDED] the classes the signed in teacher teaches (used by the schedule, exam and chat forms)
export const classApi = {
  teacherClasses: () => request<ClassInfo[]>('/teacher/classes'),
  adminClasses: () => request<ClassInfo[]>('/admin/classes'),
};

export const announcementApi = {
  list: () => request<Announcement[]>('/announcements'),
  // [ADDED] delete / pin need the role because admin and teacher use different URL prefixes
  remove: (role: 'institute' | 'teacher', id: string | number) =>
    request<string>(`${role === 'institute' ? '/admin' : '/teacher'}/announcements/${numId(id)}`, {
      method: 'DELETE',
    }),
  togglePin: (role: 'institute' | 'teacher', id: string | number) =>
    request<Announcement>(`${role === 'institute' ? '/admin' : '/teacher'}/announcements/${numId(id)}/pin`, {
      method: 'PATCH',
    }),
  create: (role: 'institute' | 'teacher', a: Partial<Announcement>) =>
    request<Announcement>(role === 'institute' ? '/admin/announcements' : '/teacher/announcements', {
      method: 'POST', body: a,
    }),
};

export const materialApi = {
  teacher: () => request<StudyMaterial[]>('/teacher/materials'),
  student: () => request<StudyMaterial[]>('/student/materials'),
  upload: (form: FormData) =>
    request<StudyMaterial>('/teacher/materials', { method: 'POST', body: form }),
  remove: (id: string | number) =>
    request<string>(`/teacher/materials/${numId(id)}`, { method: 'DELETE' }),
  // [ADDED] Files are protected by the login token, so a plain <a href> cannot download them.
  // We fetch with the token and save the result; "link" materials just open in a new tab.
  openOrDownload: async (m: StudyMaterial) => {
    const url = m.downloadUrl ?? '';
    if (m.fileType === 'link') {
      window.open(url, '_blank', 'noopener');
      return;
    }
    if (!url.startsWith('/api/v1/files/')) {
      throw new Error('No file is attached to this material');
    }
    const path = url.replace(/^\/api\/v1/, '');
    const dot = path.lastIndexOf('.');
    await download(path, `${m.title}${dot >= 0 ? path.substring(dot) : ''}`);
  },
};

export const instituteApi = {
  staff: () => request<StaffMember[]>('/admin/staff'),
  academicYears: () => request<AcademicYearConfig[]>('/admin/settings/academic-year'),
  gradingScale: () => request<GradingScaleItem[]>('/admin/settings/grading-scale'),
  smsTemplates: () => request<SmsTemplate[]>('/admin/settings/sms-templates'),
  auditLogs: () => request<AuditLogItem[]>('/admin/audit-logs'),
  // [ADDED] write endpoints
  createStaff: (m: Omit<StaffMember, 'id'>) => request<StaffMember>('/admin/staff', { method: 'POST', body: m }),
  updateStaff: (m: StaffMember) => request<StaffMember>(`/admin/staff/${numId(m.id)}`, { method: 'PUT', body: m }),
  createAcademicYear: (ay: Pick<AcademicYearConfig, 'name' | 'currentTerm' | 'startDate' | 'endDate'>) =>
    request<AcademicYearConfig>('/admin/settings/academic-year', { method: 'POST', body: ay }),
  activateAcademicYear: (id: string | number) =>
    request<AcademicYearConfig[]>(`/admin/settings/academic-year/${numId(id)}/activate`, { method: 'PATCH' }),
  updateGrade: (g: GradingScaleItem) =>
    request<GradingScaleItem>(`/admin/settings/grading-scale/${numId(g.id)}`, { method: 'PUT', body: g }),
  updateSmsTemplate: (t: Pick<SmsTemplate, 'id' | 'title' | 'content'>) =>
    request<SmsTemplate>(`/admin/settings/sms-templates/${numId(t.id)}`, {
      method: 'PUT', body: { title: t.title, content: t.content },
    }),
  settings: () => request<InstituteSettings>('/admin/settings/institute'),
  updateSettings: (s: Partial<InstituteSettings>) =>
    request<InstituteSettings>('/admin/settings/institute', { method: 'PUT', body: s }),
};

// [ADDED] ---------- Dashboard API ----------
// These paths match ReportController.java in the supplied backend.
export interface DashboardMetrics {
  totalEnrolledStudents?: number;
  activeStaff?: number;
  totalRevenueCollected?: number;
  pendingRevenue?: number;
  avgAttendance?: number | string | null; // [CHANGED] null = no attendance marked yet
  classesToday?: number;
  marksPending?: string;
  unreadMessages?: number;
  attendanceRate?: number | null; // [CHANGED]
  nextExam?: string;
  newNotes?: number;
  latestResult?: string;
  children?: ChildSummary[];
  selectedChild?: ChildSummary | null;
  // [ADDED] values now computed by DashboardService
  overdueInvoices?: number;
  totalClasses?: number;
  weeklySlots?: number;
  assignedStudents?: number;
  classCount?: number;
  examsCount?: number;
  subjects?: string;
  todaySchedule?: ClassSession[];
  gpa?: number | null;
  enrolledSubjects?: number;
  newMaterials?: number;
  nextExamTitle?: string;
}

export const dashboardApi = {
  institute: () => request<DashboardMetrics>('/admin/dashboard'),
  teacher: () => request<DashboardMetrics>('/teacher/dashboard'),
  student: () => request<DashboardMetrics>('/student/dashboard'),
  parent: () => request<DashboardMetrics>('/parent/dashboard'),
};

// [ADDED] ---------- Class Chat API ----------
export interface ChatChannelDTO {
  id: string; // class id
  name: string;
  type: 'class';
  subject: string;
  batch: string | null;
  teacherName: string;
  memberCount: number;
  lastMessage: string | null;
  lastTime: string | null;
  lastMessageId: string | null;
}
// Backend ChatController expects the numeric database class ID in the URL.
// Do not pass demo channel IDs such as "chan-1" unless they map to a real class ID.
export const chatApi = {
  // [ADDED] the class channels this user can see (teacher: own classes, student: enrolled, parent: child's)
  channels: () => request<ChatChannelDTO[]>('/chat/channels'),
  getMessages: (classId: string | number) =>
    request<ChatMessage[]>(`/classes/${numId(classId)}/chat`),
  sendMessage: (classId: string | number, message: Pick<ChatMessage, 'content'> & { attachmentName?: string }) =>
    request<ChatMessage>(`/classes/${numId(classId)}/chat`, {
      method: 'POST',
      body: message,
    }),
};

// [ADDED] ---------- Manual attendance register ----------
export interface RosterStudent {
  studentId: string;
  name: string;
  rollNumber: string | null;
  grade: string | null;
  avatar: string | null;
  attendanceRate: number | null;
  status: 'Present' | 'Absent' | 'Late' | 'Excused' | null; // null = not saved yet
}
export interface Roster {
  sessionId: string;
  classId: string;
  className: string;
  subject: string;
  batch: string;
  date: string;
  students: RosterStudent[];
}
// Two identical requests at the same moment (React StrictMode runs effects twice in development)
// could create two sessions for one date, so a request already in flight is reused.
const rosterInFlight = new Map<string, Promise<Roster>>();
export const rosterApi = {
  // POST /teacher/attendance/roster -> opens (or creates) that day's session and lists enrolled students
  open: (date: string): Promise<Roster> => {
    const running = rosterInFlight.get(date);
    if (running) return running;
    const p = request<Roster>('/teacher/attendance/roster', { method: 'POST', body: { date } }).finally(
      () => rosterInFlight.delete(date)
    );
    rosterInFlight.set(date, p);
    return p;
  },
};

// [ADDED] ---------- Notifications (bell icon in the header) ----------
export interface NotificationItem {
  id: string;
  type: string;
  title: string;
  body: string;
  channel: string;
  status: string; // SENT | READ
  timestamp: string;
}
export const notificationApi = {
  list: () => request<NotificationItem[]>('/notifications'),
  readAll: () => request<string>('/notifications/read-all', { method: 'PUT' }),
};

// [ADDED] ---------- Student personal notebook ----------
export const notesApi = {
  list: () => request<StudentNote[]>('/student/notes'),
  create: (n: Omit<StudentNote, 'id' | 'date'>) => request<StudentNote>('/student/notes', { method: 'POST', body: n }),
  remove: (id: string | number) => request<string>(`/student/notes/${numId(id)}`, { method: 'DELETE' }),
};
