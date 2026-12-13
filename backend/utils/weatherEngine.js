// backend/utils/weatherEngine.js

/**
 * פונקציה המחשבת התאמה לטיול והמלצת לבוש לפי נתוני מזג אוויר
 * @param {number} temp - טמפרטורה במעלות צלזיוס
 * @param {string} condition - תיאור מצב האוויר (גשם, שמש וכו')
 * @returns {object} אובייקט הכולל תשובת התאמה, נימוק, ורשימת ביגוד מומלץ
 */
function analyzeWeather(temp, condition) {
  let isSuitable = true;
  let tripReason = 'מזג האוויר מעולה לטיול!';
  let outfit = [];

  const lowerCondition = condition ? condition.toLowerCase() : '';

  // 1. בדיקת התאמת הטיול לפי תנאי מזג האוויר
  if (lowerCondition.includes('rain') || lowerCondition.includes('thunderstorm')) {
    isSuitable = false;
    tripReason = 'צפוי גשם או סערה, הטיול אינו מומלץ בשל סכנת החלקה או שיטפונות.';
  } else if (temp > 34) {
    isSuitable = false;
    tripReason = `עומס חום כבד (${Math.round(temp)}°C). מומלץ להימנע מפעילות מאומצת בחוץ.`;
  } else if (temp < 6) {
    isSuitable = false;
    tripReason = `קור קיצוני (${Math.round(temp)}°C). הטיול דורש היערכות מיוחדת.`;
  }

  // 2. לוגיקת המלצת לבוש ("מה ללבוש?") לפי הטמפרטורה
  if (temp >= 28) {
    outfit.push('חולצה קצרה ואוורירית', 'מכנס קצר/קל', 'כובע שמש', 'משקפי שמש');
  } else if (temp >= 18 && temp < 28) {
    outfit.push('חולצה קצרה או ארוכה קלה', 'מכנסיים ארוכים קלים', 'עליונית קלה לערב');
  } else if (temp >= 10 && temp < 18) {
    outfit.push('ג\'קט או סוודר', 'חולצה ארוכה', 'מכנסיים ארוכים');
  } else {
    outfit.push('מעיל חם', 'סוודר עבה', 'צעיף וכובע צמר', 'ביגוד תרמי');
  }

  // תוספות ביגוד במקרה של גשם
  if (lowerCondition.includes('rain')) {
    outfit.push('מעיל גשם', 'מטריה', 'נעליים אטומות למים');
  }

  // תוספת הגנה בשמש
  if (temp > 22 && !lowerCondition.includes('rain')) {
    outfit.push('קרם הגנה');
  }

  return {
    isSuitable,  // true/false האם הטיול מומלץ
    tripReason,  // נימוק מפורט למשתמש
    outfit       // מערך של פריטי לבוש מומלצים
  };
}

// יצוא הפונקציה כדי שנוכל להשתמש בה בנתיבי השרת
module.exports = { analyzeWeather };
