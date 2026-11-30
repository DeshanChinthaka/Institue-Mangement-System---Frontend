// import { createSlice, PayloadAction } from '@reduxjs/toolkit';
// import { ClassSession } from '../types';

// const INITIAL_SCHEDULE: ClassSession[] = [
//   {
//     id: 'cls-1',
//     title: 'Advanced Quantum Mechanics',
//     subject: 'Physics',
//     teacherName: 'Prof. Sarah Jenkins',
//     teacherId: 'teach-1',
//     batch: 'Batch Alpha (2026)',
//     dayOfWeek: 'Monday',
//     startTime: '09:00 AM',
//     endTime: '10:30 AM',
//     room: 'Hall B-201',
//     status: 'Completed',
//     color: 'border-l-indigo-600 bg-indigo-50/60 text-indigo-900'
//   },
//   {
//     id: 'cls-2',
//     title: 'Integral & Vector Calculus',
//     subject: 'Pure Mathematics',
//     teacherName: 'Dr. Alistair Vance',
//     teacherId: 'inst-1',
//     batch: 'Batch Alpha (2026)',
//     dayOfWeek: 'Monday',
//     startTime: '11:00 AM',
//     endTime: '12:30 PM',
//     room: 'Hall A-102',
//     status: 'Completed',
//     color: 'border-l-blue-600 bg-blue-50/60 text-blue-900'
//   },
//   {
//     id: 'cls-3',
//     title: 'Organic Chemistry Lab & Synthesis',
//     subject: 'Chemistry',
//     teacherName: 'Dr. Helen Brooks',
//     teacherId: 'teach-2',
//     batch: 'Batch Alpha (2026)',
//     dayOfWeek: 'Tuesday',
//     startTime: '09:30 AM',
//     endTime: '11:30 AM',
//     room: 'Science Lab 3',
//     status: 'Live',
//     color: 'border-l-emerald-600 bg-emerald-50/60 text-emerald-900'
//   },
//   {
//     id: 'cls-4',
//     title: 'Algorithms & Computational Logic',
//     subject: 'Computer Science',
//     teacherName: 'Eng. Dev Ray',
//     teacherId: 'teach-3',
//     batch: 'Batch Alpha (2026)',
//     dayOfWeek: 'Wednesday',
//     startTime: '10:00 AM',
//     endTime: '11:30 AM',
//     room: 'CS Lab 1',
//     status: 'Upcoming',
//     color: 'border-l-purple-600 bg-purple-50/60 text-purple-900'
//   },
//   {
//     id: 'cls-5',
//     title: 'Electromagnetism & Wave Optics',
//     subject: 'Physics',
//     teacherName: 'Prof. Sarah Jenkins',
//     teacherId: 'teach-1',
//     batch: 'Batch Alpha (2026)',
//     dayOfWeek: 'Thursday',
//     startTime: '09:00 AM',
//     endTime: '10:30 AM',
//     room: 'Hall B-201',
//     status: 'Upcoming',
//     color: 'border-l-indigo-600 bg-indigo-50/60 text-indigo-900'
//   },
//   {
//     id: 'cls-6',
//     title: 'Linear Algebra & Matrices',
//     subject: 'Pure Mathematics',
//     teacherName: 'Dr. Alistair Vance',
//     teacherId: 'inst-1',
//     batch: 'Batch Alpha (2026)',
//     dayOfWeek: 'Friday',
//     startTime: '02:00 PM',
//     endTime: '03:30 PM',
//     room: 'Hall A-102',
//     status: 'Upcoming',
//     color: 'border-l-blue-600 bg-blue-50/60 text-blue-900'
//   }
// ];

// interface ScheduleState {
//   sessions: ClassSession[];
//   selectedDay: string;
// }

// const initialState: ScheduleState = {
//   sessions: INITIAL_SCHEDULE,
//   selectedDay: 'All'
// };

// export const scheduleSlice = createSlice({
//   name: 'schedule',
//   initialState,
//   reducers: {
//     addSession: (state, action: PayloadAction<Omit<ClassSession, 'id'>>) => {
//       state.sessions.push({
//         ...action.payload,
//         id: `cls-${Date.now()}`
//       });
//     },
//     setSelectedDay: (state, action: PayloadAction<string>) => {
//       state.selectedDay = action.payload;
//     }
//   }
// });

