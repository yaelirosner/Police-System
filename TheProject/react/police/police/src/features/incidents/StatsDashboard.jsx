 import React from 'react';
import { BarChart, Bar, ResponsiveContainer, Cell, Tooltip } from 'recharts';
import { useGetStatsByTypeQuery, useGetModelAccuracyQuery } from './incidentsApi';

const StatsDashboard = () => {
    const { data: stats = {} } = useGetStatsByTypeQuery();
    const { data: accuracy = 0.88 } = useGetModelAccuracyQuery();
    const chartData = Object.entries(stats).map(([name, value]) => ({ name, value }));

    return (
        <div style={styles.container}>
            <div style={styles.card}>
                <h4 style={styles.title}>📊 פילוח נתונים בזמן אמת</h4>
                <ResponsiveContainer width="100%" height={120}>
                    <BarChart data={chartData}>
                        <Tooltip contentStyle={{background: '#020617', border: '1px solid #00f2fe'}} />
                        <Bar dataKey="value">
                            {chartData.map((_, index) => (
                                <Cell key={index} fill={['#64ffda', '#00f2fe', '#3b82f6'][index % 3]} />
                            ))}
                        </Bar>
                    </BarChart>
                </ResponsiveContainer>
            </div>
            <div style={styles.cardCenter}>
                <h4 style={styles.title}>🎯 רמת דיוק חיזוי</h4>
                <div style={styles.accValue}>{(accuracy * 100).toFixed(0)}%</div>
                <div style={styles.progressBar}>
                    <div style={{...styles.progressFill, width: `${accuracy*100}%`}}></div>
                </div>
            </div>
        </div>
    );
};

const styles = {
    container: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px' },
    card: { padding: '15px', background: 'rgba(2, 6, 23, 0.8)', borderRadius: '8px', border: '1px solid #00f2fe' },
    cardCenter: { padding: '15px', textAlign: 'center', background: 'rgba(2, 6, 23, 0.8)', borderRadius: '8px', border: '1px solid #00f2fe' },
    title: { color: '#00f2fe', marginTop: 0, fontSize: '0.8rem', textAlign: 'right' },
    accValue: { fontSize: '2.5rem', fontWeight: 'bold', color: '#00f2fe', textShadow: '0 0 10px rgba(0, 242, 254, 0.5)' },
    progressBar: { height: '4px', background: '#020c1b', borderRadius: '2px', overflow: 'hidden' },
    progressFill: { height: '100%', background: 'linear-gradient(90deg, #64ffda, #00f2fe)' }
};

export default StatsDashboard;