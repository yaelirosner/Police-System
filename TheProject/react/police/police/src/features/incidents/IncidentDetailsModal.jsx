import React from 'react';
// ייבוא הרכיב החדש שיצרנו בשלב 3
import EvidenceImage from '../../components/UI/EvidenceImage'; 

const IncidentDetailsModal = ({ incident, onClose }) => {
  if (!incident) return null;

  return (
    <div style={styles.overlay} onClick={onClose}>
      <div style={styles.modal} onClick={(e) => e.stopPropagation()}>
        <button style={styles.closeBtn} onClick={onClose}>&times;</button>

        <header style={styles.header}>
          <h2 style={styles.idLabel}>CASE ID: #{incident.id}</h2>
          <h1 style={styles.title}>{incident.type}</h1>
        </header>

        <div style={styles.content}>
          {/* פרטי האירוע - צד ימין */}
          <section style={styles.detailsSection}>
            <h3 style={styles.sectionTitle}>פרטי דיווח</h3>
            <div style={styles.infoGrid}>
              <InfoBox label="סטטוס" value={incident.status} color={incident.status === 'OPEN' ? '#ff4d4d' : '#39ff14'} />
              <InfoBox label="עדיפות" value={`LEVEL ${incident.priority}`} color="#ffcc00" />
              <InfoBox label="כתובת" value={incident.address} />
              <InfoBox label="זמן יצירה" value={new Date(incident.createdAt).toLocaleString('he-IL')} />
            </div>
            
            <div style={styles.descriptionArea}>
              <h4 style={styles.subTitle}>תיאור האירוע:</h4>
              <p style={styles.text}>{incident.description || "אין תיאור מורחב לאירוע זה במערכת."}</p>
            </div>
          </section>

          {/* גלריית ראיות - צד שמאל */}
          <section style={styles.evidenceSection}>
            <h3 style={styles.sectionTitle}>ראיות פורנזיות ({incident.evidence?.length || 0})</h3>
            <div style={styles.evidenceGrid}>
              {incident.evidence && incident.evidence.length > 0 ? (
                [...incident.evidence].map((ev, index) => (
                  <div key={index} style={styles.evidenceCard}>
                    {/* שימוש ברכיב EvidenceImage החדש שמטפל בנתיבים ובשגיאות */}
                    <EvidenceImage 
                      mediaUrl={ev.mediaUrl} 
                      style={styles.evidenceImg} 
                    />
                    <div style={styles.evidenceLabel}>{ev.description || `ראיה #${ev.id}`}</div>
                  </div>
                ))
              ) : (
                <div style={styles.emptyEvidence}>לא נמצאו ראיות בתיק זה</div>
              )}
            </div>
          </section>
        </div>

        <footer style={styles.footer}>
          <button style={styles.actionBtn} onClick={() => window.print()}>ייצוא לדוח PDF</button>
        </footer>
      </div>
    </div>
  );
};

const InfoBox = ({ label, value, color = '#ccd6f6' }) => (
  <div style={styles.infoBox}>
    <span style={styles.infoLabel}>{label}</span>
    <span style={{ ...styles.infoValue, color }}>{value}</span>
  </div>
);

const styles = {
  overlay: { position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(2, 12, 27, 0.85)', display: 'flex', justifyContent: 'center', alignItems: 'center', zIndex: 1000, backdropFilter: 'blur(8px)' },
  modal: { width: '85%', maxWidth: '1000px', backgroundColor: '#112240', borderRadius: '4px', border: '1px solid #64ffda', padding: '30px', position: 'relative', boxShadow: '0 20px 50px rgba(0,0,0,0.5)', color: 'white', direction: 'rtl' },
  closeBtn: { position: 'absolute', top: '15px', left: '15px', background: 'none', border: 'none', color: '#64ffda', fontSize: '2rem', cursor: 'pointer' },
  header: { borderBottom: '1px solid rgba(100, 255, 218, 0.1)', marginBottom: '25px', paddingBottom: '15px' },
  idLabel: { fontSize: '0.8rem', color: '#64ffda', fontFamily: 'monospace', marginBottom: '5px' },
  title: { fontSize: '1.8rem', margin: 0, color: '#ccd6f6' },
  content: { display: 'grid', gridTemplateColumns: '1fr 1.2fr', gap: '30px' },
  sectionTitle: { fontSize: '1rem', color: '#64ffda', textTransform: 'uppercase', marginBottom: '20px', borderRight: '3px solid #64ffda', paddingRight: '10px' },
  infoGrid: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px' },
  infoBox: { background: 'rgba(100, 255, 218, 0.03)', padding: '10px', borderRadius: '2px' },
  infoLabel: { display: 'block', fontSize: '0.7rem', color: '#8892b0', marginBottom: '5px' },
  infoValue: { fontSize: '0.9rem', fontWeight: 'bold' },
  descriptionArea: { marginTop: '25px' },
  subTitle: { fontSize: '0.9rem', color: '#8892b0', marginBottom: '10px' },
  text: { fontSize: '0.95rem', lineHeight: '1.6', color: '#ccd6f6' },
  evidenceGrid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(140px, 1fr))', gap: '15px', maxHeight: '400px', overflowY: 'auto' },
  evidenceCard: { background: 'rgba(2, 12, 27, 0.5)', border: '1px solid rgba(100, 255, 218, 0.1)', padding: '5px', borderRadius: '2px', textAlign: 'center' },
  evidenceImg: { width: '100%', height: '100px', objectFit: 'cover', borderRadius: '2px' },
  noImg: { height: '100px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.7rem', color: '#8892b0', background: '#0a192f' },
  evidenceLabel: { fontSize: '0.7rem', marginTop: '5px', color: '#8892b0', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' },
  emptyEvidence: { color: '#8892b0', fontStyle: 'italic', fontSize: '0.9rem' },
  footer: { marginTop: '30px', paddingTop: '20px', borderTop: '1px solid rgba(100, 255, 218, 0.1)', display: 'flex', gap: '15px', justifyContent: 'flex-start' },
  actionBtn: { background: 'transparent', border: '1px solid #8892b0', color: '#8892b0', padding: '10px 20px', cursor: 'pointer', fontSize: '0.8rem', transition: '0.3s' }
};

export default IncidentDetailsModal;