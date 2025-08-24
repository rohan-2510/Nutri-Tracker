export interface UsdaFoodNutrient {
  nutrientId: number;
  nutrientName: string;
  nutrientNumber: string;
  unitName: string;
  value: number;
}

export interface UsdaFood {
  fdcId: number;
  description: string;
  dataType: string;
  gtinUpc?: string;
  ingredients?: string;
  foodNutrients: UsdaFoodNutrient[];
}

export interface UsdaFoodSearchResponse {
  totalHits: number;
  currentPage: number;
  totalPages: number;
  foods: UsdaFood[];
}
