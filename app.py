from flask import Flask, request, jsonify, send_file
from google import genai
from google.genai import types
import os
import json
import base64
from dotenv import load_dotenv

# טעינת משתני הסביבה
load_dotenv()

app = Flask(__name__)

# אתחול הלקוח של גוגל - הוא לוקח אוטומטית את המפתח מקובץ ה-.env
api_key = os.environ.get("GEMINI_API_KEY")
client = genai.Client(api_key=api_key)

@app.route('/')
def index():
    return send_file('index.html')

def parse_image_data(data_url):
    """
    פונקציית עזר שמחלצת את סוג התמונה וממירה את התוכן
    לפורמט Bytes שהספרייה החדשה של גוגל דורשת.
    """
    header, encoded_data = data_url.split(",", 1)
    mime_type = header.split(";")[0].split(":")[1]
    
    # פענוח מחרוזת ה-Base64 חזרה למידע בינארי גולמי
    raw_bytes = base64.b64decode(encoded_data)
    
    return types.Part.from_bytes(
        data=raw_bytes,
        mime_type=mime_type
    )

@app.route('/api/analyze', methods=['POST'])
def analyze():
    data = request.json
    
    try:
        # הכנת חלקי התמונות
        cover_part = parse_image_data(data.get('cover_image'))
        blurb_part = parse_image_data(data.get('blurb_image'))
        
        prompt = """
        לפניך תמונה של כריכה קדמית ותקציר (כריכה אחורית) של ספר. 
        החזר אך ורק אובייקט JSON חוקי במבנה הבא, בעברית:
        {
            "title": "שם הספר",
            "genre": "ז'אנר מרכזי (למשל: מותחן, פנטזיה, עיון, רומן היסטורי)",
            "target_audience": "קהל יעד אידיאלי (למי הספר יתאים)",
            "pros": ["יתרון 1", "יתרון 2", "יתרון 3"],
            "cons": ["חיסרון 1", "חיסרון 2", "חיסרון 3"],
            "recommendation": "המלצה סופית של מבקר - האם כדאי לקרוא ולמה, ב-2-3 משפטים קולחים.",
            "score": 8
        }
        הערה לגבי הציון (score): תן ציון מספרי בין 1 ל-10 המייצג את איכות הספר וההמלצה עליו (1=גרוע מאוד, 10=מצוין). הציון חייב להיות מספר שלם, ללא טקסט.
        """
        
        # שליחת הבקשה למודל עם הספרייה החדשה
        response = client.models.generate_content(
            model='gemini-3.6-flash',
            contents=[prompt, cover_part, blurb_part],
            config=types.GenerateContentConfig(
                response_mime_type="application/json",
            )
        )
        
        # המרת התשובה למילון פייתון ושליחה חזרה לממשק
        result_dict = json.loads(response.text)
        return jsonify(result_dict)
        
    except Exception as e:
        print("Error:", e)
        return jsonify({"error": str(e)}), 500

if __name__ == '__main__':
    app.run(host='0.0.0.0', debug=True, port=5000)