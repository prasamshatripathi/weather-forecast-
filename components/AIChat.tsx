
import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { getMausamChatSession } from '../services/geminiService';
import useMediaQuery from '../hooks/useMediaQuery';

const MDiv = motion.div as any;

interface Message {
  role: 'user' | 'model';
  text: string;
  time: string;
}

interface AIChatProps {
  currentCity: string;
}

const AIChat: React.FC<AIChatProps> = ({ currentCity }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([
    { 
      role: 'model', 
      text: `Namaste! 👋 I'm your Mausam Buddy. Looking at ${currentCity} right now. How can I help?`,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    }
  ]);
  const [inputValue, setInputValue] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [chatSession, setChatSession] = useState<any>(null);
  const [aiAvailable, setAiAvailable] = useState<boolean>(true);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const isSmall = useMediaQuery('(max-width: 640px)');

  const quickChips = [
    "🏔️ Everest Weather",
    "✈️ Flight Status",
    "🥾 Lukla Condition",
    "🌧️ Monsoon Update",
    "🧥 What to wear?"
  ];

  useEffect(() => {
    try {
      const session = getMausamChatSession(currentCity);
      setChatSession(session);
      setAiAvailable(true);
    } catch (e: any) {
      setChatSession(null);
      setAiAvailable(false);
      // Add error message if AI fails on initialization
      const errorMsg = (e && (e.message || String(e))) || '';
      if (/Missing API key/i.test(errorMsg)) {
        setMessages(prev => [...prev, {
          role: 'model',
          text: '⚠️ AI is temporarily unavailable. I can still fetch basic Nepal weather data for you! Try asking about Nepali places.',
          time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        }]);
      }
    }
  }, [currentCity]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    if (isOpen) scrollToBottom();
  }, [messages, isOpen]);

  const handleSend = async (messageText: string) => {
    if (!messageText.trim() || isLoading) return;

    // Check if AI is available
    if (!chatSession || !aiAvailable) {
      setMessages(prev => [...prev, {
        role: 'model',
        text: '⚠️ AI service is temporarily unavailable. Please check your API key or quota. The basic weather features are still working—ask about Nepal locations!',
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      }]);
      return;
    }

    const userMessage = messageText.trim();
    setInputValue('');
    setMessages(prev => [...prev, { 
      role: 'user', 
      text: userMessage,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    }]);
    setIsLoading(true);

    try {
      const responseStream = await chatSession.sendMessageStream({ message: userMessage });
      
      let fullText = '';
      setMessages(prev => [...prev, { 
        role: 'model', 
        text: '',
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      }]);

      for await (const chunk of responseStream) {
        fullText += chunk.text;
        setMessages(prev => {
          const newMessages = [...prev];
          newMessages[newMessages.length - 1].text = fullText;
          return newMessages;
        });
      }
    } catch (error: any) {
      const errMsg = (error && (error.message || String(error))) || '';
      let reply = '❌ Oops! Something went wrong. Please try asking about a different location.';
      let shouldDisableAI = false;

      if (/RESOURCE_EXHAUSTED|quota|429/i.test(errMsg)) {
        reply = '⚠️ Quota exceeded! The AI service has hit its limit. Please try again later.';
        shouldDisableAI = true;
      } else if (/API key|INVALID_ARGUMENT|Missing|authentication/i.test(errMsg)) {
        reply = '⚠️ API key issue detected. The AI service needs to be reconfigured.';
        shouldDisableAI = true;
      }

      setMessages(prev => [...prev, {
        role: 'model',
        text: reply,
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      }]);

      if (shouldDisableAI) {
        setAiAvailable(false);
        setChatSession(null);
      }
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="fixed bottom-6 right-6 z-[100] flex flex-col items-end">
      <AnimatePresence>
        {isOpen && (
          <MDiv
            initial={{ opacity: 0, scale: 0.85, y: 50, filter: 'blur(10px)' }}
            animate={{ opacity: 1, scale: 1, y: 0, filter: 'blur(0px)' }}
            exit={{ opacity: 0, scale: 0.9, y: 30, filter: 'blur(10px)' }}
            transition={{ type: 'spring', stiffness: 350, damping: 25 }}
            className={
              isSmall
                ? 'fixed inset-0 m-0 bg-white/95 backdrop-blur-md rounded-none z-[200] flex flex-col'
                : 'w-[94vw] sm:w-[420px] h-[650px] max-h-[85vh] bg-white/80 backdrop-blur-3xl rounded-[3rem] shadow-[0_32px_64px_-16px_rgba(0,0,0,0.2)] border border-white/40 mb-6 flex flex-col overflow-hidden'
            }
          >
            {/* Header */}
            <div className="px-8 py-6 flex items-center justify-between border-b border-slate-100/50">
              <div className="flex items-center gap-4">
                <div className="relative">
                  <div className="w-12 h-12 bg-gradient-to-tr from-blue-600 to-indigo-600 rounded-full flex items-center justify-center text-xl shadow-lg">
                    ✨
                  </div>
                  <div className="absolute -bottom-0.5 -right-0.5 w-4 h-4 bg-emerald-500 border-2 border-white rounded-full"></div>
                </div>
                <div>
                  <h4 className="text-slate-900 font-black text-base tracking-tight leading-none">Mausam Buddy</h4>
                  <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mt-1">Online</p>
                </div>
              </div>
              <MDiv 
                whileTap={{ scale: 0.9 }}
                onClick={() => setIsOpen(false)}
                className="w-10 h-10 rounded-full bg-slate-100 flex items-center justify-center text-slate-500 cursor-pointer hover:bg-slate-200 transition-colors"
              >
                ✕
              </MDiv>
            </div>

            {/* Message Feed */}
            <div className="flex-1 overflow-y-auto p-8 space-y-8 no-scrollbar">
              {messages.map((msg, i) => (
                <MDiv
                  layout
                  initial={{ opacity: 0, y: 10, scale: 0.95 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  key={i}
                  className="flex flex-col gap-2"
                >
                  <div className={`flex w-full ${msg.role === 'user' ? 'justify-end pr-2' : 'justify-start pl-11'}`}>
                    <span className="text-[9px] font-black text-slate-400 uppercase tracking-tighter">
                      {msg.time}
                    </span>
                  </div>

                  <div className={`flex items-end gap-3 ${msg.role === 'user' ? 'flex-row-reverse' : 'flex-row'}`}>
                    {msg.role === 'model' && (
                      <div className="w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center text-sm shrink-0 shadow-sm">
                        ☁️
                      </div>
                    )}
                    
                    <div className="flex flex-col max-w-[80%]">
                      <div className={`p-5 rounded-[2rem] text-sm font-bold leading-relaxed shadow-sm transition-all ${
                        msg.role === 'user' 
                          ? 'bg-gradient-to-br from-blue-500 to-blue-700 text-white rounded-br-none' 
                          : 'bg-white text-slate-700 border border-slate-100 rounded-bl-none'
                      }`}>
                        {msg.text || (isLoading && i === messages.length - 1 ? (
                          <div className="flex gap-1 py-1">
                            <span className="w-1.5 h-1.5 bg-slate-300 rounded-full animate-bounce"></span>
                            <span className="w-1.5 h-1.5 bg-slate-300 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></span>
                            <span className="w-1.5 h-1.5 bg-slate-300 rounded-full animate-bounce" style={{ animationDelay: '0.4s' }}></span>
                          </div>
                        ) : '')}
                      </div>
                    </div>
                  </div>
                </MDiv>
              ))}
              <div ref={messagesEndRef} />
            </div>

            {/* Quick Chips */}
            <div className="px-4 pb-2">
              <div className="flex overflow-x-auto gap-2 no-scrollbar py-2">
                {quickChips.map((chip, idx) => (
                  <MDiv
                    key={idx}
                    whileHover={{ scale: 1.05, y: -2 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={() => handleSend(chip)}
                    className="flex-shrink-0 px-4 py-2 bg-white/60 border border-slate-100 text-slate-600 rounded-full text-xs font-black shadow-sm cursor-pointer whitespace-nowrap"
                  >
                    {chip}
                  </MDiv>
                ))}
              </div>
            </div>

            {/* Input */}
            <div className="p-6 bg-white/50 border-t border-slate-100/50">
              {!aiAvailable && (
                <div className="mb-3 px-3 py-2 bg-amber-50 border border-amber-200 rounded-full text-xs text-amber-800 font-bold text-center">
                  ⚠️ AI Offline • Weather queries still available
                </div>
              )}
              <form 
                onSubmit={(e) => { e.preventDefault(); handleSend(inputValue); }}
                className="relative flex items-center bg-slate-100/80 rounded-[2rem] p-1.5 transition-all focus-within:bg-white focus-within:shadow-xl focus-within:ring-2 focus-within:ring-blue-500/10"
              >
                <div className="w-10 h-10 flex items-center justify-center text-slate-400">
                  {!aiAvailable ? '⚠️' : '📍'}
                </div>
                <input 
                  type="text"
                  placeholder={aiAvailable ? "Ask your Buddy..." : "AI offline • Ask about Nepal weather"}
                  value={inputValue}
                  onChange={(e) => setInputValue(e.target.value)}
                  disabled={!aiAvailable}
                  className="flex-1 bg-transparent border-none px-2 py-3 text-sm font-bold text-slate-800 outline-none placeholder:text-slate-400 disabled:opacity-60"
                />
                <MDiv
                  whileTap={{ scale: 0.9 }}
                  type="submit"
                  onClick={() => handleSend(inputValue)}
                  className={`w-10 h-10 rounded-full flex items-center justify-center transition-all ${
                    inputValue.trim() && aiAvailable ? 'bg-blue-600 text-white shadow-lg shadow-blue-200' : 'bg-slate-200 text-slate-400'
                  }`}
                >
                  <span className="text-xs font-black">↑</span>
                </MDiv>
              </form>
            </div>
          </MDiv>
        )}
      </AnimatePresence>

      {/* Floating Action Button */}
      <MDiv
        whileHover={{ scale: 1.1, rotate: 5 }}
        whileTap={{ scale: 0.9, rotate: -5 }}
        onClick={() => setIsOpen(!isOpen)}
        className={`w-20 h-20 rounded-[2.5rem] flex items-center justify-center text-3xl shadow-[0_20px_50px_-10px_rgba(59,130,246,0.5)] cursor-pointer transition-all duration-500 border-4 border-white ${
          isOpen ? 'bg-slate-900' : 'bg-gradient-to-tr from-blue-600 to-indigo-600'
        }`}
      >
        <span className="drop-shadow-lg">{isOpen ? '✕' : '💬'}</span>
        {!isOpen && (
          <div className="absolute -top-1 -right-1 w-6 h-6 bg-blue-600 border-2 border-white rounded-full flex items-center justify-center text-[10px] text-white font-black animate-pulse">
            !
          </div>
        )}
      </MDiv>
    </div>
  );
};

export default AIChat;
