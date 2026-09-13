# 📚 מנתח הספרים החכם (Smart Book Analyzer)

אפליקציית רשת (Web App) המנתחת כריכות ותקצירים (הכריכה האחורית) של ספרים באמצעות ה-**Gemini Vision API** של Google. המערכת מספקת ביקורת מיידית ומובנית הכוללת את ז'אנר הספר, קהל היעד, יתרונות וחסרונות, וציון מבקר כולל.

## ✨ תכונות עיקריות
* **העלאת תמונות:** ממשק משתמש (UI) נקי ורספונסיבי להעלאת תמונות של הכריכה הקדמית והאחורית בלחיצה מכל מכשיר.
* **ניתוח מבוסס AI:** שימוש במודל המתקדם `gemini-3.6-flash` לעיבוד וניתוח שתי התמונות במקביל.
* **תוצאות חכמות:** המודל מחזיר מידע בפורמט JSON מובנה (Structured Data) שמוצג בצורה דינמית וידידותית למשתמש.
* **ציון חזותי דינמי:** תצוגת ציון שמשנה את הצבע שלה (ירוק/כתום/אדום) בהתאם לדירוג שה-AI העניק לספר.

## 🛠️ טכנולוגיות
* **צד שרת (Backend):** Python, Flask
* **צד לקוח (Frontend):** HTML5, CSS3, Vanilla JavaScript
* **בינה מלאכותית (API):** Google GenAI SDK (`google-genai`)

## 🚀 הוראות התקנה והרצה מקומית

1. **הורדת הפרויקט (Clone):**
   ```bash
   git clone [https://github.com/YOUR_USERNAME/YOUR_REPO_NAME.git](https://github.com/YOUR_USERNAME/YOUR_REPO_NAME.git)
   cd YOUR_REPO_NAME
 1.התקנת הספריות הדרושות:
ודאו שמותקן אצלכם Python, ולאחר מכן הריצו בטרמינל:pip install flask google-genai python-dotenv
2.הגדרת משתני סביבה (Environment Variables):
צרו קובץ בשם .env בתיקייה הראשית של הפרויקט והוסיפו את מפתח ה-API שלכם מ-Google Gemini:GEMINI_API_KEY=your_api_key_here
3.הרצת השרת:python app.py
4.פתיחת האפליקציה בדפדפן:
היכנסו לכתובת הבאה:
http://localhost:5000