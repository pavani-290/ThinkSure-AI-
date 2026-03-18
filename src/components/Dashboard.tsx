import React, { useState } from 'react';
import { motion } from 'motion/react';
import { Search, Upload, ShieldCheck, AlertTriangle, XCircle, Loader2, Link, Barcode, MessageSquare, UserCheck, Info } from 'lucide-react';
import { ProductInput, Category } from '../types';
import { CategorySelector } from './CategorySelector';

interface DashboardProps {
  onAnalyze: (input: ProductInput) => void;
  loading: boolean;
}

export const Dashboard: React.FC<DashboardProps> = ({ onAnalyze, loading }) => {
  const [productName, setProductName] = useState('');
  const [price, setPrice] = useState('');
  const [productUrl, setProductUrl] = useState('');
  const [barcode, setBarcode] = useState('');
  const [reviews, setReviews] = useState('');
  const [image, setImage] = useState<string | null>(null);
  const [sellerInfo, setSellerInfo] = useState('');
  const [category, setCategory] = useState<Category>('Electronics');

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setImage(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onAnalyze({
      productName,
      price,
      productUrl,
      barcode,
      reviews: reviews.split('\n').filter(r => r.trim() !== ''),
      image: image || '',
      sellerInfo,
      category
    });
  };

  return (
    <div className="max-w-5xl mx-auto px-4 py-12">
      <motion.div 
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-center mb-12"
      >
        <motion.div 
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ type: "spring", stiffness: 200, damping: 15 }}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-orange-500/10 border border-orange-500/20 text-orange-500 text-[10px] font-bold uppercase tracking-[0.2em] mb-6"
        >
          <ShieldCheck className="w-3 h-3" />
          ThinkSure Multi-Agent AI Verification
        </motion.div>
        <h1 className="text-6xl font-black text-white mb-6 tracking-tight leading-none">
          Verify Before You <span className="text-orange-500">Buy.</span>
        </h1>
        <p className="text-white/40 text-lg max-w-2xl mx-auto leading-relaxed">
          Our specialized AI agents collaborate to detect counterfeits, 
          verify sellers, and analyze price fairness in real-time.
        </p>
      </motion.div>

      <motion.form 
        onSubmit={handleSubmit}
        initial={{ opacity: 0, scale: 0.95, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ delay: 0.2, duration: 0.6 }}
        className="space-y-8 p-10 rounded-[40px] border border-white/10 bg-white/5 backdrop-blur-2xl shadow-2xl relative overflow-hidden group/form"
      >
        <div className="absolute inset-0 bg-gradient-to-br from-orange-500/5 to-transparent opacity-0 group-hover/form:opacity-100 transition-opacity duration-700 pointer-events-none" />
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 relative z-10">
          <div className="space-y-3">
            <label className="text-[10px] font-bold text-white/20 uppercase tracking-[0.2em] ml-1">Product Details</label>
            <div className="space-y-4">
              <div className="relative group">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-white/20 w-5 h-5 group-focus-within:text-orange-500 transition-colors" />
                <input 
                  type="text" 
                  placeholder="Product Name (e.g. iPhone 15 Pro)"
                  className="w-full bg-white/5 border border-white/10 rounded-2xl py-4 pl-12 pr-4 text-white placeholder:text-white/20 focus:outline-none focus:border-orange-500/50 focus:bg-white/10 transition-all"
                  value={productName}
                  onChange={(e) => setProductName(e.target.value)}
                  required
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="relative group">
                  <span className="absolute left-4 top-1/2 -translate-y-1/2 text-white/20 font-bold text-lg group-focus-within:text-orange-500 transition-colors">₹</span>
                  <input 
                    type="text" 
                    placeholder="Price (e.g. 79999)"
                    className="w-full bg-white/5 border border-white/10 rounded-2xl py-4 pl-10 pr-4 text-white placeholder:text-white/20 focus:outline-none focus:border-orange-500/50 focus:bg-white/10 transition-all"
                    value={price}
                    onChange={(e) => setPrice(e.target.value)}
                    required
                  />
                </div>
                <div className="relative group">
                  <Barcode className="absolute left-4 top-1/2 -translate-y-1/2 text-white/20 w-5 h-5 group-focus-within:text-orange-500 transition-colors" />
                  <input 
                    type="text" 
                    placeholder="Barcode (Optional)"
                    className="w-full bg-white/5 border border-white/10 rounded-2xl py-4 pl-12 pr-4 text-white placeholder:text-white/20 focus:outline-none focus:border-orange-500/50 focus:bg-white/10 transition-all"
                    value={barcode}
                    onChange={(e) => setBarcode(e.target.value)}
                  />
                </div>
              </div>
              <div className="relative group">
                <Link className="absolute left-4 top-1/2 -translate-y-1/2 text-white/20 w-5 h-5 group-focus-within:text-orange-500 transition-colors" />
                <input 
                  type="url" 
                  placeholder="Product Link (Amazon, Flipkart, etc.)"
                  className="w-full bg-white/5 border border-white/10 rounded-2xl py-4 pl-12 pr-4 text-white placeholder:text-white/20 focus:outline-none focus:border-orange-500/50 focus:bg-white/10 transition-all"
                  value={productUrl}
                  onChange={(e) => setProductUrl(e.target.value)}
                />
              </div>
              <CategorySelector selected={category} onChange={setCategory} />
            </div>
          </div>

          <div className="space-y-3">
            <label className="text-[10px] font-bold text-white/20 uppercase tracking-[0.2em] ml-1">Seller & Context</label>
            <div className="space-y-4">
              <div className="relative group">
                <UserCheck className="absolute left-4 top-1/2 -translate-y-1/2 text-white/20 w-5 h-5 group-focus-within:text-orange-500 transition-colors" />
                <input 
                  type="text" 
                  placeholder="Seller Info (e.g. Amazon: TechStore)"
                  className="w-full bg-white/5 border border-white/10 rounded-2xl py-4 pl-12 pr-4 text-white placeholder:text-white/20 focus:outline-none focus:border-orange-500/50 focus:bg-white/10 transition-all"
                  value={sellerInfo}
                  onChange={(e) => setSellerInfo(e.target.value)}
                />
              </div>
              <div className="relative group">
                <MessageSquare className="absolute left-4 top-4 text-white/20 w-5 h-5 group-focus-within:text-orange-500 transition-colors" />
                <textarea 
                  placeholder="Paste customer reviews here (one per line)..."
                  className="w-full bg-white/5 border border-white/10 rounded-2xl py-4 pl-12 pr-4 text-white placeholder:text-white/20 min-h-[108px] focus:outline-none focus:border-orange-500/50 focus:bg-white/10 transition-all resize-none"
                  value={reviews}
                  onChange={(e) => setReviews(e.target.value)}
                />
              </div>
            </div>
          </div>
        </div>

        <div className="flex flex-col md:flex-row gap-8 items-stretch relative z-10">
          <div className="w-full md:w-1/2">
            <motion.label 
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              className="flex flex-col items-center justify-center w-full h-48 border-2 border-dashed border-white/10 rounded-[32px] cursor-pointer hover:bg-white/5 hover:border-orange-500/30 transition-all group overflow-hidden relative"
            >
              {image ? (
                <motion.img 
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  src={image} 
                  alt="Preview" 
                  className="w-full h-full object-cover" 
                />
              ) : (
                <div className="flex flex-col items-center justify-center pt-5 pb-6">
                  <Upload className="w-8 h-8 text-white/10 group-hover:text-orange-500 transition-colors mb-3" />
                  <p className="text-xs font-bold text-white/20 uppercase tracking-widest">Upload Product Photo</p>
                </div>
              )}
              <input type="file" className="hidden" onChange={handleImageUpload} accept="image/*" />
            </motion.label>
          </div>
          <div className="w-full md:w-1/2 flex flex-col justify-end">
            <motion.button 
              type="submit"
              disabled={loading}
              whileHover={{ scale: 1.02, backgroundColor: "#ea580c" }}
              whileTap={{ scale: 0.98 }}
              className="w-full bg-orange-500 text-white font-black py-6 rounded-[32px] shadow-2xl shadow-orange-500/40 transition-all flex items-center justify-center gap-4 disabled:opacity-50 disabled:cursor-not-allowed group"
            >
              {loading ? (
                <>
                  <Loader2 className="w-6 h-6 animate-spin" />
                  <span className="uppercase tracking-[0.2em] text-sm">Deploying Agents...</span>
                </>
              ) : (
                <>
                  <ShieldCheck className="w-6 h-6 group-hover:scale-110 transition-transform" />
                  <span className="uppercase tracking-[0.2em] text-sm">Start Analysis</span>
                </>
              )}
            </motion.button>
          </div>
        </div>
      </motion.form>

      <div className="mt-20 grid grid-cols-1 md:grid-cols-3 gap-8">
        {[
          { icon: <ShieldCheck className="text-green-500" />, title: "VisualInspector", desc: "Pixel-perfect logo and packaging verification." },
          { icon: <UserCheck className="text-orange-500" />, title: "SellerVerifier", desc: "Deep-dive into merchant history and ratings." },
          { icon: <Info className="text-red-500" />, title: "PriceChecker", desc: "Market-wide price trend and fairness analysis." }
        ].map((item, i) => (
          <motion.div 
            key={i}
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            whileHover={{ y: -10, backgroundColor: "rgba(255,255,255,0.08)" }}
            transition={{ delay: i * 0.1 }}
            className="p-8 rounded-[32px] bg-white/5 border border-white/10 transition-all group"
          >
            <div className="w-12 h-12 rounded-2xl bg-white/5 flex items-center justify-center mb-6 group-hover:scale-110 group-hover:bg-orange-500/10 transition-all">{item.icon}</div>
            <h3 className="text-white font-bold text-lg mb-2">{item.title}</h3>
            <p className="text-white/40 text-sm leading-relaxed">{item.desc}</p>
          </motion.div>
        ))}
      </div>
    </div>
  );
};
