// import React from 'react';
// import { useAppSelector } from './store';
// import { DashboardLayout } from './components/layout/DashboardLayout';
// import { LoginView } from './views/auth/LoginView';

// export const App: React.FC = () => {
//   const { isAuthenticated } = useAppSelector((state) => state.auth);

//   if (!isAuthenticated) {
//     return <LoginView />;
//   }

//   return <DashboardLayout />;
// };

// export default App;




// [MODIFIED] src/App.tsx
import React, { useEffect } from 'react';
import { useAppDispatch, useAppSelector } from './store';
import { DashboardLayout } from './components/layout/DashboardLayout';
import { LoginView } from './views/auth/LoginView';
// [ADDED]
import { restoreSession, sessionExpired } from './store/authSlice';
import { loadRoleData } from './store/loadRoleData';
import { setUnauthorizedHandler } from './api/client';

export const App: React.FC = () => {
  const dispatch = useAppDispatch();
  // [CHANGED] also read `initialized` and the user id
  const { isAuthenticated, initialized, currentUser } = useAppSelector((state) => state.auth);

  // [ADDED] on first load: wire the 401 handler and try to restore the session from the refresh cookie
  useEffect(() => {
    setUnauthorizedHandler(() => dispatch(sessionExpired()));
    dispatch(restoreSession());
  }, [dispatch]);

  // [ADDED] once signed in, fetch the data for this user's role
  useEffect(() => {
    if (isAuthenticated) dispatch(loadRoleData());
  }, [dispatch, isAuthenticated, currentUser.id]);

  // [ADDED] avoid flashing the login page while the session is being restored
  if (!initialized) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-900 text-slate-300 text-sm">
        Loading…
      </div>
    );
  }

  if (!isAuthenticated) {
    return <LoginView />;
  }

  return <DashboardLayout />;
};

export default App;
