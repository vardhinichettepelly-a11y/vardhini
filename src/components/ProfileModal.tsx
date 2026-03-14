import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, User, MapPin, Info, Loader2, CheckCircle2 } from 'lucide-react';
import { db, auth, doc, getDoc, setDoc, serverTimestamp } from '../firebase';

interface ProfileModalProps {
  isOpen: boolean;
  onClose: () => void;
  user: any;
}

export const ProfileModal: React.FC<ProfileModalProps> = ({ isOpen, onClose, user }) => {
  const [displayName, setDisplayName] = useState(user?.displayName || '');
  const [bio, setBio] = useState('');
  const [location, setLocation] = useState('');
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(true);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    const fetchProfile = async () => {
      if (!user) return;
      try {
        const docRef = doc(db, 'users', user.uid);
        const docSnap = await getDoc(docRef);
        if (docSnap.exists()) {
          const data = docSnap.data();
          setDisplayName(data.displayName || user.displayName || '');
          setBio(data.bio || '');
          setLocation(data.location || '');
        }
      } catch (error) {
        console.error("Error fetching profile:", error);
      } finally {
        setFetching(false);
      }
    };

    if (isOpen) {
      fetchProfile();
    }
  }, [isOpen, user]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;

    setLoading(true);
    try {
      await setDoc(doc(db, 'users', user.uid), {
        displayName,
        bio,
        location,
        photoURL: user.photoURL,
        isProfileComplete: true,
        updatedAt: serverTimestamp()
      }, { merge: true });
      
      setSaved(true);
      setTimeout(() => {
        setSaved(false);
        onClose();
      }, 1500);
    } catch (error) {
      console.error("Error updating profile:", error);
      alert('Failed to update profile. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-6">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-brand-950/40 backdrop-blur-sm"
          />
          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 20 }}
            className="relative w-full max-w-lg bg-white rounded-[3rem] shadow-2xl overflow-hidden"
          >
            <div className="p-8 border-b border-brand-50 flex items-center justify-between">
              <div>
                <h2 className="text-2xl font-bold text-brand-950 serif">Your Profile</h2>
                <p className="text-xs text-brand-500 mt-1">Complete your profile to join the community movement.</p>
              </div>
              <button 
                onClick={onClose}
                className="p-2 hover:bg-brand-50 rounded-full transition-colors"
              >
                <X className="w-6 h-6 text-brand-400" />
              </button>
            </div>

            {fetching ? (
              <div className="p-20 flex flex-col items-center justify-center gap-4">
                <Loader2 className="w-10 h-10 text-brand-500 animate-spin" />
                <p className="text-brand-600 font-medium">Fetching profile...</p>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="p-8 space-y-6">
                <div className="flex justify-center mb-6">
                  <div className="relative">
                    <img 
                      src={user?.photoURL || 'https://picsum.photos/seed/user/200'} 
                      alt="Profile" 
                      className="w-24 h-24 rounded-full border-4 border-brand-100 shadow-lg"
                      referrerPolicy="no-referrer"
                    />
                    <div className="absolute -bottom-2 -right-2 w-8 h-8 bg-brand-950 rounded-full flex items-center justify-center text-white border-2 border-white">
                      <User size={16} />
                    </div>
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-xs font-bold uppercase tracking-widest text-brand-400">Display Name</label>
                  <input
                    required
                    type="text"
                    value={displayName}
                    onChange={(e) => setDisplayName(e.target.value)}
                    placeholder="Your name"
                    className="w-full px-6 py-4 rounded-2xl bg-brand-50 border-none focus:ring-2 focus:ring-brand-500 transition-all"
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-xs font-bold uppercase tracking-widest text-brand-400">Location</label>
                  <div className="relative">
                    <MapPin className="absolute left-6 top-1/2 -translate-y-1/2 text-brand-300 w-5 h-5" />
                    <input
                      type="text"
                      value={location}
                      onChange={(e) => setLocation(e.target.value)}
                      placeholder="e.g., San Francisco, CA"
                      className="w-full pl-14 pr-6 py-4 rounded-2xl bg-brand-50 border-none focus:ring-2 focus:ring-brand-500 transition-all"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-xs font-bold uppercase tracking-widest text-brand-400">Bio</label>
                  <textarea
                    rows={3}
                    value={bio}
                    onChange={(e) => setBio(e.target.value)}
                    placeholder="Tell us about your sustainability journey..."
                    className="w-full px-6 py-4 rounded-2xl bg-brand-50 border-none focus:ring-2 focus:ring-brand-500 transition-all resize-none"
                  />
                </div>

                <button
                  disabled={loading || saved}
                  type="submit"
                  className={`w-full py-4 rounded-2xl font-bold transition-all shadow-lg flex items-center justify-center gap-2 ${
                    saved ? 'bg-emerald-500 text-white' : 'bg-brand-950 text-white hover:bg-brand-800'
                  }`}
                >
                  {loading ? (
                    <>
                      <Loader2 className="w-5 h-5 animate-spin" />
                      <span>Saving Profile...</span>
                    </>
                  ) : saved ? (
                    <>
                      <CheckCircle2 className="w-5 h-5" />
                      <span>Profile Saved!</span>
                    </>
                  ) : (
                    <span>Save Profile</span>
                  )}
                </button>
              </form>
            )}
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};
