import { useState, useEffect } from 'react';
import axios from 'axios';

export default function AuditLogs({ token, apiUrl }) {
    const [logs, setLogs] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchLogs = async () => {
            try {
                const res = await axios.get(`${apiUrl}/records/audit-logs`, {
                    headers: { 'x-auth-token': token }
                });
                setLogs(res.data);
            } catch (err) {
                console.error('Failed to fetch logs');
            } finally {
                setLoading(false);
            }
        };
        fetchLogs();
    }, [apiUrl, token]);

    const getLogColor = (action) => {
        switch (action) {
            case 'INTEGRITY_FAIL': return '#ef4444';
            case 'AUTH_FAIL': return '#f59e0b';
            case 'UPLOAD': return '#10b981';
            case 'DOWNLOAD': return '#6366f1';
            default: return '#94a3b8';
        }
    };

    return (
        <div className="dashboard">
            <div className="page-header">
                <h1>System Audit Trail</h1>
                <p>Real-time security logs tracking all cryptographic operations and access attempts.</p>
            </div>

            <div className="glass table-card">
                <div className="table-header">
                    <h2>Security Events</h2>
                    <span className="badge">{logs.length} Total Logs</span>
                </div>

                {loading ? (
                    <div className="empty-state">Monitoring system...</div>
                ) : (
                    <div className="table-wrapper">
                        <table className="records-table">
                            <thead>
                                <tr>
                                    <th>Timestamp</th>
                                    <th>Action</th>
                                    <th>User / IP</th>
                                    <th>Details</th>
                                </tr>
                            </thead>
                            <tbody>
                                {logs.map((log) => (
                                    <tr key={log._id}>
                                        <td>{new Date(log.timestamp).toLocaleString()}</td>
                                        <td>
                                            <span className="info-item" style={{
                                                background: `${getLogColor(log.action)}20`,
                                                borderColor: `${getLogColor(log.action)}40`,
                                                color: getLogColor(log.action),
                                                fontWeight: 'bold'
                                            }}>
                                                {log.action}
                                            </span>
                                        </td>
                                        <td>
                                            <div>{log.userId?.name || 'Anonymous'}</div>
                                            <small style={{ color: 'var(--muted)' }}>{log.ipAddress}</small>
                                        </td>
                                        <td style={{ fontSize: '12px' }}>{log.details}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>
        </div>
    );
}
