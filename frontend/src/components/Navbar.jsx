// frontend/src/components/Navbar.jsx

import React from 'react';

export default function Navbar({ user, onLogout, onOpenAuth, onToggleUserMenu, onResetHome }) {
  return (
    <nav style={styles.nav}>
      {/* לוגו האתר - לחיץ ומחזיר לדף הבית */}
      <div style={styles.logoContainer} onClick={onResetHome} title="חזרה לדף הבית">
        <div style={styles.iconWrapper}>
          <span style={styles.logoIcon}>🌤️</span>
        </div>
        <div style={styles.textWrapper}>
          <span style={styles.logoTitle}>WEATHER</span>
          <span style={styles.logoSubtitle}>PROJECT</span>
        </div>
      </div>

      <div>
        {user ? (
          <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
            <button onClick={onToggleUserMenu} style={styles.userMenuBtn}>
              👤 האזור האישי ({user.name})
            </button>
            <button onClick={onLogout} style={styles.logoutBtn}>התנתק</button>
          </div>
        ) : (
          <button onClick={onOpenAuth} style={styles.authBtn}>התחברות / הרשמה</button>
        )}
      </div>
    </nav>
  );
}

const styles = {
  nav: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: '15px 40px',
    backgroundColor: 'rgba(15, 23, 42, 0.75)',
    backdropFilter: 'blur(12px)',
    WebkitBackdropFilter: 'blur(12px)',
    borderBottom: '1px solid rgba(255, 255, 255, 0.1)',
    position: 'sticky',
    top: 0,
    zIndex: 100
  },
  logoContainer: {
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
    cursor: 'pointer',
    userSelect: 'none'
  },
  iconWrapper: {
    width: '45px',
    height: '45px',
    borderRadius: '12px',
    background: 'linear-gradient(135deg, rgba(56, 189, 248, 0.2) 0%, rgba(129, 140, 248, 0.2) 100%)',
    border: '1px solid rgba(56, 189, 248, 0.4)',
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    boxShadow: '0 0 15px rgba(56, 189, 248, 0.2)'
  },
  logoIcon: { fontSize: '26px' },
  textWrapper: { display: 'flex', flexDirection: 'column', textAlign: 'right' },
  logoTitle: {
    fontSize: '20px',
    fontWeight: '900',
    letterSpacing: '1px',
    background: 'linear-gradient(90deg, #38bdf8, #818cf8)',
    WebkitBackgroundClip: 'text',
    WebkitTextFillColor: 'transparent',
    lineHeight: '1.1'
  },
  logoSubtitle: { fontSize: '11px', fontWeight: '700', color: '#94a3b8', letterSpacing: '2px' },
  userMenuBtn: {
    padding: '10px 20px', borderRadius: '12px', border: '1px solid #38bdf8',
    backgroundColor: 'rgba(56, 189, 248, 0.15)', color: '#38bdf8', fontSize: '15px', fontWeight: 'bold', cursor: 'pointer'
  },
  logoutBtn: { padding: '10px 18px', borderRadius: '12px', border: 'none', backgroundColor: 'rgba(255,255,255,0.1)', color: '#f8fafc', fontSize: '14px', cursor: 'pointer' },
  authBtn: {
    padding: '12px 24px', borderRadius: '12px', border: 'none',
    background: 'linear-gradient(135deg, #3b82f6 0%, #1d4ed8 100%)', color: '#fff', fontSize: '15px', fontWeight: 'bold', cursor: 'pointer',
    boxShadow: '0 4px 15px rgba(59, 130, 246, 0.4)'
  }
};