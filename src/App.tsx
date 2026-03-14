import { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Leaf, Sparkles, ArrowLeft, Info, LogOut, User, Users, Plus } from 'lucide-react';
import { Scanner, ScannerHandle } from './components/Scanner';
import { ResultCard } from './components/ResultCard';
import { HowItWorks } from './components/HowItWorks';
import { SustainabilityInfo } from './components/SustainabilityInfo';
import { Community } from './components/Community';
import { ProfileModal } from './components/ProfileModal';
import { analyzeItem, AnalysisResult } from './services/gemini';
import { auth, signInWithGoogle, logout, db, doc, getDoc } from './firebase';
import { onAuthStateChanged, User as FirebaseUser } from 'firebase/auth';

export default function App() {
  const [isProcessing, setIsProcessing] = useState(false);
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isHowItWorksOpen, setIsHowItWorksOpen] = useState(false);
  const [isSustainabilityOpen, setIsSustainabilityOpen] = useState(false);
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [view, setView] = useState<'scanner' | 'community'>('scanner');
  const [communityProps, setCommunityProps] = useState<{ initialItemName?: string; autoOpenAddModal?: boolean }>({});
  const [user, setUser] = useState<FirebaseUser | null>(null);
  const scannerRef = useRef<ScannerHandle>(null);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      setUser(user);
      if (user) {
        // Check if profile is complete
        try {
          const docRef = doc(db, 'users', user.uid);
          const docSnap = await getDoc(docRef);
          if (!docSnap.exists() || !docSnap.data().isProfileComplete) {
            setIsProfileOpen(true);
          }
        } catch (error) {
          console.error("Error checking profile:", error);
        }
      }
    });
    return () => unsubscribe();
  }, []);

  const handleScan = async (base64Image: string) => {
    setIsProcessing(true);
    setError(null);
    try {
      const data = await analyzeItem(base64Image);
      setResult(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong');
    } finally {
      setIsProcessing(false);
    }
  };

  const reset = () => {
    setResult(null);
    setError(null);
    setCommunityProps({});
  };

  const triggerUpload = () => {
    scannerRef.current?.openUpload();
  };

  const handleSignIn = async () => {
    try {
      await signInWithGoogle();
    } catch (error: any) {
      if (error.code === 'auth/popup-closed-by-user') {
        return;
      }
      console.error("Sign in error:", error);
    }
  };

  return (
    <div className="min-h-screen flex flex-col">
      <HowItWorks 
        isOpen={isHowItWorksOpen} 
        onClose={() => setIsHowItWorksOpen(false)} 
        onScanClick={triggerUpload}
      />
      <SustainabilityInfo 
        isOpen={isSustainabilityOpen} 
        onClose={() => setIsSustainabilityOpen(false)} 
      />
      <ProfileModal 
        isOpen={isProfileOpen} 
        onClose={() => setIsProfileOpen(false)} 
        user={user}
      />
      
      {/* Header */}
      <header className="sticky top-0 z-50 bg-brand-50/80 backdrop-blur-md border-b border-brand-200">
        <div className="max-w-7xl mx-auto px-6 h-20 flex items-center justify-between">
          <div className="flex items-center gap-2 cursor-pointer" onClick={reset}>
            <div className="w-10 h-10 bg-brand-950 rounded-xl flex items-center justify-center shadow-lg shadow-brand-900/20">
              <Leaf className="text-brand-100 w-6 h-6" />
            </div>
            <span className="text-2xl font-bold tracking-tighter serif">rethingo</span>
          </div>
          
          <nav className="hidden md:flex items-center gap-8 text-sm font-medium text-brand-700">
            <button 
              onClick={() => setIsHowItWorksOpen(true)}
              className="hover:text-brand-950 transition-colors relative group"
            >
              How it works
              <span className="absolute -bottom-1 left-0 w-0 h-0.5 bg-accent-500 transition-all group-hover:w-full" />
            </button>
            <button 
              onClick={() => setIsSustainabilityOpen(true)}
              className="hover:text-brand-950 transition-colors relative group"
            >
              Sustainability
              <span className="absolute -bottom-1 left-0 w-0 h-0.5 bg-accent-500 transition-all group-hover:w-full" />
            </button>
            <button 
              onClick={() => {
                setView('community');
                reset();
              }}
              className={`hover:text-brand-950 transition-colors relative group ${view === 'community' ? 'text-brand-950' : ''}`}
            >
              Community
              <span className={`absolute -bottom-1 left-0 h-0.5 bg-accent-500 transition-all ${view === 'community' ? 'w-full' : 'w-0 group-hover:w-full'}`} />
            </button>
          </nav>

          <div className="flex items-center gap-4">
            {user ? (
              <div className="flex items-center gap-3">
                <button 
                  onClick={() => setIsProfileOpen(true)}
                  className="hidden sm:block text-right group"
                >
                  <p className="text-[10px] font-bold uppercase tracking-widest text-brand-400 group-hover:text-accent-500 transition-colors">Welcome back</p>
                  <p className="text-xs font-bold text-brand-900 group-hover:text-brand-700 transition-colors">{user.displayName}</p>
                </button>
                <div className="flex items-center gap-1">
                  <button 
                    onClick={() => setIsProfileOpen(true)}
                    className="p-2 hover:bg-brand-100 rounded-full text-brand-500 transition-colors"
                    title="Profile"
                  >
                    <User size={20} />
                  </button>
                  <button 
                    onClick={logout}
                    className="p-2 hover:bg-brand-100 rounded-full text-brand-500 transition-colors"
                    title="Logout"
                  >
                    <LogOut size={20} />
                  </button>
                </div>
              </div>
            ) : (
              <button 
                onClick={handleSignIn}
                className="px-5 py-2.5 bg-brand-950 text-white rounded-full text-sm font-medium hover:bg-brand-800 transition-all shadow-md hover:shadow-lg active:scale-95 flex items-center gap-2"
              >
                <User size={16} />
                <span>SignIn/Login</span>
              </button>
            )}
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-7xl mx-auto px-6 py-12 w-full relative">
        {/* Background Doodles */}
        <div className="absolute inset-0 pointer-events-none overflow-hidden">
          <motion.div 
            animate={{ rotate: 360 }} 
            transition={{ duration: 25, repeat: Infinity, ease: "linear" }}
            className="absolute top-20 -left-10 w-48 h-48 border-2 border-dashed border-brand-300 rounded-full opacity-30" 
          />
          <motion.div 
            animate={{ y: [0, 30, 0], x: [0, 10, 0] }} 
            transition={{ duration: 7, repeat: Infinity, ease: "easeInOut" }}
            className="absolute top-40 right-10 w-24 h-24 bg-accent-100 rounded-full opacity-40 blur-2xl" 
          />
          <motion.div 
            animate={{ scale: [1, 1.2, 1], opacity: [0.1, 0.3, 0.1] }} 
            transition={{ duration: 4, repeat: Infinity }}
            className="absolute bottom-40 left-20 w-40 h-40 bg-brand-300 rounded-full opacity-20 blur-3xl" 
          />
          
          {/* Scribble Doodle */}
          <svg className="absolute top-[15%] right-[5%] w-32 h-32 text-brand-400/20 rotate-12" viewBox="0 0 100 100">
            <path d="M10,50 Q25,25 40,50 T70,50 T100,50" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
            <path d="M20,60 Q35,35 50,60 T80,60" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" opacity="0.5" />
          </svg>

          {/* Plus Signs */}
          <div className="absolute top-[40%] left-[15%] text-accent-500/20 font-bold text-4xl select-none">+</div>
          <div className="absolute bottom-[20%] right-[20%] text-brand-500/20 font-bold text-2xl select-none rotate-45">×</div>
          <div className="absolute top-[60%] right-[10%] text-accent-500/10 font-bold text-6xl select-none">.</div>

          {/* Floating Leaf */}
          <motion.div
            animate={{ 
              y: [0, -20, 0],
              rotate: [0, 15, 0],
              x: [0, 10, 0]
            }}
            transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
            className="absolute top-[25%] left-[8%] text-brand-500/20"
          >
            <Leaf size={64} />
          </motion.div>

          {/* Sparkle Group */}
          <motion.div
            animate={{ opacity: [0.2, 0.5, 0.2] }}
            transition={{ duration: 3, repeat: Infinity }}
            className="absolute bottom-[15%] left-[10%] text-accent-500/20"
          >
            <Sparkles size={48} />
          </motion.div>
        </div>

        <AnimatePresence mode="wait">
          {view === 'community' ? (
            <motion.div
              key="community"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
            >
              <Community 
                onBack={() => {
                  setView('scanner');
                  setCommunityProps({});
                }} 
                {...communityProps}
              />
            </motion.div>
          ) : !result ? (
            <motion.div
              key="landing"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="space-y-16 relative z-10"
            >
              <div className="text-center max-w-3xl mx-auto space-y-6">
                <motion.div
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: 0.2 }}
                  className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-accent-50 text-accent-600 text-[10px] font-bold uppercase tracking-widest border border-accent-100"
                >
                  <Sparkles className="w-3 h-3" /> AI-Powered Sustainability
                </motion.div>
                <h1 className="text-6xl md:text-8xl font-bold tracking-tight serif leading-[0.85]">
                  Give your unused <br />
                  <span className="text-brand-500 italic relative">
                    items a second life.
                    <svg className="absolute -bottom-2 left-0 w-full h-3 text-accent-500/30" viewBox="0 0 100 10" preserveAspectRatio="none">
                      <path d="M0 5 Q 25 0 50 5 T 100 5" fill="none" stroke="currentColor" strokeWidth="4" />
                    </svg>
                  </span>
                </h1>
                <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-4">
                  <button 
                    onClick={triggerUpload}
                    className="w-full sm:w-auto px-8 py-4 bg-brand-900 text-white rounded-2xl font-bold hover:bg-brand-800 transition-all shadow-xl shadow-brand-900/20"
                  >
                    Start Scanning
                  </button>
                  <button 
                    onClick={() => {
                      setCommunityProps({ autoOpenAddModal: true });
                      setView('community');
                    }}
                    className="w-full sm:w-auto px-8 py-4 bg-accent-500 text-white rounded-2xl font-bold hover:bg-accent-600 transition-all shadow-xl shadow-accent-500/20 flex items-center justify-center gap-2"
                  >
                    <Plus size={20} />
                    List an Item
                  </button>
                  <button 
                    onClick={() => setView('community')}
                    className="w-full sm:w-auto px-8 py-4 bg-white text-brand-900 border-2 border-brand-100 rounded-2xl font-bold hover:bg-brand-50 transition-all flex items-center justify-center gap-2"
                  >
                    <Users size={20} />
                    Browse Marketplace
                  </button>
                </div>
              </div>

              <Scanner ref={scannerRef} onScan={handleScan} isProcessing={isProcessing} />

              {error && (
                <div className="max-w-md mx-auto p-4 bg-red-50 border border-red-100 text-red-600 rounded-2xl text-sm text-center">
                  {error}
                </div>
              )}

              <div className="grid grid-cols-1 md:grid-cols-3 gap-8 pt-12">
                <div className="p-8 rounded-3xl bg-white border border-brand-100 space-y-4">
                  <div className="w-12 h-12 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
                    <Leaf className="w-6 h-6" />
                  </div>
                  <h3 className="text-xl font-semibold serif">Eco-Friendly</h3>
                  <p className="text-brand-600 text-sm">Get specific, eco-friendly recycling methods and disposal guidelines for your items.</p>
                </div>
                <div className="p-8 rounded-3xl bg-white border border-brand-100 space-y-4">
                  <div className="w-12 h-12 rounded-2xl bg-amber-50 text-amber-600 flex items-center justify-center">
                    <Sparkles className="w-6 h-6" />
                  </div>
                  <h3 className="text-xl font-semibold serif">Creative DIYs</h3>
                  <p className="text-brand-600 text-sm">Get step-by-step instructions for beautiful home projects.</p>
                </div>
                <div className="p-8 rounded-3xl bg-white border border-brand-100 space-y-4">
                  <div className="w-12 h-12 rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
                    <Info className="w-6 h-6" />
                  </div>
                  <h3 className="text-xl font-semibold serif">Smart Guidance</h3>
                  <p className="text-brand-600 text-sm">AI-driven insights tailored specifically to the items you scan.</p>
                </div>
              </div>
            </motion.div>
          ) : (
            <motion.div
              key="results"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="space-y-12"
            >
              <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
                <div>
                  <button 
                    onClick={reset}
                    className="flex items-center gap-2 text-brand-500 hover:text-brand-950 transition-colors mb-6 text-sm font-medium"
                  >
                    <ArrowLeft className="w-4 h-4" /> Back to Scanner
                  </button>
                  <h2 className="text-4xl font-bold serif flex items-center gap-3">
                    Found: <span className="text-brand-500 italic">{result.itemName}</span>
                  </h2>
                  <p className="text-brand-600 mt-2">Here are some ways you can rethink this item.</p>
                </div>
                
                <div className="flex items-center gap-4">
                  <div className="text-right hidden md:block">
                    <p className="text-[10px] uppercase tracking-widest font-bold opacity-40">Analysis Confidence</p>
                    <p className="text-xl font-bold text-brand-900">{Math.round(result.confidence * 100)}%</p>
                  </div>
                  <button 
                    onClick={() => {
                      setCommunityProps({ initialItemName: result.itemName, autoOpenAddModal: true });
                      setView('community');
                    }}
                    className="px-6 py-3 bg-accent-500 text-white rounded-2xl font-medium hover:bg-accent-600 transition-all shadow-lg shadow-accent-500/10 flex items-center gap-2"
                  >
                    <Plus size={18} />
                    List this Item
                  </button>
                  <button 
                    onClick={reset}
                    className="px-6 py-3 bg-brand-950 text-white rounded-2xl font-medium hover:bg-brand-800 transition-all shadow-lg shadow-brand-950/10"
                  >
                    Scan Another Item
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {result.suggestions.map((suggestion, index) => (
                  <ResultCard key={index} suggestion={suggestion} index={index} />
                ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      <footer className="bg-brand-100 py-12 border-t border-brand-200">
        <div className="max-w-7xl mx-auto px-6 flex flex-col md:flex-row justify-between items-center gap-8">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-brand-950 rounded-lg flex items-center justify-center">
              <Leaf className="text-brand-100 w-4 h-4" />
            </div>
            <span className="text-xl font-bold tracking-tighter serif">rethingo</span>
          </div>
          <p className="text-brand-500 text-sm">© 2026 Rethingo. Rethink, Reuse, Recycle.</p>
          <div className="flex gap-6 text-sm font-medium text-brand-600">
            <a href="#" className="hover:text-brand-950">Privacy</a>
            <a href="#" className="hover:text-brand-950">Terms</a>
            <a href="#" className="hover:text-brand-950">Contact</a>
          </div>
        </div>
      </footer>
    </div>
  );
}
