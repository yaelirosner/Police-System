import React from 'react';

const EvidenceImage = ({ mediaUrl, style }) => {
  // חילוץ שם הקובץ בלבד (למקרה שיש נתיב מלא ב-DB)
  const fileName = mediaUrl ? mediaUrl.split('\\').pop() : '';
  
  // הכתובת היחסית לתיקיית ה-public/evidence שיצרת בשלב 1
  const imageUrl = `/evidence/${fileName}`;

  return (
    <img 
      src={imageUrl} 
      style={style} 
      alt="Evidence"
      onError={(e) => {
        // אם התמונה לא נמצאת בתיקייה, נציג תמונה חלופית
        e.target.onerror = null; 
        e.target.src = "https://via.placeholder.com/150?text=IMAGE+NOT+FOUND";
      }} 
    />
  );
};

export default EvidenceImage;