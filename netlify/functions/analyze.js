const { GoogleGenAI, Type } = require("@google/genai");

exports.handler = async (event) => {
  // מאפשר רק בקשות מסוג POST
  if (event.httpMethod !== "POST") {
    return {
      statusCode: 405,
      body: JSON.stringify({ error: "Method Not Allowed" }),
    };
  }

  try {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      return {
        statusCode: 500,
        body: JSON.stringify({ error: "מפתח GEMINI_API_KEY חסר בהגדרות השרת" }),
      };
    }

    const body = JSON.parse(event.body || "{}");
    const { cover_image, blurb_image } = body;

    if (!cover_image || !blurb_image) {
      return {
        statusCode: 400,
        body: JSON.stringify({ error: "יש להעלות גם תמונת כריכה וגם תמונת תקציר" }),
      };
    }

    // פירוק מחרוזות ה-Base64 לפורמט שהמודל דורש
    const parseDataUrl = (dataUrl) => {
      const [header, base64Data] = dataUrl.split(",");
      const mimeType = header.split(";")[0].split(":")[1];
      return {
        inlineData: {
          data: base64Data,
          mimeType: mimeType,
        },
      };
    };

    const coverPart = parseDataUrl(cover_image);
    const blurbPart = parseDataUrl(blurb_image);

    // אתחול הלקוח של גוגל
    const ai = new GoogleGenAI({ apiKey });

    const prompt = `
      אתה מבקר ספרות חד, אובייקטיבי וביקורתי.
      לפניך תמונה של כריכה קדמית ותקציר (כריכה אחורית) של ספר.
      נתח את הספר לעומק על סמך התקציר, מקוריות הרעיון, איכות הכתיבה המשתקפת ועיצוב הכריכה, והחזר ביקורת בעברית.
      אל תמציא פרטים שלא מופיעים בתמונות או בתקציר.
      
      הנחיות מחמירות למתן ציון (score):
      - אל תתן ציון 8 כברירת מחדל! השתמש בכל טווח הציונים.
      - 1–4: ספר שנראה חלש, קלישאתי, לא ברור או לא מושך.
      - 5–6: ספר בינוני או שגרתי – מתאים רק לחובבי הז'אנר הספציפי, ללא בשורה מיוחדת.
      - 7: ספר טוב ומהנה, אך צפוי או עם חסרונות מורגשים.
      - 8: ספר מוצלח מאוד, מקורי וסוחף מעל הממוצע.
      - 9–10: יצירת מופת נדירה ויוצאת דופן (שמור ציונים אלו רק לספרים מרשימים במיוחד).
      - 0: אם התמונות אינן של ספר או שלא ניתן לקרוא מהן טקסט ברור.
    `;

    // שליחת הבקשה למודל gemini-4-hydrogen עם סכמה קשיחה
    const response = await ai.models.generateContent({
      model: "gemini-4-hydrogen",
      contents: [prompt, coverPart, blurbPart],
      config: {
        temperature: 0.4,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            title: { type: Type.STRING, description: "שם הספר המדויק כפי שמופיע בתמונה" },
            genre: { type: Type.STRING, description: "ז'אנר מרכזי (למשל: מותחן, פנטזיה, עיון)" },
            target_audience: { type: Type.STRING, description: "קהל יעד אידיאלי" },
            pros: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: "רשימה של 3 יתרונות מרכזיים",
            },
            cons: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: "רשימה של 3 חסרונות או נקודות ביקורתיות אמיתיות",
            },
            recommendation: {
              type: Type.STRING,
              description: "המלצה סופית של מבקר ב-2-3 משפטים קולחים",
            },
            score: {
              type: Type.INTEGER,
              description: "ציון ביקורתי ומדויק בין 1 ל-10 לפי הסולם המחמיר (או 0 אם התמונה לא ברורה)",
            },
          },
          required: ["title", "genre", "target_audience", "pros", "cons", "recommendation", "score"],
        },
      },
    });

    return {
      statusCode: 200,
      headers: { "Content-Type": "application/json" },
      body: response.text,
    };
  } catch (error) {
    console.error("Analyze Error:", error);
    return {
      statusCode: 500,
      body: JSON.stringify({ error: "אירעה שגיאה בניתוח הספר: " + error.message }),
    };
  }
};