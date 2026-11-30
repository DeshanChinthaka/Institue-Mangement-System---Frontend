// import { createSlice, PayloadAction } from '@reduxjs/toolkit';
// import { StaffMember, GradingScaleItem, AcademicYearConfig, SmsTemplate, AuditLogItem } from '../types';

// const INITIAL_STAFF: StaffMember[] = [
//   {
//     id: 'staff-1',
//     name: 'Dr. Alistair Vance',
//     role: 'Institute Director & Lead Math Faculty',
//     department: 'Mathematics & Administration',
//     email: 'admin@apex-institute.edu',
//     phone: '+1 (555) 019-2834',
//     status: 'Active',
//     permissions: ['All Access', 'Billing', 'Staff Management', 'Academic Overhaul']
//   },
//   {
//     id: 'staff-2',
//     name: 'Prof. Sarah Jenkins',
//     role: 'Senior Professor of Physics',
//     department: 'Physics',
//     email: 'sarah.jenkins@apex-institute.edu',
//     phone: '+1 (555) 482-9012',
//     status: 'Active',
//     permissions: ['Mark Attendance', 'Create Exams', 'Grade Students', 'Upload Materials']
//   },
//   {
//     id: 'staff-3',
//     name: 'Dr. Helen Brooks',
//     role: 'Head of Chemistry Department',
//     department: 'Chemistry',
//     email: 'helen.brooks@apex-institute.edu',
//     phone: '+1 (555) 391-4491',
//     status: 'Active',
//     permissions: ['Mark Attendance', 'Create Exams', 'Grade Students', 'Upload Materials']
//   },
//   {
//     id: 'staff-4',
//     name: 'Eng. Dev Ray',
//     role: 'Lecturer in Computer Science & AI',
//     department: 'Computing',
//     email: 'dev.ray@apex-institute.edu',
//     phone: '+1 (555) 881-2299',
//     status: 'Active',
//     permissions: ['Mark Attendance', 'Upload Materials', 'Grade Students']
//   },
//   {
//     id: 'staff-5',
//     name: 'Claire Beauchamp',
//     role: 'Registrar & Student Affairs Coordinator',
//     department: 'Administration',
//     email: 'claire.b@apex-institute.edu',
//     phone: '+1 (555) 773-1920',
//     status: 'Active',
//     permissions: ['Student Admissions', 'Fee Collection', 'SMS Broadcasts']
//   }
// ];

// const INITIAL_GRADING_SCALE: GradingScaleItem[] = [
//   { id: 'gr-1', grade: 'A+', minPercentage: 90, maxPercentage: 100, gradePoint: 4.0, description: 'Outstanding Academic Mastery' },
//   { id: 'gr-2', grade: 'A', minPercentage: 80, maxPercentage: 89, gradePoint: 3.7, description: 'Excellent Comprehension' },
//   { id: 'gr-3', grade: 'B+', minPercentage: 75, maxPercentage: 79, gradePoint: 3.3, description: 'Very Good Performance' },
//   { id: 'gr-4', grade: 'B', minPercentage: 70, maxPercentage: 74, gradePoint: 3.0, description: 'Good Understanding' },
//   { id: 'gr-5', grade: 'C', minPercentage: 60, maxPercentage: 69, gradePoint: 2.0, description: 'Satisfactory / Competent' },
//   { id: 'gr-6', grade: 'F', minPercentage: 0, maxPercentage: 59, gradePoint: 0.0, description: 'Unsatisfactory / Needs Retake' }
// ];

// const INITIAL_ACADEMIC_YEARS: AcademicYearConfig[] = [
//   {
//     id: 'ay-2026',
//     name: 'Academic Year 2026 - 2027',
//     startDate: '2026-09-01',
//     endDate: '2027-06-30',
//     currentTerm: 'Term 1 (Fall Session)',
//     isActive: true
//   },
//   {
//     id: 'ay-2025',
//     name: 'Academic Year 2025 - 2026',
//     startDate: '2025-09-01',
//     endDate: '2026-06-30',
//     currentTerm: 'Term 3 (Completed)',
//     isActive: false
//   }
// ];

