import React from 'react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, ReferenceLine, Dot } from 'recharts';
import { motion, AnimatePresence } from 'motion/react';
import { TrendingDown, TrendingUp, Info } from 'lucide-react';
import { PricePoint } from '../types';

interface PriceGraphProps {
  data: PricePoint[];
  productName: string;
}

export const PriceGraph: React.FC<PriceGraphProps> = ({ data, productName }) => {
  const prices = data.map(d => d.price);
  const minPrice = Math.min(...prices);
  const maxPrice = Math.max(...prices);
  const currentPrice = prices[prices.length - 1];
  
  const isLowest = currentPrice === minPrice;
  const isHighest = currentPrice === maxPrice;

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6 }}
      className="p-8 rounded-3xl bg-white/5 border border-white/10 space-y-8 relative overflow-hidden group/graph"
    >
      <div className="absolute inset-0 bg-gradient-to-br from-orange-500/5 to-transparent opacity-0 group-hover/graph:opacity-100 transition-opacity duration-700 pointer-events-none" />
      
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 relative z-10">
        <div>
          <motion.h3 
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.2 }}
            className="text-white font-bold text-xl flex items-center gap-2"
          >
            <Info className="w-5 h-5 text-orange-500" />
            Price History & Trends
          </motion.h3>
          <motion.p 
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.3 }}
            className="text-white/40 text-sm mt-1"
          >
            {productName}
          </motion.p>
        </div>
        
        <div className="flex items-center gap-4">
          <motion.div 
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.4 }}
            whileHover={{ scale: 1.05 }}
            className="px-4 py-2 rounded-2xl bg-red-500/10 border border-red-500/20"
          >
            <span className="text-[10px] text-red-500/60 uppercase font-bold block">Highest</span>
            <span className="text-red-500 font-bold">₹{maxPrice.toLocaleString('en-IN')}</span>
          </motion.div>
          <motion.div 
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.5 }}
            whileHover={{ scale: 1.05 }}
            className="px-4 py-2 rounded-2xl bg-green-500/10 border border-green-500/20"
          >
            <span className="text-[10px] text-green-500/60 uppercase font-bold block">Lowest</span>
            <span className="text-green-500 font-bold">₹{minPrice.toLocaleString('en-IN')}</span>
          </motion.div>
        </div>
      </div>

      <div className="h-[300px] w-full relative z-10">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={data}>
            <defs>
              <linearGradient id="colorPrice" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#F97316" stopOpacity={0.3}/>
                <stop offset="95%" stopColor="#F97316" stopOpacity={0}/>
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="#ffffff10" vertical={false} />
            <XAxis 
              dataKey="date" 
              stroke="#ffffff40" 
              fontSize={10} 
              tickFormatter={(str) => new Date(str).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}
            />
            <YAxis 
              stroke="#ffffff40" 
              fontSize={10} 
              tickFormatter={(val) => `₹${val.toLocaleString('en-IN')}`}
              domain={['auto', 'auto']}
            />
            <Tooltip 
              contentStyle={{ backgroundColor: '#0F1115', border: '1px solid #ffffff10', borderRadius: '12px' }}
              itemStyle={{ color: '#F97316' }}
              labelStyle={{ color: '#ffffff40', fontSize: '10px', marginBottom: '4px' }}
              formatter={(val: number) => [`₹${val.toLocaleString('en-IN')}`, 'Price']}
              animationDuration={500}
            />
            <Area 
              type="monotone" 
              dataKey="price" 
              stroke="#F97316" 
              strokeWidth={3}
              fillOpacity={1} 
              fill="url(#colorPrice)" 
              isAnimationActive={true}
              animationDuration={2500}
              animationEasing="ease-in-out"
              activeDot={{ r: 6, fill: '#F97316', stroke: '#fff', strokeWidth: 2 }}
            />
            <ReferenceLine 
              y={minPrice} 
              stroke="#22c55e" 
              strokeDasharray="3 3" 
              label={{ position: 'right', value: 'Min', fill: '#22c55e', fontSize: 10, fontWeight: 'bold' }} 
              ifOverflow="extendDomain"
            />
            <ReferenceLine 
              y={maxPrice} 
              stroke="#ef4444" 
              strokeDasharray="3 3" 
              label={{ position: 'right', value: 'Max', fill: '#ef4444', fontSize: 10, fontWeight: 'bold' }} 
              ifOverflow="extendDomain"
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>

      <motion.div 
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.8 }}
        className="p-4 rounded-2xl bg-white/5 border border-white/10 flex items-center gap-4 relative z-10 group/summary"
      >
        <motion.div 
          animate={isLowest ? {
            scale: [1, 1.1, 1],
            backgroundColor: ["rgba(34, 197, 94, 0.2)", "rgba(34, 197, 94, 0.4)", "rgba(34, 197, 94, 0.2)"]
          } : {}}
          transition={{ repeat: Infinity, duration: 2 }}
          className={cn(
            "w-12 h-12 rounded-full flex items-center justify-center shrink-0 transition-colors",
            isLowest ? "bg-green-500/20 text-green-500" : isHighest ? "bg-red-500/20 text-red-500" : "bg-orange-500/20 text-orange-500"
          )}
        >
          {isLowest ? <TrendingDown className="w-6 h-6" /> : <TrendingUp className="w-6 h-6" />}
        </motion.div>
        <div>
          <h4 className="text-white text-sm font-bold group-hover/summary:text-orange-500 transition-colors">
            {isLowest ? "Great time to buy!" : isHighest ? "Price is currently at its peak." : "Price is stable."}
          </h4>
          <p className="text-white/40 text-xs mt-0.5 leading-relaxed">
            {isLowest 
              ? `The current price of ₹${currentPrice.toLocaleString('en-IN')} is the lowest it's been in our tracked history.`
              : `The current price is ₹${currentPrice.toLocaleString('en-IN')}. We recommend waiting for a dip if possible.`}
          </p>
        </div>
      </motion.div>
    </motion.div>
  );
};

const cn = (...classes: any[]) => classes.filter(Boolean).join(' ');
