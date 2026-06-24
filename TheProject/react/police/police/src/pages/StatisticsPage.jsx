import React, { useMemo } from 'react';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, 
  PieChart, Pie, Cell, Legend 
} from 'recharts';
import Sidebar from '../components/layout/Sidebar'; // ייבוא הסידבר שלך
import { useGetPatrolCarsQuery } from '../features/patrolCars/patrolCarsAPI';
import { useGetAllOfficersQuery } from '../features/officers/officerApi';

const StatisticsPage = () => {
  const { data: cars = [] } = useGetPatrolCarsQuery();
  const { data: officers = [] } = useGetAllOfficersQuery();

  // עיבוד נתונים לגרפים
  const carStatusData = useMemo(() => [
    { name: 'זמינות', value: cars.filter(c => c.status === 'AVAILABLE').length, color: '#39ff14' },
    { name: 'במשימה', value: cars.filter(c => c.status === 'IN_MISSION').length, color: '#00f2ff' },
    { name: 'לא פעילות', value: cars.filter(c => c.status === 'INACTIVE').length, color: '#ff4d4d' },
  ], [cars]);

  const officerRoleData = useMemo(() => [
    { role: 'OFFICER', count: officers.filter(o => o.role === 'OFFICER').length },
    { role: 'INVESTIGATOR', count: officers.filter(o => o.role === 'INVESTIGATOR').length },
    { role: 'COMMANDER', count: officers.filter(o => o.role === 'COMMANDER').length },
  ], [officers]);

  return (
    <div style={styles.pageWrapper}>
      {/* הוספת ה-Sidebar כדי שיהיה ניתן לחזור לתפריט */}
      <Sidebar /> 

      <main style={styles.mainContent}>
        <header style={styles.header}>
          <h1 style={styles.title}>COMMAND CENTER</h1>
          <p style={styles.subtitle}>ניתוח נתונים ובינה עסקית (BI)</p>
        </header>

        <div style={styles.chartsGrid}>
          {/* גרף עמודות - כוח אדם */}
          <div className="glass-panel" style={styles.chartCard}>
            <h3 style={styles.cardLabel}>מצבת כוח אדם</h3>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={officerRoleData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#233554" vertical={false} />
                <XAxis dataKey="role" stroke="#8892b0" fontSize={12} tickLine={false} />
                <YAxis stroke="#8892b0" fontSize={12} tickLine={false} axisLine={false} />
                <Tooltip cursor={{fill: 'rgba(100, 255, 218, 0.05)'}} contentStyle={styles.tooltip} />
                <Bar dataKey="count" fill="#64ffda" radius={[4, 4, 0, 0]} barSize={50} />
              </BarChart>
            </ResponsiveContainer>
          </div>

          {/* גרף טבעת - ניידות */}
          <div className="glass-panel" style={styles.chartCard}>
            <h3 style={styles.cardLabel}>פריסת ניידות</h3>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie 
                  data={carStatusData} 
                  innerRadius={70} 
                  outerRadius={90} 
                  paddingAngle={8} 
                  dataKey="value"
                  stroke="none"
                >
                  {carStatusData.map((entry, index) => <Cell key={index} fill={entry.color} />)}
                </Pie>
                <Tooltip contentStyle={styles.tooltip} />
                <Legend iconType="circle" />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* טרמינל מערכת בתחתית */}
        <div style={styles.terminalContainer}>
          <div style={styles.terminalHeader}>
            <span>SYSTEM LOG - LIVE FEED</span>
            <div style={styles.dot}></div>
          </div>
          <div style={styles.terminalBody}>
            <p style={styles.logText}>[{new Date().toLocaleTimeString()}] ...System initializing</p>
            <p style={styles.logText}>[{new Date().toLocaleTimeString()}] .Connection to Patrol Units established</p>
            <p style={{...styles.logText, color: '#64ffda'}}>
              [{new Date().toLocaleTimeString()}] BI Engine running. Monitoring {cars.length} units [OK]
            </p>
          </div>
        </div>
      </main>
    </div>
  );
};

const styles = {
  pageWrapper: { display: 'flex', minHeight: '100vh', backgroundColor: '#020c1b', direction: 'rtl' },
  mainContent: { flex: 1, padding: '40px', overflowY: 'auto' },
  header: { marginBottom: '40px', textAlign: 'left' },
  title: { color: '#ccd6f6', fontSize: '32px', letterSpacing: '4px', margin: 0, fontFamily: 'serif' },
  subtitle: { color: '#8892b0', fontSize: '14px', marginTop: '5px' },
  chartsGrid: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '30px', marginBottom: '30px' },
  chartCard: { background: '#112240', padding: '25px', borderRadius: '4px', border: '1px solid rgba(100, 255, 218, 0.1)' },
  cardLabel: { color: '#8892b0', fontSize: '12px', textAlign: 'left', marginBottom: '20px', textTransform: 'uppercase' },
  tooltip: { backgroundColor: '#0a192f', border: '1px solid #64ffda', borderRadius: '4px', textAlign: 'right' },
  terminalContainer: { background: '#020c1b', border: '1px solid #233554', borderRadius: '4px', fontFamily: 'monospace' },
  terminalHeader: { 
    background: '#112240', padding: '10px 20px', display: 'flex', justifyContent: 'space-between', 
    alignItems: 'center', fontSize: '12px', color: '#64ffda', borderBottom: '1px solid #233554' 
  },
  dot: { width: '8px', height: '8px', borderRadius: '50%', backgroundColor: '#64ffda' },
  terminalBody: { padding: '20px' },
  logText: { margin: '5px 0', color: '#8892b0', fontSize: '13px', textAlign: 'left' }
};

export default StatisticsPage;