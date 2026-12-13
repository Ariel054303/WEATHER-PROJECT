// frontend/src/components/WeatherCard/WeatherCard.jsx

import React from 'react';
import './WeatherCard.css'; // ייבוא העיצוב הצמוד לרכיב

/**
 * רכיב להצגת נתוני מזג האוויר, המלצת הטיול והביגוד
 * @param {object} props.data - הנתונים שהגיעו מה-Backend
 */
function WeatherCard({ data }) {
  // אם עדיין אין נתונים, הרכיב לא יציג דבר
  if (!data) return null;

  return (
    <div className="weather-card">
      {/* כותרת: שם העיר והמדינה */}
      <h2>{data.city}, {data.country}</h2>

      {/* הצגת הטמפרטורה והרגשה בפועל */}
      <div className="temp-display">
        <span className="temp-main">{data.temp}°C</span>
        <span className="feels-like">מרגיש כמו {data.feelsLike}°C</span>
      </div>

      <p className="description">{data.description}</p>

      <hr className="divider" />

      {/* חלק 1: חיווי התאמת הטיול */}
      <div className={`trip-status ${data.isSuitable ? 'suitable' : 'not-suitable'}`}>
        <h3>{data.isSuitable ? '✅ הטיול מומלץ!' : '❌ הטיול אינו מומלץ'}</h3>
        <p>{data.tripReason}</p>
      </div>

      <hr className="divider" />

      {/* חלק 2: המלצת לבוש - "מה ללבוש?" */}
      <div className="outfit-section">
        <h3>👔 מה מומלץ ללבוש?</h3>
        <ul>
          {data.outfit && data.outfit.map((item, index) => (
            <li key={index}>{item}</li>
          ))}
        </ul>
      </div>
    </div>
  );
}

export default WeatherCard;