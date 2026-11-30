// [NEW FILE] src/store/loadRoleData.ts
// After login, load the data each role needs. Dispatched from App.tsx.
import { createAsyncThunk } from '@reduxjs/toolkit';
import type { RootState } from './index';
import { parentApi } from '../api/services';
import { fetchAnnouncements } from './announcementsSlice';
import { fetchStudentAttendance, fetchChildAttendance } from './attendanceSlice';
import { fetchTeacherExams, fetchStudentResults, fetchChildResults } from './examsSlice';
import { fetchParentInvoices, fetchAdminInvoices } from './feesSlice';
import { fetchTeacherSchedule } from './scheduleSlice';
import { fetchTeacherMaterials, fetchStudentMaterials } from './materialsSlice';
import { fetchInstituteData } from './instituteSlice';
import { loadNotifications } from './notificationsSlice'; // [ADDED]
import { fetchDashboard } from './dashboardSlice'; // [ADDED] role-specific dashboard data

export const loadRoleData = createAsyncThunk<void, void, { state: RootState }>(
  'app/loadRoleData',
  async (_, { dispatch, getState }) => {
    const role = getState().auth.currentUser.role;
    dispatch(fetchAnnouncements());
    dispatch(loadNotifications()); // [ADDED] feeds the bell icon
    dispatch(fetchDashboard(role)); // [ADDED] load metrics from ReportController

    switch (role) {
      case 'institute':
        dispatch(fetchAdminInvoices());
        dispatch(fetchInstituteData());
        break;
      case 'teacher':
        dispatch(fetchTeacherSchedule());
        dispatch(fetchTeacherExams());
        dispatch(fetchTeacherMaterials());
        break;
      case 'student':
        dispatch(fetchStudentAttendance());
        dispatch(fetchStudentResults());
        dispatch(fetchStudentMaterials());
        break;
      case 'parent': {
        dispatch(fetchParentInvoices());
        const children = await parentApi.children().catch(() => []);
        if (children.length) {
          const child = children[0]; // first linked child; extend with a child selector later
          dispatch(fetchChildAttendance(child.numericId));
          dispatch(fetchChildResults(child.numericId));
        }
        break;
      }
    }
  }
);
