 import React from 'react';
import EvidenceImage from '../../components/UI/EvidenceImage'; 

const EvidenceUploader = ({ incident }) => {
  if (!incident) {
    return (
      <div style={{ padding: '20px', color: '#8892b0', textAlign: 'center', fontFamily: 'monospace' }}>
        נא לבחור אירוע לצפייה בראיות קיימות.
      </div>
    );
  }

  // שליפת מערך הראיות הקיים בתוך האירוע
  const evidenceList = incident.evidence || [];

  return (
    <div style={styles.container}>
      <h3 style={styles.title}>🔍 ראיות וממצאים בתיק #{incident.id}</h3>
      
      <div style={styles.grid}>
        {evidenceList.length > 0 ? (
          evidenceList.map((ev, index) => (
            <div key={index} style={styles.card}>
              {/* אזור התמונה - שומר על פרופורציה מלאה */}
              <div style={styles.imageBox}>
                <EvidenceImage 
                  mediaUrl={ev.mediaUrl} 
                  style={styles.evidenceImg} 
                />
              </div>
              {/* תיאור הראיה */}
              <p style={styles.desc} title={ev.description}>
                {ev.description || "אין תיאור לראיה"}
              </p>
              <span style={styles.idLabel}>
                מזהה: #{ev.id || index + 1}
              </span>
            </div>
          ))
        ) : (
          <p style={styles.noData}>לא נמצאו ראיות מתועדות בתיק זה כרגע.</p>
        )}
      </div>
    </div>
  );
};

const styles = {
  container: { 
    padding: '20px', 
    backgroundColor: '#0a192f', 
    borderRadius: '8px', 
    height: '100%', 
    overflowY: 'auto',
    fontFamily: 'monospace'
  },
  title: { 
    color: '#64ffda', 
    borderBottom: '1px solid #233554', 
    paddingBottom: '10px', 
    marginTop: 0, 
    fontSize: '1.1rem' 
  },
  grid: { 
    display: 'grid', 
    gridTemplateColumns: 'repeat(auto-fill, minmax(140px, 1fr))', 
    gap: '15px', 
    marginTop: '15px' 
  },
  card: { 
    background: '#112240', 
    borderRadius: '6px', 
    overflow: 'hidden', 
    border: '1px solid #233554', 
    display: 'flex', 
    flexDirection: 'column', 
    justifyContent: 'space-between',
    height: '180px' // גובה קבוע לכרטיסייה בשביל סדר בעין
  },
  imageBox: { 
    height: '110px', 
    width: '100%', 
    background: '#020c1b', // רקע כהה פנימי למקרה שהתמונה צרה
    display: 'flex', 
    alignItems: 'center', 
    justifyContent: 'center',
    padding: '4px',
    boxSizing: 'border-box'
  },
  evidenceImg: {
    width: '100%',
    height: '100%',
    objectFit: 'contain', // 🔥 התיקון הקריטי: שומר על פרופורציה מקורית ולא מותח!
    borderRadius: '4px'
  },
  desc: { 
    padding: '4px 8px 0 8px', 
    fontSize: '0.8rem', 
    color: '#ccd6f6', 
    textAlign: 'center', 
    margin: 0, 
    overflow: 'hidden', 
    textOverflow: 'ellipsis', 
    whiteSpace: 'nowrap' 
  },
  idLabel: { 
    display: 'block', 
    fontSize: '0.65rem', 
    color: '#8892b0', 
    textAlign: 'center', 
    paddingBottom: '6px' 
  },
  noData: { 
    color: '#8892b0', 
    fontStyle: 'italic', 
    margin: 0 
  }
};

export default EvidenceUploader;