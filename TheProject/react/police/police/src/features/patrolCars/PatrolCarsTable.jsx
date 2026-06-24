import React from 'react';
import { 
  useGetPatrolCarsQuery, 
  useUpdateCarStatusMutation, 
  useDeletePatrolCarMutation 
} from './patrolCarsAPI';
import { FaTrashAlt } from 'react-icons/fa';

const PatrolCarsTable = () => {
  // שליפת הנתונים - זהו המקור היחיד לאמת (Single Source of Truth)
  const { data: cars = [], isLoading, isError } = useGetPatrolCarsQuery();
  
  const [updateStatus] = useUpdateCarStatusMutation();
  const [deleteCar] = useDeletePatrolCarMutation();

  const toggleStatus = async (car) => {
    // הגדרת סבב הסטטוסים
    const statusCycle = { 
      'AVAILABLE': 'IN_MISSION', 
      'IN_MISSION': 'INACTIVE', 
      'INACTIVE': 'AVAILABLE' 
    };
    
    const nextStatus = statusCycle[car.status] || 'AVAILABLE';

    try {
      await updateStatus({ 
        id: car.id, 
        status: nextStatus 
      }).unwrap();
    } catch (err) {
      console.error("שגיאה בעדכון הסטטוס:", err);
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('האם את בטוחה שברצונך למחוק ניידת זו?')) {
      try {
        await deleteCar(id).unwrap();
      } catch (err) {
        console.error("שגיאה במחיקה:", err);
        alert("המחיקה נכשלה. בדקי את החיבור לשרת.");
      }
    }
  };

  if (isLoading) return <p style={{ color: '#64ffda', padding: '20px' }}>טוען נתונים...</p>;
  if (isError) return <p style={{ color: '#ff4d4d', padding: '20px' }}>שגיאה בטעינת הנתונים.</p>;

  return (
    <div style={{ padding: '20px', direction: 'rtl' }}>
      <table style={styles.table}>
        <thead>
          <tr style={styles.thRow}>
            <th style={styles.th}>מספר רישוי</th>
            <th style={styles.th}>שם קשר</th>
            <th style={styles.th}>סטטוס (לחץ לשינוי)</th>
            <th style={styles.th}>ניהול</th>
          </tr>
        </thead>
        <tbody>
          {cars.map(car => (
            <tr key={car.id} style={styles.tr}>
              <td style={styles.td}>{car.carNumber}</td>
              <td style={styles.td}>{car.callSign}</td>
              <td style={styles.td}>
                <button 
                  style={getButtonStyle(car.status)} 
                  onClick={() => toggleStatus(car)}
                >
                  {car.status}
                </button>
              </td>
              <td style={styles.td}>
                <FaTrashAlt 
                  style={styles.deleteIcon} 
                  onClick={() => handleDelete(car.id)} 
                />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

// עיצוב כפתורי הסטטוס
const getButtonStyle = (status) => ({
  padding: '6px 12px',
  borderRadius: '4px',
  fontSize: '0.75rem',
  fontWeight: 'bold',
  cursor: 'pointer',
  background: 'transparent',
  border: '1px solid',
  color: status === 'AVAILABLE' ? '#64ffda' : status === 'IN_MISSION' ? '#ff4d4d' : '#ffa500',
  borderColor: status === 'AVAILABLE' ? '#64ffda' : status === 'IN_MISSION' ? '#ff4d4d' : '#ffa500',
  minWidth: '100px'
});

const styles = {
  table: { width: '100%', borderCollapse: 'collapse', backgroundColor: '#0a192f' },
  th: { padding: '15px', color: '#8892b0', textAlign: 'right', borderBottom: '2px solid #233554' },
  td: { padding: '15px', color: '#ccd6f6', borderBottom: '1px solid #233554' },
  deleteIcon: { color: '#ff4d4d', cursor: 'pointer', fontSize: '1.1rem' }
};

export default PatrolCarsTable;