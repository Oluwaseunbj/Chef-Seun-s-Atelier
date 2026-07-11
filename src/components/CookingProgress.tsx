import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Loader2, Flame, RefreshCw } from "lucide-react";

interface CookingProgressProps {
  ingredients: string[];
}

const GENERAL_CHEF_QUOTES = [
  "Sharpening Chef Seun's artisanal carbon-steel knife...",
  "Warming up Chef Seun's copper pans to the perfect temperature...",
  "Analyzing flavor profiles and aromatic compounds...",
  "Consulting the gourmet gastronomy lexicon...",
  "Gathering standard pantry staples like salt, pepper, and cold-pressed oil...",
  "Refining the image coordinates for plating aesthetics...",
  "Bringing water to a gentle rolling boil...",
  "Assembling Chef Seun's signature mise en place...",
  "Tasting and balancing seasoning...",
  "Garnishing with microgreens for visual elevation..."
];

export default function CookingProgress({ ingredients }: CookingProgressProps) {
  const [currentStepIndex, setCurrentStepIndex] = useState(0);
  const [chefLogs, setChefLogs] = useState<string[]>([]);

  // Generate some ingredient-specific steps
  const ingredientSpecificSteps = ingredients.map((ing) => {
    const name = ing.toLowerCase();
    if (name.includes("egg")) return "Whisking farm-fresh eggs to a velvety consistency...";
    if (name.includes("onion")) return "Finely dicing onions into perfect brunoise pieces...";
    if (name.includes("tomato")) return "Slicing vine-ripened tomatoes and saving their rich juices...";
    if (name.includes("cheese")) return "Grating premium cheddar cheese into a fluffy pile...";
    if (name.includes("bread")) return "Slicing artisanal bread for that perfect rustic crunch...";
    if (name.includes("chicken")) return "Trimming and seasoning tender chicken breasts...";
    if (name.includes("bacon")) return "Rendering bacon slowly until reaching optimal crispiness...";
    if (name.includes("tofu")) return "Pressing tofu to draw out moisture for optimal searing...";
    if (name.includes("garlic")) return "Mashing garlic cloves to release aromatic oils...";
    if (name.includes("spinach")) return "Gently washing and spinning organic spinach leaves...";
    if (name.includes("pepper")) return "Julienning crisp bell peppers into colorful matchsticks...";
    if (name.includes("mushroom")) return "Wiping earth-grown mushrooms clean and slicing them evenly...";
    return `Prepping the ${name} with artisanal care...`;
  });

  const allPossibleSteps = [...ingredientSpecificSteps, ...GENERAL_CHEF_QUOTES];

  useEffect(() => {
    // Add the first log
    setChefLogs([allPossibleSteps[0]]);

    const interval = setInterval(() => {
      setCurrentStepIndex((prev) => {
        const nextIndex = (prev + 1) % allPossibleSteps.length;
        setChefLogs((prevLogs) => {
          // Keep only the last 4 logs to avoid clutter
          const updated = [...prevLogs, allPossibleSteps[nextIndex]];
          if (updated.length > 4) {
            return updated.slice(updated.length - 4);
          }
          return updated;
        });
        return nextIndex;
      });
    }, 2800);

    return () => clearInterval(interval);
  }, [ingredients]);

  return (
    <motion.div
      id="cooking-progress-root"
      initial={{ opacity: 0, scale: 0.98 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0 }}
      className="max-w-2xl mx-auto bg-white border border-[#1A1A1A]/10 rounded-2xl p-8 md:p-10 shadow-xs text-center relative overflow-hidden text-[#1A1A1A]"
    >
      {/* Visual background embers */}
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_bottom,rgba(217,93,57,0.04),transparent_60%)] pointer-events-none" />

      {/* Sizzling pan micro-animation */}
      <div className="mb-6 flex justify-center relative">
        <motion.div
          animate={{
            y: [0, -3, 0],
            rotate: [0, 0.5, -0.5, 0],
          }}
          transition={{
            repeat: Infinity,
            duration: 0.6,
            ease: "easeInOut",
          }}
          className="relative inline-block"
        >
          <span className="text-6xl filter drop-shadow-[0_4px_12px_rgba(217,93,57,0.15)]">🍳</span>
          <motion.div
            animate={{
              opacity: [0.3, 1, 0.3],
              scale: [0.9, 1.2, 0.9],
            }}
            transition={{
              repeat: Infinity,
              duration: 1.2,
            }}
            className="absolute -bottom-1 left-1/2 -translate-x-1/2 text-[#D95D39] flex justify-center"
          >
            <Flame className="w-5 h-5 fill-[#D95D39]" />
          </motion.div>
        </motion.div>
      </div>

      <h3 className="font-serif text-2xl font-bold tracking-tight text-[#1A1A1A] mb-3">
        Chef Seun is at the Range
      </h3>
      <p className="text-sm text-[#1A1A1A]/70 max-w-md mx-auto mb-8 font-light leading-relaxed">
        Blending your selected ingredients with standard kitchen staples. Composing your bespoke recipe card and plating coordinates. This takes about 8 seconds.
      </p>

      {/* Dynamic current activity ticker */}
      <div className="bg-[#F9F7F2] border border-[#1A1A1A]/10 rounded-lg p-5 mb-6 relative min-h-[64px] flex items-center justify-center">
        <AnimatePresence mode="wait">
          <motion.div
            key={currentStepIndex}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.3 }}
            className="text-[#D95D39] text-sm font-semibold flex items-center justify-center gap-2"
          >
            <Loader2 className="w-4 h-4 animate-spin text-[#D95D39]" />
            <span>{allPossibleSteps[currentStepIndex]}</span>
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Culinary Log terminal style */}
      <div className="text-left bg-[#F9F7F2]/40 border border-[#1A1A1A]/10 rounded-lg p-5 font-mono text-[11px] text-[#1A1A1A]/80 space-y-2 h-[130px] overflow-hidden">
        <div className="flex items-center justify-between border-b border-[#1A1A1A]/15 pb-2 mb-2">
          <span className="text-[#1A1A1A]/50 flex items-center gap-1.5 font-bold tracking-wider uppercase text-[10px]">
            <RefreshCw className="w-3 h-3 animate-spin text-[#D95D39]" /> Atelier kitchen logs
          </span>
          <span className="text-white font-bold uppercase text-[9px] px-2 py-0.5 bg-[#D95D39] rounded">
            Compiling
          </span>
        </div>
        {chefLogs.map((log, index) => (
          <motion.div
            initial={{ opacity: 0, x: -5 }}
            animate={{ opacity: 1, x: 0 }}
            key={index}
            className={`flex items-start gap-1.5 ${
              index === chefLogs.length - 1 ? "text-[#1A1A1A] font-bold" : "text-[#1A1A1A]/50"
            }`}
          >
            <span className="text-[#D95D39] shrink-0">✦</span>
            <span>{log}</span>
          </motion.div>
        ))}
      </div>
    </motion.div>
  );
}
