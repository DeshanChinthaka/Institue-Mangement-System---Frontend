// [ADDED] src/store/dashboardSlice.ts
// Loads the dashboard summary for the currently authenticated role.
import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import type { DashboardMetrics } from '../api/services';
import { dashboardApi } from '../api/services';
import type { UserRole } from '../types';

interface DashboardState {
  metrics: DashboardMetrics;
  loading: boolean;
  error: string | null;
}

const initialState: DashboardState = {
  metrics: {},
  loading: false,
  error: null,
};

// [ADDED] Calls the matching endpoint in ReportController.java.
export const fetchDashboard = createAsyncThunk<DashboardMetrics, UserRole>(
  'dashboard/fetchDashboard',
  async (role) => {
    switch (role) {
      case 'institute':
        return dashboardApi.institute();
      case 'teacher':
        return dashboardApi.teacher();
      case 'student':
        return dashboardApi.student();
      case 'parent':
        return dashboardApi.parent();
      default: {
        const exhaustiveCheck: never = role;
        throw new Error(`Unsupported dashboard role: ${exhaustiveCheck}`);
      }
    }
  }
);

const dashboardSlice = createSlice({
  name: 'dashboard',
  initialState,
  reducers: {
    // [ADDED] Clear stale role metrics when a different user signs in.
    clearDashboard: (state) => {
      state.metrics = {};
      state.loading = false;
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchDashboard.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchDashboard.fulfilled, (state, action) => {
        state.loading = false;
        state.metrics = action.payload;
      })
      .addCase(fetchDashboard.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message ?? 'Unable to load dashboard';
      });
  },
});

export const { clearDashboard } = dashboardSlice.actions;
export default dashboardSlice.reducer;
