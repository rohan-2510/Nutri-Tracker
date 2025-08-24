import { Component } from '@angular/core';
import { FormBuilder, Validators } from '@angular/forms';
import { AiNutritionService } from 'src/app/core/services/ai-nutrition.service';
import { Food } from 'src/app/core/models/food.model';
import { FoodLogService } from 'src/app/core/services/food-log.service';

@Component({
  selector: 'app-ai-quick-add',
  templateUrl: './ai-quick-add.component.html',
  styleUrls: ['./ai-quick-add.component.css']
})
export class AiQuickAddComponent {
  loading = false;
  generated: Food | null = null;
  error: string | null = null;

  form = this.fb.group({
    description: ['', [Validators.required, Validators.minLength(3)]],
  });

  constructor(
    private fb: FormBuilder,
    private ai: AiNutritionService,
    private foodLog: FoodLogService
  ) {}

  async generate(): Promise<void> {
    this.error = null;
    this.generated = null;
    if (this.form.invalid) return;

    this.loading = true;
    try {
      const desc = this.form.value.description as string;
      this.generated = await this.ai.estimateNutritionFromText(desc);
    } catch (e: any) {
      this.error = e?.message || 'Failed to generate nutrition. Please try again.';
      console.error('[AI Quick Add] generate() error:', e);
    } finally {
      this.loading = false;
    }
  }

  async log(): Promise<void> {
    if (!this.generated) return;
    try {
      await this.foodLog.addManualFoodLogWithMacros({
        name: this.generated.name,
        calories: this.generated.calories,
        protein: this.generated.protein,
        carbs: this.generated.carbs,
        fat: this.generated.fat,
        servingSize: this.generated.servingSize,
        quantity: 1
      });
      // Reset after logging
      this.generated = null;
      this.form.reset();
    } catch (e) {
      console.error(e);
      this.error = 'Failed to save meal.';
    }
  }
}
