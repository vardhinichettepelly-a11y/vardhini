import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, Camera, Cpu, Lightbulb, Recycle } from 'lucide-react';

interface HowItWorksProps {
  isOpen: boolean;
  onClose: () => void;
  onScanClick: () => void;
}

export const HowItWorks: React.FC<HowItWorksProps> = ({ isOpen, onClose, onScanClick }) => {
  const steps = [
    {
      icon: <Camera className="w-6 h-6" />,
      title: "Capture",
      description: "Snap a photo of any unused item in your home using our built-in scanner or upload an existing image.",
      color: "bg-blue-50 text-blue-600"
    },
    {
      icon: <Cpu className="w-6 h-6" />,
      title: "Analyze",
      description: "Our advanced AI identifies the object, its materials, and evaluates its potential for a second life.",
      color: "bg-purple-50 text-purple-600"
    },
    {
      icon: <Lightbulb className="w-6 h-6" />,
      title: "Discover",
      description: "Receive personalized suggestions: creative DIY projects, clever repurposing tips, or proper recycling steps.",
      color: "bg-amber-50 text-amber-600"
    },
    {
      icon: <Recycle className="w-6 h-6" />,
      title: "Act",
      description: "Follow step-by-step instructions to transform your waste into something wonderful and reduce your footprint.",
      color: "bg-emerald-50 text-emerald-600"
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
            <div className="p-8 flex items-center justify-between border-b border-brand-100">
              <h2 className="text-3xl font-bold serif">How Rethingo Works</h2>
              <button
                onClick={onClose}
                className="p-2 rounded-full hover:bg-brand-100 transition-colors"
              >
                <X className="w-6 h-6" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-8 space-y-10">
              <div className="grid gap-8">
                {steps.map((step, index) => (
                  <motion.div
                    key={index}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: index * 0.1 }}
                    className="flex gap-6"
                  >
                    <div className={`flex-shrink-0 w-14 h-14 rounded-2xl flex items-center justify-center ${step.color}`}>
                      {step.icon}
                    </div>
                    <div className="space-y-1">
                      <h3 className="text-xl font-semibold text-brand-900">{step.title}</h3>
                      <p className="text-brand-600 leading-relaxed">{step.description}</p>
                    </div>
                  </motion.div>
                ))}
              </div>

              <div className="bg-brand-50 rounded-3xl p-6 border border-brand-200">
                <h4 className="font-bold text-brand-900 mb-2 flex items-center gap-2">
                  <Recycle className="w-4 h-4 text-emerald-600" /> Why it matters
                </h4>
                <p className="text-sm text-brand-600 leading-relaxed">
                  Every year, millions of tons of usable items end up in landfills. Rethingo aims to close the loop by making circular living accessible, creative, and fun for everyone.
                </p>
              </div>
            </div>

            <div className="p-8 bg-brand-50 border-t border-brand-100">
              <button
                onClick={() => {
                  onClose();
                  onScanClick();
                }}
                className="w-full py-4 bg-brand-950 text-white rounded-2xl font-bold hover:bg-brand-900 transition-colors"
              >
                Got it, let's scan!
              </button>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
};
