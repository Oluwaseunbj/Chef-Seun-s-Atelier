import React, { useState } from "react";
import { Plus, X, ListPlus, Trash2, ArrowRight } from "lucide-react";
import { PresetIngredient } from "../types";

interface IngredientSelectorProps {
  selectedIngredients: string[];
  onAddIngredient: (name: string) => void;
  onRemoveIngredient: (name: string) => void;
  onClearAll: () => void;
  onGenerate: (dishName?: string) => void;
  isGenerating: boolean;
}

const POPULAR_INGREDIENTS: PresetIngredient[] = [
  { name: "eggs", category: "Protein", emoji: "🥚" },
  { name: "chicken breast", category: "Protein", emoji: "🍗" },
  { name: "goat meat", category: "Protein", emoji: "🥩" },
  { name: "tilapia fish", category: "Protein", emoji: "🐟" },
  { name: "tofu", category: "Protein", emoji: "🫘" },
  { name: "onions", category: "Vegetable", emoji: "🧅" },
  { name: "tomatoes", category: "Vegetable", emoji: "🍅" },
  { name: "spinach (efo)", category: "Vegetable", emoji: "🥬" },
  { name: "garlic", category: "Vegetable", emoji: "🧄" },
  { name: "habanero (shombo)", category: "Vegetable", emoji: "🌶️" },
  { name: "bell peppers (tatashe)", category: "Vegetable", emoji: "🫑" },
  { name: "cheddar cheese", category: "Dairy", emoji: "🧀" },
  { name: "butter", category: "Dairy", emoji: "🧈" },
  { name: "milk", category: "Dairy", emoji: "🥛" },
  { name: "plantain (dodo)", category: "Grain/Pantry", emoji: "🍌" },
  { name: "yam", category: "Grain/Pantry", emoji: "🥔" },
  { name: "rice", category: "Grain/Pantry", emoji: "🍚" },
  { name: "egusi seeds", category: "Grain/Pantry", emoji: "🌰" },
  { name: "palm oil", category: "Grain/Pantry", emoji: "🫗" },
  { name: "pasta", category: "Grain/Pantry", emoji: "🍝" },
];

const getIngredientEmoji = (name: string): string => {
  const normalized = name.toLowerCase();
  const preset = POPULAR_INGREDIENTS.find(p => p.name === normalized);
  if (preset && preset.emoji) return preset.emoji;
  
  if (normalized.includes("chicken") || normalized.includes("poultry") || normalized.includes("breast")) return "🍗";
  if (normalized.includes("beef") || normalized.includes("meat") || normalized.includes("steak") || normalized.includes("lamb") || normalized.includes("suya")) return "🥩";
  if (normalized.includes("pork") || normalized.includes("ham") || normalized.includes("chop")) return "🍖";
  if (normalized.includes("bacon") || normalized.includes("sausage")) return "🥓";
  if (normalized.includes("fish") || normalized.includes("salmon") || normalized.includes("tuna") || normalized.includes("tilapia") || normalized.includes("cod")) return "🐟";
  if (normalized.includes("shrimp") || normalized.includes("prawn")) return "🍤";
  if (normalized.includes("seafood") || normalized.includes("crab") || normalized.includes("lobster")) return "🦀";
  if (normalized.includes("egg")) return "🥚";
  if (normalized.includes("onion")) return "🧅";
  if (normalized.includes("tomato")) return "🍅";
  if (normalized.includes("spinach") || normalized.includes("lettuce") || normalized.includes("salad") || normalized.includes("green") || normalized.includes("efo") || normalized.includes("ewedu")) return "🥬";
  if (normalized.includes("garlic")) return "🧄";
  if (normalized.includes("pepper") || normalized.includes("chili") || normalized.includes("capsicum") || normalized.includes("habanero") || normalized.includes("shombo") || normalized.includes("tatashe")) return "🫑";
  if (normalized.includes("mushroom")) return "🍄";
  if (normalized.includes("cheese") || normalized.includes("cheddar")) return "🧀";
  if (normalized.includes("butter") || normalized.includes("margarine")) return "🧈";
  if (normalized.includes("milk") || normalized.includes("cream")) return "🥛";
  if (normalized.includes("bread") || normalized.includes("toast") || normalized.includes("loaf")) return "🍞";
  if (normalized.includes("rice") || normalized.includes("jollof")) return "🍚";
  if (normalized.includes("pasta") || normalized.includes("noodle") || normalized.includes("spaghetti") || normalized.includes("indomie")) return "🍝";
  if (normalized.includes("potato") || normalized.includes("yam") || normalized.includes("fry") || normalized.includes("chips")) return "🥔";
  if (normalized.includes("carrot")) return "🥕";
  if (normalized.includes("corn")) return "🌽";
  if (normalized.includes("broccoli") || normalized.includes("cauliflower")) return "🥦";
  if (normalized.includes("oil") || normalized.includes("olive")) return "🫗";
  if (normalized.includes("lemon") || normalized.includes("lime")) return "🍋";
  if (normalized.includes("apple")) return "🍎";
  if (normalized.includes("banana") || normalized.includes("plantain") || normalized.includes("dodo")) return "🍌";
  if (normalized.includes("berry") || normalized.includes("strawberry") || normalized.includes("blueberry")) return "🍓";
  if (normalized.includes("orange") || normalized.includes("citrus")) return "🍊";
  if (normalized.includes("grape")) return "🍇";
  if (normalized.includes("egusi")) return "🌰";
  if (normalized.includes("melon") || normalized.includes("watermelon")) return "🍉";
  if (normalized.includes("peach")) return "🍑";
  if (normalized.includes("pineapple")) return "🍍";
  if (normalized.includes("coconut")) return "🥥";
  if (normalized.includes("avocado")) return "🥑";
  if (normalized.includes("herb") || normalized.includes("basil") || normalized.includes("parsley") || normalized.includes("cilantro") || normalized.includes("thyme") || normalized.includes("rosemary")) return "🌿";
  if (normalized.includes("spice") || normalized.includes("curry") || normalized.includes("cinnamon") || normalized.includes("ginger")) return "🫚";
  if (normalized.includes("sugar") || normalized.includes("sweetener") || normalized.includes("honey")) return "🍯";
  if (normalized.includes("salt") || normalized.includes("pepper")) return "🧂";
  if (normalized.includes("flour") || normalized.includes("baking") || normalized.includes("powder") || normalized.includes("semolina") || normalized.includes("garri")) return "🌾";
  if (normalized.includes("sauce") || normalized.includes("ketchup") || normalized.includes("soy") || normalized.includes("mustard") || normalized.includes("mayo")) return "🥫";
  if (normalized.includes("wine") || normalized.includes("alcohol") || normalized.includes("beer")) return "🍷";
  if (normalized.includes("water") || normalized.includes("liquid") || normalized.includes("juice")) return "🥤";
  if (normalized.includes("chocolate") || normalized.includes("cocoa")) return "🍫";
  if (normalized.includes("nut") || normalized.includes("peanut") || normalized.includes("almond") || normalized.includes("walnut") || normalized.includes("cashew")) return "🥜";
  
  return "🏷️";
};

