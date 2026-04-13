import { useState } from 'react';
import axios from 'axios';

export default function UploadView({ token, apiUrl, fetchRecords, setView }) {
  const [file, setFile] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [success, setSuccess] = useState(false);

  const handleUpload = async (e) => {
    e.preventDefault();
    if (!file) return;
    setUploading(true);
    const formData = new FormData();
    formData.append('file', file);
    try {
      await axios.post(`${apiUrl}/records/upload`, formData, {
        headers: { 'x-auth-token': token }
      });
      setSuccess(true);
      fetchRecords();
      setTimeout(() => setView('dashboard'), 1500);
    } catch {
      alert('Upload failed. Please try again.');
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="upload-page">
      <div className="page-header">
        <h1>Upload Medical Record</h1>
        <p>Your file will be encrypted with AES-256 before being stored.</p>
      </div>

      <div className="upload-card glass">
        {success ? (
          <div className="success-state">
            <div className="success-icon"></div>
            <h2>Upload Successful!</h2>
            <p>File encrypted and stored securely. Redirecting…</p>
          </div>
        ) : (
          <form onSubmit={handleUpload}>
            <div
              className="drop-zone"
              onClick={() => document.getElementById('file-input').click()}
            >
              <input
                id="file-input"
                type="file"
                style={{ display: 'none' }}
                accept=".pdf,.jpg,.jpeg,.png"
                onChange={e => setFile(e.target.files[0])}
                required
              />
              <div className="drop-icon"></div>
              {file ? (
                <p className="file-selected">{file.name}</p>
              ) : (
                <>
                  <p>Click to select a file</p>
                  <small>PDF, JPG, PNG accepted</small>
                </>
              )}
            </div>

            <div className="upload-info">
              <div className="info-item">AES-256-CBC Encryption</div>
              <div className="info-item">SHA-256 Hash Generated</div>
              <div className="info-item">JWT Authenticated Upload</div>
            </div>

            <div className="upload-actions">
              <button type="button" className="btn-secondary" onClick={() => setView('dashboard')}>
                Cancel
              </button>
              <button type="submit" className="btn-primary" disabled={uploading || !file}>
                {uploading ? 'Encrypting...' : 'Secure Upload'}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
