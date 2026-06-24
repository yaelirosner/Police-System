import React from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { logout } from '../../features/auth/authSlice';

const Sidebar = () => {
  // חילוץ המשתמש מה-State בצורה בטוחה
  const { user } = useSelector((state) => state.auth);
  const role = user?.role;
  const userName = user?.name || 'משתמש';
  
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = () => {
    dispatch(logout());
    navigate('/login');
  };

  const isActive = (path) => location.pathname === path;

  // הגדרת תפריטים דינמית לפי תפקיד
  const getLinks = () => {
    if (role === 'ADMIN') return [
      { path: '/dashboard', label: '🛰️ מפת מבצעים' },
      { path: '/incidents', label: '📂 תיקי חקירה' },
      { path: '/admin', label: '👥 ניהול כוח אדם' },
      { path: '/admin/stats', label: '📈 סטטיסטיקה BI' }
    ];
    
    if (role === 'INVESTIGATOR') return [
      { path: '/incidents', label: '📂 תיקי חקירה' }
    ];
    
    if (role === 'OFFICER') return [
      { path: '/officer', label: '📡 מסוף שוטר' }
    ];
    
    return [];
  };

  return (
    <aside style={sidebarStyles.sidebar}>
      <div style={sidebarStyles.logoArea}>
        <h2 style={{ color: '#64ffda', margin: 0, fontSize: '20px' }}>POLICE HQ</h2>
        <small style={{ color: '#8892b0' }}>{userName} | {role}</small>
      </div>

      <nav style={sidebarStyles.nav}>
        {getLinks().map((link) => (
          <Link 
            key={link.path} 
            to={link.path} 
            style={{
              ...sidebarStyles.link, 
              ...(isActive(link.path) ? sidebarStyles.activeLink : {})
            }}
          >
            {link.label}
          </Link>
        ))}
      </nav>

      <div style={sidebarStyles.footer}>
        <div style={sidebarStyles.status}>
          <span style={sidebarStyles.pulse}></span>
          <span style={{ fontSize: '12px', color: '#64ffda' }}>SYSTEM ONLINE</span>
        </div>
        <button onClick={handleLogout} style={sidebarStyles.logoutBtn}>
          🚪 יציאה מאובטחת
        </button>
      </div>
    </aside>
  );
};

const sidebarStyles = {
  sidebar: { width: '250px', height: '100vh', display: 'flex', flexDirection: 'column', padding: '20px', backgroundColor: '#0A192F', borderLeft: '1px solid rgba(100,255,218,0.1)', boxSizing: 'border-box' },
  logoArea: { padding: '20px', textAlign: 'center', marginBottom: '20px', background: 'rgba(255,255,255,0.02)', borderRadius: '8px' },
  nav: { display: 'flex', flexDirection: 'column', gap: '8px' },
  link: { color: '#ccd6f6', textDecoration: 'none', padding: '12px', borderRadius: '6px', fontSize: '14px', textAlign: 'right', transition: '0.3s', display: 'block' },
  activeLink: { background: 'rgba(100, 255, 218, 0.1)', color: '#64ffda', borderRight: '3px solid #64ffda' },
  footer: { marginTop: 'auto' },
  status: { display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', marginBottom: '15px' },
  pulse: { width: '8px', height: '8px', backgroundColor: '#64ffda', borderRadius: '50%', boxShadow: '0 0 8px #64ffda' },
  logoutBtn: { width: '100%', padding: '10px', background: 'transparent', border: '1px solid #ff4d4d', color: '#ff4d4d', borderRadius: '6px', cursor: 'pointer', fontWeight: 'bold' }
};

export default Sidebar;