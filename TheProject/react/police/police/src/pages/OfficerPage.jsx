 import React, { useState } from 'react';
import { useSelector } from 'react-redux';
import Sidebar from '../components/layout/Sidebar';
import { useGetAllOfficersQuery, useUpdateShiftMutation } from '../features/officers/officerApi';
import AddIncidentModal from '../features/incidents/AddIncidentModal';

const OfficerPage = () => {
  const { user } = useSelector((state) => state.auth);
  const [isModalOpen, setIsModalOpen] = useState(false);
  
  const { data: officers = [], isLoading } = useGetAllOfficersQuery();
  const [updateShift, { isLoading: isUpdating }] = useUpdateShiftMutation();

  const me = officers.find(o => String(o.badgeNumber) === String(user?.badgeNumber));
  const currentStatus = me ? (me.isOnShift ?? me.onShift ?? me.is_on_shift) : false;

  const handleToggleShift = async () => {
    if (!me) return;
    try {
      await updateShift({ badgeNumber: me.badgeNumber, isOnShift: !currentStatus }).unwrap();
    } catch (err) { console.error(err); }
  };

  if (isLoading) return <div style={styles.loading}>טוען...</div>;

  return (
    <div style={styles.container}>
      <Sidebar />
      <main style={styles.main}>
        <div style={styles.terminal}>
          <h1 style={styles.title}>מסוף שוטר בשטח</h1>
          <hr style={styles.hr}/>
          
          <div style={styles.details}>
            <p><strong>👤 שם:</strong> {me?.name || user?.name || 'לא נמצא'}</p>
            <p><strong>🆔 מספר אישי:</strong> {me?.badgeNumber || user?.badgeNumber || 'לא נמצא'}</p>
          </div>

          <div style={{...styles.statusBox, borderColor: currentStatus ? '#64ffda' : '#ff4d4d'}}>
            <h2 style={{color: currentStatus ? '#64ffda' : '#ff4d4d', marginBottom: '15px'}}>
              סטטוס: {currentStatus ? 'במשמרת' : 'לא במשמרת'}
            </h2>
            <button 
              style={{...styles.btn, color: currentStatus ? '#ff4d4d' : '#64ffda', borderColor: currentStatus ? '#ff4d4d' : '#64ffda'}}
              onClick={handleToggleShift}
              disabled={isUpdating}
            >
              {isUpdating ? 'מעדכן...' : currentStatus ? 'דווח יציאה' : 'דווח כניסה'}
            </button>
          </div>

          <button 
            style={styles.incidentBtn}
            onClick={() => setIsModalOpen(true)}
          >
            ⚠️ דווח אירוע חדש
          </button>
        </div>
      </main>

      {/* הוספנו כאן את ה-isOnShift למודל */}
      <AddIncidentModal 
        isOpen={isModalOpen} 
        onClose={() => setIsModalOpen(false)} 
        officerName={me?.name} 
        isOnShift={currentStatus}
      />
    </div>
  );
};

const styles = {
  container: { display: 'flex', height: '100vh', backgroundColor: '#0a192f', direction: 'rtl' },
  main: { flex: 1, display: 'flex', justifyContent: 'center', alignItems: 'center' },
  terminal: { width: '400px', padding: '30px', background: 'rgba(17, 34, 64, 0.9)', borderRadius: '15px', textAlign: 'center', border: '1px solid #112240' },
  title: { color: '#64ffda', marginBottom: '10px' },
  hr: { borderColor: 'rgba(100, 255, 218, 0.2)', margin: '20px 0' },
  details: { textAlign: 'right', color: '#ccd6f6', marginBottom: '20px' },
  statusBox: { border: '2px solid', padding: '20px', borderRadius: '10px' },
  btn: { width: '100%', padding: '10px', background: 'transparent', border: '1px solid', borderRadius: '4px', cursor: 'pointer', fontWeight: 'bold' },
  incidentBtn: { width: '100%', marginTop: '20px', padding: '12px', background: '#64ffda', color: '#0a192f', border: 'none', borderRadius: '4px', fontWeight: 'bold', cursor: 'pointer' },
  loading: { height: '100vh', display: 'flex', justifyContent: 'center', alignItems: 'center', background: '#0a192f', color: '#64ffda' }
};

export default OfficerPage;