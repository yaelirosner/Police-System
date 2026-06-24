 import React, { useState } from 'react';
import { useAddPatrolCarMutation } from '../patrolCars/patrolCarsAPI';

const AddPatrolCarModal = ({ isOpen, onClose }) => {
  const [formData, setFormData] = useState({
    carNumber: '',
    callSign: '',
    status: 'AVAILABLE',
    latitude: 32.0853, // ערך ברירת מחדל הניתן לשינוי
    longitude: 34.7818, // ערך ברירת מחדל הניתן לשינוי
    address: ''
  });

  const [addPatrolCar, { isLoading }] = useAddPatrolCarMutation();

  if (!isOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      // המרת המחרוזות מהאינפוט למספרים עשרוניים תקינים לפני השליחה לשרת
      const parsedData = {
        ...formData,
        latitude: parseFloat(formData.latitude),
        longitude: parseFloat(formData.longitude)
      };

      await addPatrolCar(parsedData).unwrap();
      onClose(); 
      setFormData({ carNumber: '', callSign: '', status: 'AVAILABLE', latitude: 32.0853, longitude: 34.7818, address: '' });
    } catch (err) {
      console.error("Failed to add car:", err);
      alert("שגיאה בהוספת ניידת. ודאי שהמספר אינו כפול ושהשרת מופעל.");
    }
  };

  return (
    <div style={styles.overlay} onClick={onClose}>
      <div style={styles.modal} onClick={(e) => e.stopPropagation()}>
        <header style={styles.header}>
          <h2 style={styles.title}>רישום ניידת חדשה במערכת</h2>
          <div style={styles.divider}></div>
        </header>

        <form onSubmit={handleSubmit} style={styles.form}>
          <div style={styles.inputGroup}>
            <label style={styles.label}>מספר רישוי (לוחית זיהוי)</label>
            <input 
              type="text" 
              required
              style={styles.input}
              value={formData.carNumber}
              onChange={(e) => setFormData({...formData, carNumber: e.target.value})}
              placeholder="לדוגמה: 12-345-67"
            />
          </div>

          <div style={styles.inputGroup}>
            <label style={styles.label}>שם קשר (Call Sign)</label>
            <input 
              type="text" 
              required
              style={styles.input}
              value={formData.callSign}
              onChange={(e) => setFormData({...formData, callSign: e.target.value})}
              placeholder="לדוגמה: ברק 1"
            />
          </div>

          <div style={styles.inputGroup}>
            <label style={styles.label}>סטטוס ראשוני</label>
            <select 
              style={styles.input}
              value={formData.status}
              onChange={(e) => setFormData({...formData, status: e.target.value})}
            >
              <option value="AVAILABLE">זמין (AVAILABLE)</option>
              <option value="INACTIVE">לא פעיל (INACTIVE)</option>
              <option value="IN_MISSION">במשימה (IN_MISSION)</option>
            </select>
          </div>

          {/* 🎯 שדות ה-GPS החדשים שמאפשרים לקבוע מיקום מדויק בכל מקום בארץ */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
            <div style={styles.inputGroup}>
              <label style={styles.label}>קו רוחב (Latitude)</label>
              <input 
                type="number" 
                step="any"
                required
                style={styles.input}
                value={formData.latitude}
                onChange={(e) => setFormData({...formData, latitude: e.target.value})}
                placeholder="32.0853"
              />
            </div>
            <div style={styles.inputGroup}>
              <label style={styles.label}>קו אורך (Longitude)</label>
              <input 
                type="number" 
                step="any"
                required
                style={styles.input}
                value={formData.longitude}
                onChange={(e) => setFormData({...formData, longitude: e.target.value})}
                placeholder="34.7818"
              />
            </div>
          </div>

          <div style={styles.footer}>
            <button type="button" onClick={onClose} style={styles.cancelBtn}>ביטול</button>
            <button type="submit" disabled={isLoading} style={styles.submitBtn}>
              {isLoading ? 'מעבד...' : 'אשר והוסף למערכת'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

const styles = {
  overlay: { position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(2, 12, 27, 0.9)', display: 'flex', justifyContent: 'center', alignItems: 'center', zIndex: 2000, backdropFilter: 'blur(5px)' },
  modal: { width: '400px', backgroundColor: '#112240', padding: '30px', borderRadius: '4px', border: '1px solid #64ffda', boxShadow: '0 0 20px rgba(100, 255, 218, 0.2)' },
  header: { marginBottom: '25px' },
  title: { color: '#64ffda', margin: 0, fontSize: '1.4rem', textAlign: 'center' },
  divider: { height: '2px', background: 'linear-gradient(90deg, transparent, #64ffda, transparent)', marginTop: '10px' },
  form: { display: 'flex', flexDirection: 'column', gap: '20px' },
  inputGroup: { display: 'flex', flexDirection: 'column', gap: '8px' },
  label: { color: '#8892b0', fontSize: '0.85rem' },
  input: { background: 'rgba(2, 12, 27, 0.5)', border: '1px solid rgba(100, 255, 218, 0.2)', padding: '12px', color: 'white', borderRadius: '2px', outline: 'none', transition: '0.3s' },
  footer: { display: 'flex', justifyContent: 'flex-end', gap: '15px', marginTop: '10px' },
  cancelBtn: { background: 'transparent', border: 'none', color: '#8892b0', cursor: 'pointer' },
  submitBtn: { background: 'rgba(100, 255, 218, 0.1)', border: '1px solid #64ffda', color: '#64ffda', padding: '10px 20px', cursor: 'pointer', fontWeight: 'bold' }
};

export default AddPatrolCarModal;