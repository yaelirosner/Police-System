import React, { useState, useEffect, useRef } from 'react';
import { MapContainer, TileLayer, Marker, Polyline, Tooltip, useMap } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import './MapComponent.css';

const POLICE_HQ = [32.0853, 34.7818]; // קואורדינטות בסיס האם

const ChangeMapFocus = ({ coords }) => {
  const map = useMap();
  useEffect(() => {
    if (coords) {
      map.flyTo(coords, 14, { animate: true, duration: 1.2 });
    }
  }, [coords, map]);
  return null;
};

const MapComponent = ({ patrolCars = [], incidents = [], focusCoords = null, onIncidentSelect = null }) => {
  const [animatedCars, setAnimatedCars] = useState([]);
  const isFirstLoadRef = useRef(true);

  // סנכרון מצב הניידות והיעדים שלהן
  useEffect(() => {
    setAnimatedCars(prevCars => {
      return patrolCars.map(car => {
        const existingCar = prevCars.find(c => c.id === car.id);
        
        // מיקום ברירת המחדל של הניידת מה-DB, ואם אין אז המפקדה
        const defaultLat = car.latitude || POLICE_HQ[0];
        const defaultLng = car.longitude || POLICE_HQ[1];

        // בדיקה האם יש אירוע פעיל שמשויך לניידת הזו
        const activeIncident = incidents.find(inc => 
          inc.patrolCar && 
          inc.patrolCar.id === car.id && 
          inc.status === 'IN_PROGRESS'
        );

        // 🎯 שינוי קריטי: אם יש משימה - סע לזירה. אם האירוע נסגר - היעד הופך להיות מיקום המוצא (חזרה הביתה!)
        let targetLat = activeIncident ? activeIncident.latitude : defaultLat;
        let targetLng = activeIncident ? activeIncident.longitude : defaultLng;

        let currentLat = defaultLat;
        let currentLng = defaultLng;
        let angle = existingCar ? existingCar.angle : 0;

        if (!isFirstLoadRef.current && existingCar) {
          currentLat = existingCar.currentLat;
          currentLng = existingCar.currentLng;
        } else if (isFirstLoadRef.current && activeIncident) {
          // ברענון ראשון, אם היא במשימה, היא תתחיל מהמיקום המקורי שלה ותסע לזירה
          currentLat = defaultLat;
          currentLng = defaultLng;
        }

        const dLat = targetLat - currentLat;
        const dLng = targetLng - currentLng;

        if (Math.abs(dLat) > 0.00005 || Math.abs(dLng) > 0.00005) {
          angle = Math.atan2(dLng, dLat) * (180 / Math.PI);
        }

        return {
          ...car,
          currentLat,
          currentLng,
          angle,
          targetLat,
          targetLng,
          isMoving: (Math.abs(dLat) > 0.00005 || Math.abs(dLng) > 0.00005),
          hasActiveMission: !!activeIncident
        };
      });
    });

    if (patrolCars.length > 0 && isFirstLoadRef.current) {
      isFirstLoadRef.current = false;
    }
  }, [patrolCars, incidents]);

  // לולאת אנימציה חלקה שבאמת מזיזה את הרכבים על המסך
  useEffect(() => {
    const interval = setInterval(() => {
      setAnimatedCars(prev => prev.map(car => {
        const dLat = car.targetLat - car.currentLat;
        const dLng = car.targetLng - car.currentLng;

        // אם הרכב הגיע קרוב מאוד אל היעד שלו (בין אם זה אירוע או חזרה לבסיס) - עוצרים
        if (Math.abs(dLat) < 0.00001 && Math.abs(dLng) < 0.00001) {
          return { ...car, currentLat: car.targetLat, currentLng: car.targetLng, isMoving: false };
        }

        // מקדם תנועה חלקה (Ease) - גורם לניידת לנסוע על המפה בזמן אמת!
        const easeFactor = 0.03; 
        return {
          ...car,
          currentLat: car.currentLat + dLat * easeFactor,
          currentLng: car.currentLng + dLng * easeFactor,
          isMoving: true
        };
      }));
    }, 40); 

    return () => clearInterval(interval);
  }, []);

  const getPoliceIcon = (car) => {
    const isEmergency = car.isMoving && car.hasActiveMission;
    const rotation = car.angle || 0;

    return new L.DivIcon({
      className: `police-cyber-icon-v2 ${isEmergency ? 'emergency-active' : ''}`,
      html: `
        <div class="car-marker-container" style="transform: rotate(${rotation}deg); transition: transform 0.15s ease-out;">
          ${isEmergency ? '<div class="siren-pulse-ring"></div>' : ''}
          <svg viewBox="0 0 64 64" width="40" height="40" class="cyber-car-svg">
            <rect x="22" y="10" width="20" height="44" rx="6" fill="#0f172a" stroke="#64ffda" stroke-width="2"/>
            <path d="M22 22 L42 22 M22 44 L42 44" stroke="#64ffda" stroke-width="1.5"/>
            <rect x="27" y="30" width="10" height="4" rx="1" fill="${isEmergency ? '#ff0055' : '#1e293b'}" class="siren-light-bar"/>
          </svg>
        </div>`,
      iconSize: [50, 50],
      iconAnchor: [25, 25]
    });
  };

  return (
    <div className="map-frame">
      <MapContainer center={POLICE_HQ} zoom={10} className="cyber-map-container" zoomControl={false}>
        <TileLayer 
          url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
          attribution='&copy; Cyber Command'
        />

        <ChangeMapFocus coords={focusCoords} />

        {/* קו מסלול זורם - יופיע רק עבור אירועים פעילים בטיפול */}
        {incidents.filter(inc => inc.status === 'IN_PROGRESS' && inc.patrolCar).map(inc => {
          const matchingCar = animatedCars.find(c => c.id === inc.patrolCar.id);
          if (!matchingCar) return null;
          return (
            <Polyline 
              key={`line-${inc.id}`}
              positions={[
                [matchingCar.currentLat, matchingCar.currentLng], 
                [inc.latitude, inc.longitude]
              ]}
              pathOptions={{ color: '#00f2fe', weight: 2, dashArray: '6, 10', className: 'animated-flow-line' }}
            />
          );
        })}

        {/* הניידות */}
        {animatedCars.map((car) => (
          <Marker 
            key={`car-${car.id}`} 
            position={[car.currentLat, car.currentLng]} 
            icon={getPoliceIcon(car)}
          >
            <Tooltip direction="top" offset={[0, -22]} opacity={0.9} className="cyber-tooltip">
              <div className="tooltip-content">
                <strong>{car.callSign}</strong>
                <span>{car.isMoving ? (car.hasActiveMission ? 'בנסיעה מבצעית 🚨' : 'חוזרת לבסיס 🏠') : 'בסיור שגרתי'}</span>
              </div>
            </Tooltip>
          </Marker>
        ))}

        {/* זירות אירוע פועמות (רק הפעילים ירונדרו כאן!) */}
        {incidents.map(inc => (
          <Marker 
            key={`inc-${inc.id}`} 
            position={[inc.latitude, inc.longitude]} 
            eventHandlers={{ click: () => onIncidentSelect && onIncidentSelect(inc) }}
            icon={new L.DivIcon({
              className: `incident-marker ${inc.priority >= 4 ? 'critical-pulse' : 'normal-pulse'}`,
              html: `<div class="dot"></div><div class="ring"></div>`
            })}
          />
        ))}
      </MapContainer>
    </div>
  );
};

export default MapComponent;