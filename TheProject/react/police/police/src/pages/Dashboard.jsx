 import React, { useState, useEffect } from 'react';
import Sidebar from '../components/layout/Sidebar';
import MapComponent from '../components/Map/MapComponent';
import { 
  useGetIncidentsQuery, 
  useGetPatrolCarsQuery, 
  useUpdateIncidentStatusMutation, 
  useDispatchPendingMutation 
} from '../features/incidents/incidentsAPI';
import EvidenceUploader from '../features/evidence/EvidenceUploader';
import { useUpdateCarStatusMutation } from '../features/patrolCars/patrolCarsAPI';

const Dashboard = () => {
  const { data: incidents = [], refetch } = useGetIncidentsQuery(undefined, { pollingInterval: 3000 });
  const { data: patrolCars = [] } = useGetPatrolCarsQuery(undefined, { pollingInterval: 3000 });
  
  const [updateStatus] = useUpdateIncidentStatusMutation();
  const [updateCarStatus] = useUpdateCarStatusMutation();
  const [dispatchPending] = useDispatchPendingMutation(); // הוספנו את הפונקציה לשיבוץ
  
  const [focusCoords, setFocusCoords] = useState(null);
  const [selectedIncident, setSelectedIncident] = useState(null);

  const activeIncidents = incidents.filter(inc => inc.status !== 'CLOSED');

  // --- הוספת השיבוץ האוטומטי בלי למחוק כלום ---
  useEffect(() => {
    const hasOpen = incidents.some(inc => inc.status === 'OPEN');
    const hasAvailable = patrolCars.some(car => car.status === 'AVAILABLE');
    if (hasOpen && hasAvailable) {
      dispatchPending();
    }
  }, [incidents, patrolCars, dispatchPending]);
  // --------------------------------------------

  const handleCloseIncident = async (inc) => {
    try {
      await updateStatus({ createdAt: inc.createdAt, status: 'CLOSED' }).unwrap();
      if (inc.patrolCar && inc.patrolCar.id) {
        await updateCarStatus({ id: inc.patrolCar.id, status: 'AVAILABLE' }).unwrap();
      }
      const carNum = inc.patrolCar ? inc.patrolCar.carNumber : "לא ידועה";
      alert(`✅ האירוע #${inc.id} נסגר בהצלחה! ניידת ${carNum} שוחררה לפעילות.`);
      await refetch();
      setSelectedIncident(null);
      setFocusCoords(null);
    } catch (err) {
      console.error("שגיאה בסגירת אירוע:", err);
      alert("❌ שגיאה בסגירת האירוע. בדקי את החיבור לשרת.");
    }
  };

  const handleIncidentClick = (inc) => {
    setSelectedIncident(inc);
    setFocusCoords([inc.latitude, inc.longitude]);
  };

  return (
    <div style={styles.dashboardGrid}>
      <Sidebar />
      <main style={styles.mainContent}>
        <div style={{ flex: selectedIncident ? '0.6' : '1', transition: 'flex 0.3s ease' }}>
          <div style={styles.headerOverlay}>
            <h2 style={{ margin: 0, color: '#64ffda', fontSize: '18px' }}>מרכז פיקוד מבצעי</h2>
            <small style={{ color: '#8892b0' }}>אירועים פעילים: {activeIncidents.length}</small>
          </div>

          <div style={styles.rightPanel}>
            {activeIncidents.map(inc => (
              <div 
                key={inc.id} 
                onClick={() => handleIncidentClick(inc)}
                style={{
                  ...styles.incidentCard,
                  borderRight: `4px solid ${selectedIncident?.id === inc.id ? '#64ffda' : (inc.priority >= 4 ? '#ff4d4d' : '#ffc107')}`,
                  background: selectedIncident?.id === inc.id ? 'rgba(100, 255, 218, 0.1)' : 'rgba(255,255,255,0.03)'
                }}
              >
                <div style={{ fontWeight: 'bold', color: '#ccd6f6' }}>{inc.type}</div>
                <div style={{ fontSize: '11px', color: '#8892b0' }}>{inc.address}</div>
              </div>
            ))}
          </div>

          <MapComponent 
            patrolCars={patrolCars} 
            incidents={activeIncidents} 
            focusCoords={focusCoords}
            onIncidentSelect={handleIncidentClick}
          />
        </div>

        {selectedIncident && (
          <div style={styles.evidenceBottomPanel}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <h3 style={{ color: '#00f2fe', margin: 0 }}>תיק #{selectedIncident.id} | {selectedIncident.type}</h3>
              <div style={{ display: 'flex', gap: '10px' }}>
                <button onClick={() => handleCloseIncident(selectedIncident)} style={styles.closeBtn}>✅ סגור אירוע</button>
                <button onClick={() => setSelectedIncident(null)} style={styles.cancelBtn}>✕ סגור תצוגה</button>
              </div>
            </div>
            <div style={{ height: '180px', overflowY: 'auto', marginTop: '10px' }}>
              <EvidenceUploader incident={selectedIncident} />
            </div>
          </div>
        )}
      </main>
    </div>
  );
};

const styles = {
  dashboardGrid: { display: 'grid', gridTemplateColumns: '250px 1fr', height: '100vh', backgroundColor: '#0a192f', direction: 'rtl' },
  mainContent: { position: 'relative', overflow: 'hidden', display: 'flex', flexDirection: 'column' },
  headerOverlay: { position: 'absolute', top: 20, left: 20, zIndex: 1000, background: 'rgba(10, 25, 47, 0.9)', padding: '15px', borderRadius: '8px', border: '1px solid #64ffda' },
  rightPanel: { position: 'absolute', top: 20, right: 20, zIndex: 1000, width: '240px', maxHeight: '50vh', background: 'rgba(10, 25, 47, 0.9)', padding: '15px', borderRadius: '12px', border: '1px solid rgba(100, 255, 218, 0.2)', overflowY: 'auto' },
  incidentCard: { padding: '10px', marginBottom: '8px', cursor: 'pointer', borderRadius: '4px', textAlign: 'right' },
  evidenceBottomPanel: { flex: '0.4', background: '#0a192f', borderTop: '2px solid #00f2fe', padding: '20px', zIndex: 1005, boxShadow: '0 -5px 25px rgba(0,0,0,0.6)' },
  closeBtn: { background: '#64ffda', color: '#0a192f', border: 'none', padding: '8px 15px', borderRadius: '4px', cursor: 'pointer', fontWeight: 'bold' },
  cancelBtn: { background: 'transparent', border: '1px solid #ff4d4d', color: '#ff4d4d', padding: '8px 15px', borderRadius: '4px', cursor: 'pointer' }
};

export default Dashboard;