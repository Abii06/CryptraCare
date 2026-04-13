import axios from 'axios';

export default function Dashboard({ records, user, token, apiUrl }) {
  const downloadFile = async (id, name) => {
    try {
      const res = await axios.get(`${apiUrl}/records/download/${id}`, {
        headers: { 'x-auth-token': token },
        responseType: 'blob'
      });
      const url = window.URL.createObjectURL(new Blob([res.data]));
      const a = document.createElement('a');
      a.href = url;
      a.download = name;
      document.body.appendChild(a);
      a.click();
      a.remove();
    } catch {
      alert('Integrity check failed or unauthorized!');
    }
  };

  return (
    <div className="dashboard">
      <div className="page-header">
        <h1>Health Records Dashboard</h1>
        <p>All files are AES-256 encrypted. SHA-256 integrity verified on download.</p>
      </div>

      <div className="stats-grid">
        <div className="stat-card glass">
          <div className="stat-icon"></div>
          <div>
            <h3>{records.length}</h3>
            <p>Total Records</p>
          </div>
        </div>
        <div className="stat-card glass">
          <div className="stat-icon"></div>
          <div>
            <h3>AES-256</h3>
            <p>Encryption</p>
          </div>
        </div>
        <div className="stat-card glass">
          <div className="stat-icon"></div>
          <div>
            <h3>SHA-256</h3>
            <p>Integrity Hash</p>
          </div>
        </div>
        <div className="stat-card glass">
          <div className="stat-icon"></div>
          <div>
            <h3>JWT</h3>
            <p>Auth Secured</p>
          </div>
        </div>
      </div>

      <div className="glass table-card">
        <div className="table-header">
          <h2>Medical Records</h2>
          <span className="badge">{records.length} files</span>
        </div>

        {records.length === 0 ? (
          <div className="empty-state">
            <p>No records found. Upload your first medical document.</p>
          </div>
        ) : (
          <div className="table-wrapper">
            <table className="records-table">
              <thead>
                <tr>
                  <th>Document</th>
                  {user.role === 'admin' && <th>Patient</th>}
                  <th>Date Uploaded</th>
                  <th>Hash (SHA-256)</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {records.map(r => (
                  <tr key={r._id}>
                    <td>
                      <span className="file-icon"></span>{r.originalName}
                    </td>
                    {user.role === 'admin' && <td>{r.userId?.name || 'N/A'}</td>}
                    <td>{new Date(r.createdAt).toLocaleDateString()}</td>
                    <td className="hash-cell">{r.fileHash.substring(0, 20)}…</td>
                    <td>
                      <button
                        className="btn-download"
                        onClick={() => downloadFile(r._id, r.originalName)}
                      >
                        Decrypt & Download
                      </button>
                    </td>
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
