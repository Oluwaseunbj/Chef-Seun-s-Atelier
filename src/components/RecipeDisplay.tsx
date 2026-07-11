import { useState } from "react";
import { motion } from "motion/react";
import { Clock, ChefHat, Flame, Check, Code, Copy, Eye, ArrowLeft, AlertCircle, Volume2, VolumeX, Pause, Play, Mic, MicOff, Printer, Receipt, Square, Sparkles } from "lucide-react";
import { Recipe } from "../types";

interface RecipeDisplayProps {
  recipe: Recipe;
  images: {
    ingredients_image: string | null;
    final_dish_image: string | null;
  };
  onBack: () => void;
}

export default function RecipeDisplay({ recipe, images, onBack }: RecipeDisplayProps) {
  const [completedSteps, setCompletedSteps] = useState<number[]>([]);
  const [checkedIngredients, setCheckedIngredients] = useState<string[]>([]);
  const [activeTab, setActiveTab] = useState<"visuals" | "json">("visuals");
  const [copied, setCopied] = useState(false);

  // Speech and voice-activation state variables
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [currentSpeechStep, setCurrentSpeechStep] = useState<number | null>(null);
  const [isListening, setIsListening] = useState(false);
  const [recognitionInstance, setRecognitionInstance] = useState<any>(null);
  const [speechStatusMsg, setSpeechStatusMsg] = useState("");

  // Helper to read any string aloud with synthesis
  const speakText = (text: string, onEnd?: () => void) => {
    if (!window.speechSynthesis) {
      console.warn("Speech synthesis is not supported on this platform.");
      return;
    }
    window.speechSynthesis.cancel(); // cancel any active utterance

    const utterance = new SpeechSynthesisUtterance(text);
    const voices = window.speechSynthesis.getVoices();
    // Prefer clean English voice
    const englishVoice = voices.find(v => v.lang.startsWith("en-") && v.name.includes("Google")) || voices.find(v => v.lang.startsWith("en-"));
    if (englishVoice) {
      utterance.voice = englishVoice;
    }
    utterance.rate = 1.0;
    utterance.pitch = 1.05; // Chef Seun warm tone
    utterance.onend = () => {
      if (onEnd) onEnd();
    };
    utterance.onerror = (e) => {
      console.error("Utterance error:", e);
      setIsSpeaking(false);
    };

    window.speechSynthesis.speak(utterance);
    setIsSpeaking(true);
    setIsPaused(false);
  };

  // Speaks the whole recipe: details -> ingredients -> instructions step-by-step
  const speakRecipe = () => {
    const text = `Here is Chef Seun's recipe for ${recipe.recipe_title}. It requires ${recipe.prep_time} of prep and ${recipe.cook_time} of cooking. The difficulty is ${recipe.difficulty}. Let's look at the ingredients: ${recipe.ingredients_used.join(", ")}. Now, I will guide you through the step-by-step instructions.`;
    speakText(text, () => {
      readStepSequentially(0);
    });
  };

  const readStepSequentially = (index: number) => {
    if (index >= recipe.instructions.length) {
      speakText("You have reached the end of the recipe! Enjoy your delicious meal. Bon appétit!", () => {
        setIsSpeaking(false);
        setCurrentSpeechStep(null);
      });
      return;
    }
    setCurrentSpeechStep(index);
    const stepText = `Step ${index + 1}. ${recipe.instructions[index]}`;
    speakText(stepText, () => {
      // Small pause between steps, then read next step
      setTimeout(() => {
        readStepSequentially(index + 1);
      }, 1500);
    });
  };

  const stopSpeech = () => {
    if (!window.speechSynthesis) return;
    window.speechSynthesis.cancel();
    setIsSpeaking(false);
    setIsPaused(false);
    setCurrentSpeechStep(null);
  };

  const pauseSpeech = () => {
    if (!window.speechSynthesis) return;
    if (window.speechSynthesis.speaking && !window.speechSynthesis.paused) {
      window.speechSynthesis.pause();
      setIsPaused(true);
    }
  };

  const resumeSpeech = () => {
    if (!window.speechSynthesis) return;
    if (window.speechSynthesis.paused) {
      window.speechSynthesis.resume();
      setIsPaused(false);
    }
  };

  // Voice Command / Voice Activation Toggle (webkitSpeechRecognition)
  const toggleListening = () => {
    if (isListening) {
      if (recognitionInstance) {
        recognitionInstance.stop();
      }
      setIsListening(false);
      setSpeechStatusMsg("Voice assistant suspended.");
      return;
    }

    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognition) {
      setSpeechStatusMsg("Voice recognition not supported in this frame.");
      return;
    }

    try {
      const rec = new SpeechRecognition();
      rec.continuous = true;
      rec.interimResults = false;
      rec.lang = "en-US";

      rec.onstart = () => {
        setIsListening(true);
        setSpeechStatusMsg("Microphone online. Say 'read recipe', 'next', 'back', 'ingredients' or 'stop'");
      };

      rec.onresult = (event: any) => {
        const transcript = event.results[event.results.length - 1][0].transcript.toLowerCase();
        console.log("Voice Command detected:", transcript);
        setSpeechStatusMsg(`Command heard: "${transcript}"`);

        if (transcript.includes("read recipe") || transcript.includes("read steps") || transcript.includes("start cooking")) {
          speakRecipe();
        } else if (transcript.includes("ingredients") || transcript.includes("read ingredients")) {
          const ingText = `The ingredients list is: ${recipe.ingredients_used.join(", ")}`;
          speakText(ingText);
        } else if (transcript.includes("next") || transcript.includes("next step")) {
          setCurrentSpeechStep((prev) => {
            const nextIdx = prev !== null ? prev + 1 : 0;
            if (nextIdx < recipe.instructions.length) {
              const stepText = `Step ${nextIdx + 1}. ${recipe.instructions[nextIdx]}`;
              speakText(stepText);
              return nextIdx;
            } else {
              speakText("You are on the final step.");
              return prev;
            }
          });
        } else if (transcript.includes("previous") || transcript.includes("back") || transcript.includes("go back")) {
          setCurrentSpeechStep((prev) => {
            const prevIdx = prev !== null ? prev - 1 : 0;
            if (prevIdx >= 0) {
              const stepText = `Step ${prevIdx + 1}. ${recipe.instructions[prevIdx]}`;
              speakText(stepText);
              return prevIdx;
            } else {
              speakText("You are on the first step.");
              return prev;
            }
          });
        } else if (transcript.includes("stop") || transcript.includes("pause") || transcript.includes("quiet") || transcript.includes("cancel")) {
          stopSpeech();
        }
      };

      rec.onerror = (e: any) => {
        console.error("Speech recognition error:", e);
        if (e.error === "not-allowed") {
          setSpeechStatusMsg("Microphone blocked. If in an iframe, open app in a new window.");
        } else {
          setSpeechStatusMsg(`Status: ${e.error}`);
        }
        setIsListening(false);
      };

      rec.onend = () => {
        setIsListening(false);
      };

      rec.start();
      setRecognitionInstance(rec);
    } catch (err) {
      console.error("Speech recognition initialize error:", err);
      setSpeechStatusMsg("Failed to start voice listener.");
    }
  };

  const toggleStep = (index: number) => {
    if (completedSteps.includes(index)) {
      setCompletedSteps(completedSteps.filter((i) => i !== index));
    } else {
      setCompletedSteps([...completedSteps, index]);
    }
  };

  const toggleIngredient = (ing: string) => {
    if (checkedIngredients.includes(ing)) {
      setCheckedIngredients(checkedIngredients.filter((i) => i !== ing));
    } else {
      setCheckedIngredients([...checkedIngredients, ing]);
    }
  };

  const copyJson = () => {
    const rawData = {
      recipe_title: recipe.recipe_title,
      prep_time: recipe.prep_time,
      cook_time: recipe.cook_time,
      difficulty: recipe.difficulty,
      ingredients_used: recipe.ingredients_used,
      instructions: recipe.instructions,
      visuals: recipe.visuals,
    };
    navigator.clipboard.writeText(JSON.stringify(rawData, null, 2));
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <motion.div
      id="recipe-display-container"
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="space-y-8"
    >
      {/* Back button and title */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-[#1A1A1A]/10">
        <button
          id="btn-back-to-pantry"
          onClick={onBack}
          className="inline-flex items-center gap-2 text-[#1A1A1A]/60 hover:text-[#1A1A1A] transition duration-150 text-xs font-semibold uppercase tracking-wider"
        >
          <ArrowLeft className="w-4 h-4" /> Back to Pantry
        </button>
        <span className="text-[10px] uppercase tracking-[0.2em] text-[#1A1A1A]/40 font-mono">
          Portfolio Vol. 01 / Chef Seun's Atelier
        </span>
      </div>

      {/* Voice Assistant & Audio Controls */}
      <div id="chef-audio-panel" className="bg-white border border-[#1A1A1A]/10 rounded-2xl p-6 shadow-xs flex flex-col md:flex-row items-stretch md:items-center justify-between gap-6">
        <div className="flex items-start gap-4 flex-1">
          <div className={`p-3.5 rounded-xl shrink-0 transition-colors ${isListening ? "bg-red-50 text-red-600 border border-red-200 animate-pulse" : "bg-[#F9F7F2] text-[#1A1A1A] border border-[#1A1A1A]/10"}`}>
            {isListening ? <Mic className="w-6 h-6" /> : <Volume2 className="w-6 h-6" />}
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="font-serif font-bold text-base text-[#1A1A1A]">
                Chef Seun's Audio Guide
              </h3>
              <span className={`text-[9px] uppercase tracking-wider font-mono font-bold px-2 py-0.5 rounded ${isListening ? "bg-red-500 text-white animate-pulse" : "bg-[#1A1A1A]/5 text-[#1A1A1A]"}`}>
                {isListening ? "Voice Active" : "Interactive Speech"}
              </span>
            </div>
            <p className="text-xs text-[#1A1A1A]/75 mt-1 leading-relaxed font-light">
              Let Chef Seun read this gourmet recipe aloud so your hands stay free for prep and cooking!
            </p>
            {speechStatusMsg ? (
              <p className="text-[11px] font-mono font-medium text-[#D95D39] mt-2 bg-[#D95D39]/5 px-2.5 py-1 rounded border border-[#D95D39]/10 inline-block">
                {speechStatusMsg}
              </p>
            ) : (
              <p className="text-[11px] text-[#1A1A1A]/50 mt-1 italic font-light">
                *Tip: Tapping '🎙️ Enable Voice Assistant' lets you use voice commands like "Next Step" or "Ingredients".
              </p>
            )}
          </div>
        </div>

        {/* Action Controls */}
        <div className="flex flex-wrap items-center gap-2 border-t md:border-t-0 pt-4 md:pt-0 border-[#1A1A1A]/5 shrink-0">
          {/* Manual Reader controls */}
          {!isSpeaking ? (
            <button
              id="btn-voice-read-recipe"
              onClick={speakRecipe}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 bg-[#D95D39] hover:bg-[#c14c2b] active:bg-[#a83c1e] text-white font-semibold text-xs uppercase tracking-wider rounded-lg transition duration-150 shadow-sm cursor-pointer"
            >
              <Play className="w-3.5 h-3.5 fill-current" /> Read Recipe
            </button>
          ) : (
            <div className="flex items-center gap-1 bg-[#F9F7F2] p-1 rounded-lg border border-[#1A1A1A]/10">
              {isPaused ? (
                <button
                  id="btn-voice-resume"
                  onClick={resumeSpeech}
                  className="p-2 text-[#1A1A1A] hover:bg-[#1A1A1A]/5 rounded-md transition cursor-pointer"
                  title="Resume Reading"
                >
                  <Play className="w-4 h-4 fill-current" />
                </button>
              ) : (
                <button
                  id="btn-voice-pause"
                  onClick={pauseSpeech}
                  className="p-2 text-[#1A1A1A] hover:bg-[#1A1A1A]/5 rounded-md transition cursor-pointer"
                  title="Pause Reading"
                >
                  <Pause className="w-4 h-4 fill-current" />
                </button>
              )}
              <button
                id="btn-voice-stop"
                onClick={stopSpeech}
                className="p-2 text-red-600 hover:bg-red-50 rounded-md transition cursor-pointer"
                title="Stop Reading"
              >
                <Square className="w-4 h-4 fill-current" />
              </button>
            </div>
          )}

          {/* Voice Activation Toggle */}
          <button
            id="btn-voice-activation-toggle"
            onClick={toggleListening}
            className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-lg border text-xs font-semibold uppercase tracking-wider transition duration-150 cursor-pointer ${
              isListening
                ? "bg-red-600 text-white border-red-600 hover:bg-red-700"
                : "bg-white text-[#1A1A1A] border-[#1A1A1A]/15 hover:bg-[#F9F7F2]"
            }`}
          >
            {isListening ? (
              <>
                <MicOff className="w-3.5 h-3.5" /> Stop Listener
              </>
            ) : (
              <>
                <Mic className="w-3.5 h-3.5" /> Enable Voice Assistant
              </>
            )}
          </button>
        </div>
      </div>

      {/* Main Recipe Card */}
      <div id="recipe-main-card" className="bg-white border border-[#1A1A1A]/10 rounded-2xl p-8 md:p-10 shadow-xs">
        {/* Plated Dish Hero Banner */}
        <div id="recipe-hero-banner" className="mb-8 overflow-hidden rounded-xl border border-[#1A1A1A]/10 relative bg-[#F9F7F2]">
          {images.final_dish_image ? (
            <div className="relative w-full h-64 md:h-80">
              <img
                src={images.final_dish_image}
                alt={recipe.recipe_title}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover animate-fade-in"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#1A1A1A]/70 via-transparent to-transparent" />
              <div className="absolute bottom-4 left-6 text-[#F9F7F2]">
                <span className="text-[9px] uppercase tracking-widest font-mono font-bold bg-[#D95D39] text-[#F9F7F2] px-2.5 py-1 rounded">
                  Chef Seun's Masterpiece
                </span>
                <h2 className="font-serif text-2xl md:text-3xl font-bold mt-2 drop-shadow-sm">{recipe.recipe_title}</h2>
              </div>
            </div>
          ) : (
            <div className="p-8 text-center flex flex-col items-center justify-center bg-[#E8E4DB] rounded-xl min-h-[220px]">
              <span className="text-5xl mb-3">🍽️</span>
              <span className="text-[10px] uppercase tracking-[0.25em] text-[#D95D39] font-bold">
                Plated Culinary Presentation by Chef Seun
              </span>
              <h2 className="font-serif text-xl md:text-2xl font-bold text-[#1A1A1A] mt-1">{recipe.recipe_title}</h2>
              <p className="text-xs text-[#1A1A1A]/70 max-w-lg mt-3 italic leading-relaxed">
                "{recipe.visuals.final_dish_image_prompt}"
              </p>
            </div>
          )}
        </div>

        {/* Title and stats */}
        <div className="text-center md:text-left border-b border-[#1A1A1A]/10 pb-8 mb-8">
          <div className="flex items-center justify-center md:justify-start gap-2 mb-3 text-[10px] uppercase tracking-[0.25em] text-[#D95D39] font-bold">
            <ChefHat className="w-4 h-4" /> Recommended Gourmet Plating by Chef Seun
          </div>
          <h1 className="font-serif text-4xl md:text-5xl lg:text-6xl font-bold tracking-tight text-[#1A1A1A] leading-[1.05] mb-6">
            {recipe.recipe_title}
          </h1>

          {/* Cooking metadata cards */}
          <div className="flex flex-wrap gap-2.5 justify-center md:justify-start">
            <div className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-[#F9F7F2] border border-[#1A1A1A]/10 rounded-lg text-xs font-semibold text-[#1A1A1A]/80 uppercase tracking-wider">
              <Clock className="w-3.5 h-3.5 text-[#1A1A1A]/50" />
              <span>Prep: <strong className="text-[#1A1A1A] font-bold">{recipe.prep_time}</strong></span>
            </div>
            <div className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-[#F9F7F2] border border-[#1A1A1A]/10 rounded-lg text-xs font-semibold text-[#1A1A1A]/80 uppercase tracking-wider">
              <Flame className="w-3.5 h-3.5 text-[#D95D39]" />
              <span>Cook: <strong className="text-[#1A1A1A] font-bold">{recipe.cook_time}</strong></span>
            </div>
            <div className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-[#F9F7F2] border border-[#1A1A1A]/10 rounded-lg text-xs font-semibold text-[#1A1A1A]/80 uppercase tracking-wider">
              <ChefHat className="w-3.5 h-3.5 text-[#1A1A1A]/50" />
              <span>Diff: <strong className="text-[#1A1A1A] font-bold">{recipe.difficulty}</strong></span>
            </div>
          </div>
        </div>

        {/* Recipe Body Split */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
          {/* Ingredients list */}
          <div id="recipe-ingredients-column" className="lg:col-span-1 space-y-6">
            <div className="bg-[#F9F7F2]/40 border border-[#1A1A1A]/10 rounded-xl p-6">
              <span className="text-[10px] uppercase tracking-[0.25em] text-[#1A1A1A]/55 font-bold block mb-4 border-b border-[#1A1A1A]/10 pb-2">
                Ingredients Used
              </span>
              <p className="text-xs text-[#1A1A1A]/60 mb-5 italic">
                *Tap ingredients as you prep them on your workstation to mark them ready.
              </p>
              <ul className="space-y-3">
                {recipe.ingredients_used.map((ing) => {
                  const isChecked = checkedIngredients.includes(ing);
                  return (
                    <li
                      id={`recipe-ing-item-${ing.replace(/\s+/g, "-")}`}
                      key={ing}
                      onClick={() => toggleIngredient(ing)}
                      className={`flex items-start gap-3 text-sm cursor-pointer py-2 px-2 rounded-lg transition-all duration-100 border-b border-[#1A1A1A]/5 last:border-0 ${
                        isChecked 
                          ? "bg-stone-100/50 text-[#1A1A1A]/35 line-through italic" 
                          : "hover:bg-[#F9F7F2] text-[#1A1A1A]/90 font-light"
                      }`}
                    >
                      <div
                        className={`w-4 h-4 rounded border mt-0.5 flex items-center justify-center shrink-0 transition ${
                          isChecked ? "bg-[#D95D39] border-[#D95D39] text-white" : "border-[#1A1A1A]/20 bg-white"
                        }`}
                      >
                        {isChecked && <Check className="w-3 h-3 stroke-[3px]" />}
                      </div>
                      <span className="capitalize serif text-base">{ing}</span>
                    </li>
                  );
                })}
              </ul>
            </div>
          </div>

          {/* Cooking Instructions */}
          <div id="recipe-instructions-column" className="lg:col-span-2 space-y-6">
            <div>
              <span className="text-[10px] uppercase tracking-[0.25em] text-[#1A1A1A]/55 font-bold block mb-4 border-b border-[#1A1A1A]/10 pb-2">
                Step-by-step Instructions
              </span>
              <p className="text-xs text-[#1A1A1A]/60 mb-6">
                Follow Chef Seun's artisanal sequence carefully. Check off steps as you complete them.
              </p>

              <div className="space-y-4">
                {recipe.instructions.map((step, index) => {
                  const isCompleted = completedSteps.includes(index);
                  const isSpeakingStep = currentSpeechStep === index;
                  return (
                    <div
                      id={`instruction-step-card-${index}`}
                      key={index}
                      onClick={() => toggleStep(index)}
                      className={`flex items-start gap-4 p-5 border rounded-xl cursor-pointer transition-all duration-150 ${
                        isSpeakingStep
                          ? "ring-2 ring-[#D95D39] bg-[#D95D39]/5 border-transparent shadow-xs"
                          : isCompleted
                          ? "bg-stone-50 border-[#1A1A1A]/5 text-[#1A1A1A]/40 italic"
                          : "bg-white hover:bg-[#F9F7F2]/30 border-[#1A1A1A]/10 text-[#1A1A1A] hover:border-[#1A1A1A]/20"
                      }`}
                    >
                      <div className="flex flex-col items-center shrink-0">
                        <span className={`text-xs font-mono font-bold leading-none ${isCompleted ? 'text-stone-400' : 'text-[#D95D39]'}`}>
                          {String(index + 1).padStart(2, "0")}
                        </span>
                        <div
                          className={`w-5 h-5 rounded-full border mt-2 flex items-center justify-center transition ${
                            isCompleted ? "bg-stone-400 border-stone-400 text-white" : "border-[#1A1A1A]/15 bg-white"
                          }`}
                        >
                          {isCompleted && <Check className="w-3.5 h-3.5 stroke-[3px]" />}
                        </div>
                      </div>
                      <p className={`text-sm leading-relaxed font-light ${isCompleted ? "line-through opacity-85" : ""}`}>
                        {step}
                      </p>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Visual Photography & Payload Section */}
      <div id="recipe-visuals-panel" className="bg-white border border-[#1A1A1A]/10 rounded-2xl p-8 shadow-xs">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-[#1A1A1A]/10 pb-5 mb-6">
          <div>
            <h3 className="font-serif text-2xl font-bold text-[#1A1A1A]">
              Culinary Imagery & Schema JSON
            </h3>
            <p className="text-xs text-[#1A1A1A]/60 mt-1">
              Inspect the AI-rendered food presentation matching the required specifications
            </p>
          </div>

          <div className="flex rounded-lg bg-[#F9F7F2] p-1 border border-[#1A1A1A]/5 self-start sm:self-center">
            <button
              onClick={() => setActiveTab("visuals")}
              className={`px-4 py-2 rounded-md text-xs font-semibold uppercase tracking-wider flex items-center gap-1.5 transition ${
                activeTab === "visuals" ? "bg-[#D95D39] text-white" : "text-[#1A1A1A]/60 hover:text-[#1A1A1A]"
              }`}
            >
              <Eye className="w-3.5 h-3.5" /> Plated Visuals
            </button>
            <button
              onClick={() => setActiveTab("json")}
              className={`px-4 py-2 rounded-md text-xs font-semibold uppercase tracking-wider flex items-center gap-1.5 transition ${
                activeTab === "json" ? "bg-[#D95D39] text-white" : "text-[#1A1A1A]/60 hover:text-[#1A1A1A]"
              }`}
            >
              <Code className="w-3.5 h-3.5" /> Raw JSON
            </button>
          </div>
        </div>

        {activeTab === "visuals" ? (
          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              {/* Raw ingredients image card */}
              <div id="ingredients-image-card" className="bg-[#F9F7F2] border border-[#1A1A1A]/10 rounded-xl overflow-hidden flex flex-col h-full">
                <div className="relative aspect-square bg-[#E8E4DB] flex items-center justify-center overflow-hidden">
                  {images.ingredients_image ? (
                    <img
                      src={images.ingredients_image}
                      alt="Raw Ingredients Array"
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="text-center p-6 space-y-3">
                      <span className="text-4xl block opacity-60">🥦</span>
                      <p className="text-[#1A1A1A] text-xs font-semibold uppercase tracking-widest opacity-60">Ingredients Flat-Lay</p>
                      <p className="text-[#1A1A1A]/50 text-[10px] max-w-xs mx-auto italic">
                        Raw ingredients flat-lay composition placeholder. Detailed prompt below.
                      </p>
                    </div>
                  )}
                  <span className="absolute top-4 left-4 bg-white/95 text-[9px] uppercase font-mono font-bold text-[#1A1A1A] tracking-widest px-2.5 py-1.5 rounded border border-[#1A1A1A]/10 shadow-xs">
                    Ingredients Layout
                  </span>
                </div>
                <div className="p-6 flex-1 flex flex-col justify-between">
                  <div className="space-y-2">
                    <h4 className="text-[10px] uppercase tracking-[0.25em] text-[#D95D39] font-bold">
                      Artisan Flat-Lay Prompt
                    </h4>
                    <p className="text-xs text-[#1A1A1A]/85 leading-relaxed bg-white p-4 rounded-lg border border-[#1A1A1A]/10 italic font-serif">
                      "{recipe.visuals.ingredients_image_prompt}"
                    </p>
                  </div>
                </div>
              </div>

              {/* Final dish image card */}
              <div id="final-dish-image-card" className="bg-[#F9F7F2] border border-[#1A1A1A]/10 rounded-xl overflow-hidden flex flex-col h-full">
                <div className="relative aspect-square bg-[#E8E4DB] flex items-center justify-center overflow-hidden">
                  {images.final_dish_image ? (
                    <img
                      src={images.final_dish_image}
                      alt="Plated Final Dish"
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="text-center p-6 space-y-3">
                      <span className="text-4xl block opacity-60">🍽️</span>
                      <p className="text-[#1A1A1A] text-xs font-semibold uppercase tracking-widest opacity-60">Plated Dish Photography</p>
                      <p className="text-[#1A1A1A]/50 text-[10px] max-w-xs mx-auto italic">
                        Completed plated meal close-up placeholder. Detailed prompt below.
                      </p>
                    </div>
                  )}
                  <span className="absolute top-4 left-4 bg-[#D95D39] text-[9px] uppercase font-mono font-bold text-white tracking-widest px-2.5 py-1.5 rounded shadow-xs">
                    Completed Presentation
                  </span>
                </div>
                <div className="p-6 flex-1 flex flex-col justify-between">
                  <div className="space-y-2">
                    <h4 className="text-[10px] uppercase tracking-[0.25em] text-[#D95D39] font-bold">
                      Professional Plating Prompt
                    </h4>
                    <p className="text-xs text-[#1A1A1A]/85 leading-relaxed bg-white p-4 rounded-lg border border-[#1A1A1A]/10 italic font-serif">
                      "{recipe.visuals.final_dish_image_prompt}"
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {(!images.ingredients_image || !images.final_dish_image) && (
              <div className="flex items-start gap-3 p-4 bg-[#F9F7F2] border border-[#1A1A1A]/10 rounded-xl text-[#1A1A1A]/75 text-xs">
                <AlertCircle className="w-5 h-5 text-[#D95D39] shrink-0 mt-0.5" />
                <div className="space-y-1">
                  <p className="font-semibold font-serif text-sm">Food Imagery Sandbox Notes</p>
                  <p className="leading-relaxed font-light">
                    The active raw and plated food imagery was generated using Gemini's image models. If credentials are restricted in your sandboxed environment, we display the meticulously prepared editorial captions above. These prompts have been fully structured and customized by Chef Seun to produce magnificent culinary illustrations in high-resolution photo engines.
                  </p>
                </div>
              </div>
            )}
          </div>
        ) : (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-[10px] uppercase tracking-[0.2em] text-[#1A1A1A]/60 font-mono">
                Schema verification compliance payload
              </span>
              <button
                id="btn-copy-raw-json"
                onClick={copyJson}
                className="inline-flex items-center gap-1.5 text-xs text-white bg-[#1A1A1A] hover:bg-[#333333] px-3.5 py-2 rounded-lg transition duration-150 uppercase tracking-wider font-semibold"
              >
                <Copy className="w-3.5 h-3.5" />
                {copied ? "Copied!" : "Copy Payload"}
              </button>
            </div>
            <pre className="text-xs p-5 bg-[#F9F7F2] border border-[#1A1A1A]/10 rounded-xl overflow-x-auto text-[#1A1A1A] font-mono leading-relaxed max-h-[460px]">
              {JSON.stringify(
                {
                  recipe_title: recipe.recipe_title,
                  prep_time: recipe.prep_time,
                  cook_time: recipe.cook_time,
                  difficulty: recipe.difficulty,
                  ingredients_used: recipe.ingredients_used,
                  instructions: recipe.instructions,
                  visuals: recipe.visuals,
                },
                null,
                2
              )}
            </pre>
          </div>
        )}
      </div>

      {/* Thermal Prep Ticket / Kitchen Receipt */}
      <div id="kitchen-receipt-section" className="flex justify-center pt-4">
        <div id="thermal-receipt" className="w-full max-w-md bg-white border border-[#1A1A1A]/15 rounded-md p-6 relative shadow-lg overflow-hidden select-none" style={{ backgroundImage: "linear-gradient(#fcfbf9 0%, #ffffff 100%)" }}>
          {/* Jagged / Decorative Thermal Paper Cut top border effect */}
          <div className="absolute top-0 left-0 right-0 h-1 bg-[#1A1A1A]/20 flex justify-between overflow-hidden">
            {Array.from({ length: 40 }).map((_, i) => (
              <div key={i} className="w-2.5 h-2.5 bg-[#F9F7F2] rotate-45 shrink-0 transform -translate-y-1.5 border border-[#1A1A1A]/5" />
            ))}
          </div>

          <div className="pt-4 text-center">
            <h4 className="font-mono font-bold text-lg uppercase tracking-wider text-[#1A1A1A]">CHEF SEUN'S KITCHEN</h4>
            <p className="font-mono text-[10px] text-[#1A1A1A]/60 font-medium">ATELIER SUITE 101, LAGOS / INTERNET</p>
            <p className="font-mono text-[10px] text-[#1A1A1A]/60 font-light">TEL: +234 CULINARY-ART</p>
            <div className="border-b border-dashed border-[#1A1A1A]/20 my-4" />
          </div>

          {/* Ticket Metadata */}
          <div className="space-y-1 font-mono text-xs text-[#1A1A1A]/85">
            <div className="flex justify-between">
              <span>TICKET #:</span>
              <span className="font-bold">#CS-{Math.floor(1000 + Math.random() * 9000)}</span>
            </div>
            <div className="flex justify-between">
              <span>DATE:</span>
              <span>{new Date().toLocaleDateString("en-US", { year: 'numeric', month: '2-digit', day: '2-digit' })}</span>
            </div>
            <div className="flex justify-between">
              <span>TIME:</span>
              <span>{new Date().toLocaleTimeString("en-US", { hour: '2-digit', minute: '2-digit', second: '2-digit' })}</span>
            </div>
            <div className="flex justify-between">
              <span>TABLE:</span>
              <span>PANTRY WORKSTATION</span>
            </div>
            <div className="flex justify-between">
              <span>SERVER:</span>
              <span>CHEF SEUN (AI)</span>
            </div>
          </div>

          <div className="border-b border-dashed border-[#1A1A1A]/20 my-4" />

          {/* Ticket Items */}
          <div className="space-y-4">
            <div className="text-left">
              <span className="font-mono text-[11px] font-bold uppercase text-[#1A1A1A] block mb-2 tracking-wide">
                [ ORDERED MENU ITEM ]
              </span>
              <div className="flex justify-between font-mono text-xs text-[#1A1A1A] font-bold">
                <span className="uppercase">{recipe.recipe_title}</span>
                <span>QTY 1</span>
              </div>
              <div className="pl-3 font-mono text-[10px] text-[#1A1A1A]/75 space-y-0.5 mt-1">
                <div>* PREP TIME: {recipe.prep_time}</div>
                <div>* COOK TIME: {recipe.cook_time}</div>
                <div>* DIFFICULTY: {recipe.difficulty}</div>
              </div>
            </div>

            {/* Hand-selected Pantry Items list */}
            <div>
              <span className="font-mono text-[11px] font-bold uppercase text-[#1A1A1A] block mb-2 tracking-wide">
                [ GATHERED INGREDIENTS ]
              </span>
              <div className="space-y-1.5 pl-1">
                {recipe.ingredients_used.map((ing, idx) => (
                  <div key={idx} className="flex justify-between font-mono text-xs text-[#1A1A1A]/80 font-light">
                    <span className="capitalize">* {ing}</span>
                    <span>OK</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Kitchen Staples */}
            <div>
              <span className="font-mono text-[11px] font-bold uppercase text-[#1A1A1A]/60 block mb-1 tracking-wide">
                [ STANDARD STAPLES PROVIDED ]
              </span>
              <p className="font-mono text-[10px] text-[#1A1A1A]/50 leading-relaxed font-light">
                Salt, black pepper, cooking oil, organic seasoning base, palm oil, water, kitchen spices, hot pepper blend.
              </p>
            </div>
          </div>

          <div className="border-b border-dashed border-[#1A1A1A]/20 my-4" />

          {/* Checkout Totals */}
          <div className="space-y-1 font-mono text-xs text-[#1A1A1A]">
            <div className="flex justify-between">
              <span>SUBTOTAL:</span>
              <span>$0.00</span>
            </div>
            <div className="flex justify-between font-bold text-sm">
              <span>TOTAL COST:</span>
              <span>FREE (COMPLIMENTARY)</span>
            </div>
          </div>

          <div className="border-b border-dashed border-[#1A1A1A]/20 my-4" />

          {/* Barcode representation */}
          <div className="flex flex-col items-center justify-center pt-2">
            <div className="h-8 w-48 flex items-stretch gap-0.5 mb-1 opacity-80">
              {Array.from({ length: 32 }).map((_, i) => {
                const w = i % 3 === 0 ? "w-1" : i % 5 === 0 ? "w-1.5" : "w-0.5";
                const bg = i % 4 === 0 ? "bg-transparent" : "bg-[#1A1A1A]";
                return <div key={i} className={`${w} ${bg}`} />;
              })}
            </div>
            <span className="font-mono text-[9px] tracking-[0.3em] text-[#1A1A1A]/60 uppercase font-light">
              CHEFSEUNATELIER
            </span>
          </div>

          {/* Receipt Footer */}
          <div className="text-center pt-6 space-y-1">
            <p className="font-mono text-[10px] text-[#1A1A1A]/70 uppercase font-semibold">
              Thank you for cooking with me!
            </p>
            <p className="font-mono text-[9px] text-[#1A1A1A]/40 font-light">
              SHARE YOUR DISH WITH #CHEFSEUN
            </p>
            <p className="font-mono text-[8px] text-[#1A1A1A]/30 italic mt-3 font-light">
              * This is your official kitchen ticket guest receipt. Enjoy your meal!
            </p>
          </div>

          {/* Print Button */}
          <div className="mt-6 flex justify-center border-t border-dashed border-[#1A1A1A]/10 pt-4">
            <button
              id="btn-print-receipt"
              onClick={() => window.print()}
              className="inline-flex items-center gap-1.5 font-mono text-[10px] uppercase font-bold text-[#1A1A1A]/60 hover:text-[#D95D39] border border-[#1A1A1A]/10 hover:border-[#D95D39]/30 rounded px-3 py-1.5 bg-white shadow-3xs transition cursor-pointer"
            >
              <Printer className="w-3.5 h-3.5" /> Print Receipt Ticket
            </button>
          </div>

          {/* Jagged Thermal Bottom Border Cut */}
          <div className="absolute bottom-0 left-0 right-0 h-1 bg-[#1A1A1A]/20 flex justify-between overflow-hidden">
            {Array.from({ length: 40 }).map((_, i) => (
              <div key={i} className="w-2.5 h-2.5 bg-white rotate-45 shrink-0 transform translate-y-1.5 border border-[#1A1A1A]/5" />
            ))}
          </div>
        </div>
      </div>
    </motion.div>
  );
}
