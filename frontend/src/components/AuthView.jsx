import axios from 'axios';
import { useState } from 'react';

export default function AuthView({ mode, setMode, setUser, setToken, apiUrl }) {
  const [form, setForm] = useState({ name: '', email: '', password: '', role: 'user' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const endpoint = mode === 'login' ? '/auth/login' : '/auth/register';
      const res = await axios.post(`${apiUrl}${endpoint}`, form);
      localStorage.setItem('token', res.data.token);
      localStorage.setItem('user', JSON.stringify(res.data.user));
      setToken(res.data.token);
      setUser(res.data.user);
    } catch (err) {
      setError(err.response?.data?.msg || 'Something went wrong');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-bg">
      <div className="auth-card glass">
        <div className="auth-header">
          <div className="auth-icon"></div>
          <h1>HealthGuard</h1>
          <p>{mode === 'login' ? 'Sign in to your account' : 'Create a new account'}</p>
        </div>

        {error && <div className="error-msg">{error}</div>}

        <form onSubmit={handleSubmit} className="auth-form">
          {mode === 'register' && (
            <input
              className="input-field"
              type="text"
              placeholder="Full Name"
              required
              onChange={e => setForm({ ...form, name: e.target.value })}
            />
          )}
          <input
            className="input-field"
            type="email"
            placeholder="Email Address"
            required
            autoComplete="email"
            onChange={e => setForm({ ...form, email: e.target.value })}
          />
          <input
            className="input-field"
            type="password"
            placeholder="Password"
            required
            autoComplete="current-password"
            onChange={e => setForm({ ...form, password: e.target.value })}
          />
          <button className="btn-primary" type="submit" disabled={loading}>
            {loading ? 'Processing...' : mode === 'login' ? 'Sign In' : 'Create Account'}
          </button>
        </form>

        <p className="auth-switch">
          {mode === 'login' ? "New user? " : 'Already have an account? '}
          <button onClick={() => setMode(mode === 'login' ? 'register' : 'login')} className="link-btn">
            {mode === 'login' ? 'Register here' : 'Login here'}
          </button>
        </p>
      </div>
    </div>
  );
}
