import React, { useState, useEffect } from 'react';
import { useCreateIncidentMutation } from './incidentsApi';

const AddIncidentModal = ({ isOpen, onClose, officerName, isOnShift }) => {
  const initialState = {
    type: 'OTHER',
    priority: 3,
    address: '',
    description: '',
    latitude: 32.0853,
    longitude: 34.7818
  };

  const [formData, setFormData] = useState(initialState);
  const [createIncident, { isLoading }] = useCreateIncidentMutation();
  const [isGeocoding, setIsGeocoding] = useState(false);

  useEffect(() => {
    if (isOpen) setFormData(initialState);
  }, [isOpen]);

  const handleAddressLookup = async () => {
    const addr = formData.address.trim();
    if (addr.length < 3) return;
    setIsGeocoding(true);
    try {
      const response = await fetch(`https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(addr)}&limit=1`);
      const data = await response.json();
      if (data?.[0]) {
        setFormData(prev => ({ ...prev, latitude: parseFloat(data[0].lat), longitude: parseFloat(data[0].lon) }));
      }
    } catch (err) { console.error("שגיאת מפה:", err); }
    finally { setIsGeocoding(false); }
  };

  const handleSubmit = async (e) => {
  e.preventDefault();
  if (!isOnShift) return;

  const incidentData = {
    type: formData.type,
    status: "OPEN",
    priority: parseInt(formData.priority),
    address: formData.address,
    description: `[דווח ע"י ${officerName}]: ${formData.description}`,
    latitude: parseFloat(formData.latitude),
    longitude: parseFloat(formData.longitude)
  };

  try {
    // בגלל ה-responseHandler, התוצאה כאן תהיה טקסט (String)
    const responseText = await createIncident(incidentData).unwrap();
    
    // נציג את הטקסט שחזר מהשרת
    alert("✅ " + responseText);
    onClose();
  } catch (err) {
    console.error("שגיאת שליחה:", err);
    alert("שגיאה בתקשורת עם השרת.");
  }
};

  if (!isOpen) return null;

  return (
    <div style={styles.overlay}>
      <div style={styles.content}>
        <h2 style={styles.title}>🚨 דיווח אירוע מבצעי</h2>
        <p style={styles.subtitle}>קצין מדווח: {officerName} | סטטוס: {isOnShift ? "✅ במשמרת" : "❌ לא במשמרת"}</p>
        
        <form onSubmit={handleSubmit} style={styles.form}>
          <div style={styles.row}>
            <div style={styles.field}>
              <label style={styles.label}>סוג אירוע</label>
              <select style={styles.input} value={formData.type} onChange={(e) => setFormData({...formData, type: e.target.value})}>
                <option value="SHOOTING">🔥 ירי / פח"ע</option>
                <option value="ASSAULT">👊 תקיפה</option>
                <option value="ROBBERY">💰 שוד</option>
                <option value="ACCIDENT">🚗 תאונת דרכים</option>
                <option value="BURGLARY">🏠 פריצה</option>
                <option value="THEFT">📱 גניבה</option>
                <option value="OTHER">❓ אחר</option>
              </select>
            </div>
            <div style={styles.field}>
              <label style={styles.label}>עדיפות</label>
              <select style={styles.input} value={formData.priority} onChange={(e) => setFormData({...formData, priority: e.target.value})}>
                <option value="1">🟢 1 - שגרה</option>
                <option value="2">🟡 2 - נמוך</option>
                <option value="3">🟠 3 - דחוף</option>
                <option value="4">🔴 4 - חירום</option>
                <option value="5">🔥 5 - קריטי</option>
              </select>
            </div> 
          </div>

          <label style={styles.label}>כתובת</label>
          <input style={styles.input} type="text" placeholder="הזן כתובת..." required value={formData.address} onChange={(e) => setFormData({...formData, address: e.target.value})} onBlur={handleAddressLookup} />
          
          <div style={styles.row}>
            <div style={styles.field}>
              <label style={styles.label}>Lat</label>
              <input style={{...styles.input, background: '#1d2d44'}} value={formData.latitude.toFixed(5)} readOnly />
            </div>
            <div style={styles.field}>
              <label style={styles.label}>Lng</label>
              <input style={{...styles.input, background: '#1d2d44'}} value={formData.longitude.toFixed(5)} readOnly />
            </div>
          </div>
          
          <label style={styles.label}>תיאור</label>
          <textarea style={{...styles.input, height: '60px', resize: 'none'}} required value={formData.description} onChange={(e) => setFormData({...formData, description: e.target.value})} />
          
          <div style={styles.actions}>
            <button 
              type="submit" 
              disabled={isLoading || !isOnShift} 
              style={{
                ...styles.submitBtn,
                backgroundColor: !isOnShift ? '#444' : '#64ffda',
                cursor: !isOnShift ? 'not-allowed' : 'pointer'
              }}
            >
              {isLoading ? 'משדר נתונים...' : 'שדר וראה במפה'}
            </button>
            <button type="button" onClick={onClose} style={styles.cancelBtn}>ביטול</button>
          </div>
        </form>
      </div>
    </div>
  );
};

const styles = {
  overlay: { position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(10, 25, 47, 0.9)', display: 'flex', justifyContent: 'center', alignItems: 'center', zIndex: 1000, backdropFilter: 'blur(6px)' },
  content: { background: '#112240', padding: '30px', borderRadius: '15px', width: '450px', border: '1px solid #64ffda', direction: 'rtl' },
  title: { color: '#64ffda', fontSize: '22px', marginBottom: '5px' },
  subtitle: { color: '#8892b0', fontSize: '12px', marginBottom: '15px' },
  form: { display: 'flex', flexDirection: 'column' },
  row: { display: 'flex', gap: '10px' },
  field: { flex: 1 },
  label: { color: '#ccd6f6', marginBottom: '5px', fontSize: '11px', display: 'block' },
  input: { width: '100%', marginBottom: '10px', padding: '10px', background: '#0a192f', border: '1px solid #233554', color: '#64ffda', borderRadius: '5px' },
  actions: { display: 'flex', flexDirection: 'column' },
  submitBtn: { padding: '12px', color: '#0a192f', border: 'none', borderRadius: '5px', fontWeight: 'bold', marginTop: '10px' },
  cancelBtn: { padding: '8px', color: '#f56565', background: 'none', border: 'none', cursor: 'pointer' }
};

export default AddIncidentModal;