import { Injectable } from '@angular/core';
import {
  Firestore,
  collection,
  collectionData,
  doc,
  setDoc,
  updateDoc,
  deleteDoc,
  docData,
  Timestamp,
  getDocs
} from '@angular/fire/firestore';
import { AuthService } from './auth.service';
import { Food } from '../models/food.model';
import { Observable, of } from 'rxjs';
import { map, switchMap } from 'rxjs/operators';

export interface LoggedFood extends Food {
  id?: string;
  timestamp: Date | Timestamp; 
  quantity: number;
}

export interface DailyLogSummary {
  date: string;
  totalCalories: number;
}

// Additive: extended summary with macro totals
export interface DailyLogMacroSummary extends DailyLogSummary {
  totalProtein: number;
  totalCarbs: number;
  totalFat: number;
}

@Injectable({
  providedIn: 'root'
})
export class FoodLogService {

  constructor(
    private firestore: Firestore,
    private authService: AuthService
  ) { }

  getLogHistory(): Observable<DailyLogSummary[]> {
    return this.authService.user$.pipe(
      switchMap(async user => {
        if (!user) {
          return [];
        }
        const logHistory: DailyLogSummary[] = [];
        const foodLogColPath = `users/${user.uid}/food-log`;
        const dateCollections = await getDocs(collection(this.firestore, foodLogColPath));

        for (const dateDoc of dateCollections.docs) {
          const date = dateDoc.id;
          const entriesPath = `${foodLogColPath}/${date}/entries`;
          const entriesSnapshot = await getDocs(collection(this.firestore, entriesPath));
          let totalCalories = 0;
          entriesSnapshot.forEach(entryDoc => {
            const food = entryDoc.data() as LoggedFood;
            totalCalories += food.calories * food.quantity;
          });
          logHistory.push({ date, totalCalories });
        }
        return logHistory.sort((a, b) => b.date.localeCompare(a.date));
      })
    );
  }

  // Additive: history with macro totals
  getLogHistoryWithMacros(): Observable<DailyLogMacroSummary[]> {
    return this.authService.user$.pipe(
      switchMap(async user => {
        if (!user) {
          return [];
        }
        const logHistory: DailyLogMacroSummary[] = [];
        const foodLogColPath = `users/${user.uid}/food-log`;
        const dateCollections = await getDocs(collection(this.firestore, foodLogColPath));

        for (const dateDoc of dateCollections.docs) {
          const date = dateDoc.id;
          const entriesPath = `${foodLogColPath}/${date}/entries`;
          const entriesSnapshot = await getDocs(collection(this.firestore, entriesPath));
          let totalCalories = 0;
          let totalProtein = 0;
          let totalCarbs = 0;
          let totalFat = 0;
          entriesSnapshot.forEach(entryDoc => {
            const food = entryDoc.data() as LoggedFood;
            totalCalories += food.calories * food.quantity;
            totalProtein += (food.protein ?? 0) * food.quantity;
            totalCarbs += (food.carbs ?? 0) * food.quantity;
            totalFat += (food.fat ?? 0) * food.quantity;
          });
          logHistory.push({ date, totalCalories, totalProtein, totalCarbs, totalFat });
        }
        return logHistory.sort((a, b) => b.date.localeCompare(a.date));
      })
    );
  }

  // **** UPDATED to use async/await and create the date document ****
  async addFoodLog(food: Food, quantity: number): Promise<void> {
    const uid = this.authService.currentUser?.uid;
    if (!uid) {
      return Promise.reject('User not logged in');
    }

    const currentDate = new Date();
    const dateStr = currentDate.toISOString().split('T')[0];
    
    // Path to the parent date document
    const dateDocRef = doc(this.firestore, `users/${uid}/food-log/${dateStr}`);
    
    // Path to the new food entry within the 'entries' subcollection
    const entriesCollection = collection(dateDocRef, 'entries');
    const newFoodDocRef = doc(entriesCollection);

    const loggedFood: LoggedFood = {
      ...food,
      id: newFoodDocRef.id,
      quantity,
      timestamp: currentDate
    };

    // This ensures the parent date document exists
    await setDoc(dateDocRef, { lastUpdated: currentDate }, { merge: true });
    // This adds the new food log entry
    await setDoc(newFoodDocRef, loggedFood);
  }

