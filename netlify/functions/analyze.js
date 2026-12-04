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
      לפניך תמונה של כריכה קדמית ותקציר (כריכה אחורית) של ספר.
      נתח את הספר והחזר ביקורת בעברית.
      אם התמונות אינן של ספר או שלא ניתן לקרוא מהן טקסט ברור, ציין זאת והחזר ציון 0.
    `;

    // שליחת הבקשה למודל gemini-4-hydrogen עם סכמה קשיחה
    const response = await ai.models.generateContent({
      model: "gemini-4-hydrogen",
      contents: [prompt, coverPart, blurbPart],
      config: {
        temperature: 0.2,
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
              description: "ציון מספרי שלם בין 1 ל-10 (או 0 אם התמונה לא ברורה)",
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