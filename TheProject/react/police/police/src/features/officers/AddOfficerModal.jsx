import React, { useState } from 'react';
import { useAddOfficerMutation } from './officerApi';

const AddOfficerModal = ({ isOpen, onClose }) => {
  // עדכון ה-State: הגדרת isOnShift ל-true כברירת מחדל
  const [formData, setFormData] = useState({
    badgeNumber: '',
    name: '',
    role: 'OFFICER', 
    idNumber: '',
    isOnShift: true // שונה מ-false ל-true כדי שיופיעו מיד בטבלה
  });

  const [addOfficer, { isLoading }] = useAddOfficerMutation();

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await addOfficer(formData).unwrap();
      
      alert("איש הסגל נוסף למערכת והוגדר כפעיל במשמרת.");
      onClose(); 
      
      // איפוס הטופס לערכים התחלתיים (כולל isOnShift: true)
      setFormData({
        badgeNumber: '',
        name: '',
        role: 'OFFICER',
        idNumber: '',
        isOnShift: true
      });
    } catch (err) {
      console.error("Error adding officer:", err);
      const errorMessage = err.status === 403 
        ? "שגיאה 403: אין לך הרשאה לבצע פעולה זו." 
        : "התרחשה שגיאה ברישום. בדקי את ה-Console.";
      alert(errorMessage);
    }
  };

  if (!isOpen) return null;

  return (
    <div style={styles.overlay}>
      <div className="card-glass" style={styles.modal}>
        <h2 style={{ color: '#64ffda', textAlign: 'center', marginBottom: '20px' }}>הוספת איש סגל חדש</h2>
        
        <form onSubmit={handleSubmit} style={styles.form}>
          <div style={styles.inputGroup}>
            <label style={styles.label}>שם מלא</label>
            <input 
              className="neon-border" 
              type="text"
              style={styles.input} 
              value={formData.name}
              onChange={e => setFormData({...formData, name: e.target.value})} 
              required 
            />
          </div>

          <div style={styles.inputGroup}>
            <label style={styles.label}>מספר אישי (Badge)</label>
            <input 
              className="neon-border" 
              type="text"
              style={styles.input} 
              value={formData.badgeNumber}
              onChange={e => setFormData({...formData, badgeNumber: e.target.value})} 
              required 
            />
          </div>

          <div style={styles.inputGroup}>
            <label style={styles.label}>תעודת זהות</label>
            <input 
              className="neon-border" 
              type="text"
              style={styles.input} 
              value={formData.idNumber}
              onChange={e => setFormData({...formData, idNumber: e.target.value})} 
              required 
            />
          </div>

          <div style={styles.inputGroup}>
            <label style={styles.label}>תפקיד במערכת</label>
            <select 
              className="neon-border" 
              style={styles.input} 
              value={formData.role}
              onChange={e => setFormData({...formData, role: e.target.value})}
            >
              <option value="OFFICER">OFFICER (שוטר)</option>
              <option value="INVESTIGATOR">INVESTIGATOR (חוקר)</option>
              <option value="ADMIN">ADMIN (מנהל)</option>
            </select>
          </div>

          {/* הצגת אינדיקציה שהשוטר ייווצר כפעיל */}
          <p style={{ color: '#8892b0', fontSize: '0.8rem', textAlign: 'center' }}>
            * איש הסגל ייווצר בסטטוס "פעיל במשמרת"
          </p>

          <button 
            type="submit" 
            disabled={isLoading} 
            className="neon-border" 
            style={styles.submitBtn}
          >
            {isLoading ? 'שומר נתונים...' : 'אישור והוספה למערכת'}
          </button>
          
          <button 
            type="button" 
            onClick={onClose} 
            style={styles.cancelBtn}
          >
            ביטול
          </button>
        </form>
      </div>
    </div>
  );
};

const styles = {
  overlay: {
    position: 'fixed',
    top: 0,
    left: 0,
    width: '100%',
    height: '100%',
    backgroundColor: 'rgba(0,0,0,0.85)',
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 3000
  },
  modal: {
    padding: '35px',
    width: '450px',
    background: '#0A192F',
    borderRadius: '15px',
    border: '1px solid rgba(100, 255, 218, 0.3)',
    boxShadow: '0 10px 30px rgba(0,0,0,0.5)'
  },
  form: {
    display: 'flex',
    flexDirection: 'column',
    gap: '15px'
  },
  inputGroup: {
    display: 'flex',
    flexDirection: 'column',
    gap: '5px'
  },
  label: {
    color: '#64ffda',
    fontSize: '0.85rem',
    marginRight: '5px'
  },
  input: {
    padding: '12px',
    background: 'rgba(255,255,255,0.05)',
    color: 'white',
    border: '1px solid #64ffda',
    borderRadius: '4px',
    outline: 'none',
    fontSize: '1rem'
  },
  submitBtn: {
    padding: '12px',
    background: '#64ffda',
    color: '#0A192F',
    fontWeight: 'bold',
    fontSize: '1rem',
    cursor: 'pointer',
    marginTop: '10px',
    border: 'none',
    transition: '0.3s'
  },
  cancelBtn: {
    background: 'none',
    color: '#8892b0',
    border: 'none',
    cursor: 'pointer',
    fontSize: '0.9rem',
    marginTop: '5px',
    textDecoration: 'underline'
  }
};

export default AddOfficerModal;