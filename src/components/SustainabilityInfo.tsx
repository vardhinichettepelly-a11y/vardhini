import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, Globe, TrendingDown, Wind, Droplets, Heart } from 'lucide-react';

interface SustainabilityInfoProps {
  isOpen: boolean;
  onClose: () => void;
}

export const SustainabilityInfo: React.FC<SustainabilityInfoProps> = ({ isOpen, onClose }) => {
  const insights = [
    {
      icon: <TrendingDown className="w-6 h-6" />,
      title: "Waste Reduction",
      description: "The average person generates 4.5 pounds of waste daily. Repurposing just one item a week can save over 200 pounds of landfill waste per year.",
      color: "bg-emerald-50 text-emerald-600"
    },
    {
      icon: <Wind className="w-6 h-6" />,
      title: "Carbon Footprint",
      description: "Manufacturing new products accounts for 45% of global CO2 emissions. Reusing items extends their lifecycle and eliminates production emissions.",
      color: "bg-blue-50 text-blue-600"
    },
    {
      icon: <Droplets className="w-6 h-6" />,
      title: "Water Conservation",
      description: "Producing a single cotton t-shirt requires 2,700 liters of water. By upcycling textiles, we protect our most precious natural resource.",
      color: "bg-cyan-50 text-cyan-600"
    }
  ];

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-brand-950/40 backdrop-blur-sm z-[60]"
          />
          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 20 }}
            className="fixed inset-x-4 top-[10%] bottom-[10%] md:inset-x-auto md:left-1/2 md:-translate-x-1/2 md:w-full md:max-w-2xl bg-white rounded-[2.5rem] shadow-2xl z-[70] overflow-hidden flex flex-col"
          >
            <div className="p-8 flex items-center justify-between border-b border-brand-100 bg-emerald-50/30">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-emerald-100 rounded-xl">
                  <Globe className="w-6 h-6 text-emerald-600" />
                </div>
                <h2 className="text-3xl font-bold serif">Sustainability at Rethingo</h2>
              </div>
              <button
                onClick={onClose}
                className="p-2 rounded-full hover:bg-brand-100 transition-colors"
              >
                <X className="w-6 h-6" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-8 space-y-10">
              <section className="space-y-4">
                <h3 className="text-xl font-semibold text-brand-900">The Circular Vision</h3>
                <p className="text-brand-600 leading-relaxed">
                  We believe in a world where "waste" is just a lack of imagination. Rethingo is built on the principles of the <strong>Circular Economy</strong>—an economic system aimed at eliminating waste and the continual use of resources.
                </p>
              </section>

              <div className="grid gap-6">
                {insights.map((insight, index) => (
                  <motion.div
                    key={index}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.1 }}
                    className="p-6 rounded-3xl border border-brand-100 bg-brand-50/50 flex gap-5"
                  >
                    <div className={`flex-shrink-0 w-12 h-12 rounded-2xl flex items-center justify-center ${insight.color}`}>
                      {insight.icon}
                    </div>
                    <div className="space-y-1">
                      <h4 className="font-bold text-brand-900">{insight.title}</h4>
                      <p className="text-sm text-brand-600 leading-relaxed">{insight.description}</p>
                    </div>
                  </motion.div>
                ))}
              </div>

              <section className="bg-emerald-900 text-emerald-50 rounded-[2rem] p-8 space-y-4 relative overflow-hidden">
                <div className="relative z-10">
                  <h3 className="text-2xl font-bold serif">Our Collective Impact</h3>
                  <p className="opacity-80 leading-relaxed">
                    By using Rethingo, you're not just doing a DIY project; you're joining a global community dedicated to mindful consumption. Every item reimagined is a victory for the planet.
                  </p>
                  <div className="pt-4 flex items-center gap-2 text-emerald-300 font-medium">
                    <Heart className="w-4 h-4 fill-current" /> Made for the future
                  </div>
                </div>
                <Globe className="absolute -right-10 -bottom-10 w-48 h-48 opacity-10 rotate-12" />
              </section>
            </div>

            <div className="p-8 bg-brand-50 border-t border-brand-100">
              <button
                onClick={onClose}
                className="w-full py-4 bg-brand-950 text-white rounded-2xl font-bold hover:bg-brand-900 transition-colors"
              >
                Close & Continue
              </button>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
};
