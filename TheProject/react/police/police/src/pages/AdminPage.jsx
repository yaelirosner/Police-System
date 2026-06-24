import React, { useState, useMemo } from 'react';
import { useSelector } from 'react-redux';
import Sidebar from '../components/layout/Sidebar';
import { useGetAllOfficersQuery, useUpdateShiftMutation } from '../features/officers/officerApi';
import { useGetPatrolCarsQuery } from '../features/patrolCars/patrolCarsAPI';
import AddOfficerModal from '../features/officers/AddOfficerModal';
import AddPatrolCarModal from '../features/patrolCars/AddPatrolCarModal';
import PatrolCarsTable from '../features/patrolCars/PatrolCarsTable';

const AdminPage = () => {
  const [activeTab, setActiveTab] = useState('officers');
  const [isOfficerModalOpen, setOfficerModalOpen] = useState(false);
  const [isCarModalOpen, setCarModalOpen] = useState(false);
  
  const currentUser = useSelector((state) => state.auth?.user);
  
  // הגדרת רענון אוטומטי (Refetch) כשנכנסים לדף
  const { data: officers = [], isLoading: officersLoading } = useGetAllOfficersQuery();
  const { data: cars = [], isLoading: carsLoading } = useGetPatrolCarsQuery();
  const [updateShift] = useUpdateShiftMutation();

  // --- תיקון הלוגיקה של הסטטיסטיקה הדינמית ---
  const dynamicStats = useMemo(() => {
    if (activeTab === 'officers') {
      return [
        { title: "סה'כ סגל", value: officers.length, color: "#8892b0" },
        { 
          title: "במשמרת פעילה", 
          // בדיקה כפולה של isOnShift (לוודא התאמה ל-Backend)
          value: officers.filter(o => o.isOnShift === true || o.onShift === true).length, 
          color: "#64ffda", 
          pulse: true 
        },
        { 
          title: "חוקרים פעילים", 
          value: officers.filter(o => o.role === 'INVESTIGATOR' && (o.isOnShift || o.onShift)).length, 
          color: "#ffcc00" 
        }
      ];
    } else {
      return [
        { title: "סה'כ ניידות", value: cars.length, color: "#8892b0" },
        { 
          title: "ניידות זמינות", 
          // לוודא שהסטטוס ב-API הוא אכן 'AVAILABLE' באותיות גדולות
          value: cars.filter(c => c.status === 'AVAILABLE').length, 
          color: "#39ff14", 
          pulse: true 
        },
        { 
          title: "במשימה מבצעית", 
          // תיקון חשוב: בטבלה שלך הסטטוס הוא 'IN_MISSION' ולא 'ON_MISSION'
          value: cars.filter(c => c.status === 'IN_MISSION' || c.status === 'ON_MISSION').length, 
          color: "#00f2ff" 
        }
      ];
    }
  }, [activeTab, officers, cars]);

  const filteredOfficers = useMemo(() => {
    return officers.filter(off => off.badgeNumber !== currentUser?.badgeNumber);
  }, [officers, currentUser]);

  const handleStatusToggle = async (badgeNumber, currentStatus) => {
    try {
      await updateShift({ badgeNumber, isOnShift: !currentStatus }).unwrap();
    } catch (err) {
      console.error("Update error:", err);
    }
  };

  return (
    <div style={styles.adminContainer}>
      <Sidebar />
      <main style={styles.mainContent}>
        <header style={styles.header}>
          <div>
            <h1 style={styles.title}>COMMAND CENTER</h1>
            <p style={styles.subtitle}>
              {activeTab === 'officers' ? 'ניהול כוח אדם וסגל' : 'ניהול צי רכב וניידות'}
            </p>
          </div>
          
          <div style={{ display: 'flex', gap: '15px' }}>
            {activeTab === 'officers' ? (
              <button className="neon-button" onClick={() => setOfficerModalOpen(true)} style={styles.addBtn}>
                + הוסף איש סגל
              </button>
            ) : (
              <button className="neon-button" onClick={() => setCarModalOpen(true)} style={{...styles.addBtn, borderColor: '#00f2ff', color: '#00f2ff'}}>
                + הוסף ניידת
              </button>
            )}
          </div>
        </header>

        {/* המלבנים שמתעדכנים אוטומטית בזכות ה-useMemo שתלוי ב-officers ו-cars */}
        <div style={styles.statsRow}>
          {dynamicStats.map((stat, i) => (
            <StatCard key={i} {...stat} />
          ))}
        </div>

        <div style={styles.tabsContainer}>
          <button 
            style={{...styles.tab, borderBottom: activeTab === 'officers' ? '2px solid #64ffda' : 'none', color: activeTab === 'officers' ? '#64ffda' : '#8892b0'}}
            onClick={() => setActiveTab('officers')}
          >
            ניהול כוח אדם
          </button>
          <button 
            style={{...styles.tab, borderBottom: activeTab === 'cars' ? '2px solid #64ffda' : 'none', color: activeTab === 'cars' ? '#64ffda' : '#8892b0'}}
            onClick={() => setActiveTab('cars')}
          >
            ניהול צי ניידות
          </button>
        </div>

        <div className="glass-panel" style={styles.tableWrapper}>
          {activeTab === 'officers' ? (
            <>
              <div style={styles.tableHeader}>
                <h3 style={{margin: 0, color: '#64ffda'}}>רשימת אנשי סגל</h3>
              </div>
              {officersLoading ? (
                <div style={{color: '#64ffda', padding: '20px'}}>סורק נתונים...</div>
              ) : (
                <table style={styles.table}>
                  <thead>
                    <tr style={styles.headerRow}>
                      <th style={styles.th}>שם מלא</th>
                      <th style={styles.th}>מספר אישי</th>
                      <th style={styles.th}>תפקיד</th>
                      <th style={styles.th}>סטטוס</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredOfficers.map((off) => {
                      const isActive = off.isOnShift || off.onShift;
                      return (
                        <tr key={off.badgeNumber}>
                          <td style={styles.td}>{off.name}</td>
                          <td style={{ ...styles.td, color: '#8892b0', fontFamily: 'monospace' }}>#{off.badgeNumber}</td>
                          <td style={styles.td}>
                            <span style={{ 
                              ...styles.roleTag, 
                              color: off.role === 'INVESTIGATOR' ? '#ffcc00' : '#64ffda',
                              borderColor: off.role === 'INVESTIGATOR' ? '#ffcc00' : '#64ffda',
                            }}>{off.role}</span>
                          </td>
                          <td style={styles.td}>
                            <button 
                              onClick={() => handleStatusToggle(off.badgeNumber, isActive)}
                              style={{
                                ...styles.statusBtn,
                                color: isActive ? '#64ffda' : '#ff4d4d',
                                borderColor: isActive ? '#64ffda' : '#ff4d4d'
                              }}
                            >
                              {isActive ? 'ACTIVE' : 'OFF DUTY'}
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              )}
            </>
          ) : (
            <PatrolCarsTable />
          )}
        </div>

        <AddOfficerModal isOpen={isOfficerModalOpen} onClose={() => setOfficerModalOpen(false)} />
        <AddPatrolCarModal isOpen={isCarModalOpen} onClose={() => setCarModalOpen(false)} />
      </main>
    </div>
  );
};

const StatCard = ({ title, value, color, pulse }) => (
  <div style={{ ...styles.statCard, borderTop: `4px solid ${color}` }}>
    <span style={styles.statTitle}>{title}</span>
    <div style={{display: 'flex', alignItems: 'center', gap: '15px'}}>
        <span style={{ ...styles.statValue, color: 'white' }}>{value}</span>
        {pulse && <div className="pulse-dot" style={{width: '10px', height: '10px', borderRadius: '50%', backgroundColor: color}}></div>}
    </div>
  </div>
);

 

const styles = {
  adminContainer: { display: 'grid', gridTemplateColumns: '260px 1fr', height: '100vh', backgroundColor: '#020c1b', direction: 'rtl' },
  mainContent: { padding: '40px', overflowY: 'auto', background: 'radial-gradient(circle at top right, #0a192f 0%, #020c1b 100%)' },
  header: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '30px', borderBottom: '1px solid rgba(100, 255, 218, 0.1)', paddingBottom: '20px' },
  title: { color: '#ccd6f6', margin: 0, fontSize: '2.5rem', letterSpacing: '2px', fontWeight: '800' },
  subtitle: { color: '#8892b0', fontSize: '1rem', marginTop: '5px' },
  addBtn: { padding: '10px 20px', background: 'rgba(100, 255, 218, 0.05)', color: '#64ffda', border: '1px solid #64ffda', cursor: 'pointer', fontSize: '0.85rem', fontWeight: 'bold' },
  statsRow: { display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '25px', marginBottom: '40px' },
  statCard: { background: 'rgba(17, 34, 64, 0.7)', padding: '20px', borderRadius: '4px', display: 'flex', flexDirection: 'column' },
  statTitle: { color: '#64ffda', fontSize: '0.75rem', marginBottom: '10px', textTransform: 'uppercase' },
  statValue: { fontSize: '2.2rem', fontWeight: 'bold' },
  tabsContainer: { display: 'flex', gap: '30px', marginBottom: '25px', borderBottom: '1px solid rgba(255,255,255,0.05)' },
  tab: { background: 'none', border: 'none', padding: '10px 5px', cursor: 'pointer', fontSize: '1rem', fontWeight: 'bold', transition: '0.3s' },
  tableWrapper: { background: 'rgba(17, 34, 64, 0.4)', borderRadius: '4px', border: '1px solid rgba(100, 255, 218, 0.1)', overflow: 'hidden' },
  tableHeader: { padding: '15px 20px', background: 'rgba(100, 255, 218, 0.03)' },
  table: { width: '100%', textAlign: 'right', borderCollapse: 'collapse' },
  headerRow: { color: '#8892b0', fontSize: '0.8rem' },
  th: { padding: '15px 20px' },
  td: { padding: '15px 20px', borderBottom: '1px solid rgba(100, 255, 218, 0.05)', color: '#ccd6f6' },
  roleTag: { padding: '3px 10px', borderRadius: '2px', border: '1px solid', fontSize: '0.7rem' },
  statusBtn: { padding: '5px 12px', borderRadius: '2px', border: '1px solid', cursor: 'pointer', fontSize: '0.75rem', background: 'transparent' }
};

export default AdminPage;