import React, { useState } from 'react';
import api from '../api.js';
import { useNavigate } from 'react-router-dom';

export default function LoginPage() {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  async function submit(e) {
    e.preventDefault();
    if (!username || !password) {
      setError('Both fields required');
      return;
    }
    setError('');
    try {
      setLoading(true);
      const { data } = await api.post('/api/login', { username, password });
      localStorage.setItem('token', data.token);
      localStorage.setItem('username', data.username);
      navigate('/');
    } catch (err) {
      const msg = err.response?.data?.message || 'Invalid login details';
      setError(msg);
      // show alert per requirement
      if (typeof window !== 'undefined') window.alert(msg);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="login-wrapper">
      <div className="login-header">Login Page</div>
      <form className="login-form" onSubmit={submit}>
        <label>User Name</label>
        <input value={username} onChange={(e) => setUsername(e.target.value)} />
        <label>Password</label>
        <input
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />
        <div></div>
        <div>
          {error && (
            <div className="error-msg" style={{ marginBottom: '6px' }}>
              {error}
            </div>
          )}
          <button type="submit" disabled={loading}>
            {loading ? 'Login...' : 'Login'}
          </button>
        </div>
      </form>
    </div>
  );
}
