import { Injectable } from '@angular/core';
import { doc, docData, Firestore, setDoc } from '@angular/fire/firestore';
import { from, Observable, of } from 'rxjs'; // Corrected line
import { map, switchMap } from 'rxjs/operators';
import { AuthService } from './auth.service';

export interface UserProfile {
  uid: string;
  email?: string;
  age?: number;
  gender?: 'male' | 'female' | 'other';
  height?: number; // in cm
  weight?: number; // in kg
  activityLevel?: 'sedentary' | 'light' | 'moderate' | 'active' | 'very-active';
  goal?: 'lose' | 'maintain' | 'gain';
}

@Injectable({
  providedIn: 'root'
})
export class ProfileService {

  constructor(private firestore: Firestore, private authService: AuthService) { }

  get userProfile$(): Observable<UserProfile | null> {
    return this.authService.user$.pipe(
      switchMap(user => {
        if (user) {
          const userDocRef = doc(this.firestore, `users/${user.uid}`);
          // docData emits undefined if the document doesn't exist.
          // We pipe this and map 'undefined' to 'null' for clarity.
          return (docData(userDocRef) as Observable<UserProfile | undefined>).pipe(
            map(profile => profile || null)
          );
        }
        // If there is no user, there is no profile.
        return of(null);
      })
    );
  }

  // Updated to use async/await and return a proper Promise
  async saveUserProfile(profile: Partial<UserProfile>): Promise<void> {
    const user = this.authService.currentUser;
    if (user) {
      const userDocRef = doc(this.firestore, `users/${user.uid}`);
      await setDoc(userDocRef, profile, { merge: true });
    } else {
      return Promise.reject('User not logged in');
    }
  }
}