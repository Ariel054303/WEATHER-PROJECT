// backend/server.js
// קובץ השרת המעודכן - כולל שליפת מדדים מורחבים (לחות, רוח, זריחה ושקיעה)

const express = require('express');
const cors = require('cors');
const axios = require('axios');
const mongoose = require('mongoose');

const app = express();

app.use(cors({ origin: '*' }));
app.use(express.json());

// חיבור ל-MongoDB מקומי
const LOCAL_MONGO_URI = 'mongodb://127.0.0.1:27017/weather_app';

mongoose.connect(LOCAL_MONGO_URI)
  .then(() => console.log('[DATABASE] החיבור ל-MongoDB המקומי הצליח!'))
  .catch((err) => console.log('[DATABASE ERROR]', err.message));

// סכמת משתמש
const userSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  favorites: [{ type: String }],
  history: [{ city: String, date: { type: Date, default: Date.now } }]
});

const User = mongoose.model('User', userSchema);

// המרת קוד מזג אוויר לאייקון
function getWeatherIcon(code) {
  if (code === 0) return '☀️';
  if (code >= 1 && code <= 3) return '⛅';
  if (code >= 45 && code <= 48) return '🌫️';
  if (code >= 51 && code <= 67) return '🌧️';
  if (code >= 71 && code <= 77) return '❄️';
  if (code >= 80 && code <= 82) return '🌦️';
  if (code >= 95) return '🌩️';
  return '🌡️';
}

// מנוע חישוב המלצות לבוש
function analyzeWeather(temp) {
  let isSuitable = true;
  let tripReason = 'מזג אוויר מצוין לטיול מחוץ לבית!';
  let outfit = ['חולצה קצרה', 'מכנסיים נוחים', 'משקפי שמש'];

  if (temp < 12) {
    isSuitable = false;
    tripReason = 'קר בחוץ, מומלץ להתלבש חם.';
    outfit = ['מעיל חם', 'סוודר עבה', 'מכנסיים ארוכים', 'צעיף'];
  } else if (temp > 30) {
    isSuitable = false;
    tripReason = 'עומס חום כבד, מומלץ להימנע משהייה ממושכת בשמש.';
    outfit = ['ביגוד קל ונושם', 'כובע רחב שוליים', 'משקפי שמש', 'בקבוק מים'];
  }

  return { isSuitable, tripReason, outfit };
}

// שליפת פרופיל משתמש
app.get('/api/user/profile/:userId', async (req, res) => {
  try {
    const user = await User.findById(req.params.userId).select('-password');
    if (!user) return res.status(404).json({ message: 'משתמש לא נמצא' });
    return res.json(user);
  } catch (err) {
    return res.status(500).json({ message: 'שגיאה בשליפת נתוני משתמש' });
  }
});

// הרשמה
app.post('/api/auth/register', async (req, res) => {
  const { name, email, password } = req.body;
  try {
    if (!name || !email || !password) {
      return res.status(400).json({ message: 'נא למלא את כל השדות' });
    }

    const existingUser = await User.findOne({ email });
    if (existingUser) return res.status(400).json({ message: 'משתמש כבר קיים במערכת' });

    const newUser = new User({ name, email, password, favorites: [], history: [] });
    await newUser.save();

    return res.json({ 
      user: { id: newUser._id, name: newUser.name, email: newUser.email, favorites: [], history: [] } 
    });
  } catch (err) {
    return res.status(500).json({ message: 'שגיאה בהרשמה' });
  }
});

// התחברות
app.post('/api/auth/login', async (req, res) => {
  const { email, password } = req.body;
  try {
    if (!email || !password) {
      return res.status(400).json({ message: 'נא למלא אימייל וסיסמה' });
    }

    const user = await User.findOne({ email, password });
    if (!user) return res.status(400).json({ message: 'אימייל או סיסמה שגויים' });

    return res.json({ 
      user: { id: user._id, name: user.name, email: user.email, favorites: user.favorites, history: user.history } 
    });
  } catch (err) {
    return res.status(500).json({ message: 'שגיאה בהתחברות' });
  }
});

