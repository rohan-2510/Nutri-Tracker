import { Injectable } from '@angular/core';
import { UserProfile } from './profile.service';

@Injectable({
  providedIn: 'root'
})
export class CalorieService {

  constructor() { }

  calculateDailyCalories(profile: UserProfile): number {
    if (!profile.weight || !profile.height || !profile.age || !profile.gender || !profile.activityLevel || !profile.goal) {
      throw new Error('Incomplete user profile for calorie calculation.');
    }

    // Step 1: Calculate BMR using Mifflin-St Jeor Equation
    let bmr: number;
    if (profile.gender === 'male') {
      bmr = (10 * profile.weight) + (6.25 * profile.height) - (5 * profile.age) + 5;
    } else { // 'female' or 'other'
      bmr = (10 * profile.weight) + (6.25 * profile.height) - (5 * profile.age) - 161;
    }

    // Step 2: Adjust BMR by activity level to get TDEE
    const activityMultipliers = {
      sedentary: 1.2,
      light: 1.375,
      moderate: 1.55,
      active: 1.725,
      'very-active': 1.9
    };
    const tdee = bmr * activityMultipliers[profile.activityLevel];

    // Step 3: Adjust TDEE based on the user's goal
    let calorieGoal: number;
    switch (profile.goal) {
      case 'lose':
        calorieGoal = tdee - 500; // ~1 lb/week deficit
        break;
      case 'maintain':
        calorieGoal = tdee;
        break;
      case 'gain':
        calorieGoal = tdee + 500; // ~1 lb/week surplus
        break;
      default:
        calorieGoal = tdee;
    }

    return Math.round(calorieGoal);
  }
}