// const INITIAL_SMS_TEMPLATES: SmsTemplate[] = [
//   {
//     id: 'sms-1',
//     title: 'Daily Student Absence Notification',
//     type: 'Attendance',
//     content: 'Dear {parent_name}, this is to inform you that {student_name} was marked absent from {subject} class on {date}. Please contact the institute if this is in error.',
//     variables: ['{parent_name}', '{student_name}', '{subject}', '{date}'],
//     lastUpdated: '2026-10-10'
//   },
//   {
//     id: 'sms-2',
//     title: 'Term Tuition Fee Due Reminder',
//     type: 'Fee Alert',
//     content: 'Notice from Apex Institute: Tuition fee invoice {invoice_number} for {student_name} of amount Rs. {amount} is due by {due_date}. Please clear via student portal.',
//     variables: ['{invoice_number}', '{student_name}', '{amount}', '{due_date}'],
//     lastUpdated: '2026-10-05'
//   },
//   {
//     id: 'sms-3',
//     title: 'Term Exam Results Publication',
//     type: 'Exam Results',
//     content: 'Congratulations! Official marks for {exam_title} have been published. {student_name} scored {marks}/{total} (Grade: {grade}). View report in portal.',
//     variables: ['{exam_title}', '{student_name}', '{marks}', '{total}', '{grade}'],
//     lastUpdated: '2026-09-28'
//   },
//   {
//     id: 'sms-4',
//     title: 'Emergency Weather / Campus Closure Notice',
//     type: 'General Notice',
//     content: 'Campus Notice: Due to {reason}, all in-person classes on {date} will transition to live interactive online sessions via EduPortal.',
//     variables: ['{reason}', '{date}'],
//     lastUpdated: '2026-09-15'
//   }
// ];

// const INITIAL_AUDIT_LOGS: AuditLogItem[] = [
//   {
//     id: 'log-1',
//     timestamp: '2026-10-22 12:45:10',
//     user: 'Prof. Sarah Jenkins',
//     userRole: 'Teacher',
//     action: 'Marked manual attendance for Batch Alpha (2026) - Quantum Physics',
//     category: 'Academic',
//     ipAddress: '192.168.1.45',
//     status: 'Success'
//   },
//   {
//     id: 'log-2',
//     timestamp: '2026-10-22 11:15:32',
//     user: 'David Morgan',
//     userRole: 'Parent',
//     action: 'Logged into Parent Portal & viewed Term 3 attendance',
//     category: 'Security',
//     ipAddress: '24.108.82.19',
//     status: 'Success'
//   },
//   {
//     id: 'log-3',
//     timestamp: '2026-10-21 16:30:00',
//     user: 'Dr. Alistair Vance',
//     userRole: 'Administrator',
//     action: 'Published Exam datesheet for Mid-Term Quantum Mechanics & Waves',
//     category: 'Academic',
//     ipAddress: '192.168.1.1',
//     status: 'Success'
//   },
//   {
//     id: 'log-4',
//     timestamp: '2026-10-21 14:22:18',
//     user: 'Claire Beauchamp',
//     userRole: 'Registrar',
//     action: 'Generated monthly fee invoices batch #INV-2026-B10',
//     category: 'Billing',
//     ipAddress: '192.168.1.12',
//     status: 'Success'
//   },
//   {
//     id: 'log-5',
//     timestamp: '2026-10-20 09:12:44',
//     user: 'System Bot',
//     userRole: 'System',
//     action: 'Triggered automated SMS batch for overdue tuition fees',
//     category: 'System',
//     ipAddress: '127.0.0.1',
//     status: 'Success'
//   }
// ];

// interface InstituteState {
//   staff: StaffMember[];
//   gradingScale: GradingScaleItem[];
//   academicYears: AcademicYearConfig[];
//   smsTemplates: SmsTemplate[];
//   auditLogs: AuditLogItem[];
//   instituteSettings: {
//     instituteName: string;
//     tagline: string;
//     contactEmail: string;
//     contactPhone: string;
//     address: string;
//     currency: string;
//     timezone: string;
//     enableSmsNotifications: boolean;
//     enableEmailDigests: boolean;
//     defaultGradingSystem: string;
//   };
// }

// const initialState: InstituteState = {
//   staff: INITIAL_STAFF,
//   gradingScale: INITIAL_GRADING_SCALE,
//   academicYears: INITIAL_ACADEMIC_YEARS,
//   smsTemplates: INITIAL_SMS_TEMPLATES,
//   auditLogs: INITIAL_AUDIT_LOGS,
//   instituteSettings: {
//     instituteName: 'Apex Tuition & Science Institute',
//     tagline: 'Empowering Minds Through STEM Excellence',
//     contactEmail: 'contact@apex-institute.edu',
//     contactPhone: '+1 (555) 019-2834',
//     address: '450 Innovation Parkway, Cambridge, MA',
//     currency: 'Sri Lankan Rupee (Rs.)',
//     timezone: 'UTC +05:30 (Sri Lanka Standard Time)',
//     enableSmsNotifications: true,
//     enableEmailDigests: true,
//     defaultGradingSystem: 'Standard 4.0 GPA Scale'
//   }
// };

