import { GoogleGenAI, Type } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || "" });

export interface Suggestion {
  type: 'recycle' | 'repurpose' | 'diy';
  title: string;
  description: string;
  steps?: string[];
  materials?: string[];
}

export interface AnalysisResult {
  itemName: string;
  confidence: number;
  suggestions: Suggestion[];
}

export async function analyzeItem(base64Image: string): Promise<AnalysisResult> {
  const model = "gemini-3-flash-preview";
  
  const prompt = `Analyze this image of an unused item. 
  1. Identify the item.
  2. Provide 3-5 creative suggestions for what to do with it.
  3. Categorize each suggestion as either 'recycle' (suggest specific eco-friendly ways to recycle or properly dispose of the item), 'repurpose' (use for another simple purpose), or 'diy' (a creative project).
  4. For 'diy' and 'recycle' suggestions, include a list of materials (if applicable) and step-by-step instructions or guidelines. For 'recycle', focus on eco-friendly methods and local recycling center guidelines.`;

  const response = await ai.models.generateContent({
    model,
    contents: [
      {
        parts: [
          { text: prompt },
          {
            inlineData: {
              mimeType: "image/jpeg",
              data: base64Image.split(',')[1] || base64Image
            }
          }
        ]
      }
    ],
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          itemName: { type: Type.STRING },
          confidence: { type: Type.NUMBER },
          suggestions: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                type: { type: Type.STRING, enum: ['recycle', 'repurpose', 'diy'] },
                title: { type: Type.STRING },
                description: { type: Type.STRING },
                steps: { 
                  type: Type.ARRAY, 
                  items: { type: Type.STRING } 
                },
                materials: { 
                  type: Type.ARRAY, 
                  items: { type: Type.STRING } 
                }
              },
              required: ['type', 'title', 'description']
            }
          }
        },
        required: ['itemName', 'suggestions']
      }
    }
  });

  try {
    return JSON.parse(response.text || "{}") as AnalysisResult;
  } catch (e) {
    console.error("Failed to parse Gemini response", e);
    throw new Error("Could not analyze item. Please try again.");
  }
}
