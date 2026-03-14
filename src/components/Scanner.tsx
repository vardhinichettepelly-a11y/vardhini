import React, { useRef, useState, useImperativeHandle, forwardRef } from 'react';
import { Camera, Upload, X, RefreshCw, Sparkles, Leaf } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface ScannerProps {
  onScan: (base64Image: string) => void;
  isProcessing: boolean;
}

export interface ScannerHandle {
  openUpload: () => void;
}

export const Scanner = forwardRef<ScannerHandle, ScannerProps>(({ onScan, isProcessing }, ref) => {
  const [mode, setMode] = useState<'idle' | 'camera' | 'upload'>('idle');
  const [preview, setPreview] = useState<string | null>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useImperativeHandle(ref, () => ({
    openUpload: () => {
      fileInputRef.current?.click();
    }
  }));

  const startCamera = async () => {
    setMode('camera');
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } });
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }
    } catch (err) {
      console.error("Error accessing camera:", err);
      setMode('idle');
    }
  };

  const stopCamera = () => {
    if (videoRef.current && videoRef.current.srcObject) {
      const stream = videoRef.current.srcObject as MediaStream;
      stream.getTracks().forEach(track => track.stop());
    }
    setMode('idle');
  };

  const capturePhoto = () => {
    if (videoRef.current) {
      const canvas = document.createElement('canvas');
      canvas.width = videoRef.current.videoWidth;
      canvas.height = videoRef.current.videoHeight;
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.drawImage(videoRef.current, 0, 0);
        const dataUrl = canvas.toDataURL('image/jpeg');
        setPreview(dataUrl);
        stopCamera();
      }
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setPreview(reader.result as string);
        setMode('idle');
      };
      reader.readAsDataURL(file);
    }
  };

  const handleConfirm = () => {
    if (preview) {
      onScan(preview);
    }
  };

  const reset = () => {
    setPreview(null);
    setMode('idle');
  };

  return (
    <div className="w-full max-w-2xl mx-auto">
      <AnimatePresence mode="wait">
        {preview ? (
          <motion.div
            key="preview"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            className="relative rounded-3xl overflow-hidden bg-brand-200 aspect-square shadow-xl"
          >
            <img src={preview} alt="Preview" className="w-full h-full object-cover" />
            <div className="absolute inset-0 bg-black/20 flex items-end p-6 gap-4">
              <button
                onClick={reset}
                disabled={isProcessing}
                className="flex-1 bg-white/90 backdrop-blur-sm hover:bg-white text-brand-950 py-4 rounded-2xl font-bold transition-all shadow-lg flex items-center justify-center gap-2"
              >
                <RefreshCw className="w-4 h-4" /> Retake
              </button>
              <button
                onClick={handleConfirm}
                disabled={isProcessing}
                className="flex-1 bg-accent-500 text-white py-4 rounded-2xl font-bold hover:bg-accent-600 transition-all shadow-lg shadow-accent-500/20 flex items-center justify-center gap-2 disabled:opacity-50"
              >
                {isProcessing ? 'Analyzing...' : 'Analyze Item'}
              </button>
            </div>
          </motion.div>
        ) : mode === 'camera' ? (
          <motion.div
            key="camera"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="relative rounded-3xl overflow-hidden bg-black aspect-square shadow-xl"
          >
            <video
              ref={videoRef}
              autoPlay
              playsInline
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 flex items-end justify-center p-8">
              <div className="flex items-center gap-8">
                <button
                  onClick={stopCamera}
                  className="p-4 rounded-full bg-white/20 hover:bg-white/30 text-white transition-colors"
                >
                  <X className="w-6 h-6" />
                </button>
                <button
                  onClick={capturePhoto}
                  className="w-20 h-20 rounded-full border-4 border-white flex items-center justify-center p-1"
                >
                  <div className="w-full h-full rounded-full bg-white" />
                </button>
                <div className="w-14" /> {/* Spacer */}
              </div>
            </div>
          </motion.div>
        ) : (
          <motion.div
            key="idle"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="grid grid-cols-1 md:grid-cols-2 gap-8"
          >
            <button
              onClick={startCamera}
              className="group relative h-72 rounded-[2.5rem] border-2 border-dashed border-brand-300 hover:border-brand-500 hover:bg-white transition-all duration-500 flex flex-col items-center justify-center gap-6 shadow-sm hover:shadow-xl overflow-hidden"
            >
              {/* Decorative background doodle */}
              <div className="absolute -bottom-4 -right-4 w-24 h-24 bg-brand-100/50 rounded-full group-hover:scale-150 transition-transform duration-700" />
              
              <div className="p-6 rounded-3xl bg-brand-100 group-hover:bg-brand-200 group-hover:rotate-6 transition-all duration-500 relative z-10">
                <Camera className="w-10 h-10 text-brand-700" />
              </div>
              <div className="text-center relative z-10">
                <p className="text-xl font-bold text-brand-950 serif">Use Camera</p>
                <p className="text-sm text-brand-600 mt-1">Scan item in real-time</p>
              </div>
              <div className="absolute top-4 right-4 opacity-0 group-hover:opacity-100 transition-opacity">
                <Sparkles className="w-5 h-5 text-accent-500" />
              </div>
              
              {/* Small floating dots */}
              <div className="absolute top-10 left-10 w-2 h-2 bg-accent-500/20 rounded-full group-hover:translate-y-4 transition-transform" />
              <div className="absolute bottom-10 left-20 w-1.5 h-1.5 bg-brand-500/20 rounded-full group-hover:-translate-y-4 transition-transform" />
            </button>

            <button
              onClick={() => fileInputRef.current?.click()}
              className="group relative h-72 rounded-[2.5rem] border-2 border-dashed border-brand-300 hover:border-brand-500 hover:bg-white transition-all duration-500 flex flex-col items-center justify-center gap-6 shadow-sm hover:shadow-xl overflow-hidden"
            >
              {/* Decorative background doodle */}
              <div className="absolute -top-4 -left-4 w-24 h-24 bg-accent-50/50 rounded-full group-hover:scale-150 transition-transform duration-700" />

              <div className="p-6 rounded-3xl bg-brand-100 group-hover:bg-brand-200 group-hover:-rotate-6 transition-all duration-500 relative z-10">
                <Upload className="w-10 h-10 text-brand-700" />
              </div>
              <div className="text-center relative z-10">
                <p className="text-xl font-bold text-brand-950 serif">Upload Photo</p>
                <p className="text-sm text-brand-600 mt-1">Choose from gallery</p>
              </div>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={handleFileUpload}
              />
              <div className="absolute top-4 left-4 opacity-0 group-hover:opacity-100 transition-opacity">
                <Leaf className="w-5 h-5 text-brand-500" />
              </div>

              {/* Small floating dots */}
              <div className="absolute top-20 right-10 w-2 h-2 bg-brand-500/20 rounded-full group-hover:translate-x-4 transition-transform" />
              <div className="absolute bottom-10 right-20 w-1.5 h-1.5 bg-accent-500/20 rounded-full group-hover:-translate-x-4 transition-transform" />
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
});
