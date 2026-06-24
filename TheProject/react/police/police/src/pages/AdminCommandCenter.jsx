import React from 'react';
import Sidebar from '../components/layout/Sidebar';
import StatsDashboard from '../features/incidents/StatsDashboard';
import InvestigatorPage from './InvestigatorPage';

const AdminCommandCenter = () => {
    return (
        <div style={cyberStyles.wrapper}>
            <Sidebar />
            <main style={cyberStyles.content}>
                <header style={cyberStyles.header}>
                    <h1 style={cyberStyles.title}>COMMAND CENTER // OPERATIONAL VIEW</h1>
                </header>
                
                <section style={cyberStyles.dashboardSection}>
                    <StatsDashboard />
                </section>

                {/* כאן אנחנו משלבים את תוכן החוקר */}
                <section style={{ marginBottom: '25px' }}>
                    <InvestigatorPage />
                </section>

                <div style={cyberStyles.grid}>
                    <div className="glass-panel" style={cyberStyles.panel}>
                        <h4 style={cyberStyles.subTitle}>ACTIVE FIELD UNITS</h4>
                    </div>
                    <div className="glass-panel" style={cyberStyles.panel}>
                        <h4 style={cyberStyles.subTitle}>SYSTEM ALERTS</h4>
                    </div>
                </div>
            </main>
        </div>
    );
};

const cyberStyles = {
    wrapper: { display: 'flex', height: '100vh', background: '#020617', color: '#ccd6f6', fontFamily: 'monospace' },
    content: { flex: 1, padding: '25px', overflowY: 'auto' },
    header: { borderBottom: '1px solid #00f2fe', paddingBottom: '10px', marginBottom: '20px' },
    title: { color: '#00f2fe', fontSize: '1.5rem', margin: 0, letterSpacing: '2px' },
    dashboardSection: { marginBottom: '25px' },
    grid: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' },
    panel: { padding: '20px', background: 'rgba(17, 34, 64, 0.4)', borderRadius: '8px', border: '1px solid rgba(0, 242, 254, 0.2)' },
    subTitle: { color: '#64ffda', margin: '0 0 10px 0' }
};

export default AdminCommandCenter;