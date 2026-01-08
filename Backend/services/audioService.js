import googleTTS from "google-tts-api";
import { GoogleGenerativeAI } from "@google/generative-ai";
import dotenv from "dotenv";
dotenv.config();
const google = googleTTS;
const genAI = new GoogleGenerativeAI(process.env.GOOGLE_GEMINI_API_KEY);
const model = genAI.getGenerativeModel({ model: "gemini-3-flash-preview" });

export const generateLessonAudio = async (englishContentJSON) => {
  let fullText = "";
  if (Array.isArray(englishContentJSON)) {
    fullText = englishContentJSON
      .filter((b) => b.title && b.explanation)
      .map((b) => `${b.title}: ${b.explanation}`)
      .join(". ");
  }

  const prompt = `
    Act as a friendly Indian teacher. 
    Convert this technical explanation into a conversational "Hinglish" script (Hindi + English mix).
    Keep it concise (under 200 characters for demo purposes).
    
    Content: "${fullText.substring(0, 2000)}"
    
    Output: Return ONLY the raw script text.
  `;

  try {
    const result = await model.generateContent(prompt);
    const script = result.response.text();

    const audioUrl = google.getAudioUrl(script.substring(0, 200), {
      lang: "hi",
      slow: false,
      host: "https://translate.google.com",
    });

    return { audioUrl, script };
  } catch (error) {
    console.error("Audio Gen Error:", error);
    throw new Error("Failed to generate audio");
  }
};
