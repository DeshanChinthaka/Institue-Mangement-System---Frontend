// [NEW FILE] src/store/notificationsSlice.ts
// Notifications for the bell icon in the header.
// - Server notifications (attendance / fee alerts for parents) come from GET /notifications.
// - Announcements have no "read" flag on the server, so the ids you have read are remembered
//   in localStorage per user, which keeps them read after a page refresh.
import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import type { RootState } from './index';
import { notificationApi, NotificationItem } from '../api/services';

interface NotificationsState {
  items: NotificationItem[];
  readAnnouncementIds: string[];
}

const initialState: NotificationsState = { items: [], readAnnouncementIds: [] };

const storageKey = (userId: string) => `readAnnouncements:${userId}`;
const readStored = (userId: string): string[] => {
  try {
    return JSON.parse(localStorage.getItem(storageKey(userId)) ?? '[]') as string[];
  } catch {
    return [];
  }
};

export const loadNotifications = createAsyncThunk<
  { items: NotificationItem[]; readIds: string[] },
  void,
  { state: RootState }
>('notifications/load', async (_, { getState }) => {
  const userId = getState().auth.currentUser.id;
  const items = await notificationApi.list().catch(() => [] as NotificationItem[]);
  return { items, readIds: readStored(userId) };
});

// PUT /notifications/read-all + remember every current announcement as read
export const markAllRead = createAsyncThunk<string[], void, { state: RootState }>(
  'notifications/markAllRead',
  async (_, { getState }) => {
    const state = getState();
    const userId = state.auth.currentUser.id;
    await notificationApi.readAll();
    const merged = Array.from(
      new Set([...readStored(userId), ...state.announcements.announcements.map((a) => a.id)])
    );
    try {
      localStorage.setItem(storageKey(userId), JSON.stringify(merged));
    } catch {
      /* storage unavailable: the read state just won't survive a refresh */
    }
    return merged;
  }
);

const notificationsSlice = createSlice({
  name: 'notifications',
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(loadNotifications.fulfilled, (state, action) => {
        state.items = action.payload.items;
        state.readAnnouncementIds = action.payload.readIds;
      })
      .addCase(markAllRead.fulfilled, (state, action) => {
        state.items = state.items.map((n) => ({ ...n, status: 'READ' }));
        state.readAnnouncementIds = action.payload;
      });
  },
});

export default notificationsSlice.reducer;
