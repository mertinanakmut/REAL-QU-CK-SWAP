
import { GoogleGenAI, Type } from "@google/genai";
import { MarketAnalysis, VisualAnalysis } from "../types";

// Always create a new GoogleGenAI instance right before making an API call 
// to ensure it uses the most up-to-date API key from the environment/dialog.

export async function analyzeListingVisuals(base64Image: string, title?: string): Promise<VisualAnalysis> {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  const imagePart = {
    inlineData: {
      mimeType: 'image/jpeg',
      data: base64Image.split(',')[1], // Remove the data:image/jpeg;base64, prefix
    },
  };

  const prompt = `Analyze this product image for a general P2P marketplace. ${title ? `The user titled it "${title}".` : ''} 
  Determine the likely brand or model, condition (new, like_new, used, or worn), and look for any visual inconsistencies or damage.
  Return a JSON object.`;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: { parts: [imagePart, { text: prompt }] },
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            brand: { type: Type.STRING },
            detectedCondition: { type: Type.STRING, enum: ['new', 'like_new', 'used', 'worn'] },
            authenticityConfidence: { type: Type.NUMBER, description: "Confidence in the identification from 0 to 1." },
            visualRedFlags: { type: Type.ARRAY, items: { type: Type.STRING }, description: "Issues like scratches, dents, or wear." },
            descriptionMatch: { type: Type.BOOLEAN }
          },
          required: ["detectedCondition", "authenticityConfidence", "visualRedFlags", "descriptionMatch"]
        }
      }
    });

    const text = response.text;
    if (!text) throw new Error("No response from AI");
    return JSON.parse(text);
  } catch (error) {
    console.error("Gemini Visual Analysis Error:", error);
    throw error;
  }
}

export async function analyzeItemPrice(title: string, description: string): Promise<MarketAnalysis> {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  const prompt = `Analyze the current secondary market value for this item in a general marketplace. 
  Item Title: ${title}
  Item Description: ${description}
  
  Provide a suggested buy price for our platform (which should be about 65-75% of the resale value) and general market insights. Consider varied categories from tech to home.`;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-pro-preview',
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            suggestedPrice: { type: Type.NUMBER, description: "Suggested price the platform should offer." },
            confidence: { type: Type.NUMBER, description: "Confidence score from 0 to 1." },
            reasoning: { type: Type.STRING, description: "Market data or condition-based reasoning." },
            competitorPrices: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  source: { type: Type.STRING },
                  price: { type: Type.NUMBER }
                },
                required: ["source", "price"]
              }
            }
          },
          required: ["suggestedPrice", "confidence", "reasoning", "competitorPrices"]
        }
      }
    });

    const text = response.text;
    if (!text) throw new Error("No response from AI");

    let cleanText = text.trim();
    if (cleanText.startsWith('```')) {
      cleanText = cleanText.replace(/^```json\n?/, '').replace(/\n?```$/, '');
    }

    return JSON.parse(cleanText);
  } catch (error) {
    console.error("Gemini Price Analysis Error:", error);
    throw error;
  }
}

export async function generateListingDescription(title: string, category: string): Promise<string> {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: `Write a catchy, helpful marketplace description for a second-hand ${category} item titled "${title}". Focus on its benefits and features. Use bullet points. Keep it under 120 words.`,
    });

    return response.text || "No description generated.";
  } catch (error) {
    console.error("Gemini Description Generation Error:", error);
    return "YZ açıklaması oluşturulamadı.";
  }
}

export async function generateUserBio(username: string, categories: string[]): Promise<string> {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: `Create a friendly marketplace bio for "${username}" who sells ${categories.join(', ')}. Make it sound approachable and reliable. Under 50 words.`,
    });

    return response.text || "Passionate seller on QuickSwap.";
  } catch (error) {
    console.error("Gemini Bio Generation Error:", error);
    return "YZ profil yazısı oluşturulamadı.";
  }
}
