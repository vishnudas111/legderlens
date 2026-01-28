

import { GoogleGenAI, Type } from "@google/genai";
import type { Transaction } from '../types';

const API_KEY = process.env.API_KEY;

if (!API_KEY) {
  throw new Error("API_KEY environment variable is not set");
}

const ai = new GoogleGenAI({ apiKey: API_KEY });

const model = 'gemini-3-pro-preview';

// FIX: The detailed prompt is now correctly placed in a `systemInstruction` constant, aligning with the AI API's best practices for providing persistent context and instructions to the model.
const systemInstruction = `You are an expert financial assistant specializing in extracting transaction data from bank statements. Your task is to analyze the provided bank statement file (which could be a single image or a multi-page PDF) and extract all individual financial transactions.

Please adhere to the following rules STRICTLY:
1.  **Process all pages** if the document is multi-page.
2.  **Ignore all non-transactional content**: This includes page headers, footers, bank logos, advertisements, summary tables (like "Total Deposits", "Total Withdrawals"), and informational text. Focus ONLY on the list of transactions.
3.  **Extract the following for each transaction**:
    *   **Date**: The date the transaction occurred. Format it as YYYY-MM-DD.
    *   **Description**: The full description of the transaction. If it spans multiple lines, combine them.
    *   **Amount**: The transaction amount.
    *   **Category**: A relevant category based on the description. Use one of the following: 'Salary', 'Groceries', 'Dining', 'Transport', 'Bills', 'Shopping', 'Entertainment', 'Health', 'Transfers', 'Fees', 'Other'.
4.  **Format the Amount**:
    *   Use a **negative** sign for all debits, withdrawals, payments, and expenses (e.g., -54.25).
    *   Use a **positive** number for all credits, deposits, and refunds (e.g., 2100.00). Do not include a '+' sign.
5.  **Return ONLY a valid JSON array** of objects, where each object represents a single transaction. Do not include any markdown formatting, introductory text, or explanations. The output must be parsable by JSON.parse().
`;

const responseSchema = {
  type: Type.ARRAY,
  items: {
    type: Type.OBJECT,
    properties: {
      date: { type: Type.STRING, description: "Transaction date in YYYY-MM-DD format." },
      description: { type: Type.STRING, description: "Full transaction description." },
      amount: { type: Type.NUMBER, description: "Transaction amount, negative for debits, positive for credits." },
      category: { type: Type.STRING, description: "One of: 'Salary', 'Groceries', 'Dining', 'Transport', 'Bills', 'Shopping', 'Entertainment', 'Health', 'Transfers', 'Fees', 'Other'." },
    },
    required: ["date", "description", "amount", "category"],
  },
};

export const extractTransactionsFromFile = async (
  base64Data: string,
  mimeType: string
): Promise<Transaction[]> => {
  try {
    const filePart = {
      inlineData: {
        data: base64Data,
        mimeType: mimeType,
      },
    };

    const textPart = {
      text: "Please extract all financial transactions from the provided document.",
    };

    // FIX: Refactored the `generateContent` call to use the `systemInstruction` config property, separating the model's role and instructions from the user's immediate request for a more robust and maintainable implementation.
    const response = await ai.models.generateContent({
      model,
      contents: { parts: [filePart, textPart] },
      config: {
        systemInstruction,
        responseMimeType: 'application/json',
        responseSchema: responseSchema,
      },
    });
    
    const jsonText = response.text;
    if (!jsonText) {
      console.error("AI service returned an empty response.");
      return [];
    }
    
    const parsedJson = JSON.parse(jsonText);
    return parsedJson as Transaction[];

  } catch (error) {
    console.error("Error calling AI service:", error);
    throw new Error("Failed to extract transactions from the file.");
  }
};
