import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import MainLayout from './components/layout/MainLayout';
import Login from './pages/auth/Login';
import Signup from './pages/auth/Signup';
import Dashboard from './pages/Dashboard';
import EmployeeManagement from './pages/employees/EmployeeManagement';
import DepartmentManagement from './pages/departments/DepartmentManagement';
import ProjectManagement from './pages/projects/ProjectManagement';
import TaskManagement from './pages/tasks/TaskManagement';
import AttendanceManagement from './pages/attendance/AttendanceManagement';
import LeaveManagement from './pages/leave/LeaveManagement';
import Profile from './pages/Profile';

// Role guard component
const RoleGuard = ({ children, allowedRoles }) => {
  const { user } = useAuth();
  if (!user) return <Navigate to="/login" replace />;
  if (allowedRoles && !allowedRoles.includes(user.role)) {
    return <Navigate to="/dashboard" replace />;
  }
  return children;
};


function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/signup" element={<Signup />} />
          
          <Route path="/" element={<MainLayout />}>
            <Route index element={<Navigate to="/dashboard" replace />} />
            <Route path="dashboard" element={<Dashboard />} />
            
            <Route path="employees" element={
              <RoleGuard allowedRoles={['Admin']}>
                <EmployeeManagement />
              </RoleGuard>
            } />
            
            <Route path="departments" element={
              <RoleGuard allowedRoles={['Admin', 'Manager']}>
                <DepartmentManagement />
              </RoleGuard>
            } />
            
            <Route path="projects" element={
              <RoleGuard allowedRoles={['Admin', 'Manager']}>
                <ProjectManagement />
              </RoleGuard>
            } />
            
            <Route path="tasks" element={<TaskManagement />} />
            <Route path="attendance" element={<AttendanceManagement />} />
            <Route path="leave" element={<LeaveManagement />} />
            
            
            <Route path="profile" element={<Profile />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;
