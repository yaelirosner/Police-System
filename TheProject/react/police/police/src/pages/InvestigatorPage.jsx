 import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useSelector } from 'react-redux'; 

// ייבוא קריאות ה-API מתוך ה-Features שלכם
import { 
  useGetIncidentsQuery, 
  useUpdateIncidentStatusMutation,
  useGetPatrolCarsQuery 
} from '../features/incidents/incidentsApi'; 
import { useAddEvidenceMutation } from '../features/evidence/evidenceApi'; 

// ייבוא רכיב תצוגת הראיות שלכם
import EvidenceUploader from '../features/evidence/EvidenceUploader'; 
import MapComponent from '../components/Map/MapComponent'; 

const POLICE_HQ_COORDS = [32.0853, 34.7818];

const INCIDENT_CONFIG = {
  BURGLARY: { icon: '🥷', color: '#f59e0b', label: 'פריצה בתהליך' },
  ROBBERY: { icon: '💰', color: '#ef4444', label: 'שוד מזוין' },
  ACCIDENT: { icon: '🚗', color: '#3b82f6', label: 'תאונת דרכים' },
  SHOOTING: { icon: '💥', color: '#7c3aed', label: 'ירי במרחב' },
  ASSAULT: { icon: '👊', color: '#ec4899', label: 'תקיפה חמורה' },
  THEFT: { icon: '📱', color: '#10b981', label: 'גניבה' },
  DEFAULT: { icon: '🚨', color: '#00f2fe', label: 'אירוע מבצעי' }
};

