// frontend/src/pages/HomePage/HomePage.jsx
// קובץ העמוד הראשי - ייצוא default תקין ומלא

import React, { useState } from 'react';
import axios from 'axios';
import Navbar from '../../components/Navbar';
import AuthModal from '../../components/AuthModal';
import './HomePage.css';

export default function HomePage() {
  const [city, setCity] = useState('');
  const [weatherData, setWeatherData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [showUserMenu, setShowUserMenu] = useState(false);
  const [showOutfitModal, setShowOutfitModal] = useState(false);
  const [showRainModal, setShowRainModal] = useState(false);
  const [user, setUser] = useState(null);
  const [isAuthOpen, setIsAuthOpen] = useState(false);

  const popularCities = ['תל אביב', 'ירושלים', 'לונדון', 'ניו יורק'];

  const refreshUserData = async () => {
    if (!user?.id) return;
    try {
      const res = await axios.get(`http://localhost:5001/api/user/profile/${user.id}`);
      setUser(prev => ({ ...prev, favorites: res.data.favorites, history: res.data.history }));
    } catch (err) {
      console.error('שגיאה בטעינת פרופיל:', err);
    }
  };

  const handleSearch = async (cityName) => {
    const searchTarget = cityName || city;
    if (!searchTarget.trim()) return;

    setLoading(true);
    try {
      const res = await axios.post('http://localhost:5001/api/weather/analyze', {
        city: searchTarget,
        userId: user?.id
      });
      setWeatherData(res.data);
      refreshUserData();
    } catch (err) {
      alert('שגיאה בשליפת מזג אוויר');
    } finally {
      setLoading(false);
    }
  };

  const toggleFavorite = async (cityName) => {
    if (!user) {
      setIsAuthOpen(true);
      return;
    }
    try {
      const res = await axios.post('http://localhost:5001/api/user/favorites', {
        userId: user.id,
        city: cityName
      });
      setUser(prev => ({ ...prev, favorites: res.data.favorites }));
    } catch (err) {
      console.error('שגיאה בעדכון מועדפים:', err);
    }
  };

  const resetHome = () => {
    setCity('');
    setWeatherData(null);
    setShowUserMenu(false);
  };

  const isFav = user?.favorites?.includes(weatherData?.city);

  return (
    <div className="page-container">
      {/* סרטון רקע HD */}
      <video autoPlay loop muted playsInline className="bg-video">
        <source src="/videos/background.mp4" type="video/mp4" />
      </video>

      {/* שכבת כהות */}
      <div className="overlay"></div>

      <div className="content-wrapper">
        <Navbar 
          user={user} 
          onLogout={() => { setUser(null); setShowUserMenu(false); }} 
          onOpenAuth={() => setIsAuthOpen(true)}
          onToggleUserMenu={() => { setShowUserMenu(!showUserMenu); refreshUserData(); }}
          onResetHome={resetHome}
        />

        <main className="main-layout">
          {/* תפריט אזור אישי */}
          {showUserMenu && user && (
            <div className="glass-sidebar">
              <h2 className="sidebar-title">👤 האזור האישי - {user.name}</h2>
              
              <h3 className="section-header">⭐ ערים מועדפות:</h3>
              {user.favorites?.length === 0 ? (
                <p className="empty-text">אין ערים מועדפות עדיין</p>
              ) : (
                <ul className="user-list">
                  {user.favorites.map((favCity, i) => (
                    <li key={i} className="list-item">
                      <span className="city-link" onClick={() => handleSearch(favCity)}>
                        📍 {favCity}
                      </span>
                      <button onClick={() => toggleFavorite(favCity)} className="remove-btn">
                        ❌ הסר
                      </button>
                    </li>
                  ))}
                </ul>
              )}

              <h3 style={{ marginTop: '12px' }} className="section-header">🕒 היסטוריית חיפושים:</h3>
              <ul className="user-list">
                {user.history?.map((item, i) => (
                  <li key={i} className="history-item" onClick={() => handleSearch(item.city)}>
                    🔍 {item.city}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* מרכז העמוד */}
          <div className="center-container">
            {/* כרטיסיית חיפוש מרכזית */}
            <div className="glass-card">
              <h1 className="main-heading">WEATHER PROJECT</h1>
              <p className="sub-heading">ניתוח אקלים בזמן אמת והמלצות לבוש לטיולים</p>

              <form onSubmit={(e) => { e.preventDefault(); handleSearch(city); }} className="search-form">
                <input 
                  type="text" 
                  value={city} 
                  onChange={(e) => setCity(e.target.value)} 
                  placeholder="הכנס שם עיר (למשל: ירושלים, פריז)..." 
                  className="styled-input"
                />
                <button type="submit" className="styled-btn">
                  {loading ? 'מארגן נתונים...' : 'חפש עיר'}
                </button>
              </form>

              {weatherData && (
                <div className="result-box">
                  <h2 className="city-name-text">{weatherData.city}, {weatherData.country}</h2>
                  <div className="temp-display">{weatherData.temp}°C</div>
                  
                  {/* כרטיסיות מדדים מורחבים */}
                  <div className="metrics-grid">
                    <div className="metric-card">
                      <span className="metric-icon">💧</span>
                      <span className="metric-label">לחות</span>
                      <span className="metric-value">{weatherData.humidity}%</span>
                    </div>
                    <div className="metric-card">
                      <span className="metric-icon">💨</span>
                      <span className="metric-label">רוח</span>
                      <span className="metric-value">{weatherData.windSpeed} קמ"ש</span>
                    </div>
                    <div className="metric-card">
                      <span className="metric-icon">🌅</span>
                      <span className="metric-label">זריחה</span>
                      <span className="metric-value">{weatherData.sunrise}</span>
                    </div>
                    <div className="metric-card">
                      <span className="metric-icon">🌇</span>
                      <span className="metric-label">שקיעה</span>
                      <span className="metric-value">{weatherData.sunset}</span>
                    </div>
                  </div>

                  <div className="action-buttons-wrapper">
                    <button onClick={() => toggleFavorite(weatherData.city)} className="fav-btn">
                      {isFav ? '⭐ מוסר ממועדפים' : '☆ הוסף למועדפים'}
                    </button>
                    <button onClick={() => setShowOutfitModal(true)} className="outfit-btn">
                      👕 מה מומלץ ללבוש?
                    </button>
                    <button onClick={() => setShowRainModal(true)} className="rain-btn">
                      🌧️ סיכוי לגשם השבוע
                    </button>
                  </div>

                  {/* תחזית שבועית ל-7 ימים */}
                  {weatherData.weeklyForecast && (
                    <div className="weekly-container">
                      <div className="weekly-title">📅 תחזית ל-7 הימים הקרובים</div>
                      <div className="weekly-grid">
                        {weatherData.weeklyForecast.map((dayItem, i) => (
                          <div key={i} className="weekly-card">
                            <span className="weekly-day">{dayItem.day}</span>
                            <span className="weekly-icon">{dayItem.icon}</span>
                            <span className="weekly-temp">{dayItem.maxTemp}° / {dayItem.minTemp}°</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* 4 כרטיסיות מומלצות */}
            <div className="popular-section">
              <h3 className="popular-title">🌍 ערים מומלצות לחיפוש מהיר</h3>
              <div className="popular-grid">
                {popularCities.map((cityName, index) => (
                  <button 
                    key={index} 
                    onClick={() => handleSearch(cityName)} 
                    className="popular-card"
                  >
                    <span className="popular-icon">🏙️</span>
                    <span className="popular-text">{cityName}</span>
                  </button>
                ))}
              </div>
            </div>
          </div>
        </main>

        {/* פוטר */}
        <footer className="footer-container">
          <p className="footer-text">
            © 2026 WEATHER PROJECT - כל הזכויות שמורות | מערכת חכמה לחיזוי אקלים והתאמת לבוש
          </p>
        </footer>
      </div>

      {/* מודל המלצות לבוש */}
      {showOutfitModal && weatherData && (
        <div className="modal-overlay">
          <div className="modal-content">
            <h2 className="modal-title">👔 המלצת לבוש עבור {weatherData.city}</h2>
            <p className="modal-description">{weatherData.tripReason}</p>
            
            <h3 className="modal-section-title">פריטים מומלצים:</h3>
            
            <ul className="outfit-list">
              {weatherData.outfit.map((item, index) => (
                <li key={index} className="outfit-list-item">
                  <span>{item}</span>
                  <span>✨</span>
                </li>
              ))}
            </ul>
            
            <button onClick={() => setShowOutfitModal(false)} className="modal-close-btn">
              סגור
            </button>
          </div>
        </div>
      )}

      {/* מודל סיכוי לגשם */}
      {showRainModal && weatherData && (
        <div className="modal-overlay">
          <div className="modal-content">
            <h2 className="modal-title">🌧️ סיכוי לרדת גשם ב-{weatherData.city}</h2>
            <p className="modal-description">תחזית אחוזי המשקעים ל-7 הימים הקרובים:</p>
            
            <div style={{ margin: '15px 0' }}>
              {weatherData.weeklyForecast?.map((dayItem, index) => (
                <div key={index} className="rain-row">
                  <div className="rain-label-group">
                    <span>{dayItem.day} ({dayItem.date})</span>
                    <span>{dayItem.rainChance}%</span>
                  </div>
                  <div className="progress-bar-bg">
                    <div 
                      className="progress-bar-fill" 
                      style={{ width: `${dayItem.rainChance}%` }}
                    ></div>
                  </div>
                </div>
              ))}
            </div>

            <button onClick={() => setShowRainModal(false)} className="modal-close-btn">
              סגור
            </button>
          </div>
        </div>
      )}

      <AuthModal 
        isOpen={isAuthOpen} 
        onClose={() => setIsAuthOpen(false)} 
        onLoginSuccess={(loggedInUser) => setUser(loggedInUser)} 
      />
    </div>
  );
}