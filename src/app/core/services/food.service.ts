import { Injectable } from '@angular/core';
import { Observable, of } from 'rxjs';
import { Food } from '../models/food.model'; // <-- UPDATED IMPORT PATH

@Injectable({
  providedIn: 'root'
})
export class FoodService {
  constructor() { }

  searchFoods(query: string): Observable<Food[]> {
    // USDA integration removed. Return empty results for now.
    return of([]);
  }
}
