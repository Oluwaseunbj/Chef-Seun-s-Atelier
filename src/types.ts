export interface Recipe {
  recipe_title: string;
  prep_time: string;
  cook_time: string;
  difficulty: string;
  ingredients_used: string[];
  instructions: string[];
  visuals: {
    ingredients_image_prompt: string;
    final_dish_image_prompt: string;
  };
}

export interface GenerationResponse {
  recipe: Recipe;
  images: {
    ingredients_image: string | null;
    final_dish_image: string | null;
  };
}

export interface PresetIngredient {
  name: string;
  category: "Protein" | "Vegetable" | "Dairy" | "Grain/Pantry" | "Fruit";
  emoji?: string;
}
