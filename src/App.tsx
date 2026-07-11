import { useState } from "react";
import { ChefHat, AlertTriangle, RefreshCw, HelpCircle } from "lucide-react";
import ChefWelcome from "./components/ChefWelcome";
import IngredientSelector from "./components/IngredientSelector";
import CookingProgress from "./components/CookingProgress";
import RecipeDisplay from "./components/RecipeDisplay";
import { Recipe } from "./types";

export default function App() {
  const [selectedIngredients, setSelectedIngredients] = useState<string[]>([]);
  const [isGenerating, setIsGenerating] = useState(false);
  const [recipe, setRecipe] = useState<Recipe | null>(null);
  const [images, setImages] = useState<{
    ingredients_image: string | null;
    final_dish_image: string | null;
  }>({ ingredients_image: null, final_dish_image: null });
  const [error, setError] = useState<string | null>(null);

  // Load the standard preset recommended for testing in AI Studio
  const handleLoadSpecialPreset = () => {
    const preset = ["plantain (dodo)", "chicken breast", "onions", "tomatoes", "habanero (shombo)", "palm oil"];
    // Combine unique items only
    setSelectedIngredients((prev) => {
      const merged = new Set([...prev, ...preset]);
      return Array.from(merged);
    });
    setError(null);
  };

  const handleAddIngredient = (name: string) => {
    const formatted = name.trim().toLowerCase();
    if (formatted && !selectedIngredients.includes(formatted)) {
      setSelectedIngredients((prev) => [...prev, formatted]);
      setError(null);
    }
  };

  const handleRemoveIngredient = (name: string) => {
    setSelectedIngredients((prev) => prev.filter((item) => item !== name));
  };

  const handleClearAll = () => {
    setSelectedIngredients([]);
    setError(null);
  };

  const handleGenerateRecipe = async (dishName?: string | any) => {
    const isStringDish = typeof dishName === "string" && dishName.trim() !== "";
    const finalDishName = isStringDish ? dishName.trim() : undefined;

    if (!finalDishName && selectedIngredients.length === 0) return;
    setIsGenerating(true);
    setError(null);
    setRecipe(null);
    setImages({ ingredients_image: null, final_dish_image: null });

    try {
      const payload: any = {};
      if (finalDishName) {
        payload.specificDish = finalDishName;
        if (selectedIngredients.length > 0) {
          payload.ingredients = selectedIngredients;
        }
      } else {
        payload.ingredients = selectedIngredients;
      }

      const response = await fetch("/api/recipe", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "An error occurred while generating the recipe.");
      }

      setRecipe(data.recipe);
      setImages(data.images);
    } catch (err: any) {
      console.error(err);
      setError(err.message || "Failed to establish server connection. Please verify your API key configuration.");
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div id="app-root-container" className="min-h-screen bg-[#F9F7F2] text-[#1A1A1A] font-sans flex flex-col justify-between selection:bg-[#D95D39]/15 selection:text-[#D95D39] relative">
      
      {/* Navigation Header */}
      <header id="chef-nav-header" className="sticky top-0 z-40 bg-[#F9F7F2]/90 backdrop-blur-md border-b border-[#1A1A1A]/10 px-6 py-5">
        <div className="max-w-6xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-[#1A1A1A] rounded-lg text-[#F9F7F2]">
              <ChefHat className="w-5 h-5" />
            </div>
            <div>
              <span className="font-serif text-xl font-bold text-[#1A1A1A] tracking-tight block">
                Chef Seun's Atelier
              </span>
              <span className="text-[9px] tracking-[0.2em] uppercase opacity-60 block mt-0.5">
                The Atelier Gastronome
              </span>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <span className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-semibold bg-[#D95D39]/10 text-[#D95D39] border border-[#D95D39]/20">
              <span className="w-1.5 h-1.5 rounded-full bg-[#D95D39] animate-pulse" />
              Chef Server Active
            </span>
            <a
              href="https://ai.studio/build"
              target="_blank"
              rel="noreferrer"
              className="text-[#1A1A1A]/40 hover:text-[#1A1A1A] p-1.5 rounded-lg hover:bg-[#1A1A1A]/5 transition"
              title="Built for AI Studio"
            >
              <HelpCircle className="w-4 h-4" />
            </a>
          </div>
        </div>
      </header>

      {/* Main Container */}
      <main className="flex-1 w-full max-w-5xl mx-auto px-6 py-10 relative z-10">
        
        {/* Error Notification Block */}
        {error && (
          <div id="chef-error-banner" className="mb-8 bg-red-50/70 border border-red-200 rounded-xl p-5 text-red-900 max-w-2xl mx-auto shadow-xs">
            <div className="flex items-start gap-3">
              <AlertTriangle className="w-5 h-5 text-red-600 shrink-0 mt-0.5" />
              <div className="space-y-1">
                <h4 className="font-semibold text-sm">Culinary Generation Interrupted</h4>
                <p className="text-xs text-red-700 leading-relaxed">{error}</p>
                <div className="pt-2 flex items-center gap-2">
                  <button
                    onClick={handleGenerateRecipe}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold bg-red-100 hover:bg-red-200 text-red-900 px-3 py-1.5 rounded-lg transition duration-150"
                  >
                    <RefreshCw className="w-3 h-3" /> Retry Creation
                  </button>
                  <button
                    onClick={handleLoadSpecialPreset}
                    className="text-xs text-red-700 hover:text-red-900 underline underline-offset-2"
                  >
                    Reset with Special Preset
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Render Stage */}
        {isGenerating ? (
          <div className="py-12">
            <CookingProgress ingredients={selectedIngredients} />
          </div>
        ) : recipe ? (
          <RecipeDisplay
            recipe={recipe}
            images={images}
            onBack={() => {
              setRecipe(null);
              setImages({ ingredients_image: null, final_dish_image: null });
              setError(null);
            }}
          />
        ) : (
          <div className="space-y-10">
            <ChefWelcome onLoadPreset={handleLoadSpecialPreset} />
            <IngredientSelector
              selectedIngredients={selectedIngredients}
              onAddIngredient={handleAddIngredient}
              onRemoveIngredient={handleRemoveIngredient}
              onClearAll={handleClearAll}
              onGenerate={handleGenerateRecipe}
              isGenerating={isGenerating}
            />
          </div>
        )}
      </main>

      {/* Footer */}
      <footer id="chef-footer" className="bg-[#F9F7F2] border-t border-[#1A1A1A]/10 px-6 py-8 text-center text-[10px] text-[#1A1A1A]/50 font-mono">
        <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="serif italic text-sm text-[#1A1A1A] font-medium">
            Created by Chef Seun
          </div>
          <div className="flex items-center gap-4">
            <span>Powered by Gemini 3.5 & 3.1 Flash</span>
            <span className="text-[#1A1A1A]/20">|</span>
            <span>Server Side API Proxy</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
