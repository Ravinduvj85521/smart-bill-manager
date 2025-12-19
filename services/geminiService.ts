
import { GoogleGenAI } from "@google/genai";
import { Bill } from "../types";

export class GeminiService {
  // Use gemini-3-pro-preview for analysis tasks which require reasoning
  static async analyzeSpending(bills: Bill[]): Promise<string> {
    // Always initialize with named parameter and use process.env.API_KEY directly
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    
    const prompt = `
      As a personal financial advisor expert in Sri Lankan utility management, analyze the following utility bills (in Rs./LKR) and provide 3-4 actionable tips to save money.
      Consider common Sri Lankan contexts like CEB/LECO tariffs or Dialog/SLT internet packages.
      Format the response in concise bullet points.
      
      Bills Data:
      ${JSON.stringify(bills.map(b => ({ category: b.category, amount: b.amount, provider: b.provider })), null, 2)}
    `;

    try {
      const response = await ai.models.generateContent({
        model: 'gemini-3-pro-preview',
        contents: prompt,
        config: {
          temperature: 0.7,
        }
      });
      // response.text is a getter property, not a method
      return response.text || "I couldn't generate an analysis right now.";
    } catch (error) {
      console.error("Gemini Error:", error);
      return "An error occurred while analyzing your bills.";
    }
  }

  static async chatAboutBills(bills: Bill[], question: string): Promise<string> {
     const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

     const context = `The user has the following Sri Lankan utility bills (in Rs.): ${JSON.stringify(bills.map(b => `${b.provider} (${b.category}): Rs. ${b.amount} (due ${b.due_date})`))}`;
     
     try {
       const response = await ai.models.generateContent({
         model: 'gemini-3-flash-preview',
         contents: `${context}\n\nUser Question: ${question}\n\nPlease answer the user's question about their utilities. Provide answers based on Sri Lankan context if relevant.`,
       });
       return response.text || "I'm not sure how to answer that.";
     } catch (err) {
       return "Sorry, I'm having trouble connecting to the brain right now.";
     }
  }
}
