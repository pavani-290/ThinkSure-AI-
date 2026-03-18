import React, { useState, useRef, useEffect } from 'react';
import { motion } from 'motion/react';
import { Upload, Split } from 'lucide-react';

interface ImageComparisonProps {
  realImage?: string;
  fakeImage?: string;
}

export const ImageComparison: React.FC<ImageComparisonProps> = ({ realImage, fakeImage }) => {
  const [realImg, setRealImg] = useState<string | null>(realImage || null);
  const [fakeImg, setFakeImg] = useState<string | null>(fakeImage || null);
  const [sliderPos, setSliderPos] = useState(50);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (realImage) setRealImg(realImage);
    if (fakeImage) setFakeImg(fakeImage);
  }, [realImage, fakeImage]);

  const handleUpload = (e: React.ChangeEvent<HTMLInputElement>, type: 'real' | 'fake') => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        if (type === 'real') setRealImg(reader.result as string);
        else setFakeImg(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleMove = (e: React.MouseEvent | React.TouchEvent) => {
    if (!containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const x = 'touches' in e ? e.touches[0].clientX : e.clientX;
    const position = ((x - rect.left) / rect.width) * 100;
    setSliderPos(Math.max(0, Math.min(100, position)));
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="space-y-2">
          <label className="text-xs font-bold text-white/40 uppercase tracking-wider">Reference (Real)</label>
          <div className="relative aspect-video rounded-2xl border-2 border-dashed border-white/10 bg-white/5 overflow-hidden group">
            {realImg ? (
              <img src={realImg} alt="Real" className="w-full h-full object-cover" />
            ) : (
              <div className="absolute inset-0 flex flex-col items-center justify-center gap-2">
                <Upload className="w-6 h-6 text-white/20" />
                <span className="text-xs text-white/40">Upload Real Image</span>
              </div>
            )}
            <input 
              type="file" 
              onChange={(e) => handleUpload(e, 'real')}
              className="absolute inset-0 opacity-0 cursor-pointer"
              accept="image/*"
            />
          </div>
        </div>

        <div className="space-y-2">
          <label className="text-xs font-bold text-white/40 uppercase tracking-wider">Suspected (Fake)</label>
          <div className="relative aspect-video rounded-2xl border-2 border-dashed border-white/10 bg-white/5 overflow-hidden group">
            {fakeImg ? (
              <img src={fakeImg} alt="Fake" className="w-full h-full object-cover" />
            ) : (
              <div className="absolute inset-0 flex flex-col items-center justify-center gap-2">
                <Upload className="w-6 h-6 text-white/20" />
                <span className="text-xs text-white/40">Upload Fake Image</span>
              </div>
            )}
            <input 
              type="file" 
              onChange={(e) => handleUpload(e, 'fake')}
              className="absolute inset-0 opacity-0 cursor-pointer"
              accept="image/*"
            />
          </div>
        </div>
      </div>

      {realImg && fakeImg && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h4 className="text-white font-bold flex items-center gap-2">
              <Split className="w-4 h-4 text-orange-500" />
              Interactive Comparison
            </h4>
            <span className="text-xs text-white/40 italic">Drag the slider to compare</span>
          </div>
          
          <div 
            ref={containerRef}
            className="relative aspect-video rounded-3xl overflow-hidden cursor-ew-resize select-none border border-white/10"
            onMouseMove={handleMove}
            onTouchMove={handleMove}
          >
            {/* Fake Image (Background) */}
            <img 
              src={fakeImg} 
              alt="Fake" 
              className="absolute inset-0 w-full h-full object-cover"
            />
            
            {/* Real Image (Foreground with Clip) */}
            <div 
              className="absolute inset-0 w-full h-full overflow-hidden"
              style={{ clipPath: `inset(0 ${100 - sliderPos}% 0 0)` }}
            >
              <img 
                src={realImg} 
                alt="Real" 
                className="absolute inset-0 w-full h-full object-cover"
              />
              <div className="absolute top-4 left-4 px-3 py-1 rounded-full bg-green-500/80 text-white text-[10px] font-bold uppercase tracking-widest backdrop-blur-sm">
                Real
              </div>
            </div>

            <div className="absolute top-4 right-4 px-3 py-1 rounded-full bg-red-500/80 text-white text-[10px] font-bold uppercase tracking-widest backdrop-blur-sm">
              Fake
            </div>

            {/* Slider Handle */}
            <div 
              className="absolute top-0 bottom-0 w-1 bg-white shadow-[0_0_15px_rgba(255,255,255,0.5)] z-10"
              style={{ left: `${sliderPos}%` }}
            >
              <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-white shadow-xl flex items-center justify-center">
                <Split className="w-4 h-4 text-black" />
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
