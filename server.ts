import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

async function startServer() {
  const app = express();
  const PORT = 3000;

  // Body parser
  app.use(express.json());

  // API Routes
  app.post("/api/recipe", async (req: express.Request, res: express.Response) => {
    try {
      const { ingredients, specificDish } = req.body;
      if (!specificDish && (!ingredients || !Array.isArray(ingredients) || ingredients.length === 0)) {
        return res.status(400).json({ error: "Please provide either a list of ingredients or a specific dish name." });
      }

      const apiKey = process.env.GEMINI_API_KEY;
      if (!apiKey) {
        return res.status(500).json({ error: "Gemini API key is not configured. Please add it to your secrets or environment variables." });
      }

      // Initialize GoogleGenAI
      const ai = new GoogleGenAI({
        apiKey: apiKey,
        httpOptions: {
          headers: {
            'User-Agent': 'aistudio-build',
          }
        }
      });

      // Helper function to provide exquisite, fallback food imagery if the sandbox's Gemini image API key limits or restrictions are reached
      const getFoodImageFallback = (recipeTitle: string, ingredientsUsed: string[]): { ingredients_image: string; final_dish_image: string } => {
        const title = recipeTitle.toLowerCase();
        const ings = ingredientsUsed.map(i => i.toLowerCase());

        let final_dish_image = "https://images.unsplash.com/photo-1504674900247-0877df9cc836?auto=format&fit=crop&q=80&w=800"; // General delicious food
        let ingredients_image = "https://images.unsplash.com/photo-1498837167922-ddd27525d352?auto=format&fit=crop&q=80&w=800"; // Raw ingredients flat lay

        // 1. Precise Matchers for Nigerian Gastronomy and Standard dishes
        if (title.includes("jollof") || title.includes("rice")) {
          if (title.includes("jollof")) {
            final_dish_image = "https://images.unsplash.com/photo-1589301760014-d929f3979dbc?auto=format&fit=crop&q=80&w=800"; // Stunning spiced orange-red rice with chicken (perfect Jollof Rice match)
          } else {
            final_dish_image = "https://images.unsplash.com/photo-1603133872878-684f208fb84b?auto=format&fit=crop&q=80&w=800"; // Fried Rice
          }
        } else if (title.includes("plantain") || title.includes("dodo") || title.includes("gizdodo")) {
          final_dish_image = "https://images.unsplash.com/photo-1564951434112-64d74cc2a2d7?auto=format&fit=crop&q=80&w=800"; // Golden fried sweet plantains
        } else if (title.includes("egusi") || title.includes("melon")) {
          final_dish_image = "https://upload.wikimedia.org/wikipedia/commons/thumb/e/e6/Egusi_soup.jpg/800px-Egusi_soup.jpg"; // Extremely authentic, beautiful Nigerian Egusi Soup with green vegetables and beef/fish chunks
        } else if (title.includes("efo") || title.includes("spinach") || title.includes("riro") || title.includes("soup") || title.includes("stew") || title.includes("sauce")) {
          if (title.includes("spinach") || title.includes("efo") || title.includes("green")) {
            final_dish_image = "https://images.unsplash.com/photo-1621510456681-23a23cfb5f57?auto=format&fit=crop&q=80&w=800"; // Rich vegetable spinach efo riro
          } else {
            final_dish_image = "https://images.unsplash.com/photo-1547592166-23ac45744acd?auto=format&fit=crop&q=80&w=800"; // Rich red aromatic stew pot
          }
        } else if (title.includes("suya") || title.includes("beef") || title.includes("steak") || title.includes("meat") || title.includes("goat") || title.includes("kebab") || title.includes("skew")) {
          final_dish_image = "https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&q=80&w=800"; // Spiced, roasted charcoal suya meat
        } else if (title.includes("yam") || title.includes("fry") || title.includes("fries") || title.includes("potato") || title.includes("chip")) {
          final_dish_image = "https://images.unsplash.com/photo-1518977676601-b53f82aba655?auto=format&fit=crop&q=80&w=800"; // Golden tubers / fries roasted
        } else if (title.includes("egg") || title.includes("omelette") || title.includes("frittata")) {
          final_dish_image = "https://images.unsplash.com/photo-1525351484163-7529414344d8?auto=format&fit=crop&q=80&w=800"; // Gourmet pan-scramble/omelette
        } else if (title.includes("chicken") || title.includes("poultry")) {
          final_dish_image = "https://images.unsplash.com/photo-1604908176997-125f25cc6f3d?auto=format&fit=crop&q=80&w=800"; // Searing golden chicken breast with glaze
        } else if (title.includes("pasta") || title.includes("spaghetti") || title.includes("noodle") || title.includes("indomie")) {
          final_dish_image = "https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?auto=format&fit=crop&q=80&w=800"; // Plated savory pasta
        } else if (title.includes("salad") || title.includes("vegetable") || title.includes("raw") || title.includes("vegan")) {
          final_dish_image = "https://images.unsplash.com/photo-1512621776951-a57141f2eefd?auto=format&fit=crop&q=80&w=800"; // Plated green food salad bowl
        } else if (title.includes("bread") || title.includes("toast") || title.includes("sandwich")) {
          final_dish_image = "https://images.unsplash.com/photo-1509440159596-0249088772ff?auto=format&fit=crop&q=80&w=800"; // Golden artisan bread loaf / toast
        } else {
          // Dynamic query fallback to fetch a delicious plated food image matched on title keywords
          const words = recipeTitle.split(/\s+/).filter(w => w.length > 3);
          const searchTerm = words.length > 0 ? words.slice(0, 2).join(",") : "dish";
          final_dish_image = `https://loremflickr.com/800/800/food,plated,cooked,${encodeURIComponent(searchTerm)}`;
        }

        // 2. Ingredients flat-lay matchers
        if (ings.includes("plantain") || ings.includes("plantain (dodo)") || ings.includes("yam")) {
          ingredients_image = "https://images.unsplash.com/photo-1564951434112-64d74cc2a2d7?auto=format&fit=crop&q=80&w=800"; // Tropical tuber and plantain style
        } else if (ings.includes("tomatoes") || ings.includes("onions") || ings.includes("habanero / tatashe")) {
          ingredients_image = "https://images.unsplash.com/photo-1597362925123-77861d3fbac7?auto=format&fit=crop&q=80&w=800"; // Fresh harvest farm ingredients board
        } else {
          const ingredientWords = ings.slice(0, 2).join(",");
          ingredients_image = `https://loremflickr.com/800/800/raw,ingredients,${encodeURIComponent(ingredientWords)}`;
        }

        return { ingredients_image, final_dish_image };
      };

      // Construct the expert culinary chef prompt (Chef Seun - Nigerian Fusion Master)
      const finalIngredients = ingredients || [];
      const ingredientsString = finalIngredients.join(", ");
      
      let prompt = "";
      if (specificDish) {
        prompt = `You are Chef Seun, a legendary and creative culinary master specializing in contemporary Nigerian haute cuisine, West African flavors, and Afro-fusion gastronomy. 
The user wants to cook exactly this dish: "${specificDish}". They already have the necessary ingredients and are ready.
Generate an exquisite, highly authentic and realistic recipe for "${specificDish}".

Strict Rules:
- Craft the recipe to match "${specificDish}" beautifully.
- List all traditional ingredients needed for this dish inside the "ingredients_used" array.
- For the visual elements, generate two detailed AI image generation prompts:
  1. ingredients_image_prompt: A high-quality, professional food styling flat-lay photography view of the raw ingredients needed for ${specificDish} neatly arranged on a clean, rustic kitchen counter or stone board.
  2. final_dish_image_prompt: A professional, highly appetizing close-up food photography shot of the completed, beautifully plated ${specificDish} under soft warm lighting, showing textures and fine details.

Respond strictly in the requested JSON format. No conversational filler outside the JSON.`;
      } else {
        prompt = `You are Chef Seun, a legendary and creative culinary master specializing in contemporary Nigerian haute cuisine, West African flavors, and Afro-fusion gastronomy. Take the following list of ingredients and generate an exquisite, realistic recipe.

Strict Rules:
- Use ONLY the ingredients provided: [${ingredientsString}], plus standard kitchen staples (salt, pepper, oil, water, palm oil, spices).
- Do not add or assume any other major ingredients.
- MANDATORY NIGERIAN / WEST AFRICAN FOCUS: If the user lists ingredients such as plantains (dodo), yam, spinach/efo, tomatoes/onions/peppers (for jollof base), egusi, goat meat, or tilapia, you MUST craft a legendary Nigerian dish!
  Examples: 
  * If they select plantains + chicken/meat + peppers, make Gizdodo or Sweet Fried Dodo with Spiced Pepper Sauce.
  * If they select rice + tomatoes + onions + pepper, make legendary Smoky Nigerian Jollof Rice.
  * If they select yam + oil + eggs, make Dun Dun (Yam Fries) with Spicy Egg Sauce.
  * If they select spinach + onion + pepper, make Efo Riro.
  * If they select egusi + spinach, make Egusi Soup.
- For the visual elements, generate two detailed AI image generation prompts:
  1. ingredients_image_prompt: A high-quality, professional food styling flat-lay photography view of the raw ingredients ([${ingredientsString}]) neatly arranged on a clean, rustic kitchen counter or stone board.
  2. final_dish_image_prompt: A professional, highly appetizing close-up food photography shot of the completed, beautifully plated meal under soft warm lighting, showing textures and fine details.

Respond strictly in the requested JSON format. No conversational filler outside the JSON.`;
      }

      const response = await ai.models.generateContent({
        model: "gemini-3.5-flash",
        contents: prompt,
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            required: ["recipe_title", "prep_time", "cook_time", "difficulty", "ingredients_used", "instructions", "visuals"],
            properties: {
              recipe_title: { type: Type.STRING, description: "Elegant title of the recipe (lean towards beautiful Nigerian / Afro-fusion culinary names where appropriate)" },
              prep_time: { type: Type.STRING, description: "Preparation time, e.g., '10 mins'" },
              cook_time: { type: Type.STRING, description: "Cooking time, e.g., '15 mins'" },
              difficulty: { type: Type.STRING, description: "Difficulty level, e.g., 'Easy', 'Medium', 'Hard'" },
              ingredients_used: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
                description: "List of ingredients actually used in the recipe (must match/be subset of available ingredients plus staples)"
              },
              instructions: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
                description: "Step-by-step cooking instructions, infused with the expert guidance of Chef Seun"
              },
              visuals: {
                type: Type.OBJECT,
                required: ["ingredients_image_prompt", "final_dish_image_prompt"],
                properties: {
                  ingredients_image_prompt: { type: Type.STRING, description: "A detailed prompt describing a flat-lay photography view of the raw ingredients" },
                  final_dish_image_prompt: { type: Type.STRING, description: "A detailed prompt describing a professional, appetizing food photography shot of the completed meal" }
                }
              }
            }
          }
        }
      });

      const recipeJsonString = response.text;
      if (!recipeJsonString) {
        throw new Error("No response received from recipe generation model.");
      }

      const recipeData = JSON.parse(recipeJsonString);

      // Try to generate raw and plated food images using 'gemini-3.1-flash-lite-image'
      let ingredientsImageBase64: string | null = null;
      let finalDishImageBase64: string | null = null;

      try {
        const ingredientsPrompt = recipeData.visuals.ingredients_image_prompt;
        const finalDishPrompt = recipeData.visuals.final_dish_image_prompt;
        const dishTitle = recipeData.recipe_title;

        // Force explicit context so the model doesn't generate cakes or sweets by accident
        const finalIngredientsPrompt = `A high-quality, professional food styling flat-lay photography view of the raw ingredients needed to cook "${dishTitle}", neatly arranged on a clean, rustic kitchen counter or stone board. Raw ingredients only: ${ingredientsPrompt}. DSLR, 4k.`;
        
        const finalDishPromptEnhanced = `A professional, highly appetizing close-up food photography shot of the completed, beautifully plated savory dish: "${dishTitle}". Show textures and fine details of the cooked meal. This is a savory main dish or savory side, NOT a dessert, NOT a cake. Professional food photography, close-up, soft natural warm light, photorealistic, 4k. Description reference: ${finalDishPrompt}.`;

        // Generate ingredients image
        const img1Response = await ai.models.generateContent({
          model: 'gemini-3.1-flash-lite-image',
          contents: {
            parts: [{ text: finalIngredientsPrompt }]
          },
          config: {
            imageConfig: {
              aspectRatio: "1:1"
            }
          }
        });

        if (img1Response.candidates?.[0]?.content?.parts) {
          for (const part of img1Response.candidates[0].content.parts) {
            if (part.inlineData?.data) {
              ingredientsImageBase64 = `data:image/png;base64,${part.inlineData.data}`;
              break;
            }
          }
        }

        // Generate final plated dish image
        const img2Response = await ai.models.generateContent({
          model: 'gemini-3.1-flash-lite-image',
          contents: {
            parts: [{ text: finalDishPromptEnhanced }]
          },
          config: {
            imageConfig: {
              aspectRatio: "1:1"
            }
          }
        });

        if (img2Response.candidates?.[0]?.content?.parts) {
          for (const part of img2Response.candidates[0].content.parts) {
            if (part.inlineData?.data) {
              finalDishImageBase64 = `data:image/png;base64,${part.inlineData.data}`;
              break;
            }
          }
        }

      } catch (imageErr) {
        console.error("Image generation failed, using robust high-quality visual fallback handler:", imageErr);
      }

      // If either of the generated images is null (due to key limits), populate with our stunning fallback handler
      const fallbacks = getFoodImageFallback(recipeData.recipe_title, recipeData.ingredients_used);
      if (!ingredientsImageBase64) {
        ingredientsImageBase64 = fallbacks.ingredients_image;
      }
      if (!finalDishImageBase64) {
        finalDishImageBase64 = fallbacks.final_dish_image;
      }

      res.json({
        recipe: recipeData,
        images: {
          ingredients_image: ingredientsImageBase64,
          final_dish_image: finalDishImageBase64
        }
      });

    } catch (error: any) {
      console.error("Error generating recipe:", error);
      res.status(500).json({ error: error.message || "An unexpected error occurred while generating the recipe." });
    }
  });

  // Serve static files in production, otherwise mount Vite dev server middleware
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req: express.Request, res: express.Response) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
