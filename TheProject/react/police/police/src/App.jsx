import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { useSelector } from 'react-redux';

// דפי המערכת
import LoginPage from './pages/LoginPage';
import Dashboard from './pages/Dashboard';
import AdminPage from './pages/AdminPage'; 
import AdminCommandCenter from './pages/AdminCommandCenter'; // העמוד המרכזי החדש
import StatisticsPage from './pages/StatisticsPage';
import OfficerPage from './pages/OfficerPage'; 

// הגנות וקבועים
import ProtectedRoute from './components/UI/ProtectedRoute';
import { USER_ROLES } from './config/constants';

const RootRedirect = () => {
  const { role, token } = useSelector((state) => state.auth);
  if (!token) return <Navigate to="/login" replace />;
  
  switch (role) {
    case USER_ROLES.INVESTIGATOR: return <Navigate to="/incidents" replace />;
    case USER_ROLES.OFFICER: return <Navigate to="/officer" replace />;
    case USER_ROLES.ADMIN: return <Navigate to="/admin/command-center" replace />; 
    default: return <Navigate to="/login" replace />;
  }
};

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/" element={<RootRedirect />} />
        
        {/* מרכז הפיקוד המאוחד (מכיל עכשיו גם את החקירות) */}
        <Route path="/admin/command-center" element={
          <ProtectedRoute allowedRoles={[USER_ROLES.ADMIN, USER_ROLES.INVESTIGATOR]}>
            <AdminCommandCenter />
          </ProtectedRoute>
        } />

        {/* קיצור דרך לתיקי חקירה שמפנה למרכז הפיקוד */}
        <Route path="/incidents" element={<Navigate to="/admin/command-center" replace />} />

        {/* שאר הדפים */}
        <Route path="/admin/stats" element={<ProtectedRoute allowedRoles={[USER_ROLES.ADMIN]}><StatisticsPage /></ProtectedRoute>} />
        <Route path="/admin" element={<ProtectedRoute allowedRoles={[USER_ROLES.ADMIN]}><AdminPage /></ProtectedRoute>} />
        <Route path="/officer" element={<ProtectedRoute allowedRoles={[USER_ROLES.OFFICER, USER_ROLES.ADMIN]}><OfficerPage /></ProtectedRoute>} />
        <Route path="/dashboard" element={<ProtectedRoute allowedRoles={[USER_ROLES.ADMIN]}><Dashboard /></ProtectedRoute>} />
        
        <Route path="*" element={<RootRedirect />} />
      </Routes>
    </Router>
  );
}

export default App;