const InvestigatorPage = () => {
  const navigate = useNavigate();

  // שליפת פרטי המשתמש המחובר והתפקיד שלו
  const user = useSelector((state) => state.auth?.user) || JSON.parse(localStorage.getItem('user')) || { name: 'אורח', role: 'GUEST' };

  // 💡 בדיקה קריטית: האם המשתמש הנוכחי הוא באמת חוקר מוסמך?
  const isInvestigator = user.role === 'INVESTIGATOR';

  // משיכת נתונים מהשרת עם Polling קבוע כל 3 שניות
  const { data: incidents = [], refetch: refetchIncidents, isLoading: loadingInc } = useGetIncidentsQuery(undefined, {
    pollingInterval: 3000,
  });
  
  const { data: patrolCars = [], isLoading: loadingCars } = useGetPatrolCarsQuery(undefined, {
    pollingInterval: 3000,
  });

  const [updateIncidentStatus] = useUpdateIncidentStatusMutation();
  const [addEvidence] = useAddEvidenceMutation(); 

  const [selectedIncident, setSelectedIncident] = useState(null);
  const [focusCoords, setFocusCoords] = useState(null);

  // טאב נוכחי: 'ACTIVE' (תיקים פתוחים) או 'CLOSED' (ארכיון סגורים)
  const [activeTab, setActiveTab] = useState('ACTIVE');

  // מדינת טופס הראיות
  const [evidenceDescription, setEvidenceDescription] = useState('');
  const [evidenceFileName, setEvidenceFileName] = useState('');
  const [isUploading, setIsUploading] = useState(false);

  const isLoading = loadingInc || loadingCars;

  // הגנה על קואורדינטות המפה והניידות
  const processedPatrolCars = patrolCars.map(car => ({
    ...car,
    latitude: car.latitude || POLICE_HQ_COORDS[0],
    longitude: car.longitude || POLICE_HQ_COORDS[1]
  }));

  const processedIncidents = incidents.map(inc => ({
    ...inc,
    latitude: inc.latitude || POLICE_HQ_COORDS[0],
    longitude: inc.longitude || POLICE_HQ_COORDS[1]
  }));

  // סינון התיקים לפי הטאב הנבחר בזמן אמת!
  const filteredIncidents = processedIncidents.filter(inc => {
    if (activeTab === 'ACTIVE') {
      return inc.status !== 'CLOSED' && inc.status !== 'RESOLVED';
    } else {
      return inc.status === 'CLOSED' || inc.status === 'RESOLVED';
    }
  });

  // סנכרון אוטומטי של פרטי האירוע הנבחר כשהרשימה מתרעננת מהשרת
  useEffect(() => {
    if (selectedIncident) {
      const updated = processedIncidents.find(i => i.id === selectedIncident.id);
      if (updated) {
        setSelectedIncident(updated);
      }
    }
  }, [incidents]);

  const handleSelectIncident = (inc) => {
    setSelectedIncident(inc);
    setEvidenceDescription('');
    setEvidenceFileName('');
    const validLat = inc.latitude || POLICE_HQ_COORDS[0];
    const validLng = inc.longitude || POLICE_HQ_COORDS[1];
    setFocusCoords([validLat, validLng]);
  };

  const handleLogout = () => {
    localStorage.clear(); 
    sessionStorage.clear();
    navigate('/login');
  };

  // עדכון סטטוס תיק (חסום למנהלים)
  const handleStatusChange = async (incident, newStatus) => {
    if (!isInvestigator) {
      alert("⚠️ פעולה חסומה: רק לחוקר מוסמך יש הרשאה לשנות סטטוס של תיקי חקירה.");
      return;
    }

    if (!incident.createdAt) {
      alert("שגיאה: לאירוע זה חסר שדה 'createdAt' הנדרש לצורך עדכון בשרת.");
      return;
    }

    try {
      await updateIncidentStatus({ createdAt: incident.createdAt, status: newStatus }).unwrap();
      
      if (newStatus === 'CLOSED') {
        alert('📂 התיק נסגר בהצלחה והועבר לארכיון המערכת.');
      } else {
        alert('🔓 התיק נפתח מחדש והוחזר לטיפול חקירתי פעיל!');
      }
      
      setSelectedIncident(null);
      refetchIncidents();
    } catch (error) {
      console.error("שגיאה בעדכון סטטוס האירוע:", error);
      alert("עדכון הסטטוס נכשל במערכת.");
    }
  };

  // הוספת ראיה חדשה (חסום למנהלים)
  const handleUploadEvidence = async (e) => {
    e.preventDefault();
    if (!isInvestigator) {
      alert("⚠️ פעולה חסומה: למנהל מערכת אין הרשאה להוסיף ראיות לתיקי חקירה.");
      return;
    }

    if (!evidenceDescription) {
      alert('נא להזין תיאור עבור הממצא.');
      return;
    }

    setIsUploading(true);
    try {
      const evidencePayload = {
        description: evidenceDescription,
        mediaUrl: evidenceFileName || 'no-file',
        incident: {
          id: selectedIncident.id,
          createdAt: selectedIncident.createdAt
        }
      };

      await addEvidence(evidencePayload).unwrap();
      
      alert('🏅 הראיה התווספה ונשמרה בהצלחה בבסיס הנתונים!');
      setEvidenceDescription('');
      setEvidenceFileName('');
      refetchIncidents(); 
    } catch (err) {
      console.error("שגיאה בהוספת הראיה לשרת:", err);
      alert("תקלה בשמירת הראיה. ודא כי השרת פועל כראוי.");
    } finally {
      setIsUploading(false);
    }
  };

  if (isLoading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh', background: '#020c1b', color: '#64ffda', fontFamily: 'monospace' }}>
        <div>📡 מסתנכרן מול מסוף המשולב המרכזי...</div>
      </div>
    );
  }

  return (
    <div style={{ display: 'flex', height: '100vh', background: '#020c1b', color: '#ccd6f6', fontFamily: 'monospace', overflow: 'hidden', direction: 'rtl' }}>
      
      {/* פאנל ימני: רשימת זירות ובורר טאבים */}
      <div style={{ width: '380px', borderLeft: '1px solid rgba(0, 242, 254, 0.2)', display: 'flex', flexDirection: 'column', background: '#07162c' }}>
        
        {/* פרטי המשתמש הדינמיים */}
        <div style={{ padding: '20px', borderBottom: '1px solid rgba(0, 242, 254, 0.2)', background: '#0a192f', textAlign: 'right' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <div style={{ width: '12px', height: '12px', borderRadius: '50%', background: isInvestigator ? '#64ffda' : '#ff4d4d', boxShadow: isInvestigator ? '0 0 8px #64ffda' : '0 0 8px #ff4d4d' }} />
            <h3 style={{ margin: 0, color: '#fff', fontSize: '1rem' }}>שלום, {user.name}</h3>
          </div>
          <span style={{ fontSize: '0.75rem', color: '#8892b0', display: 'block', marginTop: '4px' }}>
            סוג מסוף: {isInvestigator ? '🕵️‍♂️ חוקר מוסמך (מצב עריכה)' : '🖥️ מנהל מערכת (מצב צפייה בלבד)'}
          </span>
        </div>

        {/* בורר הטאבים */}
        <div style={{ display: 'flex', background: '#0a192f', padding: '8px', gap: '6px', borderBottom: '1px solid rgba(0, 242, 254, 0.1)' }}>
          <button 
            onClick={() => { setActiveTab('ACTIVE'); setSelectedIncident(null); }}
            style={{
              flex: 1,
              padding: '10px',
              borderRadius: '4px',
              border: 'none',
              cursor: 'pointer',
              fontWeight: 'bold',
              background: activeTab === 'ACTIVE' ? 'rgba(100, 255, 218, 0.15)' : 'transparent',
              color: activeTab === 'ACTIVE' ? '#64ffda' : '#8892b0',
              transition: '0.2s'
            }}
          >
            🟢 תיקים פעילים ({processedIncidents.filter(i => i.status !== 'CLOSED' && i.status !== 'RESOLVED').length})
          </button>
          <button 
            onClick={() => { setActiveTab('CLOSED'); setSelectedIncident(null); }}
            style={{
              flex: 1,
              padding: '10px',
              borderRadius: '4px',
              border: 'none',
              cursor: 'pointer',
              fontWeight: 'bold',
              background: activeTab === 'CLOSED' ? 'rgba(239, 68, 68, 0.15)' : 'transparent',
              color: activeTab === 'CLOSED' ? '#ef4444' : '#8892b0',
              transition: '0.2s'
            }}
          >
            🔒 ארכיון סגורים ({processedIncidents.filter(i => i.status === 'CLOSED' || i.status === 'RESOLVED').length})
          </button>
        </div>
        
        {/* רשימת התיקים המסוננת */}
        <div style={{ flex: 1, overflowY: 'auto', padding: '15px' }}>
          {filteredIncidents.length === 0 ? (
            <div style={{ color: '#8892b0', textAlign: 'center', marginTop: '20px', fontStyle: 'italic', fontSize: '0.85rem' }}>
              אין תיקים להצגה בקטגוריה זו.
            </div>
          ) : (
            filteredIncidents.map((inc) => {
              const isSelected = selectedIncident?.id === inc.id;
              const typeKey = inc.incidentType || inc.type || 'DEFAULT';
              const config = INCIDENT_CONFIG[typeKey] || INCIDENT_CONFIG.DEFAULT;
              
              return (
                <div 
                  key={inc.id}
                  onClick={() => handleSelectIncident(inc)}
                  style={{
                    padding: '16px',
                    marginBottom: '12px',
                    borderRadius: '8px',
                    background: isSelected ? 'rgba(0, 242, 254, 0.12)' : '#0d223d',
                    border: isSelected ? '1px solid #00f2fe' : '1px solid rgba(100, 255, 218, 0.1)',
                    cursor: 'pointer'
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                    <span style={{ fontSize: '0.8rem', color: '#64ffda' }}>תיק #{inc.id}</span>
                    <span style={{ fontSize: '0.8rem', color: activeTab === 'ACTIVE' ? '#00f2fe' : '#ef4444' }}>
                      {inc.status}
                    </span>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                    <span style={{ fontSize: '1.4rem' }}>{config.icon}</span>
                    <div style={{ fontWeight: 'bold', color: '#ffffff' }}>{config.label}</div>
                  </div>
                </div>
              );
            })
          )}
        </div>

        <div style={{ padding: '15px', background: '#0a192f' }}>
          <button onClick={handleLogout} style={{ width: '100%', background: 'transparent', border: '1px solid #ef4444', color: '#ef4444', padding: '10px', borderRadius: '4px', cursor: 'pointer', fontWeight: 'bold' }}>
            🔒 יציאה מאובטחת
          </button>
        </div>
      </div>

      {/* אזור מרכזי: מפה וניהול תיק */}
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
        <div style={{ flex: 1, position: 'relative' }}>
          <MapComponent 
            patrolCars={processedPatrolCars} 
            incidents={filteredIncidents} 
            focusCoords={focusCoords}
            onIncidentSelect={handleSelectIncident}
          />
        </div>

        {/* לוח שליטה וראיות תחתון */}
        <div style={{ height: '48%', background: '#0a192f', borderTop: '1px solid rgba(0, 242, 254, 0.2)', padding: '20px', overflowY: 'auto' }}>
          {selectedIncident ? (
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '15px' }}>
                <div>
                  <h2 style={{ color: '#00f2fe', margin: 0, fontSize: '1.3rem' }}>
                    📁 {activeTab === 'ACTIVE' ? 'סקירת חקירה' : 'צפייה בתיק חלוט (ארכיון)'} - תיק #{selectedIncident.id}
                  </h2>
                  <span style={{ fontSize: '0.8rem', color: '#8892b0' }}>כתובת זירה: {selectedIncident.address || 'נ.צ מובנה במפה'}</span>
                </div>
                
                {/* 💡 כפתורי שינוי הסטטוס מוצגים אך ורק אם המשתמש הוא חוקר (isInvestigator)! */}
                {isInvestigator && (
                  activeTab === 'ACTIVE' ? (
                    <button 
                      onClick={() => handleStatusChange(selectedIncident, 'CLOSED')}
                      style={{ background: '#ef4444', color: '#fff', border: 'none', padding: '10px 24px', borderRadius: '4px', cursor: 'pointer', fontWeight: 'bold' }}
                    >
                      🛑 סגור תיק חקירה (ארכיון)
                    </button>
                  ) : (
                    <button 
                      onClick={() => handleStatusChange(selectedIncident, 'OPEN')}
                      style={{ background: '#10b981', color: '#fff', border: 'none', padding: '10px 24px', borderRadius: '4px', cursor: 'pointer', fontWeight: 'bold' }}
                    >
                      🔓 פתח תיק מחדש לחקירה
                    </button>
                  )
                )}
              </div>

              {/* 💡 חלוקת הגריד משתנה דינמית: אם זה חוקר ובתיק פעיל - מציג טופס. למנהל או תיק סגור - מציג רק גלריה מלאה! */}
              <div style={{ display: 'grid', gridTemplateColumns: (isInvestigator && activeTab === 'ACTIVE') ? '1fr 2fr' : '1fr', gap: '20px', marginTop: '15px' }}>
                
                {/* טופס הוספת ראיה (מוצג רק לחוקרים ורק בתיקים פתוחים) */}
                {isInvestigator && activeTab === 'ACTIVE' && (
                  <div style={{ background: '#07162c', padding: '15px', borderRadius: '6px', border: '1px solid rgba(0, 242, 254, 0.1)', height: 'fit-content' }}>
                    <h4 style={{ color: '#00f2fe', margin: '0 0 12px 0', fontSize: '0.95rem' }}>📤 הוספת ראיה חדשה</h4>
                    <form onSubmit={handleUploadEvidence} style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                      <div>
                        <label style={{ display: 'block', color: '#8892b0', fontSize: '0.8rem', marginBottom: '4px' }}>תיאור הממצא:</label>
                        <input 
                          type="text" 
                          value={evidenceDescription}
                          onChange={(e) => setEvidenceDescription(e.target.value)}
                          placeholder="צילום אבטחה, כלי תקיפה וכו'..."
                          style={{ width: '100%', padding: '8px', background: '#0a192f', border: '1px solid rgba(100, 255, 218, 0.2)', borderRadius: '4px', color: '#fff', outline: 'none' }}
                        />
                      </div>
                      <div>
                        <label style={{ display: 'block', color: '#8892b0', fontSize: '0.8rem', marginBottom: '4px' }}>קובץ מהזירה:</label>
                        <input 
                          type="file" 
                          onChange={(e) => {
                            if(e.target.files[0]) {
                              setEvidenceFileName(e.target.files[0].name); 
                            }
                          }}
                          style={{ color: '#8892b0', fontSize: '0.85rem' }}
                        />
                      </div>
                      <button 
                        type="submit"
                        disabled={isUploading}
                        style={{ background: 'rgba(0, 242, 254, 0.15)', border: '1px solid #00f2fe', color: '#00f2fe', padding: '10px', borderRadius: '4px', cursor: 'pointer', fontWeight: 'bold' }}
                      >
                        {isUploading ? '🔐 שומר ראיה...' : '💾 שמור ראיה'}
                      </button>
                    </form>
                  </div>
                )}

                {/* גלריית הראיות - למנהל היא תיפתח על כל רוחב המסך בצורה נקייה ויפה! */}
                <div style={{ background: '#07162c', borderRadius: '6px', border: '1px solid rgba(100, 255, 218, 0.1)', overflowY: 'auto' }}>
                  <EvidenceUploader incident={selectedIncident} />
                </div>

              </div>
            </div>
          ) : (
            <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100%', color: '#8892b0' }}>
              [ בחר זירת אירוע מהרשימה או מהמפה להצגת פאנל שליטה וסקירת ראיות ]
            </div>
          )}
        </div> 
      </div>

    </div>
  );
};

export default InvestigatorPage;