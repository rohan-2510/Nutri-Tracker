import { Component } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { FoodLogService } from 'src/app/core/services/food-log.service';

@Component({
  selector: 'app-advanced-add',
  templateUrl: './advanced-add.component.html',
  styleUrls: ['./advanced-add.component.css']
})
export class AdvancedAddComponent {
  form: FormGroup;
  saving = false;
  saved = false;
  error: string | null = null;

  constructor(private fb: FormBuilder, private foodLogService: FoodLogService) {
    this.form = this.fb.group({
      name: ['', Validators.required],
      calories: [null, [Validators.required, Validators.min(0)]],
      protein: [0, [Validators.min(0)]],
      carbs: [0, [Validators.min(0)]],
      fat: [0, [Validators.min(0)]],
      servingSize: ['1 serving'],
      quantity: [1, [Validators.required, Validators.min(1)]]
    });
  }

  async submit(): Promise<void> {
    if (this.form.invalid || this.saving) return;
    this.saving = true;
    this.error = null;
    this.saved = false;
    try {
      const { name, calories, protein, carbs, fat, servingSize, quantity } = this.form.value;
      await this.foodLogService.addManualFoodLogWithMacros({
        name,
        calories: Number(calories),
        protein: Number(protein ?? 0),
        carbs: Number(carbs ?? 0),
        fat: Number(fat ?? 0),
        servingSize: servingSize || '1 serving',
        quantity: Number(quantity ?? 1)
      });
      this.form.reset({ protein: 0, carbs: 0, fat: 0, servingSize: '1 serving', quantity: 1 });
      this.saved = true;
    } catch (e: any) {
      this.error = e?.message || String(e);
    } finally {
      this.saving = false;
    }
  }
}
