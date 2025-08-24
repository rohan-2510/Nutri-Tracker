import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ProfileService, UserProfile } from 'src/app/core/services/profile.service';
import { AuthService } from 'src/app/core/services/auth.service';
import { CalorieService } from 'src/app/core/services/calorie.service';
import { take } from 'rxjs/operators';

@Component({
  selector: 'app-profile',
  templateUrl: './profile.component.html',
  styleUrls: ['./profile.component.css']
})
export class ProfileComponent implements OnInit {
  profileForm!: FormGroup;
  uid: string | null = null;
  dailyCalorieGoal: number | null = null;

  constructor(
    private fb: FormBuilder,
    private profileService: ProfileService,
    public authService: AuthService,
    private calorieService: CalorieService
  ) { }

  ngOnInit(): void {
    this.profileForm = this.fb.group({
      age: [null, [Validators.required, Validators.min(1)]],
      gender: [null, Validators.required],
      height: [null, [Validators.required, Validators.min(1)]],
      weight: [null, [Validators.required, Validators.min(1)]],
      activityLevel: [null, Validators.required],
      goal: [null, Validators.required]
    });

    // Cleaned up logic to populate the form
    this.profileService.userProfile$.pipe(
      take(1) // We only need the first value to set up the form
    ).subscribe(profile => {
      // Get the current user's ID regardless of whether they have a profile yet
      this.uid = this.authService.currentUser?.uid || null;

      if (profile) {
        this.profileForm.patchValue(profile);
        this.calculateCalories(profile as UserProfile);
      }
    });
  }

  // Updated onSubmit to be an async function
  async onSubmit(): Promise<void> {
    if (this.profileForm.invalid || !this.uid) {
      return;
    }
    const profileData: Partial<UserProfile> = {
      uid: this.uid,
      ...this.profileForm.value
    };

    try {
      // Use await instead of .subscribe()
      await this.profileService.saveUserProfile(profileData);
      console.log('Profile saved successfully!');
      this.calculateCalories(profileData as UserProfile);
      // Optional: Add a success message for the user here
    } catch (error) {
      console.error('Error saving profile:', error);
      // Optional: Add an error message for the user here
    }
  }

  private calculateCalories(profile: UserProfile): void {
    try {
      this.dailyCalorieGoal = this.calorieService.calculateDailyCalories(profile);
    } catch (error) {
      console.error(error);
      this.dailyCalorieGoal = null;
    }
  }
}