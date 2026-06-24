import { Navigate } from 'react-router-dom';
import { useSelector } from 'react-redux';

const ProtectedRoute = ({ children, allowedRoles }) => {
  const { token, user } = useSelector((state) => state.auth);
  const role = user?.role; // חילוץ התפקיד מתוך אובייקט המשתמש
  
  if (!token) return <Navigate to="/login" replace />;
  if (!role) return <div>טוען...</div>; // הגנה עד שה-State יתעדכן

  if (allowedRoles && !allowedRoles.includes(role)) {
     return <Navigate to="/" replace />;
  }
  return children;
};
export default ProtectedRoute;