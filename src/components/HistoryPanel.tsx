import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { History, Search, Trash2, ChevronRight, Clock, ShieldCheck, AlertTriangle, XCircle } from 'lucide-react';
import { db, auth } from '../firebase';
import { collection, query, where, orderBy, onSnapshot, deleteDoc, doc } from 'firebase/firestore';
import { AnalysisResult } from '../types';
import { cn } from '../utils/cn';

interface HistoryPanelProps {
  onSelect: (result: AnalysisResult) => void;
}

export const HistoryPanel: React.FC<HistoryPanelProps> = ({ onSelect }) => {
  const [analyses, setAnalyses] = useState<AnalysisResult[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (!auth.currentUser) return;

    const q = query(
      collection(db, 'analyses'),
      where('uid', '==', auth.currentUser.uid),
      orderBy('createdAt', 'desc')
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const data = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      })) as AnalysisResult[];
      setAnalyses(data);
      setIsLoading(false);
    }, (error) => {
      console.error('Error fetching history:', error);
      setIsLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const handleDelete = async (e: React.MouseEvent, id: string) => {
    e.stopPropagation();
    if (!window.confirm('Are you sure you want to delete this analysis?')) return;
    try {
      await deleteDoc(doc(db, 'analyses', id));
    } catch (error) {
      console.error('Error deleting analysis:', error);
    }
  };

  const filteredAnalyses = analyses.filter(a => 
    a.productName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    a.category?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const getStatusIcon = (status: string) => {
    if (status === 'Safe to Buy') return <ShieldCheck className="w-4 h-4 text-green-500" />;
    if (status === 'Caution') return <AlertTriangle className="w-4 h-4 text-orange-500" />;
    return <XCircle className="w-4 h-4 text-red-500" />;
  };

  return (
    <div className="h-full flex flex-col space-y-6">
      <div className="flex items-center justify-between">
        <h3 className="text-white font-bold text-xl flex items-center gap-2">
          <History className="w-5 h-5 text-orange-500" />
          Analysis History
        </h3>
        <span className="text-[10px] text-white/40 uppercase font-bold tracking-widest">
          {analyses.length} Total
        </span>
      </div>

      <div className="relative">
        <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-white/20" />
        <input
          type="text"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          placeholder="Search history..."
          className="w-full bg-white/5 border border-white/10 rounded-xl pl-12 pr-4 py-3 text-sm text-white placeholder:text-white/20 focus:border-orange-500/50 outline-none transition-all"
        />
      </div>

      <div className="flex-1 overflow-y-auto space-y-4 pr-2 scrollbar-hide">
        {isLoading ? (
          <div className="h-40 flex items-center justify-center">
            <div className="w-8 h-8 border-4 border-orange-500/20 border-t-orange-500 rounded-full animate-spin" />
          </div>
        ) : filteredAnalyses.length === 0 ? (
          <div className="h-40 flex flex-col items-center justify-center text-center space-y-4 opacity-40">
            <History className="w-12 h-12" />
            <p className="text-sm">No analysis history found.</p>
          </div>
        ) : (
          <AnimatePresence mode="popLayout">
            {filteredAnalyses.map((analysis, index) => (
              <motion.div
                key={analysis.id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 20 }}
                transition={{ delay: index * 0.05 }}
                onClick={() => onSelect(analysis)}
                className="group relative p-4 rounded-2xl bg-white/5 border border-white/10 hover:bg-white/10 hover:border-orange-500/30 transition-all cursor-pointer overflow-hidden"
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      {getStatusIcon(analysis.status)}
                      <span className="text-[10px] text-white/40 uppercase font-bold tracking-widest truncate">
                        {analysis.category || 'Uncategorized'}
                      </span>
                    </div>
                    <h4 className="text-white font-bold text-sm truncate group-hover:text-orange-500 transition-colors">
                      {analysis.productName}
                    </h4>
                    <div className="flex items-center gap-3 mt-2">
                      <div className="flex items-center gap-1 text-[10px] text-white/40">
                        <Clock className="w-3 h-3" />
                        {new Date(analysis.createdAt!).toLocaleDateString()}
                      </div>
                      <div className="flex items-center gap-1 text-[10px] font-bold text-orange-500">
                        Score: {analysis.trustScore}
                      </div>
                    </div>
                  </div>
                  
                  <div className="flex flex-col items-end gap-2">
                    <button
                      onClick={(e) => handleDelete(e, analysis.id!)}
                      className="p-2 rounded-lg hover:bg-red-500/20 text-white/20 hover:text-red-500 transition-all opacity-0 group-hover:opacity-100"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                    <ChevronRight className="w-5 h-5 text-white/10 group-hover:text-orange-500 group-hover:translate-x-1 transition-all" />
                  </div>
                </div>
                
                {/* Progress bar background */}
                <div className="absolute bottom-0 left-0 h-0.5 bg-orange-500/20 w-full">
                  <div 
                    className="h-full bg-orange-500 transition-all duration-1000" 
                    style={{ width: `${analysis.trustScore}%` }}
                  />
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        )}
      </div>
    </div>
  );
};
