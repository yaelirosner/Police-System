import React, { useState } from 'react';
import { useLoginMutation } from '../features/auth/authApi';
import { useDispatch } from 'react-redux';
import { setCredentials } from '../features/auth/authSlice';
import { useNavigate } from 'react-router-dom';
import { jwtDecode } from 'jwt-decode';

const LoginPage = () => {
  const [formData, setFormData] = useState({ name: '', badgeNumber: '' });
  const [login, { isLoading }] = useLoginMutation();
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      // 1. קבלת הטוקן מהשרת
      const token = await login(formData).unwrap(); 
      
      // 2. פענוח הטוקן
      const decoded = jwtDecode(token);
      console.log("Decoded Token Data:", decoded); // בדיקה חשובה: ודאי שה-role נמצא כאן!

      // 3. עדכון ה-Redux פעם אחת בלבד
      dispatch(setCredentials({
        token: token,
        user: {
          name: formData.name,
          badgeNumber: formData.badgeNumber,
          role: decoded.role // ודאי שזה השם המדויק של השדה ב-JWT
        }
      }));
      // 4. ניתוב לפי התפקיד שקיבלנו מה-decoded
      if (decoded.role === 'INVESTIGATOR') {
        navigate('/incidents'); 
      } else if (decoded.role === 'OFFICER') {
        navigate('/officer');
      } else {
        navigate('/dashboard');
      }
      
    } catch (err) {
      console.error("Login Error:", err);
      alert("פרטים שגויים או שגיאת שרת.");
    }
  };


  

  return (
    <div style={styles.container}>
      <form onSubmit={handleSubmit} style={styles.form}>
        <h2 style={styles.title}>מערכת שליטה ופיקוד</h2>
        <input 
          type="text" 
          placeholder="שם משתמש" 
          required
          onChange={(e) => setFormData({...formData, name: e.target.value})}
          style={styles.input}
        />
        <input 
          type="password" 
          placeholder="מספר אישי" 
          required
          onChange={(e) => setFormData({...formData, badgeNumber: e.target.value})}
          style={styles.input}
        />
        <button type="submit" disabled={isLoading} style={styles.button}>
          {isLoading ? 'מאמת...' : 'כניסה למערכת'}
        </button>
      </form>
    </div>
  );
};
const styles = {
  container: { display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh', backgroundColor: '#0A192F', fontFamily: 'monospace' },
  form: { display: 'flex', flexDirection: 'column', padding: '40px', backgroundColor: 'rgba(10, 25, 47, 0.8)', borderRadius: '10px', border: '2px solid #00f2ff', width: '350px' },
  title: { color: '#00f2ff', textAlign: 'center', marginBottom: '20px' },
  input: { margin: '10px 0', padding: '12px', borderRadius: '4px', border: '1px solid #112240', backgroundColor: '#112240', color: '#ccd6f6', textAlign: 'right' },
  button: { marginTop: '20px', padding: '12px', backgroundColor: 'transparent', color: '#00f2ff', border: '1px solid #00f2ff', borderRadius: '4px', cursor: 'pointer', fontWeight: 'bold' }
};

export default LoginPage;