import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Users, 
  Plus, 
  Image as ImageIcon, 
  X, 
  ShoppingBag, 
  Heart, 
  MessageCircle, 
  Tag,
  Loader2,
  Camera,
  ArrowLeft
} from 'lucide-react';
import { 
  db, 
  auth, 
  collection, 
  addDoc, 
  onSnapshot, 
  query, 
  orderBy, 
  serverTimestamp,
  storage,
  signInWithGoogle,
  doc,
  getDoc
} from '../firebase';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';

interface CommunityItem {
  id: string;
  title: string;
  description: string;
  price: number;
  type: 'sale' | 'donation';
  imageUrl?: string;
  sellerId: string;
  sellerName: string;
  contactInfo?: {
    phone?: string;
    address?: string;
  };
  createdAt: any;
}

export const Community: React.FC<{ 
  onBack: () => void;
  initialItemName?: string;
  autoOpenAddModal?: boolean;
}> = ({ onBack, initialItemName = '', autoOpenAddModal = false }) => {
  const [items, setItems] = useState<CommunityItem[]>([]);
  const [isAdding, setIsAdding] = useState(autoOpenAddModal);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  
  // Form state
  const [title, setTitle] = useState(initialItemName);
  const [description, setDescription] = useState('');
  const [price, setPrice] = useState('');
  const [type, setType] = useState<'sale' | 'donation'>('sale');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const q = query(collection(db, 'community_items'), orderBy('createdAt', 'desc'));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const newItems = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      })) as CommunityItem[];
      setItems(newItems);
      setLoading(false);
    }, (error) => {
      console.error("Error fetching community items:", error);
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      setImageFile(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!auth.currentUser) return alert('Please sign in to list items');
    
    setUploading(true);
    try {
      let imageUrl = '';
      if (imageFile) {
        const storageRef = ref(storage, `items/${Date.now()}_${imageFile.name}`);
        await uploadBytes(storageRef, imageFile);
        imageUrl = await getDownloadURL(storageRef);
      }

      await addDoc(collection(db, 'community_items'), {
        title,
        description,
        price: type === 'donation' ? 0 : parseFloat(price) || 0,
        type,
        imageUrl,
        sellerId: auth.currentUser.uid,
        sellerName: auth.currentUser.displayName || 'Anonymous',
        contactInfo: {
          phone: phone.trim(),
          address: address.trim()
        },
        createdAt: serverTimestamp()
      });

      // Reset form
      setTitle('');
      setDescription('');
      setPrice('');
      setType('sale');
      setPhone('');
      setAddress('');
      setImageFile(null);
      setImagePreview(null);
      setIsAdding(false);
    } catch (error) {
      console.error("Error adding item:", error);
      alert('Failed to list item. Please try again.');
    } finally {
      setUploading(false);
    }
  };

  const handleAddItemClick = async () => {
    if (!auth.currentUser) {
      try {
        await signInWithGoogle();
      } catch (error: any) {
        if (error.code === 'auth/popup-closed-by-user') {
          return;
        }
        console.error("Sign in error:", error);
      }
      return;
    }
    setIsAdding(true);
  };

  return (
    <div className="min-h-screen bg-brand-50 pb-20">
      {/* Header */}
      <header className="sticky top-0 z-30 bg-white/80 backdrop-blur-md border-b border-brand-100 px-6 py-4">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-4">
            <button 
              onClick={onBack}
              className="p-2 hover:bg-brand-100 rounded-full transition-colors"
            >
              <ArrowLeft className="w-6 h-6 text-brand-700" />
            </button>
            <h1 className="text-2xl font-bold text-brand-950 serif">Community Marketplace</h1>
          </div>
          <button
            onClick={handleAddItemClick}
            className="flex items-center gap-2 bg-brand-900 text-white px-4 py-2 rounded-full font-bold hover:bg-brand-800 transition-all shadow-lg hover:shadow-brand-900/20"
          >
            <Plus size={20} />
            <span>List Item</span>
          </button>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-6 py-8">
        {loading ? (
          <div className="flex flex-col items-center justify-center py-20 gap-4">
            <Loader2 className="w-12 h-12 text-brand-500 animate-spin" />
            <p className="text-brand-600 font-medium">Loading community items...</p>
          </div>
        ) : items.length === 0 ? (
          <div className="text-center py-20 bg-white rounded-[3rem] border-2 border-dashed border-brand-200">
            <div className="w-20 h-20 bg-brand-50 rounded-full flex items-center justify-center mx-auto mb-6">
              <ShoppingBag className="w-10 h-10 text-brand-300" />
            </div>
            <h2 className="text-2xl font-bold text-brand-950 serif mb-2">No items listed yet</h2>
            <p className="text-brand-600 mb-8">Be the first to share something with the community!</p>
            <button
              onClick={handleAddItemClick}
              className="bg-brand-900 text-white px-8 py-3 rounded-full font-bold hover:bg-brand-800 transition-all"
            >
              List an Item
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {items.map((item) => (
              <motion.div
                key={item.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="group bg-white rounded-[2.5rem] overflow-hidden border border-brand-100 shadow-sm hover:shadow-xl transition-all duration-500"
              >
                {item.imageUrl ? (
                  <div className="aspect-square overflow-hidden relative">
                    <img 
                      src={item.imageUrl} 
                      alt={item.title}
                      className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
                    />
                    <div className="absolute top-4 right-4">
                      <span className={`px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider shadow-lg ${
                        item.type === 'donation' ? 'bg-emerald-500 text-white' : 'bg-accent-500 text-white'
                      }`}>
                        {item.type}
                      </span>
                    </div>
                  </div>
                ) : (
                  <div className="aspect-square bg-brand-50 flex items-center justify-center relative">
                    <ImageIcon className="w-12 h-12 text-brand-200" />
                    <div className="absolute top-4 right-4">
                      <span className={`px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider shadow-lg ${
                        item.type === 'donation' ? 'bg-emerald-500 text-white' : 'bg-accent-500 text-white'
                      }`}>
                        {item.type}
                      </span>
                    </div>
                  </div>
                )}
                
                <div className="p-8">
                  <div className="flex justify-between items-start mb-4">
                    <h3 className="text-xl font-bold text-brand-950 serif">{item.title}</h3>
                    <p className="text-lg font-bold text-brand-900">
                      {item.type === 'donation' ? 'FREE' : `$${item.price}`}
                    </p>
                  </div>
                  <p className="text-brand-600 text-sm line-clamp-2 mb-6">{item.description}</p>
                  
                  {(item.contactInfo?.phone || item.contactInfo?.address) && (
                    <div className="mb-6 p-4 bg-brand-50 rounded-2xl space-y-2">
                      <p className="text-[10px] font-bold uppercase tracking-widest text-brand-400">Contact Info</p>
                      {item.contactInfo.phone && (
                        <div className="flex items-center gap-2 text-xs text-brand-700">
                          <Tag size={12} className="text-brand-400" />
                          <span>{item.contactInfo.phone}</span>
                        </div>
                      )}
                      {item.contactInfo.address && (
                        <div className="flex items-center gap-2 text-xs text-brand-700">
                          <Tag size={12} className="text-brand-400" />
                          <span className="line-clamp-1">{item.contactInfo.address}</span>
                        </div>
                      )}
                    </div>
                  )}

                  <div className="flex items-center justify-between pt-6 border-t border-brand-50">
                    <div className="flex items-center gap-2">
                      <div className="w-8 h-8 rounded-full bg-brand-100 flex items-center justify-center text-brand-700 font-bold text-xs">
                        {item.sellerName[0]}
                      </div>
                      <span className="text-xs font-medium text-brand-500">{item.sellerName}</span>
                    </div>
                    <button className="p-2 hover:bg-brand-50 rounded-full text-brand-400 hover:text-accent-500 transition-colors">
                      <Heart size={20} />
                    </button>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </main>

      {/* Add Item Modal */}
      <AnimatePresence>
        {isAdding && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-6">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsAdding(false)}
              className="absolute inset-0 bg-brand-950/40 backdrop-blur-sm"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="relative w-full max-w-lg bg-white rounded-[3rem] shadow-2xl overflow-hidden"
            >
              <div className="p-8 border-b border-brand-50 flex items-center justify-between">
                <h2 className="text-2xl font-bold text-brand-950 serif">List New Item</h2>
                <button 
                  onClick={() => setIsAdding(false)}
                  className="p-2 hover:bg-brand-50 rounded-full transition-colors"
                >
                  <X className="w-6 h-6 text-brand-400" />
                </button>
              </div>

              <form onSubmit={handleSubmit} className="p-8 space-y-6 max-h-[70vh] overflow-y-auto">
                {/* Image Upload */}
                <div className="space-y-2">
                  <label className="text-xs font-bold uppercase tracking-widest text-brand-400">Item Photo</label>
                  <div 
                    onClick={() => fileInputRef.current?.click()}
                    className="relative aspect-video rounded-3xl border-2 border-dashed border-brand-200 hover:border-brand-400 bg-brand-50/50 transition-all cursor-pointer overflow-hidden flex flex-col items-center justify-center gap-2 group"
                  >
                    {imagePreview ? (
                      <>
                        <img src={imagePreview} alt="Preview" className="w-full h-full object-cover" />
                        <div className="absolute inset-0 bg-black/20 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                          <Camera className="text-white w-8 h-8" />
                        </div>
                      </>
                    ) : (
                      <>
                        <Camera className="w-8 h-8 text-brand-300 group-hover:scale-110 transition-transform" />
                        <span className="text-sm text-brand-500 font-medium">Click to add image</span>
                      </>
                    )}
                  </div>
                  <input 
                    ref={fileInputRef}
                    type="file" 
                    accept="image/*" 
                    onChange={handleImageChange}
                    className="hidden"
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-xs font-bold uppercase tracking-widest text-brand-400">Item Title</label>
                  <input
                    required
                    type="text"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="e.g., Vintage Glass Jars"
                    className="w-full px-6 py-4 rounded-2xl bg-brand-50 border-none focus:ring-2 focus:ring-brand-500 transition-all"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="text-xs font-bold uppercase tracking-widest text-brand-400">Type</label>
                    <select
                      value={type}
                      onChange={(e) => setType(e.target.value as any)}
                      className="w-full px-6 py-4 rounded-2xl bg-brand-50 border-none focus:ring-2 focus:ring-brand-500 transition-all"
                    >
                      <option value="sale">For Sale</option>
                      <option value="donation">Donation</option>
                    </select>
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs font-bold uppercase tracking-widest text-brand-400">Price ($)</label>
                    <input
                      disabled={type === 'donation'}
                      type="number"
                      step="0.01"
                      value={type === 'donation' ? '0' : price}
                      onChange={(e) => setPrice(e.target.value)}
                      placeholder="0.00"
                      className="w-full px-6 py-4 rounded-2xl bg-brand-50 border-none focus:ring-2 focus:ring-brand-500 transition-all disabled:opacity-50"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-xs font-bold uppercase tracking-widest text-brand-400">Description</label>
                  <textarea
                    required
                    rows={4}
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="Tell the community about your item..."
                    className="w-full px-6 py-4 rounded-2xl bg-brand-50 border-none focus:ring-2 focus:ring-brand-500 transition-all resize-none"
                  />
                </div>

                <div className="space-y-4 p-6 bg-brand-50 rounded-[2rem] border border-brand-100">
                  <h4 className="text-sm font-bold text-brand-950 serif">Contact Details</h4>
                  <p className="text-xs text-brand-500">Provide info so others can reach you for this {type}.</p>
                  
                  <div className="space-y-2">
                    <label className="text-[10px] font-bold uppercase tracking-widest text-brand-400">Phone Number</label>
                    <input
                      type="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="e.g., +1 234 567 890"
                      className="w-full px-4 py-3 rounded-xl bg-white border-none focus:ring-2 focus:ring-brand-500 transition-all text-sm"
                    />
                  </div>

                  <div className="space-y-2">
                    <label className="text-[10px] font-bold uppercase tracking-widest text-brand-400">Pickup Address</label>
                    <input
                      type="text"
                      value={address}
                      onChange={(e) => setAddress(e.target.value)}
                      placeholder="e.g., 123 Eco St, Green City"
                      className="w-full px-4 py-3 rounded-xl bg-white border-none focus:ring-2 focus:ring-brand-500 transition-all text-sm"
                    />
                  </div>
                </div>

                <button
                  disabled={uploading}
                  type="submit"
                  className="w-full bg-brand-900 text-white py-4 rounded-2xl font-bold hover:bg-brand-800 transition-all shadow-lg flex items-center justify-center gap-2 disabled:opacity-50"
                >
                  {uploading ? (
                    <>
                      <Loader2 className="w-5 h-5 animate-spin" />
                      <span>Listing Item...</span>
                    </>
                  ) : (
                    <span>List Item</span>
                  )}
                </button>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};