// export const { addSession, setSelectedDay } = scheduleSlice.actions;
// export default scheduleSlice.reducer;





import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import { ClassSession, ClassInfo } from '../types';
import { scheduleApi, classApi } from '../api/services';

// [CHANGED] The made-up timetable (INITIAL_SCHEDULE) was removed. The list starts empty and is filled
// from the weekly timetable in the database (class_schedules), so a failed request no longer shows fake classes.

interface ScheduleState {
  sessions: ClassSession[];
  selectedDay: string;
  teacherClasses: ClassInfo[]; // [ADDED] the teacher's own classes, for the "Add slot" / "Create exam" / chat forms
  loading: boolean; // [ADDED]
  error: string | null; // [ADDED]
}

const initialState: ScheduleState = {
  sessions: [],
  selectedDay: 'All',
  teacherClasses: [],
  loading: false,
  error: null,
};

// API thunks
export const fetchTeacherSchedule = createAsyncThunk('schedule/fetchTeacher', () => scheduleApi.teacher());
// [ADDED]
export const fetchStudentSchedule = createAsyncThunk('schedule/fetchStudent', () => scheduleApi.student());
export const fetchChildSchedule = createAsyncThunk('schedule/fetchChild', (childId: string | number) =>
  scheduleApi.child(childId)
);
export const fetchTeacherClasses = createAsyncThunk('schedule/fetchTeacherClasses', () => classApi.teacherClasses());
export const addScheduleSlotApi = createAsyncThunk(
  'schedule/addSlot',
  (slot: Parameters<typeof scheduleApi.addSlot>[0]) => scheduleApi.addSlot(slot)
);
export const removeScheduleSlotApi = createAsyncThunk('schedule/removeSlot', async (slotId: string) => {
  await scheduleApi.removeSlot(slotId);
  return slotId;
});

const DAY_ORDER = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
// "02:30 PM" -> minutes since midnight, so slots can be kept in timetable order
const toMinutes = (t: string) => {
  const m = /^(\d{1,2}):(\d{2})\s*(AM|PM)?$/i.exec(t.trim());
  if (!m) return 0;
  let h = Number(m[1]) % 12;
  if (m[3]?.toUpperCase() === 'PM') h += 12;
  if (!m[3] && Number(m[1]) === 12) h = 12;
  return h * 60 + Number(m[2]);
};
const sortSlots = (list: ClassSession[]) =>
  list.sort(
    (a, b) =>
      DAY_ORDER.indexOf(a.dayOfWeek) - DAY_ORDER.indexOf(b.dayOfWeek) || toMinutes(a.startTime) - toMinutes(b.startTime)
  );

export const scheduleSlice = createSlice({
  name: 'schedule',
  initialState,
  reducers: {
    setSelectedDay: (state, action: PayloadAction<string>) => {
      state.selectedDay = action.payload;
    },
  },
  extraReducers: (builder) => {
    // the three "load timetable" thunks share the same handling
    for (const thunk of [fetchTeacherSchedule, fetchStudentSchedule, fetchChildSchedule]) {
      builder.addCase(thunk.pending, (state) => {
        state.loading = true;
        state.error = null;
      });
      builder.addCase(thunk.fulfilled, (state, action) => {
        state.loading = false;
        state.sessions = action.payload;
      });
      builder.addCase(thunk.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message ?? 'Could not load the timetable';
      });
    }
    builder.addCase(fetchTeacherClasses.fulfilled, (state, action) => {
      state.teacherClasses = action.payload;
    });
    builder.addCase(addScheduleSlotApi.fulfilled, (state, action) => {
      state.sessions.push(action.payload);
      sortSlots(state.sessions);
    });
    builder.addCase(removeScheduleSlotApi.fulfilled, (state, action) => {
      state.sessions = state.sessions.filter((s) => s.id !== action.payload);
    });
  },
});

// [CHANGED] addSession (local only) was removed: use addScheduleSlotApi
export const { setSelectedDay } = scheduleSlice.actions;
export default scheduleSlice.reducer;