export default function IngredientSelector({
  selectedIngredients,
  onAddIngredient,
  onRemoveIngredient,
  onClearAll,
  onGenerate,
  isGenerating,
}: IngredientSelectorProps) {
  const [customInput, setCustomInput] = useState("");
  const [directDish, setDirectDish] = useState("");

  const handleAddCustom = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = customInput.trim().toLowerCase();
    if (trimmed) {
      onAddIngredient(trimmed);
      setCustomInput("");
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") {
      e.preventDefault();
      const trimmed = customInput.trim().toLowerCase();
      if (trimmed) {
        onAddIngredient(trimmed);
        setCustomInput("");
      }
    }
  };

  const togglePopular = (name: string) => {
    if (selectedIngredients.includes(name)) {
      onRemoveIngredient(name);
    } else {
      onAddIngredient(name);
    }
  };

  // Group popular ingredients by category
  const categories = Array.from(new Set(POPULAR_INGREDIENTS.map((item) => item.category)));

  return (
    <div id="ingredient-selector-root" className="grid grid-cols-1 lg:grid-cols-3 gap-8">
      {/* Popular Presets & Add Custom */}
      <div id="chef-pantry-container" className="lg:col-span-2 bg-white border border-[#1A1A1A]/10 rounded-2xl p-8 shadow-xs">
        <div className="flex items-center gap-3 mb-6 pb-4 border-b border-[#1A1A1A]/5">
          <div className="p-2.5 bg-[#F9F7F2] border border-[#1A1A1A]/10 rounded-xl text-[#1A1A1A]">
            <ListPlus className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-xl font-serif font-bold text-[#1A1A1A]">Ingredient Selection</h2>
            <p className="text-xs text-[#1A1A1A]/60">Select items from our pantry or type your own below</p>
          </div>
        </div>

        {/* Sensory Kitchen Corner: Fresh Bell Peppers & Produce */}
        <div className="bg-[#F9F7F2] border border-[#1A1A1A]/5 rounded-xl p-5 mb-6 flex flex-col md:flex-row gap-5 items-center relative overflow-hidden">
          <div className="absolute top-0 right-0 w-32 h-full opacity-10 pointer-events-none">
            {/* Background design accents */}
          </div>
          <img 
            src="https://images.unsplash.com/photo-1595855759920-86582396756a?auto=format&fit=crop&q=80&w=400" 
            alt="Vibrant red bell peppers and fresh hot peppers" 
            referrerPolicy="no-referrer"
            className="w-24 h-24 object-cover rounded-xl border border-[#1A1A1A]/10 shadow-sm shrink-0" 
          />
          <div className="text-center md:text-left">
            <span className="text-[9px] uppercase tracking-widest font-mono font-semibold text-[#D95D39] bg-[#D95D39]/10 px-2 py-0.5 rounded">
              Chef's Aroma Base
            </span>
            <h3 className="font-serif font-bold text-[#1A1A1A] text-lg mt-1.5 mb-1">
              Fresh Produce & Bell Peppers
            </h3>
            <p className="text-xs text-[#1A1A1A]/70 leading-relaxed font-light max-w-xl">
              I curate my recipes starting with a vibrant pepper base. Mixing sweet <strong className="font-semibold text-[#1A1A1A]">tatashe (bell peppers)</strong>, fire-hot <strong className="font-semibold text-[#1A1A1A]">shombo (cayenne)</strong>, and golden sweet <strong className="font-semibold text-[#1A1A1A]">dodo (plantains)</strong> unlocks authentic, deep flavor foundations.
            </p>
          </div>
        </div>

        {/* Custom Input Form */}
        <form onSubmit={handleAddCustom} className="mb-8">
          <div className="flex gap-2">
            <div className="relative flex-1">
              <input
                id="input-custom-ingredient"
                type="text"
                value={customInput}
                onChange={(e) => setCustomInput(e.target.value)}
                onKeyDown={handleKeyPress}
                placeholder="Type ingredient (e.g. fresh basil, mushrooms, smoked salmon...)"
                className="w-full px-4 py-3.5 bg-[#F9F7F2]/40 border border-[#1A1A1A]/15 rounded-lg text-[#1A1A1A] placeholder-stone-400 focus:outline-none focus:ring-1 focus:ring-[#D95D39] focus:border-[#D95D39] transition duration-150 text-sm"
              />
            </div>
            <button
              id="btn-add-custom"
              type="submit"
              className="px-6 bg-[#1A1A1A] hover:bg-[#333333] active:bg-black text-[#F9F7F2] rounded-lg font-medium text-xs uppercase tracking-widest flex items-center gap-1.5 transition duration-150 shrink-0"
            >
              <Plus className="w-4 h-4" /> Add
            </button>
          </div>
        </form>

        {/* Direct Recipe Builder */}
        <div id="direct-recipe-builder-panel" className="bg-[#D95D39]/5 border border-[#D95D39]/15 rounded-xl p-5 mb-8">
          <div className="flex items-center gap-2 mb-2">
            <span className="text-sm font-serif font-bold text-[#1A1A1A] flex items-center gap-1.5">
              🍳 Have a specific dish ready to cook?
            </span>
            <span className="text-[9px] uppercase tracking-wider bg-[#D95D39]/10 text-[#D95D39] font-mono font-bold px-2 py-0.5 rounded">
              Quick Recipe & Ticket
            </span>
          </div>
          <p className="text-xs text-[#1A1A1A]/70 mb-4 font-light leading-relaxed">
            If you already know exactly what you want to cook (e.g. <strong className="font-semibold">Egusi Soup</strong>, <strong className="font-semibold">Gizdodo</strong>, <strong className="font-semibold">Jollof Rice</strong>, <strong className="font-semibold">Dodo & Eggs</strong>), type the dish name directly below and Chef Seun will compile the full recipe card and thermal receipt instantly!
          </p>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              const trimmed = directDish.trim();
              if (trimmed) {
                onGenerate(trimmed);
              }
            }}
            className="flex gap-2"
          >
            <input
              id="input-direct-dish"
              type="text"
              value={directDish}
              onChange={(e) => setDirectDish(e.target.value)}
              placeholder="Enter dish name (e.g., Jollof Rice, Gizdodo...)"
              className="w-full px-4 py-3 bg-[#F9F7F2]/60 border border-[#1A1A1A]/15 rounded-lg text-[#1A1A1A] placeholder-stone-400 focus:outline-none focus:ring-1 focus:ring-[#D95D39] focus:border-[#D95D39] transition duration-150 text-sm font-light"
            />
            <button
              id="btn-cook-direct"
              type="submit"
              disabled={isGenerating || !directDish.trim()}
              className={`px-5 bg-[#D95D39] hover:bg-[#c14c2b] active:bg-[#a83c1e] text-white rounded-lg font-bold text-xs uppercase tracking-widest flex items-center gap-1.5 transition duration-150 shrink-0 cursor-pointer ${
                !directDish.trim() ? "opacity-50 cursor-not-allowed bg-stone-300 text-stone-500" : ""
              }`}
            >
              Compose
            </button>
          </form>
        </div>

        {/* Popular Ingredients Grid */}
        <div className="space-y-8">
          {categories.map((category) => (
            <div key={category} className="space-y-3">
              <h3 className="text-[10px] uppercase tracking-[0.25em] text-[#1A1A1A]/50 font-semibold border-b border-[#1A1A1A]/5 pb-1 w-full font-sans">
                {category}
              </h3>
              <div className="flex flex-wrap gap-2">
                {POPULAR_INGREDIENTS.filter((item) => item.category === category).map((item) => {
                  const isSelected = selectedIngredients.includes(item.name);
                  return (
                    <button
                      id={`pantry-item-${item.name.replace(/\s+/g, "-")}`}
                      key={item.name}
                      type="button"
                      onClick={() => togglePopular(item.name)}
                      className={`px-3.5 py-2 rounded-lg text-xs font-medium border transition-all duration-150 flex items-center gap-1.5 ${
                        isSelected
                          ? "bg-[#D95D39]/10 border-[#D95D39]/30 text-[#D95D39] shadow-xs"
                          : "bg-[#F9F7F2]/45 hover:bg-[#F9F7F2] border-[#1A1A1A]/10 text-[#1A1A1A]/85"
                      }`}
                    >
                      {item.emoji && <span className="text-sm shrink-0">{item.emoji}</span>}
                      <span className="capitalize">{item.name}</span>
                      {isSelected ? (
                        <X className="w-3.5 h-3.5 text-[#D95D39] shrink-0" />
                      ) : (
                        <Plus className="w-3.5 h-3.5 text-[#1A1A1A]/35 shrink-0" />
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Selected Ingredients Basket */}
      <div id="mise-en-place-basket" className="bg-white border border-[#1A1A1A]/10 rounded-2xl p-8 flex flex-col justify-between shadow-xs">
        <div>
          <div className="flex items-center justify-between mb-6 pb-4 border-b border-[#1A1A1A]/10">
            <div className="flex items-center gap-2">
              <span className="text-lg font-serif font-bold text-[#1A1A1A]">Prepared Ingredients</span>
              <span className="px-2.5 py-0.5 bg-[#1A1A1A]/5 rounded-full text-[11px] font-mono font-bold text-[#1A1A1A]">
                {selectedIngredients.length}
              </span>
            </div>
            {selectedIngredients.length > 0 && (
              <button
                id="btn-clear-basket"
                onClick={onClearAll}
                className="text-[#1A1A1A]/55 hover:text-[#D95D39] transition duration-150 flex items-center gap-1 text-xs uppercase tracking-wider font-semibold"
              >
                <Trash2 className="w-3.5 h-3.5" /> Clear
              </button>
            )}
          </div>

          {selectedIngredients.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-16 text-center">
              <span className="text-4xl mb-4 opacity-75">🧺</span>
              <p className="text-[#1A1A1A] text-sm font-semibold font-serif">Your basket is empty</p>
              <p className="text-xs text-[#1A1A1A]/60 mt-2 max-w-[200px] leading-relaxed">
                Choose popular staples or add custom ingredients to populate your recipe card.
              </p>
            </div>
          ) : (
            <div className="flex flex-wrap gap-2 max-h-[320px] overflow-y-auto pr-1">
              {selectedIngredients.map((ing) => (
                <div
                  id={`basket-tag-${ing.replace(/\s+/g, "-")}`}
                  key={ing}
                  className="inline-flex items-center gap-2 px-3.5 py-2 bg-[#F9F7F2] border border-[#1A1A1A]/10 rounded-lg text-xs font-medium text-[#1A1A1A]"
                >
                  <span className="text-sm shrink-0">{getIngredientEmoji(ing)}</span>
                  <span className="capitalize">{ing}</span>
                  <button
                    onClick={() => onRemoveIngredient(ing)}
                    className="text-[#1A1A1A]/40 hover:text-[#1A1A1A] hover:bg-[#1A1A1A]/5 p-0.5 rounded transition"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="mt-8 pt-6 border-t border-[#1A1A1A]/10">
          <p className="text-[10px] leading-relaxed italic text-[#1A1A1A]/60 mb-5">
            *Salt, cracked black pepper, cooking oil, and spring water are automatically provided for your convenience.
          </p>

          <button
            id="btn-generate-recipe"
            onClick={() => onGenerate()}
            disabled={selectedIngredients.length === 0 || isGenerating}
            className={`w-full py-4 px-6 rounded-lg text-white font-medium text-xs uppercase tracking-widest flex items-center justify-center gap-2 transition duration-150 ${
              selectedIngredients.length === 0
                ? "bg-stone-300 text-stone-500 cursor-not-allowed"
                : "bg-[#D95D39] hover:bg-[#c14c2b] active:bg-[#a83c1e] shadow-sm"
            }`}
          >
            {isGenerating ? "Composing recipe..." : "Create Gourmet Recipe"}
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
