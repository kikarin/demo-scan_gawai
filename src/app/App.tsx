import React, { useEffect, useState } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Sidebar } from './components/Sidebar';
import { Navbar } from './components/Navbar';
import { Login } from './pages/Login';
import { Dashboard } from './pages/Dashboard';
import { Employees } from './pages/Employees';
import { EmployeeDetail } from './pages/EmployeeDetail';
import { Users } from './pages/Users';
import { FaceVerification } from './pages/FaceVerification';
import { Attendance } from './pages/Attendance';
import { Reports } from './pages/Reports';
import { MonthlyReport } from './pages/MonthlyReport';
import { HolidaySettings } from './pages/HolidaySettings';
import { LeaveRequests } from './pages/LeaveRequests';
import { Settings } from './pages/Settings';
import { Notifications } from './pages/Notifications';
import { Profile } from './pages/Profile';

const AUTH_STORAGE_KEY = 'isAuthenticated';

export default function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  useEffect(() => {
    const savedAuthState = localStorage.getItem(AUTH_STORAGE_KEY);
    setIsAuthenticated(savedAuthState === 'true');
  }, []);

  const handleLogin = () => {
    localStorage.setItem(AUTH_STORAGE_KEY, 'true');
    setIsAuthenticated(true);
  };

  const handleLogout = () => {
    localStorage.removeItem(AUTH_STORAGE_KEY);
    setIsAuthenticated(false);
  };

  return (
    <BrowserRouter>
      <Routes>
        <Route
          path="/login"
          element={isAuthenticated ? <Navigate to="/" replace /> : <Login onLogin={handleLogin} />}
        />

        <Route
          path="/*"
          element={
            !isAuthenticated ? (
              <Navigate to="/login" replace />
            ) : (
              <div className="flex h-screen bg-gray-50">
                <Sidebar />

                <div className="flex-1 flex flex-col overflow-hidden">
                  <Navbar onLogout={handleLogout} />

                  <main className="flex-1 overflow-y-auto p-6">
                    <Routes>
                      <Route path="/" element={<Dashboard />} />
                      <Route path="/employees" element={<Employees />} />
                      <Route path="/employees/:employeeId" element={<EmployeeDetail />} />
                      <Route path="/users" element={<Users />} />
                      <Route path="/face-verification" element={<FaceVerification />} />
                      <Route path="/attendance" element={<Attendance />} />
                      <Route path="/reports" element={<Reports />} />
                      <Route path="/monthly-report" element={<MonthlyReport />} />
                      <Route path="/notifications" element={<Notifications />} />
                      <Route path="/profile" element={<Profile />} />
                      <Route path="/holiday-settings" element={<HolidaySettings />} />
                      <Route path="/leave-requests" element={<LeaveRequests />} />
                      <Route path="/settings" element={<Settings />} />
                    </Routes>
                  </main>
                </div>
              </div>
            )
          }
        />
      </Routes>
    </BrowserRouter>
  );
}
