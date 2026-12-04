# 📚 Smart Book Analyzer (מנתח הספרים החכם)

A mobile-friendly Hebrew (RTL) web application powered by **Google Gemini (`gemini-4-hydrogen`)** and **Netlify Functions**. Upload photos of a book's front cover and back-cover blurb to receive an instant, balanced literary review, genre classification, target audience, pros & cons, and a 1–10 critic score.

---

## ✨ Features

- **Dual-Image AI Analysis:** Analyzes both the front cover and back-cover summary simultaneously using `gemini-4-hydrogen` with structured JSON outputs.
- **Anti-Hallucination & Balanced Scoring:** Strictly grounded in the uploaded images with a calibrated 1–10 critic rating rubric.
- **Client-Side Image Compression:** Automatically resizes and compresses smartphone photos via HTML5 Canvas before upload to stay well within Netlify's 6MB payload limit.
- **Local Scan History:** Saves up to 20 recent book reviews in browser `localStorage` for quick offline reference, with individual or bulk deletion.
- **One-Tap Reset & Sharing:** Clear images to scan a new book in one click, copy formatted reviews to the clipboard, or share directly to WhatsApp.
- **Serverless & Secure:** Keeps the `GEMINI_API_KEY` hidden on the server side via Netlify Functions.