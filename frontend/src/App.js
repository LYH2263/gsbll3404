import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import ToastContainer from './components/ToastContainer';
import Login from './pages/Login';
import Register from './pages/Register';
import Layout from './components/Layout';
import CounselorSchedule from './pages/counselor/Schedule';
import CounselorShiftChange from './pages/counselor/ShiftChange';
import CounselorMore from './pages/counselor/More';
import CounselorHistory from './pages/counselor/History';
import CollegeDutyStatus from './pages/college/DutyStatus';
import CollegeMore from './pages/college/More';
import AdminDutyStatus from './pages/admin/DutyStatus';
import AdminAssistShift from './pages/admin/AssistShift';
import AdminCalendar from './pages/admin/Calendar';
import AdminDutyTable from './pages/admin/DutyTable';
import AdminMembers from './pages/admin/Members';
import AdminMore from './pages/admin/More';
import AdminShiftHistory from './pages/admin/ShiftHistory';
import RoleSwitch from './pages/common/RoleSwitch';

function PrivateRoute({ children }) {
  const token = localStorage.getItem('token');
  return token ? children : <Navigate to="/login" replace />;
}

function App() {
  return (
    <BrowserRouter>
      <ToastContainer />
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/" element={<PrivateRoute><Layout /></PrivateRoute>}>
          {/* Counselor routes */}
          <Route path="counselor/schedule" element={<CounselorSchedule />} />
          <Route path="counselor/shift-change" element={<CounselorShiftChange />} />
          <Route path="counselor/more" element={<CounselorMore />} />
          <Route path="counselor/history" element={<CounselorHistory />} />
          {/* College routes */}
          <Route path="college/duty-status" element={<CollegeDutyStatus />} />
          <Route path="college/more" element={<CollegeMore />} />
          {/* Admin routes */}
          <Route path="admin/duty-status" element={<AdminDutyStatus />} />
          <Route path="admin/assist-shift" element={<AdminAssistShift />} />
          <Route path="admin/calendar" element={<AdminCalendar />} />
          <Route path="admin/duty-table" element={<AdminDutyTable />} />
          <Route path="admin/members" element={<AdminMembers />} />
          <Route path="admin/more" element={<AdminMore />} />
          <Route path="admin/shift-history" element={<AdminShiftHistory />} />
          {/* Common */}
          <Route path="role-switch" element={<RoleSwitch />} />
          <Route index element={<DefaultRedirect />} />
        </Route>
        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

function DefaultRedirect() {
  const userStr = localStorage.getItem('user');
  if (!userStr) return <Navigate to="/login" replace />;
  try {
    const user = JSON.parse(userStr);
    const role = user.currentRole || 'COUNSELOR';
    if (role === 'ADMIN') return <Navigate to="/admin/duty-status" replace />;
    if (role === 'COLLEGE') return <Navigate to="/college/duty-status" replace />;
    return <Navigate to="/counselor/schedule" replace />;
  } catch {
    return <Navigate to="/login" replace />;
  }
}

export default App;