  // **** UPDATED to use async/await and create the date document ****
  async addManualFoodLog(name: string, calories: number): Promise<void> {
    const uid = this.authService.currentUser?.uid;
    if (!uid) {
      return Promise.reject('User not logged in');
    }
    
    const currentDate = new Date();
    const dateStr = currentDate.toISOString().split('T')[0];

    const dateDocRef = doc(this.firestore, `users/${uid}/food-log/${dateStr}`);
    const entriesCollection = collection(dateDocRef, 'entries');
    const newFoodDocRef = doc(entriesCollection);

    const manualFood: LoggedFood = {
      id: newFoodDocRef.id,
      name: name,
      calories: calories,
      protein: 0,
      carbs: 0,
      fat: 0,
      servingSize: '1 serving',
      quantity: 1,
      timestamp: currentDate
    };
    
    await setDoc(dateDocRef, { lastUpdated: currentDate }, { merge: true });
    await setDoc(newFoodDocRef, manualFood);
  }

  // **** NEW: Add manual food log with macros (additive; does not modify existing methods) ****
  async addManualFoodLogWithMacros(options: {
    name: string;
    calories: number;
    protein?: number;
    carbs?: number;
    fat?: number;
    servingSize?: string;
    quantity?: number;
    timestamp?: Date;
  }): Promise<void> {
    const uid = this.authService.currentUser?.uid;
    if (!uid) {
      return Promise.reject('User not logged in');
    }

    const currentDate = options.timestamp ?? new Date();
    const dateStr = currentDate.toISOString().split('T')[0];

    const dateDocRef = doc(this.firestore, `users/${uid}/food-log/${dateStr}`);
    const entriesCollection = collection(dateDocRef, 'entries');
    const newFoodDocRef = doc(entriesCollection);

    const manualFood: LoggedFood = {
      id: newFoodDocRef.id,
      name: options.name,
      calories: options.calories,
      protein: options.protein ?? 0,
      carbs: options.carbs ?? 0,
      fat: options.fat ?? 0,
      servingSize: options.servingSize ?? '1 serving',
      quantity: options.quantity ?? 1,
      timestamp: currentDate
    };

    await setDoc(dateDocRef, { lastUpdated: currentDate }, { merge: true });
    await setDoc(newFoodDocRef, manualFood);
  }

  getFoodLogForDate(date: string): Observable<LoggedFood[]> {
    return this.authService.user$.pipe(
      switchMap(user => {
        if (user) {
          const logCollectionPath = `users/${user.uid}/food-log/${date}/entries`;
          const logCollection = collection(this.firestore, logCollectionPath);
          return collectionData(logCollection, { idField: 'id' }) as Observable<LoggedFood[]>;
        }
        return of([]);
      })
    );
  }

  private getJsDate(timestamp: Date | Timestamp): Date {
    if (timestamp && typeof (timestamp as Timestamp).toDate === 'function') {
      return (timestamp as Timestamp).toDate();
    }
    return timestamp as Date;
  }

  updateFoodLog(item: LoggedFood, newQuantity: number): Promise<void> {
    const uid = this.authService.currentUser?.uid;
    if (!uid || !item.id) {
      return Promise.reject('User not logged in or item ID missing');
    }
    const date = this.getJsDate(item.timestamp).toISOString().split('T')[0];
    const docPath = `users/${uid}/food-log/${date}/entries/${item.id}`;
    const docRef = doc(this.firestore, docPath);
    return updateDoc(docRef, { quantity: newQuantity });
  }

  deleteFoodLog(item: LoggedFood): Promise<void> {
    const uid = this.authService.currentUser?.uid;
    if (!uid || !item.id) {
      return Promise.reject('User not logged in or item ID missing');
    }
    const date = this.getJsDate(item.timestamp).toISOString().split('T')[0];
    const docPath = `users/${uid}/food-log/${date}/entries/${item.id}`;
    const docRef = doc(this.firestore, docPath);
    return deleteDoc(docRef);
  }
}
