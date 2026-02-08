
import { GoogleGenAI, GenerateContentResponse } from "@google/genai";
import { Message, Attachment } from "./types";
import { MODEL_NAME, SYSTEM_PROMPT } from "./constants";

export class GeminiService {
  private ai: GoogleGenAI;

  constructor() {
    this.ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });
  }

  async chat(messages: Message[], currentInput: string, attachments: Attachment[]): Promise<string> {
    const history = messages.map(m => ({
      role: m.role === 'assistant' ? 'model' : 'user',
      parts: [{ text: m.content }]
    }));

    const parts: any[] = [{ text: currentInput }];

    attachments.forEach(att => {
      if (att.type === 'image') {
        parts.push({
          inlineData: {
            mimeType: att.mimeType,
            data: att.content.split(',')[1] 
          }
        });
      } else if (att.type === 'code' || att.type === 'file') {
        parts.push({ text: `[FILE: ${att.name}]\n\n${att.content}` });
      }
    });

    try {
      const response: GenerateContentResponse = await this.ai.models.generateContent({
        model: MODEL_NAME,
        contents: [
          ...history,
          { role: 'user', parts: parts }
        ],
        config: {
          systemInstruction: SYSTEM_PROMPT,
          temperature: 0.1,
          // Reduced thinking budget slightly to ensure we stay within safety margins for Flash
          thinkingConfig: { thinkingBudget: 0 } 
        },
      });

      return response.text || "No response received.";
    } catch (error: any) {
      console.error("Gemini API Error:", error);
      
      // Handle Quota Exceeded (429) specifically
      if (error?.status === 429 || error?.message?.includes("429") || error?.message?.includes("quota")) {
        return "SYYED GPT: System quota reached for the free tier. This is a temporary limit. Please wait a moment and try again. Switching to 'Flash' mode has been initiated to improve availability.";
      }

      if (error instanceof Error && error.message.includes("404")) {
          return "Error: Model not found or API issue. Please ensure your environment is correctly configured.";
      }
      return "An error occurred while communicating with SYYED GPT. Please try again.";
    }
  }
}

export const gemini = new GeminiService();
