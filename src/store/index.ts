import { combineReducers, configureStore, UnknownAction } from '@reduxjs/toolkit';
import { TypedUseSelectorHook, useDispatch, useSelector } from 'react-redux';
import authReducer, { logout, sessionExpired } from './authSlice';
import attendanceReducer from './attendanceSlice';
import examsReducer from './examsSlice';
import scheduleReducer from './scheduleSlice';
import feesReducer from './feesSlice';
import announcementsReducer from './announcementsSlice';
import chatReducer from './chatSlice';
import materialsReducer from './materialsSlice';
import instituteReducer from './instituteSlice';
import notificationsReducer from './notificationsSlice'; // [ADDED]
import dashboardReducer from './dashboardSlice'; // [ADDED]

const appReducer = combineReducers({
  auth: authReducer,
  attendance: attendanceReducer,
  exams: examsReducer,
  schedule: scheduleReducer,
  fees: feesReducer,
  announcements: announcementsReducer,
  chat: chatReducer,
  materials: materialsReducer,
  institute: instituteReducer,
  notifications: notificationsReducer, // [ADDED]
  dashboard: dashboardReducer, // [ADDED]
});

// [ADDED] On sign-out (or an expired session) every slice except auth goes back to its empty state,
// so the next person who signs in on this browser never sees the previous user's data.
const rootReducer = (state: ReturnType<typeof appReducer> | undefined, action: UnknownAction) => {
  if (state && (logout.fulfilled.match(action) || sessionExpired.match(action))) {
    return appReducer({ auth: state.auth } as ReturnType<typeof appReducer>, action);
  }
  return appReducer(state, action);
};

export const store = configureStore({
  reducer: rootReducer,
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;

export const useAppDispatch: () => AppDispatch = useDispatch;
export const useAppSelector: TypedUseSelectorHook<RootState> = useSelector;
