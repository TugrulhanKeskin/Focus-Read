import { GoogleGenAI } from "@google/genai";

const apiKey = process.env.API_KEY || '';

// Initialize only if key exists to avoid immediate crash, handle in calls
const ai = apiKey ? new GoogleGenAI({ apiKey }) : null;

export const generateReadingContent = async (topic: string): Promise<string> => {
  if (!ai) {
    throw new Error("API Key is missing. Please check your environment variables.");
  }

  try {
    const model = 'gemini-2.5-flash';
    const prompt = `Write a short, engaging, and educational article about "${topic}". 
    The text should be formatted as a single cohesive block of text without markdown headers, bullet points, or bold text. 
    Keep it between 150-300 words. Just plain text.`;

    const response = await ai.models.generateContent({
      model: model,
      contents: prompt,
    });

    return response.text || "Failed to generate content. Please try again.";
  } catch (error) {
    console.error("Gemini API Error:", error);
    throw new Error("Failed to connect to AI service.");
  }
};