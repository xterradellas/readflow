import { GoogleGenAI, Type } from "@google/genai";

// Initialize the client. 
// Note: In a production app, the API key should be handled securely on the backend.
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export interface AIRecommendation {
  title: string;
  author: string;
  reason: string;
}

export const getBookRecommendations = async (
  query: string, 
  currentBooks: string[]
): Promise<AIRecommendation[]> => {
  try {
    const model = "gemini-2.5-flash";
    const prompt = `
      User is currently reading: ${currentBooks.join(", ")}.
      User is looking for: "${query}".
      
      Recommend 3 books. Return JSON with title, author, and a short reason.
    `;

    const response = await ai.models.generateContent({
      model,
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              title: { type: Type.STRING },
              author: { type: Type.STRING },
              reason: { type: Type.STRING },
            },
            required: ["title", "author", "reason"],
          },
        },
      },
    });

    if (response.text) {
      return JSON.parse(response.text) as AIRecommendation[];
    }
    return [];
  } catch (error) {
    console.error("Error fetching recommendations:", error);
    return [];
  }
};