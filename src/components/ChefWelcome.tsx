import { motion } from "motion/react";
import { ChefHat, Sparkles, UtensilsCrossed, Flame } from "lucide-react";

interface ChefWelcomeProps {
  onLoadPreset: () => void;
}

export default function ChefWelcome({ onLoadPreset }: ChefWelcomeProps) {
  return (
    <motion.div
      id="chef-welcome-container"
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="bg-white border border-[#1A1A1A]/10 rounded-2xl overflow-hidden shadow-sm text-[#1A1A1A] relative"
    >
      {/* Dynamic top decorative ribbon */}
      <div className="h-2 w-full bg-gradient-to-r from-[#D95D39] via-[#E4A352] to-[#4A6B53]" />

      <div className="grid grid-cols-1 md:grid-cols-12 gap-0">
        {/* Culinary Message Panel */}
        <div className="p-8 md:p-10 md:col-span-7 flex flex-col justify-center relative">
          {/* Faint watermark illustration backdrops */}
          <div className="absolute right-4 bottom-4 opacity-5 pointer-events-none">
            <UtensilsCrossed className="w-32 h-32 text-[#1A1A1A]" />
          </div>

          <div className="relative z-10">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] uppercase tracking-widest font-semibold bg-[#D95D39]/10 text-[#D95D39] mb-4">
              <Sparkles className="w-3.5 h-3.5 animate-pulse" /> Creative Culinary Chef Seun
            </span>
            
            <h1 className="font-serif text-4xl md:text-5xl font-bold tracking-tight text-[#1A1A1A] mb-4 leading-tight">
              Chef Seun's <span className="text-[#D95D39]">Atelier</span>
            </h1>
            
            <p className="text-[#1A1A1A]/75 text-sm md:text-base leading-relaxed max-w-xl mb-8 font-light">
              Welcome to my kitchen workspace! I am <strong className="font-semibold text-[#D95D39]">Chef Seun</strong>. Tell me what ingredients are currently sitting in your pantry or fridge, and I will craft a magnificent, bespoke West African or contemporary gourmet recipe for you.
            </p>
            
            <div className="flex flex-col gap-4">
              <span className="text-[10px] uppercase tracking-widest text-[#1A1A1A]/50 font-bold flex items-center gap-1.5">
                <Flame className="w-3.5 h-3.5 text-[#D95D39]" /> Try Chef Seun's Signature Preset
              </span>
              
              <div className="flex flex-wrap items-center gap-3">
                <button
                  id="btn-load-preset"
                  onClick={onLoadPreset}
                  className="inline-flex items-center gap-2 px-5 py-3 bg-[#D95D39] hover:bg-[#c14c2b] active:bg-[#a83c1e] text-white font-medium text-xs uppercase tracking-widest rounded-lg transition duration-150 shadow-sm font-semibold cursor-pointer"
                >
                  <UtensilsCrossed className="w-3.5 h-3.5" /> Set Up Nigerian Dodo & Chicken
                </button>
                <div className="text-[11px] bg-[#F9F7F2] px-3 py-2 rounded-lg border border-[#1A1A1A]/5 text-[#1A1A1A]/70 italic">
                  Preset: <span className="font-medium text-[#D95D39] not-italic font-sans">Plantains, chicken, tomatoes, pepper, palm oil</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Sensory Culinary Imagery Panel (Vibrant Bell Peppers, Spices, Garlic & Herbs) */}
        <div className="relative min-h-[250px] md:min-h-[350px] md:col-span-5 bg-[#F9F7F2] overflow-hidden group">
          <img
            src="https://images.unsplash.com/photo-1506806732259-39c2d0268443?auto=format&fit=crop&q=80&w=800"
            alt="Chef Seun's Spices, Red Onions and Fresh Bell Peppers"
            referrerPolicy="no-referrer"
            className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
          />
          {/* Overlay gradient */}
          <div className="absolute inset-0 bg-gradient-to-t md:bg-gradient-to-r from-white via-transparent to-transparent opacity-90 md:opacity-30 pointer-events-none" />
          <div className="absolute inset-0 bg-[#1A1A1A]/10 pointer-events-none" />
          
          {/* Floating Aesthetic Overlay Badges */}
          <div className="absolute bottom-4 right-4 bg-white/90 backdrop-blur-xs border border-[#1A1A1A]/10 rounded-lg p-3 text-left max-w-[200px] shadow-sm">
            <span className="text-[9px] uppercase tracking-widest text-[#D95D39] font-mono font-bold block mb-1">
              Active Kitchen
            </span>
            <p className="text-[10px] text-[#1A1A1A]/80 font-serif leading-tight">
              Fresh bell peppers, scotch bonnets, palm oil, and organic spices ready.
            </p>
          </div>

          <div className="absolute top-4 left-4 bg-[#D95D39] text-[#F9F7F2] text-[8px] uppercase tracking-[0.2em] font-bold px-2 py-1 rounded">
            Ingredients Ready
          </div>
        </div>
      </div>
    </motion.div>
  );
}

