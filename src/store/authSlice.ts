// import { createSlice, PayloadAction } from '@reduxjs/toolkit';
// import { User, UserRole } from '../types';

// export const DEMO_USERS: Record<UserRole, User> = {
//   institute: {
//     id: 'inst-1',
//     name: 'Dr. Alistair Vance',
//     email: 'admin@apex-institute.edu',
//     role: 'institute',
//     avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
//     instituteName: 'Apex Tuition & Science Institute',
//     phone: '+1 (555) 019-2834',
//     department: 'Central Administration'
//   },
//   teacher: {
//     id: 'teach-1',
//     name: 'Prof. Sarah Jenkins',
//     email: 'sarah.jenkins@apex-institute.edu',
//     role: 'teacher',
//     avatar: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=150&auto=format&fit=crop&q=80',
//     department: 'Department of Physics & Mathematics',
//     phone: '+1 (555) 482-9012'
//   },
//   student: {
//     id: 'stu-1',
//     name: 'Alex Morgan',
//     email: 'alex.morgan@student.apex.edu',
//     role: 'student',
//     avatar: 'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=150&auto=format&fit=crop&q=80',
//     studentId: 'APEX-2026-4412',
//     grade: 'Grade 12 - Advanced STEM',
//     phone: '+1 (555) 892-1209'
//   },
//   parent: {
//     id: 'par-1',
//     name: 'David Morgan',
//     email: 'david.morgan@globaltech.com',
//     role: 'parent',
//     avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80',
//     parentOf: ['stu-1'],
//     phone: '+1 (555) 902-3318'
//   }
// };

// interface AuthState {
//   currentUser: User;
//   isAuthenticated: boolean;
//   selectedChildId?: string;
//   activeLanguage: string;
// }

// const initialState: AuthState = {
//   currentUser: DEMO_USERS.institute,
//   isAuthenticated: false,
//   selectedChildId: 'stu-1',
//   activeLanguage: 'English'
// };

// export const authSlice = createSlice({
//   name: 'auth',
//   initialState,
//   reducers: {
//     switchRole: (state, action: PayloadAction<UserRole>) => {
//       const role = action.payload;
//       state.currentUser = DEMO_USERS[role];
//       state.isAuthenticated = true;
//     },
//     loginAs: (state, action: PayloadAction<User>) => {
//       state.currentUser = action.payload;
//       state.isAuthenticated = true;
//     },
//     logout: (state) => {
//       state.isAuthenticated = false;
//     },
//     setSelectedChild: (state, action: PayloadAction<string>) => {
//       state.selectedChildId = action.payload;
//     },
//     setLanguage: (state, action: PayloadAction<string>) => {
//       state.activeLanguage = action.payload;
//     }
//   }
// });

// export const { switchRole, loginAs, logout, setSelectedChild, setLanguage } = authSlice.actions;
// export default authSlice.reducer;





// [MODIFIED] src/store/authSlice.ts
// Removed: DEMO_USERS, switchRole, loginAs (mock login).
// Added: login / restoreSession / logout thunks that talk to the Spring Boot API.
import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import { User, UserRole } from '../types';
import { authApi } from '../api/services';
import {
  AuthUserDTO, errorMessage, refreshSession, setAccessToken,
} from '../api/client';

// [ADDED] Backend may return avatar = null; give the UI something to render.
const toUser = (dto: AuthUserDTO): User => ({
  ...dto,
  avatar:
    dto.avatar ||
    `https://ui-avatars.com/api/?background=4f46e5&color=fff&name=${encodeURIComponent(dto.name)}`,
});

const EMPTY_USER: User = { id: '', name: '', email: '', role: 'institute', avatar: '' };

interface AuthState {
  currentUser: User;
  isAuthenticated: boolean;
  selectedChildId?: string;
  activeLanguage: string;
  initialized: boolean;   // [ADDED] false until the first session-restore attempt finishes
  loading: boolean;       // [ADDED] login request in flight
  error: string | null;   // [ADDED] login error message
}

const initialState: AuthState = {
  currentUser: EMPTY_USER, // [CHANGED] was DEMO_USERS.institute
  isAuthenticated: false,
  selectedChildId: undefined, // [CHANGED] was 'stu-1'
  activeLanguage: 'English',
  initialized: false,
  loading: false,
  error: null,
};

// [ADDED] POST /auth/login
export const login = createAsyncThunk<
  User,
  { identifier: string; password: string },
  { rejectValue: string }
>('auth/login', async ({ identifier, password }, { rejectWithValue }) => {
  try {
    const res = await authApi.login(identifier, password);
    setAccessToken(res.accessToken);
    return toUser(res.user);
  } catch (e) {
    return rejectWithValue(errorMessage(e));
  }
});

// [ADDED] POST /auth/refresh using the HttpOnly cookie, so a page reload keeps you signed in
export const restoreSession = createAsyncThunk<User | null>('auth/restore', async () => {
  try {
    const res = await refreshSession();
    return toUser(res.user);
  } catch {
    return null; // no valid cookie -> show login page
  }
});

// [CHANGED] logout is now a thunk (POST /auth/logout). Header.tsx already calls dispatch(logout()),
// so it needs no change.
export const logout = createAsyncThunk('auth/logout', async () => {
  try {
    await authApi.logout();
  } catch {
    /* ignore network errors, we still clear local state */
  }
  setAccessToken(null);
});

export const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    // [ADDED] used when a token refresh fails mid-session
    sessionExpired: (state) => {
      setAccessToken(null);
      state.isAuthenticated = false;
    },
    setSelectedChild: (state, action: PayloadAction<string>) => {
      state.selectedChildId = action.payload;
    },
    setLanguage: (state, action: PayloadAction<string>) => {
      state.activeLanguage = action.payload;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(login.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(login.fulfilled, (state, action) => {
        state.loading = false;
        state.currentUser = action.payload;
        state.isAuthenticated = true;
        state.selectedChildId = action.payload.parentOf?.[0];
      })
      .addCase(login.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload ?? 'Login failed';
      })
      .addCase(restoreSession.fulfilled, (state, action) => {
        state.initialized = true;
        if (action.payload) {
          state.currentUser = action.payload;
          state.isAuthenticated = true;
          state.selectedChildId = action.payload.parentOf?.[0];
        }
      })
      .addCase(restoreSession.rejected, (state) => {
        state.initialized = true;
      })
      .addCase(logout.fulfilled, (state) => {
        state.isAuthenticated = false;
        state.currentUser = EMPTY_USER;
      });
  },
});

export const { sessionExpired, setSelectedChild, setLanguage } = authSlice.actions;
export type { UserRole };
export default authSlice.reducer;
