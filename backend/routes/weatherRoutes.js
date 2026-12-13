// backend/routes/weatherRoutes.js

const express = require('express');
const router = express.Router();
const axios = require('axios');
const { analyzeWeather } = require('../utils/weatherEngine');

// נתיב POST לקבלת מזג אוויר וניתוח הטיול והלבוש
router.post('/analyze', async (req, res) => {
  const { city } = req.body;

  // 1. בדיקת תקינות הקלט
  if (!city) {
    return res.status(400).json({ message: 'נא לספק שם עיר' });
  }

  const API_KEY = process.env.WEATHER_API_KEY;

  // 2. בדיקה שהוגדר מפתח API בקובץ הסביבה
  if (!API_KEY) {
    return res.status(500).json({ message: 'מפתח ה-API אינו מוגדר בקובץ .env' });
  }

  try {
    // 3. פנייה ל-API החיצוני של OpenWeatherMap לקבלת מזג אוויר בזמן אמת
    const response = await axios.get(
      `https://api.openweathermap.org/data/2.5/weather?q=${encodeURIComponent(city)}&appid=${API_KEY}&units=metric&lang=he`
    );

    const data = response.data;
    const temp = data.main.temp;
    const condition = data.weather[0].main;
    const description = data.weather[0].description;

    // 4. הרצת אלגוריתם הניתוח והביגוד
    const analysis = analyzeWeather(temp, condition);

    // 5. החזרת התשובה המסודרת ללקוח (React)
    res.json({
      city: data.name,
      country: data.sys.country,
      temp: Math.round(temp),
      feelsLike: Math.round(data.main.feels_like),
      description: description,
      isSuitable: analysis.isSuitable,
      tripReason: analysis.tripReason,
      outfit: analysis.outfit
    });

  } catch (error) {
    // טיפול בשגיאות תקשורת או עיר שלא נמצאה
    res.status(500).json({ message: 'שגיאה בקבלת נתוני מזג האוויר. ודא ששם העיר תקין והמפתח פעיל.' });
  }
});

module.exports = router;