// export const instituteSlice = createSlice({
//   name: 'institute',
//   initialState,
//   reducers: {
//     updateStaffMember: (state, action: PayloadAction<StaffMember>) => {
//       const idx = state.staff.findIndex(s => s.id === action.payload.id);
//       if (idx >= 0) {
//         state.staff[idx] = action.payload;
//       } else {
//         state.staff.push(action.payload);
//       }
//     },
//     updateGradingScaleItem: (state, action: PayloadAction<GradingScaleItem>) => {
//       const idx = state.gradingScale.findIndex(g => g.id === action.payload.id);
//       if (idx >= 0) {
//         state.gradingScale[idx] = action.payload;
//       }
//     },
//     addAcademicYear: (state, action: PayloadAction<AcademicYearConfig>) => {
//       state.academicYears.push(action.payload);
//     },
//     setActiveAcademicYear: (state, action: PayloadAction<string>) => {
//       state.academicYears.forEach(ay => {
//         ay.isActive = ay.id === action.payload;
//       });
//     },
//     updateSmsTemplate: (state, action: PayloadAction<SmsTemplate>) => {
//       const idx = state.smsTemplates.findIndex(s => s.id === action.payload.id);
//       if (idx >= 0) {
//         state.smsTemplates[idx] = {
//           ...action.payload,
//           lastUpdated: new Date().toISOString().split('T')[0]
//         };
//       }
//     },
//     updateSettings: (state, action: PayloadAction<Partial<InstituteState['instituteSettings']>>) => {
//       state.instituteSettings = {
//         ...state.instituteSettings,
//         ...action.payload
//       };
//     }
//   }
// });

// export const {
//   updateStaffMember,
//   updateGradingScaleItem,
//   addAcademicYear,
//   setActiveAcademicYear,
//   updateSmsTemplate,
//   updateSettings
// } = instituteSlice.actions;
// export default instituteSlice.reducer;





import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import {
  StaffMember, GradingScaleItem, AcademicYearConfig, SmsTemplate, AuditLogItem, InstituteSettings,
} from '../types';
import { instituteApi } from '../api/services';

// [CHANGED] The sample staff, grading scale, academic years, SMS templates and audit logs were removed.
// Everything on the institute pages now comes from (and is saved to) the backend.

interface InstituteState {
  staff: StaffMember[];
  gradingScale: GradingScaleItem[];
  academicYears: AcademicYearConfig[];
  smsTemplates: SmsTemplate[];
  auditLogs: AuditLogItem[];
  instituteSettings: InstituteSettings;
  loading: boolean; // [ADDED]
  error: string | null; // [ADDED] first section that failed to load
}

// [CHANGED] shown only until GET /admin/settings/institute answers
const EMPTY_SETTINGS: InstituteSettings = {
  instituteName: '',
  tagline: '',
  contactEmail: '',
  contactPhone: '',
  address: '',
  currency: 'Sri Lankan Rupee (Rs.)',
  timezone: 'UTC +05:30 (Sri Lanka Standard Time)',
  enableSmsNotifications: true,
  enableEmailDigests: true,
  defaultGradingSystem: 'Standard 4.0 GPA Scale',
};

const initialState: InstituteState = {
  staff: [],
  gradingScale: [],
  academicYears: [],
  smsTemplates: [],
  auditLogs: [],
  instituteSettings: EMPTY_SETTINGS,
  loading: false,
  error: null,
};

// Loads staff, academic years, grading scale, SMS templates, audit logs and settings in parallel.
// [CHANGED] uses allSettled so one failing section no longer leaves every page empty.
export const fetchInstituteData = createAsyncThunk('institute/fetchAll', async () => {
  const [staff, academicYears, gradingScale, smsTemplates, auditLogs, settings] = await Promise.allSettled([
    instituteApi.staff(),
    instituteApi.academicYears(),
    instituteApi.gradingScale(),
    instituteApi.smsTemplates(),
    instituteApi.auditLogs(),
    instituteApi.settings(),
  ]);
  const value = <T,>(r: PromiseSettledResult<T>) => (r.status === 'fulfilled' ? r.value : undefined);
  const firstError = [staff, academicYears, gradingScale, smsTemplates, auditLogs, settings].find(
    (r): r is PromiseRejectedResult => r.status === 'rejected'
  );
  return {
    staff: value(staff),
    academicYears: value(academicYears),
    gradingScale: value(gradingScale),
    smsTemplates: value(smsTemplates),
    auditLogs: value(auditLogs),
    settings: value(settings),
    error: firstError ? String((firstError.reason as Error)?.message ?? firstError.reason) : null,
  };
});

