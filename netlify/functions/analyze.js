const { GoogleGenAI, Type } = require("@google/genai");

exports.handler = async (event) => {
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

    const ai = new GoogleGenAI({ apiKey });

    const prompt = `
      אתה מבקר ספרות הוגן, מקצועי ומאוזן.
      לפניך תמונה של כריכה קדמית ותקציר (כריכה אחורית) של ספר.
      נתח את הספר על סמך התקציר, העניין שהעלילה או הנושא מעוררים, ועיצוב הכריכה, והחזר ביקורת בעברית.
      אל תמציא פרטים שלא מופיעים בתמונות או בתקציר.
      
      הנחיות למתן ציון מאוזן והוגן (score):
      - השתמש בכל טווח הציונים בצורה טבעית והוגנת, אל תיתקע על מספר קבוע.
      - 1–4: ספר שנראה חלש, לא מושך, מבולבל או קלישאתי מאוד.
      - 5–6: ספר נחמד או שגרתי – מתאים בעיקר לחובבי הז'אנר.
      - 7: ספר טוב וזורם שכיף לקרוא.
      - 8: ספר מצוין, מסקרן ומעורר עניין רב (אל תהסס לתת 8 לספרים טובים באמת).
      - 9–10: ספר יוצא דופן, מרתק ומרשים במיוחד.
      - 0: אם התמונות אינן של ספר או שלא ניתן לקרוא מהן טקסט ברור.
    `;

    const response = await ai.models.generateContent({
      model: "gemini-4-hydrogen",
      contents: [prompt, coverPart, blurbPart],
      config: {
        temperature: 0.5,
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
              description: "רשימה של 3 חסרונות או נקודות למחשבה",
            },
            recommendation: {
              type: Type.STRING,
              description: "המלצה סופית של מבקר ב-2-3 משפטים קולחים",
            },
            score: {
              type: Type.INTEGER,
              description: "ציון הוגן ומאוזן בין 1 ל-10 (או 0 אם התמונה לא ברורה)",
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