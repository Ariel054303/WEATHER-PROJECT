// frontend/src/services/api.js

import axios from 'axios';

// עדכון הכתובת לפורט 5001 החדש
const API_URL = 'http://localhost:5001/api/weather/analyze';

export const fetchWeatherAndAnalysis = async (cityName) => {
  try {
    const response = await axios.post(API_URL, { city: cityName });
    return response.data;
  } catch (error) {
    console.error('שגיאת תקשורת:', error);
    throw new Error('שגיאה בתקשורת עם השרת');
  }
};