// [ADDED] audit log is refreshed after every change so the Audit Log page shows it straight away
export const fetchAuditLogs = createAsyncThunk('institute/fetchAuditLogs', () => instituteApi.auditLogs());

// [ADDED] write thunks (each one refreshes the audit log afterwards)
export const createStaffApi = createAsyncThunk('institute/createStaff', async (m: Omit<StaffMember, 'id'>, { dispatch }) => {
  const saved = await instituteApi.createStaff(m);
  dispatch(fetchAuditLogs());
  return saved;
});
export const updateStaffApi = createAsyncThunk('institute/updateStaff', async (m: StaffMember, { dispatch }) => {
  const saved = await instituteApi.updateStaff(m);
  dispatch(fetchAuditLogs());
  return saved;
});
export const createAcademicYearApi = createAsyncThunk(
  'institute/createAcademicYear',
  async (ay: Parameters<typeof instituteApi.createAcademicYear>[0], { dispatch }) => {
    const saved = await instituteApi.createAcademicYear(ay);
    dispatch(fetchAuditLogs());
    return saved;
  }
);
export const activateAcademicYearApi = createAsyncThunk(
  'institute/activateAcademicYear',
  async (id: string, { dispatch }) => {
    const all = await instituteApi.activateAcademicYear(id);
    dispatch(fetchAuditLogs());
    return all;
  }
);
export const updateGradeApi = createAsyncThunk('institute/updateGrade', async (g: GradingScaleItem, { dispatch }) => {
  const saved = await instituteApi.updateGrade(g);
  dispatch(fetchAuditLogs());
  return saved;
});
export const updateSmsTemplateApi = createAsyncThunk(
  'institute/updateSmsTemplate',
  async (t: Pick<SmsTemplate, 'id' | 'title' | 'content'>, { dispatch }) => {
    const saved = await instituteApi.updateSmsTemplate(t);
    dispatch(fetchAuditLogs());
    return saved;
  }
);
export const updateSettingsApi = createAsyncThunk(
  'institute/updateSettings',
  async (s: Partial<InstituteSettings>, { dispatch }) => {
    const saved = await instituteApi.updateSettings(s);
    dispatch(fetchAuditLogs());
    return saved;
  }
);

const upsert = <T extends { id: string }>(list: T[], item: T) => {
  const idx = list.findIndex((x) => x.id === item.id);
  if (idx >= 0) list[idx] = item;
  else list.push(item);
};

export const instituteSlice = createSlice({
  name: 'institute',
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder.addCase(fetchInstituteData.pending, (state) => {
      state.loading = true;
    });
    builder.addCase(fetchInstituteData.fulfilled, (state, action) => {
      const p = action.payload;
      state.loading = false;
      state.error = p.error;
      if (p.staff) state.staff = p.staff;
      if (p.academicYears) state.academicYears = p.academicYears;
      if (p.gradingScale) state.gradingScale = p.gradingScale;
      if (p.smsTemplates) state.smsTemplates = p.smsTemplates;
      if (p.auditLogs) state.auditLogs = p.auditLogs;
      if (p.settings) state.instituteSettings = p.settings;
    });
    builder.addCase(fetchInstituteData.rejected, (state, action) => {
      state.loading = false;
      state.error = action.error.message ?? 'Could not load institute data';
    });
    builder.addCase(fetchAuditLogs.fulfilled, (state, action) => {
      state.auditLogs = action.payload;
    });
    builder.addCase(createStaffApi.fulfilled, (state, action) => {
      upsert(state.staff, action.payload);
    });
    builder.addCase(updateStaffApi.fulfilled, (state, action) => {
      upsert(state.staff, action.payload);
    });
    builder.addCase(createAcademicYearApi.fulfilled, (state, action) => {
      state.academicYears.unshift(action.payload);
    });
    builder.addCase(activateAcademicYearApi.fulfilled, (state, action) => {
      state.academicYears = action.payload;
    });
    builder.addCase(updateGradeApi.fulfilled, (state, action) => {
      upsert(state.gradingScale, action.payload);
      state.gradingScale.sort((a, b) => b.minPercentage - a.minPercentage);
    });
    builder.addCase(updateSmsTemplateApi.fulfilled, (state, action) => {
      upsert(state.smsTemplates, action.payload);
    });
    builder.addCase(updateSettingsApi.fulfilled, (state, action) => {
      state.instituteSettings = action.payload;
    });
  },
});

// [CHANGED] the local-only reducers (updateStaffMember, updateGradingScaleItem, addAcademicYear,
// setActiveAcademicYear, updateSmsTemplate, updateSettings) were replaced by the API thunks above.
export default instituteSlice.reducer;
