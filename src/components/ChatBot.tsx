import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Send, Bot, User, Loader2, X, MessageSquare, Mic, Image as ImageIcon, Paperclip } from 'lucide-react';
import { GoogleGenAI } from '@google/genai';
import { ChatMessage, AnalysisResult } from '../types';
import { cn } from '../utils/cn';

interface ChatBotProps {
  analysis?: AnalysisResult;
}

export const ChatBot: React.FC<ChatBotProps> = ({ analysis }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [isRecording, setIsRecording] = useState(false);
  const [isSpeechSupported, setIsSpeechSupported] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const recognitionRef = useRef<any>(null);

  useEffect(() => {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (SpeechRecognition) {
      setIsSpeechSupported(true);
      try {
        recognitionRef.current = new SpeechRecognition();
        recognitionRef.current.continuous = false;
        recognitionRef.current.interimResults = false;
        recognitionRef.current.lang = 'en-US';

        recognitionRef.current.onresult = (event: any) => {
          const transcript = event.results[0][0].transcript;
          setInput(prev => prev + (prev ? ' ' : '') + transcript);
          setIsRecording(false);
        };

        recognitionRef.current.onerror = (event: any) => {
          console.error('Speech recognition error:', event.error);
          setIsRecording(false);
        };

        recognitionRef.current.onend = () => {
          setIsRecording(false);
        };
      } catch (err) {
        console.error('Failed to initialize speech recognition:', err);
        setIsSpeechSupported(false);
      }
    }
  }, []);

  const toggleRecording = () => {
    if (!isSpeechSupported) {
      alert("Speech recognition is not supported in this browser.");
      return;
    }

    if (isRecording) {
      recognitionRef.current?.stop();
    } else {
      try {
        recognitionRef.current?.start();
        setIsRecording(true);
      } catch (err) {
        console.error('Failed to start speech recognition:', err);
        setIsRecording(false);
      }
    }
  };

  const handleImageSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        alert("Image size should be less than 5MB");
        return;
      }
      const reader = new FileReader();
      reader.onloadend = () => {
        setSelectedImage(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  useEffect(() => {
    if (messages.length === 0) {
      const welcomeMessage: ChatMessage = {
        id: 'welcome',
        uid: 'ai',
        text: analysis 
          ? `I've analyzed the ${analysis.productName}. Ask me anything about its authenticity or our verification process!`
          : `I'm your ThinkSure Assistant. I can help you verify products and explain how our platform detects fakes.`,
        createdAt: new Date(),
      };
      setMessages([welcomeMessage]);
    }
  }, [analysis?.productName]);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if ((!input.trim() && !selectedImage) || isLoading) return;

    const messageText = input.trim() || (selectedImage ? "Analyze this image." : "");
    
    const userMessage: ChatMessage = {
      id: Date.now().toString(),
      uid: 'user',
      text: messageText,
      image: selectedImage || undefined,
      createdAt: new Date(),
    };

    setMessages(prev => [...prev, userMessage]);
    setInput('');
    const currentImage = selectedImage;
    const currentInput = messageText;
    setSelectedImage(null);
    setIsLoading(true);

    try {
      const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY! });
      
      const contents: any[] = [
        ...messages.filter(m => m.id !== 'welcome').map(m => ({ 
          role: m.uid === 'user' ? 'user' : 'model', 
          parts: [
            { text: m.text },
            ...(m.image ? [{ inlineData: { mimeType: 'image/jpeg', data: m.image.split(',')[1] } }] : [])
          ] 
        })),
        { 
          role: 'user', 
          parts: [
            { text: currentInput },
            ...(currentImage ? [{ inlineData: { mimeType: 'image/jpeg', data: currentImage.split(',')[1] } }] : [])
          ] 
        }
      ];

      const response = await ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents,
        config: {
          systemInstruction: analysis 
            ? `You are a concise expert for ThinkSure AI. Provide ONLY 1-2 sentences per response. 
               Answer ONLY questions about the product (${analysis.productName}) or the ThinkSure website/service. 
               If the user asks about anything else, politely state you only discuss the product and website.
               Product Analysis: Score ${analysis.trustScore}, Status ${analysis.status}, Flags: ${analysis.redFlags.join(', ')}.`
            : `You are a concise expert for ThinkSure AI. Provide ONLY 1-2 sentences per response. 
               Answer ONLY questions about product authenticity or the ThinkSure website. 
               If the user asks about anything else, politely state you only discuss products and the website.`,
        }
      });
      const aiMessage: ChatMessage = {
        id: (Date.now() + 1).toString(),
        uid: 'ai',
        text: response.text || "I'm sorry, I couldn't process that request.",
        createdAt: new Date(),
      };
      setMessages(prev => [...prev, aiMessage]);
    } catch (error) {
      console.error('Chat error:', error);
      const errorMessage: ChatMessage = {
        id: (Date.now() + 1).toString(),
        uid: 'ai',
        text: "Sorry, I encountered an error. Please try again later.",
        createdAt: new Date(),
      };
      setMessages(prev => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <>
      <button
        id="chatbot-trigger"
        onClick={() => setIsOpen(true)}
        className="fixed bottom-6 right-6 w-12 h-12 rounded-full bg-orange-500 text-white shadow-2xl flex items-center justify-center hover:scale-110 transition-transform z-40 group"
      >
        <MessageSquare className="w-5 h-5 group-hover:rotate-12 transition-transform" />
        <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-red-500 text-[8px] font-bold flex items-center justify-center border-2 border-[#0F1115]">
          1
        </span>
      </button>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 100, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 100, scale: 0.9 }}
            className="fixed bottom-6 right-6 w-[calc(100vw-48px)] sm:w-[350px] h-[500px] max-h-[calc(100vh-100px)] rounded-2xl bg-[#0F1115] border border-white/10 shadow-2xl flex flex-col overflow-hidden z-50"
          >
            {/* Header */}
            <div className="p-4 border-b border-white/10 flex items-center justify-between bg-white/5">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-full bg-orange-500/20 flex items-center justify-center">
                  <Bot className="w-5 h-5 text-orange-500" />
                </div>
                <div>
                  <h3 className="text-white font-bold text-xs">ThinkSure AI</h3>
                  <p className="text-green-500 text-[8px] uppercase font-bold tracking-widest">Online</p>
                </div>
              </div>
              <button 
                onClick={() => setIsOpen(false)}
                className="w-7 h-7 rounded-full hover:bg-white/10 flex items-center justify-center transition-colors"
              >
                <X className="w-4 h-4 text-white/40" />
              </button>
            </div>

            {/* Messages */}
            <div 
              ref={scrollRef}
              className="flex-1 overflow-y-auto p-6 space-y-6 scrollbar-hide"
            >
              {messages.length === 0 && (
                <div className="h-full flex flex-col items-center justify-center text-center space-y-4 opacity-40">
                  <Bot className="w-12 h-12" />
                  <p className="text-sm">Ask me anything about this product's authenticity analysis!</p>
                </div>
              )}
              {messages.map((m) => (
                <div 
                  key={m.id}
                  className={cn(
                    "flex gap-3",
                    m.uid === 'user' ? "flex-row-reverse" : ""
                  )}
                >
                  <div className={cn(
                    "w-8 h-8 rounded-full flex items-center justify-center shrink-0",
                    m.uid === 'user' ? "bg-white/10" : "bg-orange-500/20"
                  )}>
                    {m.uid === 'user' ? <User className="w-4 h-4 text-white/40" /> : <Bot className="w-4 h-4 text-orange-500" />}
                  </div>
                  <div className={cn(
                    "max-w-[80%] p-4 rounded-2xl text-sm leading-relaxed",
                    m.uid === 'user' ? "bg-white/5 text-white/80 rounded-tr-none" : "bg-orange-500/10 text-white/80 rounded-tl-none"
                  )}>
                    {m.image && (
                      <img 
                        src={m.image} 
                        alt="Uploaded" 
                        className="w-full max-h-48 object-cover rounded-lg mb-2 border border-white/10"
                        referrerPolicy="no-referrer"
                      />
                    )}
                    {m.text}
                  </div>
                </div>
              ))}
              {isLoading && (
                <div className="flex gap-3">
                  <div className="w-8 h-8 rounded-full bg-orange-500/20 flex items-center justify-center shrink-0">
                    <Bot className="w-4 h-4 text-orange-500" />
                  </div>
                  <div className="bg-orange-500/10 p-4 rounded-2xl rounded-tl-none">
                    <Loader2 className="w-4 h-4 text-orange-500 animate-spin" />
                  </div>
                </div>
              )}
            </div>

            {/* Input */}
            <form onSubmit={handleSend} className="p-6 border-t border-white/10 bg-white/5">
              <AnimatePresence>
                {selectedImage && (
                  <motion.div 
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 10 }}
                    className="relative w-16 h-16 mb-4"
                  >
                    <img src={selectedImage} alt="Preview" className="w-full h-full object-cover rounded-lg border border-orange-500/50" referrerPolicy="no-referrer" />
                    <button 
                      type="button"
                      onClick={() => setSelectedImage(null)}
                      className="absolute -top-2 -right-2 w-5 h-5 rounded-full bg-red-500 text-white flex items-center justify-center"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </motion.div>
                )}
              </AnimatePresence>

              <div className="flex items-center gap-2">
                <div className="flex-1 relative">
                  <input
                    type="text"
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    placeholder={isRecording ? "Listening..." : "Type your question..."}
                    className={cn(
                      "w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-sm text-white placeholder:text-white/20 focus:border-orange-500/50 outline-none transition-all pr-12",
                      isRecording && "border-orange-500/50 animate-pulse"
                    )}
                  />
                  <button
                    type="submit"
                    disabled={(!input.trim() && !selectedImage) || isLoading}
                    className="absolute right-2 top-1/2 -translate-y-1/2 w-8 h-8 rounded-lg bg-orange-500 text-white flex items-center justify-center hover:scale-105 disabled:opacity-50 disabled:scale-100 transition-all"
                  >
                    <Send className="w-4 h-4" />
                  </button>
                </div>

                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="w-10 h-10 rounded-xl bg-white/5 border border-white/10 text-white/40 hover:text-white hover:bg-white/10 flex items-center justify-center transition-all"
                  >
                    <ImageIcon className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={toggleRecording}
                    className={cn(
                      "w-10 h-10 rounded-xl border flex items-center justify-center transition-all",
                      isRecording 
                        ? "bg-red-500/20 border-red-500 text-red-500 animate-pulse" 
                        : "bg-white/5 border-white/10 text-white/40 hover:text-white hover:bg-white/10"
                    )}
                  >
                    <Mic className="w-4 h-4" />
                  </button>
                </div>
              </div>

              <input 
                type="file"
                ref={fileInputRef}
                onChange={handleImageSelect}
                accept="image/*"
                className="hidden"
              />
            </form>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};
