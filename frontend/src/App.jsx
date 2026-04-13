import { useState, useEffect } from 'react';
import axios from 'axios';
import AuthView from './components/AuthView';
import Dashboard from './components/Dashboard';
import UploadView from './components/UploadView';
import Sidebar from './components/Sidebar';
import AuditLogs from './components/AuditLogs';
import './index.css';

const API_URL = 'http://localhost:5000/api';

function App() {
  const [user, setUser] = useState(() => JSON.parse(localStorage.getItem('user')));
  const [token, setToken] = useState(() => localStorage.getItem('token'));
  const [view, setView] = useState('dashboard');
  const [authMode, setAuthMode] = useState('login');
  const [records, setRecords] = useState([]);

  useEffect(() => {
    if (token) fetchRecords();
  }, [token]);

  const fetchRecords = async () => {
    try {
      const res = await axios.get(`${API_URL}/records`, {
        headers: { 'x-auth-token': token }
      });
      setRecords(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  const handleLogout = () => {
    localStorage.clear();
    setUser(null);
    setToken(null);
    setAuthMode('login');
  };

  if (!user) {
    return (
      <AuthView
        mode={authMode}
        setMode={setAuthMode}
        setUser={setUser}
        setToken={setToken}
        apiUrl={API_URL}
      />
    );
  }

  return (
    <div style={{ display: 'flex', minHeight: '100vh' }}>
      <Sidebar user={user} view={view} setView={setView} onLogout={handleLogout} />
      <main style={{ marginLeft: '260px', flex: 1, padding: '2rem' }}>
        {view === 'dashboard' && <Dashboard records={records} user={user} token={token} apiUrl={API_URL} />}
        {view === 'upload' && <UploadView token={token} apiUrl={API_URL} fetchRecords={fetchRecords} setView={setView} />}
        {view === 'audit' && <AuditLogs token={token} apiUrl={API_URL} />}
      </main>
    </div>
  );
}

export default App;
