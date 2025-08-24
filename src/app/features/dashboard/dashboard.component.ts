import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms'; // Import FormBuilder, etc.
import { AuthService } from 'src/app/core/services/auth.service';
import { ProfileService, UserProfile } from 'src/app/core/services/profile.service';
import { CalorieService } from 'src/app/core/services/calorie.service';
import { FoodLogService, LoggedFood } from 'src/app/core/services/food-log.service';
import { Observable } from 'rxjs';
import { map, switchMap } from 'rxjs/operators';

@Component({
  selector: 'app-dashboard',
  templateUrl: './dashboard.component.html',
  styleUrls: ['./dashboard.component.css']
})
export class DashboardComponent implements OnInit {
  userProfile$: Observable<UserProfile | null> = this.profileService.userProfile$;
  dailyCalorieGoal$: Observable<number | null>;
  todaysLog$!: Observable<LoggedFood[]>;
  
  // **** NEW: Form group for manual entry ****
  manualLogForm!: FormGroup;

  constructor(
    public authService: AuthService,
    private profileService: ProfileService,
    private calorieService: CalorieService,
    private foodLogService: FoodLogService,
    private fb: FormBuilder // Inject FormBuilder
  ) {
    this.dailyCalorieGoal$ = this.userProfile$.pipe(
      map(profile => {
        if (profile) {
          try {
            return this.calorieService.calculateDailyCalories(profile);
          } catch (error) {
            console.error('Could not calculate calories:', error);
            return null;
          }
        }
        return null;
      })
    );
  }

  ngOnInit(): void {
    this.todaysLog$ = this.foodLogService.getFoodLogForDate(new Date().toISOString().split('T')[0]);

    // **** NEW: Initialize the manual entry form ****
    this.manualLogForm = this.fb.group({
      name: ['', Validators.required],
      calories: [null, [Validators.required, Validators.min(0)]],
      // Additive optional macro fields for Quick Add
      protein: [null, [Validators.min(0)]],
      carbs: [null, [Validators.min(0)]],
      fat: [null, [Validators.min(0)]]
    });
  }

  // **** NEW: Method to handle form submission ****
  onManualLogSubmit(): void {
    if (this.manualLogForm.invalid) {
      return;
    }

    const { name, calories, protein, carbs, fat } = this.manualLogForm.value;

    const macrosProvided =
      protein != null || carbs != null || fat != null;

    const savePromise = macrosProvided
      ? this.foodLogService.addManualFoodLogWithMacros({
          name,
          calories: Number(calories),
          protein: protein != null ? Number(protein) : undefined,
          carbs: carbs != null ? Number(carbs) : undefined,
          fat: fat != null ? Number(fat) : undefined
        })
      : this.foodLogService.addManualFoodLog(name, calories);

    savePromise
      .then(() => {
        console.log('Manual entry saved!');
        this.manualLogForm.reset(); // Clear the form after submission
      })
      .catch(error => {
        console.error('Error saving manual entry:', error);
      });
  }
}
