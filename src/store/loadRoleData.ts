// [NEW FILE] src/store/loadRoleData.ts
// After login, load the data each role needs. Dispatched from App.tsx.
import { createAsyncThunk } from '@reduxjs/toolkit';
import type { RootState } from './index';
import { parentApi } from '../api/services';
import { fetchAnnouncements } from './announcementsSlice';
import { fetchStudentAttendance, fetchChildAttendance } from './attendanceSlice';
import {
  fetchTeacherExams, fetchStudentResults, fetchChildResults,
  fetchTeacherResults, fetchStudentExams, fetchChildExams, // [ADDED]
} from './examsSlice';
import { fetchParentInvoices, fetchAdminInvoices } from './feesSlice';
import {
  fetchTeacherSchedule, fetchStudentSchedule, fetchChildSchedule, fetchTeacherClasses, // [ADDED] student / child / classes
} from './scheduleSlice';
import { fetchTeacherMaterials, fetchStudentMaterials, fetchStudentNotes } from './materialsSlice'; // [ADDED] notes
import { fetchInstituteData } from './instituteSlice';
import { loadNotifications } from './notificationsSlice'; // [ADDED]
import { fetchDashboard } from './dashboardSlice'; // [ADDED] role-specific dashboard data
import { fetchChannels } from './chatSlice'; // [ADDED] chat channels (also feeds the sidebar badge)
import { setSelectedChild } from './authSlice'; // [ADDED]

export const loadRoleData = createAsyncThunk<void, void, { state: RootState }>(
  'app/loadRoleData',
  async (_, { dispatch, getState }) => {
    const role = getState().auth.currentUser.role;
    dispatch(fetchAnnouncements());
    dispatch(loadNotifications()); // [ADDED] feeds the bell icon
    dispatch(fetchDashboard(role)); // [ADDED] load metrics from ReportController
    if (role !== 'institute') dispatch(fetchChannels()); // [ADDED] the institute portal has no chat page

    switch (role) {
      case 'institute':
        dispatch(fetchAdminInvoices());
        dispatch(fetchInstituteData());
        break;
      case 'teacher':
        dispatch(fetchTeacherSchedule());
        dispatch(fetchTeacherExams());
        dispatch(fetchTeacherResults()); // [ADDED] marks shown on each exam card
        dispatch(fetchTeacherMaterials());
        dispatch(fetchTeacherClasses()); // [ADDED] class pickers in the forms
        break;
      case 'student':
        dispatch(fetchStudentAttendance());
        dispatch(fetchStudentResults());
        dispatch(fetchStudentMaterials());
        dispatch(fetchStudentSchedule()); // [ADDED]
        dispatch(fetchStudentExams()); // [ADDED]
        dispatch(fetchStudentNotes()); // [ADDED]
        break;
      case 'parent': {
        dispatch(fetchParentInvoices());
        const children = await parentApi.children().catch(() => []);
        if (children.length) {
          // [CHANGED] use the child already selected (if still linked), otherwise the first linked child
          const selected = getState().auth.selectedChildId;
          const child = children.find((c) => String(c.numericId) === selected) ?? children[0];
          dispatch(setSelectedChild(String(child.numericId)));
          dispatch(fetchChildAttendance(child.numericId));
          dispatch(fetchChildResults(child.numericId));
          dispatch(fetchChildSchedule(child.numericId)); // [ADDED]
          dispatch(fetchChildExams(child.numericId)); // [ADDED]
        }
        break;
      }
    }
  }
);
