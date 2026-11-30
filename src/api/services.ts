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
import { request, download, AuthPayload } from './client';
import type {
  AttendanceRecord, Exam, ExamResult, FeeInvoice, Announcement, StudyMaterial,
  StaffMember, GradingScaleItem, AcademicYearConfig, SmsTemplate, AuditLogItem, ClassSession, ChatMessage,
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
  attendanceRate: number;
  feesDue: number;
  nextExam: string;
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
  studentQrPass: () => request<Record<string, unknown>>('/student/qr'),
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
  // NOTE: backend currently returns today's sessions only; see "Backend changes".
  teacher: () => request<ClassSession[]>('/teacher/schedule'),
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
};

// [ADDED] ---------- Dashboard API ----------
// These paths match ReportController.java in the supplied backend.
export interface DashboardMetrics {
  totalEnrolledStudents?: number;
  activeStaff?: number;
  totalRevenueCollected?: number;
  pendingRevenue?: number;
  avgAttendance?: number | string;
  classesToday?: number;
  marksPending?: string;
  unreadMessages?: number;
  attendanceRate?: number;
  nextExam?: string;
  newNotes?: number;
  latestResult?: string;
  children?: ChildSummary[];
  selectedChild?: ChildSummary | null;
}

export const dashboardApi = {
  institute: () => request<DashboardMetrics>('/admin/dashboard'),
  teacher: () => request<DashboardMetrics>('/teacher/dashboard'),
  student: () => request<DashboardMetrics>('/student/dashboard'),
  parent: () => request<DashboardMetrics>('/parent/dashboard'),
};

// [ADDED] ---------- Class Chat API ----------
// Backend ChatController expects the numeric database class ID in the URL.
// Do not pass demo channel IDs such as "chan-1" unless they map to a real class ID.
export const chatApi = {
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