// ניהול מועדפים
app.post('/api/user/favorites', async (req, res) => {
  const { userId, city } = req.body;
  try {
    const user = await User.findById(userId);
    if (!user) return res.status(404).json({ message: 'משתמש לא נמצא' });

    const exists = user.favorites.includes(city);
    if (exists) {
      user.favorites = user.favorites.filter(c => c !== city);
    } else {
      user.favorites.push(city);
    }

    await user.save();
    return res.json({ favorites: user.favorites });
  } catch (err) {
    return res.status(500).json({ message: 'שגיאה בעדכון המועדפים' });
  }
});

// שליפת מזג אוויר + תחזית שבועית + מדדים מורחבים
app.post('/api/weather/analyze', async (req, res) => {
  const { city: cityName, userId } = req.body;
  const cityQuery = cityName || 'תל אביב';

  try {
    const geoUrl = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(cityQuery)}&count=1&language=he&format=json`;
    const geoRes = await axios.get(geoUrl);

    if (!geoRes.data.results || geoRes.data.results.length === 0) {
      return res.status(404).json({ message: 'העיר לא נמצאה' });
    }

    const { latitude, longitude, name, country } = geoRes.data.results[0];
    
    // שליפת נתונים נוכחיים מורחבים + תחזית
    const weatherUrl = `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current=temperature_2m,relative_humidity_2m,wind_speed_10m,weather_code&daily=weathercode,temperature_2m_max,temperature_2m_min,precipitation_probability_max,sunrise,sunset&timezone=auto`;
    const weatherRes = await axios.get(weatherUrl);

    const currentData = weatherRes.data.current;
    const dailyData = weatherRes.data.daily;

    const currentTemp = Math.round(currentData.temperature_2m);
    const humidity = currentData.relative_humidity_2m;
    const windSpeed = Math.round(currentData.wind_speed_10m);

    // עיבוד זמני זריחה ושקיעה
    const sunriseTime = dailyData.sunrise[0] ? dailyData.sunrise[0].split('T')[1].slice(0, 5) : '--:--';
    const sunsetTime = dailyData.sunset[0] ? dailyData.sunset[0].split('T')[1].slice(0, 5) : '--:--';

    const analysis = analyzeWeather(currentTemp);

    const weeklyForecast = dailyData.time.map((dateStr, index) => {
      const dateObj = new Date(dateStr);
      const dayName = dateObj.toLocaleDateString('he-IL', { weekday: 'short' });
      return {
        day: dayName,
        date: dateStr.split('-').slice(1).join('/'),
        maxTemp: Math.round(dailyData.temperature_2m_max[index]),
        minTemp: Math.round(dailyData.temperature_2m_min[index]),
        rainChance: dailyData.precipitation_probability_max ? dailyData.precipitation_probability_max[index] : 0,
        icon: getWeatherIcon(dailyData.weathercode[index])
      };
    });

    if (userId) {
      await User.findByIdAndUpdate(userId, {
        $push: { history: { $each: [{ city: name }], $position: 0, $slice: 10 } }
      });
    }

    return res.json({
      city: name,
      country: country || 'IL',
      temp: currentTemp,
      humidity: humidity,
      windSpeed: windSpeed,
      sunrise: sunriseTime,
      sunset: sunsetTime,
      isSuitable: analysis.isSuitable,
      tripReason: analysis.tripReason,
      outfit: analysis.outfit,
      weeklyForecast: weeklyForecast
    });
  } catch (error) {
    console.error('[SERVER ERROR]', error.message);
    return res.status(500).json({ message: 'שגיאה פנימית בשרת' });
  }
});

const PORT = 5001;
app.listen(PORT, () => console.log(`[SERVER] השרת רץ בפורט ${PORT}`));