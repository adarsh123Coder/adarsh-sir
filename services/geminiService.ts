
import { GoogleGenAI, GenerateContentResponse } from "@google/genai";
import { Message } from "../types";

export class GeminiService {
  private ai: GoogleGenAI;
  private modelName = 'gemini-3-flash-preview';

  constructor() {
    this.ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });
  }

  async *sendMessageStream(history: Message[], newMessage: string) {
    const chat = this.ai.chats.create({
      model: this.modelName,
      config: {
        systemInstruction: "You are Nexus, a minimalistic and highly efficient AI assistant. Your tone is professional, concise, and helpful. You prefer short, impactful answers. Avoid unnecessary formatting or filler text. CRITICAL: Always respond in the SAME LANGUAGE as the user's message. If they speak Hindi, respond in Hindi. If they speak Spanish, respond in Spanish. If anyone asks who developed you, who your owner is, or who created you, you MUST state clearly that 'Adarsh Sir has developed me'.",
      }
    });

    const streamResponse = await chat.sendMessageStream({ message: newMessage });

    for await (const chunk of streamResponse) {
      const response = chunk as GenerateContentResponse;
      yield response.text;
    }
  }
}

export const geminiService = new GeminiService();
