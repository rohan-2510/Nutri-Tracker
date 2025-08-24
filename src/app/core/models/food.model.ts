// This interface defines the structure of a food item.
// By keeping it in its own file, we avoid circular dependencies.
export interface Food {
    name: string;
    calories: number;
    protein: number;
    carbs: number;
    fat: number;
    servingSize: string;
}