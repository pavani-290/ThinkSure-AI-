import React, { useState, useEffect, Component } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Dashboard } from './components/Dashboard';
import { ResultPage } from './components/ResultPage';
import { Auth } from './components/Auth';
import { HistoryPanel } from './components/HistoryPanel';
import { ChatBot } from './components/ChatBot';
import { ProductInput, AnalysisResult, PricePoint } from './types';
import { analyzeProduct } from './services/gemini';
import { db, auth } from './firebase';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';
import { useAuthState } from 'react-firebase-hooks/auth';
import { History as HistoryIcon, X, AlertCircle } from 'lucide-react';

class ErrorBoundary extends Component<any, any> {
  public state: any;
  public props: any;

  constructor(props: any) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error: any) {
    return { hasError: true, error };
  }

  render() {
    if (this.state.hasError) {
      let errorMessage = "Something went wrong.";
      try {
        const parsed = JSON.parse(this.state.error.message);
        errorMessage = `Firestore Error: ${parsed.error} during ${parsed.operationType} at ${parsed.path}`;
      } catch (e) {
        errorMessage = this.state.error?.message || String(this.state.error);
      }

      return (
        <div className="min-h-screen bg-[#050505] flex items-center justify-center p-8">
          <div className="max-w-md w-full p-8 rounded-3xl bg-red-500/10 border border-red-500/20 text-center space-y-4">
            <AlertCircle className="w-12 h-12 text-red-500 mx-auto" />
            <h2 className="text-xl font-bold text-white">Application Error</h2>
            <p className="text-white/60 text-sm leading-relaxed">{errorMessage}</p>
            <button 
              onClick={() => window.location.reload()}
              className="px-6 py-2 rounded-xl bg-red-500 text-white font-bold hover:bg-red-600 transition-colors"
            >
              Reload Application
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

export default function App() {
  const [user] = useAuthState(auth);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<(AnalysisResult & { priceHistory?: PricePoint[] }) | null>(null);
  const [showHistory, setShowHistory] = useState(false);

  const handleAnalyze = async (input: ProductInput) => {
    setLoading(true);
    try {
      const data = await analyzeProduct(input);
      setResult(data);
      
      // Save to Firestore if user is logged in
      if (user) {
        const analysisRef = await addDoc(collection(db, 'analyses'), {
          ...data,
          uid: user.uid,
          createdAt: serverTimestamp(),
        });

        // Save price history
        if (data.priceHistory) {
          const historyRef = collection(db, 'analyses', analysisRef.id, 'priceHistory');
          for (const point of data.priceHistory) {
            await addDoc(historyRef, point);
          }
        }
      }
    } catch (error) {
      console.error('Error:', error);
      alert('Failed to analyze product. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <ErrorBoundary>
      <div className="min-h-screen bg-[#050505] text-white font-sans selection:bg-orange-500/30">
        {/* Background Glow */}
        <div className="fixed inset-0 overflow-hidden pointer-events-none">
          <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] rounded-full bg-navy/20 blur-[120px]" />
          <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] rounded-full bg-orange-500/5 blur-[120px]" />
        </div>

        {/* Header */}
        <header className="relative z-50 px-8 py-6 flex items-center justify-between border-b border-white/5 backdrop-blur-md bg-black/20">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-orange-500 flex items-center justify-center font-black text-white italic">TS</div>
            <h2 className="text-lg font-bold tracking-tight">ThinkSure <span className="text-orange-500">AI</span></h2>
          </div>
          
          <div className="flex items-center gap-6">
            {user && (
              <button 
                onClick={() => setShowHistory(true)}
                className="text-white/40 hover:text-white transition-colors flex items-center gap-2 text-sm font-medium"
              >
                <HistoryIcon className="w-4 h-4" />
                History
              </button>
            )}
            <Auth />
          </div>
        </header>

        <main className="relative z-10">
          <AnimatePresence mode="wait">
            {!result ? (
              <motion.div
                key="dashboard"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0, y: -20 }}
                transition={{ duration: 0.4 }}
              >
                <Dashboard onAnalyze={handleAnalyze} loading={loading} />
              </motion.div>
            ) : (
              <motion.div
                key="result"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.4 }}
              >
                <ResultPage result={result} onBack={() => setResult(null)} />
              </motion.div>
            )}
          </AnimatePresence>
        </main>

        {/* History Sidebar */}
        <AnimatePresence>
          {showHistory && (
            <>
              <motion.div 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={() => setShowHistory(false)}
                className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[60]"
              />
              <motion.div
                initial={{ x: '100%' }}
                animate={{ x: 0 }}
                exit={{ x: '100%' }}
                transition={{ type: 'spring', damping: 25, stiffness: 200 }}
                className="fixed top-0 right-0 h-full w-full max-w-md bg-[#0F1115] border-l border-white/10 z-[70] p-8 shadow-2xl"
              >
                <button 
                  onClick={() => setShowHistory(false)}
                  className="absolute top-8 right-8 w-10 h-10 rounded-full hover:bg-white/5 flex items-center justify-center transition-colors"
                >
                  <X className="w-6 h-6 text-white/40" />
                </button>
                <HistoryPanel onSelect={(res) => {
                  setResult(res);
                  setShowHistory(false);
                }} />
              </motion.div>
            </>
          )}
        </AnimatePresence>

        {/* Footer */}
        <footer className="relative z-10 py-12 border-t border-white/5 text-center">
          <motion.p 
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            className="text-white/20 text-xs uppercase tracking-[0.2em]"
          >
            Powered by ThinkSure Multi-Agent AI System &copy; 2026
          </motion.p>
        </footer>

        <ChatBot analysis={result || undefined} />
      </div>
    </ErrorBoundary>
  );
}
