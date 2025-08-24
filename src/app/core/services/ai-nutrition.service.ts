import { Injectable } from '@angular/core';
import { Food } from '../models/food.model';
import { environment } from '../../../environments/environment';

// Using the official Gemini SDK. Install with:
// npm install @google/generative-ai
import { GoogleGenerativeAI } from '@google/generative-ai';

@Injectable({ providedIn: 'root' })
export class AiNutritionService {
  private genAI: GoogleGenerativeAI | null = null;

  constructor() {
    const apiKey = environment?.geminiApi?.apiKey;
    if (apiKey) {
      this.genAI = new GoogleGenerativeAI(apiKey);
    } else {
      console.warn('[AiNutritionService] No Gemini API key configured. Set environment.geminiApi.apiKey');
    }
  }

  async estimateNutritionFromText(mealText: string): Promise<Food> {
    if (!this.genAI) {
      // Fallback minimal response to avoid breaking flows if key missing
      return {
        name: mealText.trim() || 'Meal',
        calories: 0,
        protein: 0,
        carbs: 0,
        fat: 0,
        servingSize: '1 serving'
      };
    }

    const model = this.genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });

    const prompt = `You are a nutrition estimator. Given a human meal description, output ONLY a strict JSON object with these exact fields and units per serving: \n\n{
      "name": string,              // concise meal name
      "servingSize": string,       // e.g., "1 plate" or "1 serving"
      "calories": number,          // kcal, integer if possible
      "protein": number,           // grams
      "carbs": number,             // grams
      "fat": number                // grams
    }

    Rules:
    - If quantity is included (e.g., "2 chapatis with dal"), assume the description is for a single meal serving and return typical total macros for that meal.
    - Be realistic for Indian foods when relevant.
    - Do not include any commentary, markdown, backticks, or extra text. JSON ONLY.`;

    const fullPrompt = `${prompt}\n\nMeal: ${mealText}`;

    const result = await model.generateContent(fullPrompt);
    const response = await result.response;
    const text = response.text();

    let data: any;
    try {
      data = JSON.parse(text);
    } catch (e) {
      // Try to coerce if model returned code-fences or extra text
      const match = text.match(/\{[\s\S]*\}/);
      if (match) {
        data = JSON.parse(match[0]);
      } else {
        console.warn('[AiNutritionService] Failed to parse Gemini response, returning fallback', text);
        return {
          name: mealText.trim() || 'Meal',
          calories: 0,
          protein: 0,
          carbs: 0,
          fat: 0,
          servingSize: '1 serving'
        };
      }
    }

    const food: Food = {
      name: (data?.name ?? mealText ?? 'Meal').toString(),
      servingSize: (data?.servingSize ?? '1 serving').toString(),
      calories: this.toNumber(data?.calories),
      protein: this.toNumber(data?.protein),
      carbs: this.toNumber(data?.carbs),
      fat: this.toNumber(data?.fat)
    };

    return food;
  }

  private toNumber(v: any, fallback = 0): number {
    if (v === null || v === undefined) return fallback;
    const n = Number(v);
    return Number.isFinite(n) ? n : fallback;
  }
}
