import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ShieldCheck, AlertTriangle, XCircle, ArrowLeft, Eye, MessageSquare, UserCheck, Info, CheckCircle2, ThumbsUp, ThumbsDown, Bell, Check, Loader2 } from 'lucide-react';
import { AnalysisResult, PricePoint } from '../types';
import { Gauge } from './Gauge';
import { BreakdownCard } from './BreakdownCard';
import { SentimentRadar } from './SentimentRadar';
import { ImageComparison } from './ImageComparison';
import { PriceGraph } from './PriceGraph';
import { db, auth } from '../firebase';
import { collection, getDocs, orderBy, query, addDoc, serverTimestamp } from 'firebase/firestore';

import { cn } from '../utils/cn';

interface ResultPageProps {
  result: AnalysisResult & { priceHistory?: PricePoint[] };
  onBack: () => void;
}

export const ResultPage: React.FC<ResultPageProps> = ({ result, onBack }) => {
  const [activeTab, setActiveTab] = useState<'review' | 'visual' | 'seller' | 'comparison'>('review');
  const [feedback, setFeedback] = useState<'helpful' | 'unhelpful' | null>(null);
  const [priceHistory, setPriceHistory] = useState<PricePoint[]>(result.priceHistory || []);
  const [alertStatus, setAlertStatus] = useState<'idle' | 'loading' | 'success'>('idle');
  const [targetPrice, setTargetPrice] = useState<string>('');
  const [showAlertInput, setShowAlertInput] = useState(false);

  useEffect(() => {
    // ... existing
    const fetchPriceHistory = async () => {
      if (result.id && !result.priceHistory) {
        try {
          const q = query(collection(db, 'analyses', result.id, 'priceHistory'), orderBy('date', 'asc'));
          const snapshot = await getDocs(q);
          const history = snapshot.docs.map(doc => doc.data() as PricePoint);
          setPriceHistory(history);
        } catch (error) {
          console.error('Error fetching price history:', error);
        }
      }
    };
    fetchPriceHistory();
  }, [result.id, result.priceHistory]);

  const handleFeedback = (type: 'helpful' | 'unhelpful') => {
    setFeedback(type);
    console.log(`User feedback: ${type} for product ${result.trustScore}`);
  };

  const handleSetAlert = async () => {
    if (!auth.currentUser) {
      alert('Please sign in to set price alerts.');
      return;
    }
    if (!targetPrice || isNaN(Number(targetPrice))) {
      alert('Please enter a valid target price.');
      return;
    }

    setAlertStatus('loading');
    try {
      await addDoc(collection(db, 'priceAlerts'), {
        uid: auth.currentUser.uid,
        productName: result.productName,
        targetPrice: Number(targetPrice),
        currentPrice: Number(result.priceHistory?.[result.priceHistory.length - 1]?.price || 0),
        createdAt: serverTimestamp(),
        active: true
      });
      setAlertStatus('success');
      setTimeout(() => {
        setAlertStatus('idle');
        setShowAlertInput(false);
        setTargetPrice('');
      }, 2000);
    } catch (error) {
      console.error('Error setting alert:', error);
      alert('Failed to set alert. Please try again.');
      setAlertStatus('idle');
    }
  };

  const getStatusColor = (status: string) => {
    if (status === 'Safe to Buy') return 'bg-green-500/20 text-green-500 border-green-500/30';
    if (status === 'Caution') return 'bg-orange-500/20 text-orange-500 border-orange-500/30';
    return 'bg-red-500/20 text-red-500 border-red-500/30';
  };

  const getStatusIcon = (status: string) => {
    if (status === 'Safe to Buy') return <ShieldCheck className="w-6 h-6" />;
    if (status === 'Caution') return <AlertTriangle className="w-6 h-6" />;
    return <XCircle className="w-6 h-6" />;
  };

  return (
    <div className="max-w-6xl mx-auto px-4 py-8 pb-32">
      <motion.button 
        onClick={onBack}
        initial={{ opacity: 0, x: -20 }}
        animate={{ opacity: 1, x: 0 }}
        className="flex items-center gap-2 text-white/40 hover:text-white transition-colors mb-8 group"
      >
        <ArrowLeft className="w-5 h-5 group-hover:-translate-x-1 transition-transform" />
        Back to Dashboard
      </motion.button>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left Column: Score & Summary */}
        <div className="lg:col-span-4 space-y-8">
          <motion.div 
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="p-8 rounded-3xl bg-white/5 border border-white/10 backdrop-blur-xl flex flex-col items-center text-center"
          >
            <Gauge score={result.trustScore} size={240} />
            <div className={cn(
              "mt-6 px-6 py-2 rounded-full border text-sm font-bold flex items-center gap-2",
              getStatusColor(result.status)
            )}>
              {getStatusIcon(result.status)}
              {result.status}
            </div>
            <p className="mt-6 text-white/60 text-sm leading-relaxed italic">
              "{result.recommendation}"
            </p>
          </motion.div>

          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="p-6 rounded-3xl bg-white/5 border border-white/10 relative group overflow-hidden"
          >
            <div className="absolute inset-0 bg-orange-500/5 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none" />
            <h3 className="text-white font-bold mb-4 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Info className="w-5 h-5 text-orange-500" />
                AI Insights
              </div>
              <button 
                onClick={() => {
                  const chatBtn = document.getElementById('chatbot-trigger');
                  if (chatBtn) chatBtn.click();
                }}
                className="text-[10px] text-orange-500 uppercase font-bold tracking-widest hover:underline"
              >
                Ask AI
              </button>
            </h3>
            <p className="text-white/40 text-sm leading-relaxed">
              {result.insights}
            </p>
          </motion.div>

          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="p-6 rounded-3xl bg-white/5 border border-white/10"
          >
            <h3 className="text-white font-bold mb-4">Sentiment Analysis</h3>
            <SentimentRadar sentiment={result.sentiment} />
          </motion.div>
        </div>

        {/* Right Column: Breakdown & Details */}
        <div className="lg:col-span-8 space-y-8">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            <BreakdownCard label="Visual" score={result.breakdown.visual} icon={<Eye className="w-5 h-5" />} delay={0.1} />
            <BreakdownCard label="Review" score={result.breakdown.review} icon={<MessageSquare className="w-5 h-5" />} delay={0.2} />
            <BreakdownCard label="Seller" score={result.breakdown.seller} icon={<UserCheck className="w-5 h-5" />} delay={0.3} />
            <BreakdownCard label="Price" score={result.breakdown.price} icon={<span className="font-bold">₹</span>} delay={0.4} />
          </div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5 }}
            className="space-y-4"
          >
            {priceHistory.length > 0 && (
              <PriceGraph data={priceHistory} productName={result.productName || 'Analyzed Product'} />
            )}
            
            <div className="flex flex-col sm:flex-row items-center justify-between gap-4 p-4 rounded-2xl bg-white/5 border border-white/10">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-orange-500/10 flex items-center justify-center text-orange-500">
                  <Bell className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="text-white text-sm font-bold">Price Alerts</h4>
                  <p className="text-white/40 text-xs">Get notified when the price drops below your target.</p>
                </div>
              </div>
              
              <AnimatePresence mode="wait">
                {!showAlertInput ? (
                  <motion.button
                    key="alert-btn"
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.9 }}
                    onClick={() => setShowAlertInput(true)}
                    className="px-6 py-2 rounded-xl bg-orange-500 text-white text-sm font-bold hover:bg-orange-600 transition-colors shadow-lg shadow-orange-500/20"
                  >
                    Set Alert
                  </motion.button>
                ) : (
                  <motion.div
                    key="alert-input"
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: 20 }}
                    className="flex items-center gap-2"
                  >
                    <input 
                      type="number"
                      placeholder="Target Price (₹)"
                      value={targetPrice}
                      onChange={(e) => setTargetPrice(e.target.value)}
                      className="bg-white/5 border border-white/10 rounded-xl px-4 py-2 text-sm text-white focus:outline-none focus:border-orange-500/50 w-32"
                    />
                    <button
                      onClick={handleSetAlert}
                      disabled={alertStatus !== 'idle'}
                      className="w-10 h-10 rounded-xl bg-orange-500 text-white flex items-center justify-center hover:bg-orange-600 transition-colors disabled:opacity-50"
                    >
                      {alertStatus === 'loading' ? <Loader2 className="w-5 h-5 animate-spin" /> : 
                       alertStatus === 'success' ? <Check className="w-5 h-5" /> : 
                       <Check className="w-5 h-5" />}
                    </button>
                    <button
                      onClick={() => setShowAlertInput(false)}
                      className="text-white/40 hover:text-white text-xs font-bold uppercase tracking-widest px-2"
                    >
                      Cancel
                    </button>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <motion.div 
              initial={{ opacity: 0, x: -20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.2 }}
              className="p-6 rounded-3xl bg-red-500/5 border border-red-500/20 hover:bg-red-500/10 transition-colors"
            >
              <h3 className="text-red-500 font-bold mb-4 flex items-center gap-2">
                <AlertTriangle className="w-5 h-5" />
                Red Flags
              </h3>
              <ul className="space-y-3">
                {result.redFlags.map((flag, i) => (
                  <motion.li 
                    key={i} 
                    initial={{ opacity: 0, x: -10 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.3 + (i * 0.1) }}
                    className="text-white/60 text-sm flex items-start gap-2"
                  >
                    <span className="mt-1.5 w-1.5 h-1.5 rounded-full bg-red-500 shrink-0" />
                    {flag}
                  </motion.li>
                ))}
              </ul>
            </motion.div>

            <motion.div 
              initial={{ opacity: 0, x: 20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.3 }}
              className="p-6 rounded-3xl bg-green-500/5 border border-green-500/20 hover:bg-green-500/10 transition-colors"
            >
              <h3 className="text-green-500 font-bold mb-4 flex items-center gap-2">
                <CheckCircle2 className="w-5 h-5" />
                Positive Signals
              </h3>
              <ul className="space-y-3">
                {result.positives.map((pos, i) => (
                  <motion.li 
                    key={i} 
                    initial={{ opacity: 0, x: 10 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.4 + (i * 0.1) }}
                    className="text-white/60 text-sm flex items-start gap-2"
                  >
                    <span className="mt-1.5 w-1.5 h-1.5 rounded-full bg-green-500 shrink-0" />
                    {pos}
                  </motion.li>
                ))}
              </ul>
            </motion.div>
          </div>

          {/* AI Tabs */}
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.4 }}
            className="rounded-3xl bg-white/5 border border-white/10 overflow-hidden"
          >
            <div className="flex border-b border-white/10 overflow-x-auto scrollbar-hide">
              {(['review', 'visual', 'seller', 'comparison'] as const).map((tab) => (
                <button
                  key={tab}
                  onClick={() => setActiveTab(tab)}
                  className={cn(
                    "flex-1 min-w-[120px] py-4 text-[10px] font-bold uppercase tracking-widest transition-all relative",
                    activeTab === tab ? "text-orange-500" : "text-white/40 hover:text-white"
                  )}
                >
                  {tab === 'comparison' ? 'Fake vs Real' : `${tab} Analysis`}
                  {activeTab === tab && (
                    <motion.div 
                      layoutId="activeTab"
                      className="absolute bottom-0 left-0 right-0 h-0.5 bg-orange-500"
                    />
                  )}
                </button>
              ))}
            </div>
            <div className="p-8 min-h-[200px]">
              <AnimatePresence mode="wait">
                <motion.div
                  key={activeTab}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.2 }}
                  className="text-white/60 text-sm leading-relaxed"
                >
                  {activeTab === 'review' && (
                    <div className="space-y-6">
                      <div className="flex items-start gap-4 p-4 rounded-2xl bg-orange-500/5 border border-orange-500/10">
                        <div className="w-10 h-10 rounded-full bg-orange-500/20 flex items-center justify-center shrink-0">
                          <MessageSquare className="w-5 h-5 text-orange-500" />
                        </div>
                        <div className="flex-1">
                          <div className="flex items-center justify-between">
                            <h4 className="text-white font-bold text-sm">ReviewAnalyzer Agent Report</h4>
                            <div className="group relative">
                              <Info className="w-4 h-4 text-white/20 cursor-help" />
                              <div className="absolute bottom-full right-0 mb-2 w-48 p-2 bg-black border border-white/10 rounded-lg text-[10px] text-white/60 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-50">
                                Scans for linguistic patterns, sentiment spikes, and bot-like behavior.
                              </div>
                            </div>
                          </div>
                          <p className="text-white/40 text-xs mt-1">Linguistic pattern analysis and sentiment verification across all customer feedback.</p>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <motion.div 
                          whileHover={{ y: -2 }}
                          className="p-5 rounded-2xl bg-white/5 border border-white/10 space-y-3"
                        >
                          <div className="flex items-center justify-between">
                            <span className="text-[10px] uppercase font-bold tracking-widest text-orange-500">Authenticity Score</span>
                            <span className={cn("text-xs font-bold", result.breakdown.review > 80 ? "text-green-500" : "text-red-500")}>
                              {result.breakdown.review}%
                            </span>
                          </div>
                          <p className="text-xs text-white/80 leading-relaxed">
                            {result.breakdown.review > 80 
                              ? "The reviews show high linguistic diversity and organic sentiment distribution, indicating genuine customer experiences." 
                              : "Detected repetitive phrasing and unnatural review clusters, suggesting potential bot-generated content."}
                          </p>
                        </motion.div>

                        <motion.div 
                          whileHover={{ y: -2 }}
                          className="p-5 rounded-2xl bg-white/5 border border-white/10 space-y-3"
                        >
                          <div className="flex items-center justify-between">
                            <span className="text-[10px] uppercase font-bold tracking-widest text-orange-500">Sentiment Balance</span>
                            <span className="text-xs font-bold text-white/80">
                              {Math.round(result.sentiment.positive)}% Pos
                            </span>
                          </div>
                          <p className="text-xs text-white/80 leading-relaxed">
                            Predominantly {result.sentiment.positive > result.sentiment.negative ? 'positive' : 'negative'} sentiment with a {Math.round(result.sentiment.neutral)}% neutral baseline.
                          </p>
                        </motion.div>
                      </div>
                      
                      {result.agentDetails?.review && (
                        <div className="space-y-4 pt-6 border-t border-white/10">
                          <h5 className="text-[10px] text-white/40 uppercase font-black tracking-[0.2em]">Detailed Forensics</h5>
                          <div className="grid grid-cols-1 gap-3">
                            {[
                              { label: 'Grammar & Nuance', value: result.agentDetails.review.grammarCheck, icon: <CheckCircle2 className="w-3 h-3" /> },
                              { label: 'Review Timing', value: result.agentDetails.review.timingAnalysis, icon: <Bell className="w-3 h-3" /> },
                              { label: 'Length Analysis', value: result.agentDetails.review.lengthInsights, icon: <Info className="w-3 h-3" /> }
                            ].map((item, i) => (
                              <div key={i} className="flex items-start gap-3 p-3 rounded-xl bg-white/5 border border-white/5">
                                <div className="mt-1 text-orange-500">{item.icon}</div>
                                <div>
                                  <span className="text-[10px] text-white/40 font-bold block mb-1">{item.label}</span>
                                  <p className="text-xs text-white/70">{item.value}</p>
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}

                      <details className="group p-4 rounded-2xl bg-white/5 border border-white/10 cursor-pointer">
                        <summary className="flex items-center justify-between text-[10px] text-white/40 uppercase font-black tracking-[0.2em] list-none">
                          <span>Methodology</span>
                          <span className="group-open:rotate-180 transition-transform">▼</span>
                        </summary>
                        <p className="text-[10px] text-white/30 leading-relaxed italic mt-3">
                          Our ReviewAnalyzer uses Natural Language Processing (NLP) to identify "Review Factories." It checks for identical sentence structures across different accounts and cross-references review timestamps with known bot activity patterns.
                        </p>
                      </details>
                    </div>
                  )}

                  {activeTab === 'visual' && (
                    <div className="space-y-6">
                      <div className="flex items-start gap-4 p-4 rounded-2xl bg-orange-500/5 border border-orange-500/10">
                        <div className="w-10 h-10 rounded-full bg-orange-500/20 flex items-center justify-center shrink-0">
                          <Eye className="w-5 h-5 text-orange-500" />
                        </div>
                        <div className="flex-1">
                          <div className="flex items-center justify-between">
                            <h4 className="text-white font-bold text-sm">VisualInspector Agent Report</h4>
                            <div className="group relative">
                              <Info className="w-4 h-4 text-white/20 cursor-help" />
                              <div className="absolute bottom-full right-0 mb-2 w-48 p-2 bg-black border border-white/10 rounded-lg text-[10px] text-white/60 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-50">
                                Compares logos, fonts, and packaging against authentic references.
                              </div>
                            </div>
                          </div>
                          <p className="text-white/40 text-xs mt-1">Pixel-perfect comparison against authentic manufacturing standards and branding databases.</p>
                        </div>
                      </div>

                      <motion.div 
                        whileHover={{ scale: 1.01 }}
                        className="p-5 rounded-2xl bg-white/5 border border-white/10"
                      >
                        <div className="flex items-center justify-between mb-3">
                          <span className="text-[10px] uppercase font-bold tracking-widest text-orange-500">Agent Verdict</span>
                          <span className={cn("text-xs font-bold", result.breakdown.visual > 80 ? "text-green-500" : "text-red-500")}>
                            {result.breakdown.visual > 80 ? "Authentic Match" : "Discrepancy Detected"}
                          </span>
                        </div>
                        <p className="text-xs text-white/80 leading-relaxed">
                          {result.breakdown.visual > 80 
                            ? "Visual markers, including logo geometry and packaging texture, align perfectly with official brand specifications." 
                            : "Identified significant discrepancies in branding elements, font rendering, and packaging material quality."}
                        </p>
                      </motion.div>

                      {result.agentDetails?.visual && (
                        <div className="space-y-4 pt-6 border-t border-white/10">
                          <h5 className="text-[10px] text-white/40 uppercase font-black tracking-[0.2em]">Visual Forensics</h5>
                          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                            {[
                              { label: 'Color Analysis', value: result.agentDetails.visual.colorAnalysis },
                              { label: 'Font Consistency', value: result.agentDetails.visual.fontConsistency },
                              { label: 'Packaging Quality', value: result.agentDetails.visual.packagingQuality }
                            ].map((item, i) => (
                              <div key={i} className="p-4 rounded-xl bg-white/5 border border-white/5">
                                <span className="text-[10px] text-white/40 font-bold block mb-2 uppercase">{item.label}</span>
                                <p className="text-xs text-white/70 leading-relaxed">{item.value}</p>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}

                      <details className="group p-4 rounded-2xl bg-white/5 border border-white/10 cursor-pointer">
                        <summary className="flex items-center justify-between text-[10px] text-white/40 uppercase font-black tracking-[0.2em] list-none">
                          <span>Methodology</span>
                          <span className="group-open:rotate-180 transition-transform">▼</span>
                        </summary>
                        <p className="text-[10px] text-white/30 leading-relaxed italic mt-3">
                          VisualInspector utilizes Computer Vision to analyze logo placement (down to the pixel), font kerning, and color hex-code accuracy. It compares the provided image against a global database of verified authentic product packaging.
                        </p>
                      </details>
                    </div>
                  )}

                  {activeTab === 'seller' && (
                    <div className="space-y-6">
                      <div className="flex items-start gap-4 p-4 rounded-2xl bg-orange-500/5 border border-orange-500/10">
                        <div className="w-10 h-10 rounded-full bg-orange-500/20 flex items-center justify-center shrink-0">
                          <UserCheck className="w-5 h-5 text-orange-500" />
                        </div>
                        <div className="flex-1">
                          <div className="flex items-center justify-between">
                            <h4 className="text-white font-bold text-sm">SellerVerifier Agent Report</h4>
                            <div className="group relative">
                              <Info className="w-4 h-4 text-white/20 cursor-help" />
                              <div className="absolute bottom-full right-0 mb-2 w-48 p-2 bg-black border border-white/10 rounded-lg text-[10px] text-white/60 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-50">
                                Audits merchant history, dispute rates, and rating trends.
                              </div>
                            </div>
                          </div>
                          <p className="text-white/40 text-xs mt-1">Historical performance audit and merchant reputation verification across multiple platforms.</p>
                        </div>
                      </div>

                      <motion.div 
                        whileHover={{ scale: 1.01 }}
                        className="p-5 rounded-2xl bg-white/5 border border-white/10"
                      >
                        <div className="flex items-center justify-between mb-3">
                          <span className="text-[10px] uppercase font-bold tracking-widest text-orange-500">Merchant Trust</span>
                          <span className={cn("text-xs font-bold", result.breakdown.seller > 80 ? "text-green-500" : "text-red-500")}>
                            {result.breakdown.seller > 80 ? "Verified Merchant" : "High Risk Seller"}
                          </span>
                        </div>
                        <p className="text-xs text-white/80 leading-relaxed">
                          {result.breakdown.seller > 80 
                            ? "This seller has a long-standing history of authentic transactions and high dispute resolution rates." 
                            : "The seller account shows recent suspicious activity, high dispute rates, or a lack of verifiable history."}
                        </p>
                      </motion.div>

                      {result.agentDetails?.seller && (
                        <div className="space-y-4 pt-6 border-t border-white/10">
                          <h5 className="text-[10px] text-white/40 uppercase font-black tracking-[0.2em]">Merchant Metrics</h5>
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div className="space-y-3">
                              <div className="flex justify-between items-center p-3 rounded-xl bg-white/5 border border-white/5">
                                <span className="text-[10px] text-white/40 uppercase font-bold">Response Time</span>
                                <span className="text-xs text-white font-medium">{result.agentDetails.seller.responseTime}</span>
                              </div>
                              <div className="flex justify-between items-center p-3 rounded-xl bg-white/5 border border-white/5">
                                <span className="text-[10px] text-white/40 uppercase font-bold">Return Policy</span>
                                <span className="text-xs text-white font-medium">{result.agentDetails.seller.returnPolicy}</span>
                              </div>
                            </div>
                            <div className="p-4 rounded-xl bg-white/5 border border-white/5">
                              <span className="text-[10px] text-white/40 uppercase font-bold block mb-3">Primary Categories</span>
                              <div className="flex flex-wrap gap-2">
                                {result.agentDetails.seller.categories.map((cat, i) => (
                                  <span key={i} className="px-2 py-1 rounded-md bg-orange-500/10 text-orange-500 text-[10px] font-bold">
                                    {cat}
                                  </span>
                                ))}
                              </div>
                            </div>
                          </div>
                        </div>
                      )}

                      <details className="group p-4 rounded-2xl bg-white/5 border border-white/10 cursor-pointer">
                        <summary className="flex items-center justify-between text-[10px] text-white/40 uppercase font-black tracking-[0.2em] list-none">
                          <span>Methodology</span>
                          <span className="group-open:rotate-180 transition-transform">▼</span>
                        </summary>
                        <p className="text-[10px] text-white/30 leading-relaxed italic mt-3">
                          SellerVerifier aggregates data from multiple e-commerce platforms to track merchant behavior. It analyzes account age, rating volatility, and the speed of dispute resolution to assign a comprehensive risk score.
                        </p>
                      </details>
                    </div>
                  )}
                  {activeTab === 'comparison' && (
                    <div className="space-y-6">
                      <motion.div 
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                        className="p-4 rounded-xl bg-orange-500/10 border border-orange-500/20 text-orange-500 text-xs"
                      >
                        <strong>Pro Tip:</strong> We've automatically fetched a reference image for comparison. You can also upload your own reference if needed.
                      </motion.div>
                      
                      <ImageComparison realImage={result.authenticImageUrl} fakeImage={result.image} />

                      {result.agentDetails?.visual && (
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-8">
                          <div className="p-5 rounded-2xl bg-white/5 border border-white/10 space-y-3">
                            <div className="flex items-center gap-2 text-orange-500">
                              <div className="w-2 h-2 rounded-full bg-orange-500" />
                              <span className="text-[10px] uppercase font-bold tracking-widest">Color Variation Check</span>
                            </div>
                            <p className="text-xs text-white/80 leading-relaxed">
                              {result.agentDetails.visual.colorAnalysis}
                            </p>
                          </div>
                          <div className="p-5 rounded-2xl bg-white/5 border border-white/10 space-y-3">
                            <div className="flex items-center gap-2 text-orange-500">
                              <div className="w-2 h-2 rounded-full bg-orange-500" />
                              <span className="text-[10px] uppercase font-bold tracking-widest">Font Accuracy Check</span>
                            </div>
                            <p className="text-xs text-white/80 leading-relaxed">
                              {result.agentDetails.visual.fontConsistency}
                            </p>
                          </div>
                        </div>
                      )}
                    </div>
                  )}
                </motion.div>
              </AnimatePresence>
            </div>
          </motion.div>

          {/* Feedback Section */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.8 }}
            className="p-8 rounded-3xl bg-white/5 border border-white/10 text-center"
          >
            <AnimatePresence mode="wait">
              {!feedback ? (
                <motion.div
                  key="feedback-prompt"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="space-y-4"
                >
                  <h3 className="text-white font-bold">Was this analysis helpful?</h3>
                  <div className="flex justify-center gap-4">
                    <button
                      onClick={() => handleFeedback('helpful')}
                      className="flex items-center gap-2 px-6 py-3 rounded-xl bg-green-500/10 border border-green-500/20 text-green-500 hover:bg-green-500/20 transition-all group"
                    >
                      <ThumbsUp className="w-5 h-5 group-hover:scale-110 transition-transform" />
                      Yes, it was
                    </button>
                    <button
                      onClick={() => handleFeedback('unhelpful')}
                      className="flex items-center gap-2 px-6 py-3 rounded-xl bg-red-500/10 border border-red-500/20 text-red-500 hover:bg-red-500/20 transition-all group"
                    >
                      <ThumbsDown className="w-5 h-5 group-hover:scale-110 transition-transform" />
                      No, it wasn't
                    </button>
                  </div>
                </motion.div>
              ) : (
                <motion.div
                  key="feedback-thanks"
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="space-y-2"
                >
                  <div className="w-12 h-12 rounded-full bg-orange-500/20 flex items-center justify-center mx-auto mb-4">
                    <CheckCircle2 className="w-6 h-6 text-orange-500" />
                  </div>
                  <h3 className="text-white font-bold">Thank you for your feedback!</h3>
                  <p className="text-white/40 text-sm">Your input helps us improve our AI agents.</p>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        </div>
      </div>
    </div>
  );
};

