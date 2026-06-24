 import React, { useState } from 'react';
import Sidebar from '../components/layout/Sidebar';
import MapComponent from '../components/Map/MapComponent';
import StatsDashboard from '../features/incidents/StatsDashboard';
import IncidentDetailsModal from '../features/incidents/IncidentDetailsModal'; 
import { useGetIncidentsQuery, useGetPatrolCarsQuery } from '../features/incidents/incidentsApi';

// קואורדינטות קבועות של מטה הפיקוד (Police HQ) למקרה של חוסר במיקום
const POLICE_HQ_COORDS = [32.0853, 34.7818];

const IncidentsPage = () => {
  const { data: incidents = [], isLoading: loadingInc } = useGetIncidentsQuery();
  const { data: patrolCars = [], isLoading: loadingCars } = useGetPatrolCarsQuery();
  
  const [selectedIncident, setSelectedIncident] = useState(null); 
  const [focusCoords, setFocusCoords] = useState(null); 
  
  const isLoading = loadingInc || loadingCars;

  // הפעלת סירנת שו"ב אמיתית - תדרים עולים ויורדים המדמים ניידת בדרך
  const playCyberSiren = () => {
    try {
      const audioCtx = new (window.AudioContext || window.webkitAudioContext)();
      const oscillator = audioCtx.createOscillator();
      const gainNode = audioCtx.createGain();
      
      oscillator.type = 'sawtooth'; 
      gainNode.gain.setValueAtTime(0.03, audioCtx.currentTime);
      
      const now = audioCtx.currentTime;
      
      oscillator.frequency.setValueAtTime(500, now);
      oscillator.frequency.linearRampToValueAtTime(1100, now + 0.2);
      oscillator.frequency.linearRampToValueAtTime(500, now + 0.4);
      oscillator.frequency.linearRampToValueAtTime(1100, now + 0.6);
      oscillator.frequency.linearRampToValueAtTime(300, now + 0.8);
      
      gainNode.gain.exponentialRampToValueAtTime(0.0001, now + 0.8);
      
      oscillator.connect(gainNode);
      gainNode.connect(audioCtx.destination);
      
      oscillator.start(now);
      oscillator.stop(now + 0.8);
    } catch (e) {
      console.error("Audio Context error:", e);
    }
  };

  const handleSelectIncident = (inc) => {
    playCyberSiren();
    setSelectedIncident(inc);
    
    // הגנה: אם לחצנו על אירוע שאין לו מיקום, המפה תתמרכז בצורה בטוחה על מטה המשטרה ולא תישבר
    const validLat = inc.latitude || POLICE_HQ_COORDS[0];
    const validLng = inc.longitude || POLICE_HQ_COORDS[1];
    
    setFocusCoords([validLat, validLng]);
  };

  // הגנה והשלמת מיקומים עבור ניידות (למשל כאלו שנוצרו עכשיו ללא מיקום ב-DB)
  const processedPatrolCars = patrolCars.map(car => ({
    ...car,
    latitude: car.latitude || POLICE_HQ_COORDS[0],
    longitude: car.longitude || POLICE_HQ_COORDS[1]
  }));

  // הגנה והשלמת מיקומים עבור רשימת האירועים
  const processedIncidents = incidents.map(inc => ({
    ...inc,
    latitude: inc.latitude || POLICE_HQ_COORDS[0],
    longitude: inc.longitude || POLICE_HQ_COORDS[1]
  }));

  return (
    <div style={{ display: 'grid', gridTemplateColumns: '260px 1fr', height: '100vh', backgroundColor: '#020c1b', direction: 'rtl' }}>
      <Sidebar />
      <main style={{ padding: '30px', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '25px' }}>
        
        <header>
          <h1 style={{ color: '#64ffda', fontSize: '2.4rem', fontWeight: '800', letterSpacing: '1px', margin: 0 }}>
            OPERATIONAL COMMAND
          </h1>
          <p style={{ color: '#8892b0', fontSize: '1.1rem' }}>מערכת ניהול ובקרה - פריסת כוחות ארצית</p>
        </header>

        {!isLoading && <StatsDashboard />}

        {/* מפה מבצעית מוגנת */}
        <div style={{ height: '400px', width: '100%', borderRadius: '12px', overflow: 'hidden', border: '1px solid rgba(100, 255, 218, 0.15)' }}>
           {isLoading ? (
             <div>טוען...</div>
           ) : (
             <MapComponent 
               patrolCars={processedPatrolCars} 
               incidents={processedIncidents} 
               focusCoords={focusCoords}
               onIncidentSelect={handleSelectIncident}
             />
           )}
        </div>

        {/* טבלת אירועים */}
        <div style={{ background: 'rgba(17, 34, 64, 0.4)', borderRadius: '8px', padding: '20px' }}>
           <h3 style={{ color: '#ccd6f6', marginBottom: '15px' }}>אירועים אחרונים (לחץ על שורה לפירוט מלא)</h3>
           <table style={{ width: '100%', borderCollapse: 'collapse', color: '#8892b0', textAlign: 'right' }}>
             <thead>
                <tr style={{ borderBottom: '1px solid rgba(100, 255, 218, 0.1)' }}>
                  <th style={{ padding: '12px' }}>ID</th>
                  <th style={{ padding: '12px' }}>סוג עבירה</th>
                  <th style={{ padding: '12px' }}>סטטוס</th>
                </tr>
             </thead>
             <tbody>
                {processedIncidents.slice(0, 10).map(inc => (
                  <tr 
                    key={inc.id} 
                    onClick={() => handleSelectIncident(inc)} 
                    style={{ 
                      borderBottom: '1px solid rgba(255, 255, 255, 0.03)', 
                      cursor: 'pointer',
                      transition: 'background 0.2s'
                    }}
                    onMouseEnter={(e) => e.currentTarget.style.backgroundColor = 'rgba(100, 255, 218, 0.05)'}
                    onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
                  >
                    <td style={{ padding: '12px', color: '#64ffda' }}>#{inc.id}</td>
                    <td style={{ padding: '12px' }}>{inc.type}</td>
                    <td style={{ padding: '12px', color: inc.status === 'OPEN' ? '#ff4d4d' : '#39ff14' }}>{inc.status}</td>
                  </tr>
                ))}
             </tbody>
           </table>
        </div>

        {/* המודאל הקופץ - מופיע רק כשנבחר אירוע */}
        {selectedIncident && (
          <IncidentDetailsModal 
            incident={selectedIncident} 
            onClose={() => setSelectedIncident(null)} 
          />
        )}

      </main>
    </div>
  );
};

export default IncidentsPage;