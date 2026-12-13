// frontend/src/components/AuthModal.jsx

import React, { useState } from 'react';
import axios from 'axios';

export default function AuthModal({ isOpen, onClose, onLoginSuccess }) {
  const [isRegister, setIsRegister] = useState(false);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  if (!isOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    const endpoint = isRegister ? '/api/auth/register' : '/api/auth/login';
    const payload = isRegister ? { name, email, password } : { email, password };

    try {
      const res = await axios.post(`http://localhost:5001${endpoint}`, payload);
      onLoginSuccess(res.data.user);
      onClose();
    } catch (err) {
      setError(err.response?.data?.message || 'שגיאה בתקשורת עם השרת');
    }
  };

  return (
    <div style={styles.overlay}>
      <div style={styles.modal}>
        <h2 style={styles.title}>{isRegister ? 'הרשמה למערכת' : 'התחברות למערכת'}</h2>

        {error && <div style={styles.error}>{error}</div>}

        <form onSubmit={handleSubmit} style={styles.form}>
          {isRegister && (
            <input
              type="text"
              placeholder="שם מלא"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
              style={styles.input}
            />
          )}
          <input
            type="email"
            placeholder="אימייל"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            style={styles.input}
          />
          <input
            type="password"
            placeholder="סיסמה"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            style={styles.input}
          />

          <button type="submit" style={styles.submitBtn}>
            {isRegister ? 'הירשם עכשיו' : 'התחבר'}
          </button>
        </form>

        <p style={styles.toggleText}>
          {isRegister ? 'כבר יש לך חשבון?' : 'אין לך חשבון?'}
          <span
            onClick={() => { setIsRegister(!isRegister); setError(''); }}
            style={styles.toggleLink}
          >
            {isRegister ? ' התחבר כאן' : ' הירשם כאן'}
          </span>
        </p>

        <button onClick={onClose} style={styles.closeBtn}>סגור</button>
      </div>
    </div>
  );
}

const styles = {
  overlay: {
    position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
    backgroundColor: 'rgba(0,0,0,0.8)', display: 'flex', justifyContent: 'center', alignItems: 'center', zIndex: 1100
  },
  modal: {
    backgroundColor: '#1e293b', padding: '30px', borderRadius: '20px',
    maxWidth: '400px', width: '90%', textAlign: 'center', border: '1px solid #475569', color: '#fff'
  },
  title: { margin: '0 0 20px 0', color: '#38bdf8' },
  form: { display: 'flex', flexDirection: 'column', gap: '12px' },
  input: {
    padding: '12px', borderRadius: '8px', border: '1px solid #334155',
    backgroundColor: '#0f172a', color: '#fff', fontSize: '15px', textAlign: 'center'
  },
  submitBtn: {
    padding: '12px', borderRadius: '8px', border: 'none',
    background: 'linear-gradient(135deg, #3b82f6 0%, #1d4ed8 100%)',
    color: '#fff', fontWeight: 'bold', cursor: 'pointer', fontSize: '16px'
  },
  error: { backgroundColor: '#7f1d1d', color: '#fca5a5', padding: '8px', borderRadius: '6px', marginBottom: '10px' },
  toggleText: { marginTop: '15px', fontSize: '14px', color: '#94a3b8' },
  toggleLink: { color: '#38bdf8', cursor: 'pointer', fontWeight: 'bold' },
  closeBtn: { marginTop: '15px', width: '100%', padding: '8px', backgroundColor: '#475569', color: '#fff', border: 'none', borderRadius: '8px', cursor: 'pointer' }
};