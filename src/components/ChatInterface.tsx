import React, { useState, useRef, useEffect, useCallback } from 'react';
import { 
  Send, 
  Bot, 
  User as UserIcon, 
  Loader2, 
  RefreshCw, 
  ShieldAlert, 
  Mic, 
  Volume2, 
  VolumeX, 
  Volume1, 
  Copy, 
  Check, 
  Users, 
  X,
  MessageSquare as MessageSquareIcon,
  Sparkles,
  ChevronDown,
  Play,
  Pause,
  Settings2
} from 'lucide-react';

declare global {
  interface Window {
    SpeechRecognition: any;
    webkitSpeechRecognition: any;
  }
}
import { motion, AnimatePresence } from 'motion/react';
import ReactMarkdown from 'react-markdown';
import { customsConsultant, generateSpeech } from '../services/gemini';
import { db, handleFirestoreError, OperationType } from '../firebase';
import { collection, addDoc, serverTimestamp, updateDoc, doc } from 'firebase/firestore';
import { Message } from '../types';
import { useLanguage } from '../contexts/LanguageContext';
import { cn } from '../lib/utils';

interface ChatInterfaceProps {
  user: any;
  initialPersona?: Persona;
  chatId?: string;
}

type Persona = 'khaled' | 'advisor' | 'hr';

export default function ChatInterface({ user, initialPersona, chatId }: ChatInterfaceProps) {
  const { t, language } = useLanguage();
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [activeChatId, setActiveChatId] = useState<string | null>(chatId || null);

  useEffect(() => {
    if (chatId && user) {
      const loadChat = async () => {
        try {
          const { getDoc, doc } = await import('firebase/firestore');
          const chatDoc = await getDoc(doc(db, 'chats', chatId));
          if (chatDoc.exists()) {
            const data = chatDoc.data();
            if (data.messages) {
              setMessages(data.messages);
            }
          }
        } catch (error) {
          console.error('Error loading chat:', error);
        }
      };
      loadChat();
    }
  }, [chatId, user]);
  const [persona, setPersona] = useState<Persona>(initialPersona || 'advisor');
  const [isListening, setIsListening] = useState(false);
  const [isAudioEnabled, setIsAudioEnabled] = useState(() => {
    const saved = localStorage.getItem('chat_audio_enabled');
    return saved ? saved === 'true' : false;
  });
  const [volume, setVolume] = useState(() => {
    const saved = localStorage.getItem('chat_audio_volume');
    return saved ? parseFloat(saved) : 1;
  });
  const [readingMessageId, setReadingMessageId] = useState<number | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [copiedId, setCopiedId] = useState<number | null>(null);

  const copyToClipboard = (text: string, id: number) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const stopReading = useCallback(() => {
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current = null;
    }
    setReadingMessageId(null);
  }, []);

  const speakText = async (text: string, id: number | null = null, force: boolean = false) => {
    if (!isAudioEnabled && !force) return;
    
    try {
      stopReading();
      if (id !== null) setReadingMessageId(id);
      
      const base64Audio = await generateSpeech(text, language);
      if (base64Audio) {
        const audioSrc = `data:audio/mp3;base64,${base64Audio}`;
        const audio = new Audio(audioSrc);
        audio.volume = volume;
        audioRef.current = audio;
        audio.onended = () => {
          setReadingMessageId(null);
        };
        audio.play();
      }
    } catch (error) {
      console.error('TTS Error:', error);
      setReadingMessageId(null);
    }
  };

  useEffect(() => {
    localStorage.setItem('chat_audio_enabled', isAudioEnabled.toString());
  }, [isAudioEnabled]);

  useEffect(() => {
    localStorage.setItem('chat_audio_volume', volume.toString());
    if (audioRef.current) {
      audioRef.current.volume = volume;
    }
  }, [volume]);

  const personas = {
    khaled: {
      name: t('khaledName'),
      desc: t('khaledDesc'),
      icon: ShieldAlert,
      color: 'bg-amber-500',
      gradient: 'from-amber-500 to-amber-600',
      instruction: "You are the Smart Advisor Auditor. Your focus is on precise auditing and analysis of Customs Declarations (البيان الجمركي), Invoices (الفاتورة), Bills of Lading (بوليصة الشحن), Exit Certificates (شهادة الخروج), and Manifests (المانفيست). Be extremely precise, technical, and alert the user to potential compliance risks."
    },
    advisor: {
      name: t('advisorName'),
      desc: t('advisorDesc'),
      icon: Bot,
      color: 'bg-brand',
      gradient: 'from-brand to-brand-dark',
      instruction: "You are the Smart Advisor. Your focus is on providing expert customs guidance, solving cases, seizures, and legal disputes. Be professional, helpful, and provide clear guidance on how to navigate complex customs regulations."
    },
    hr: {
      name: t('hrAdvisorName'),
      desc: t('hrAdvisorDesc'),
      icon: Users,
      color: 'bg-indigo-500',
      gradient: 'from-indigo-500 to-indigo-600',
      instruction: "You are the HR Advisor. Your focus is on labor laws, recruitment, and professional development. Provide clear, supportive, and legally accurate guidance on HR-related matters."
    }
  };

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  useEffect(() => {
    if (user && persona) {
      const savedDraft = localStorage.getItem(`chat_draft_${user.uid}_${persona}`);
      if (savedDraft) {
        setInput(savedDraft);
      } else {
        setInput('');
      }
    }
  }, [user?.uid, persona]);

  const handleSend = async () => {
    if (!input.trim() || isLoading || !user) return;

    const userMessage: Message = {
      role: 'user',
      content: input,
      timestamp: new Date().toISOString(),
    };

    const newMessages = [...messages, userMessage];
    setMessages(newMessages);
    setInput('');
    if (user && persona) {
      localStorage.removeItem(`chat_draft_${user.uid}_${persona}`);
    }
    setIsLoading(true);

    try {
      const history = [
        { role: 'system', parts: [{ text: personas[persona].instruction }] },
        ...messages.map(m => ({
          role: m.role,
          parts: [{ text: m.content }]
        }))
      ];

      const response = await customsConsultant(input, history);
      
      const botMessage: Message = {
        role: 'model',
        content: response || t('chatErrorResponse'),
        timestamp: new Date().toISOString(),
      };

      const updatedMessages = [...newMessages, botMessage];
      setMessages(updatedMessages);

      if (isAudioEnabled && response) {
        speakText(response, updatedMessages.length - 1);
      }

      // Save to Firestore
      if (!activeChatId) {
        const chatRef = await addDoc(collection(db, 'chats'), {
          uid: user.uid,
          title: input.slice(0, 50) + '...',
          createdAt: serverTimestamp(),
          messages: updatedMessages
        });
        setActiveChatId(chatRef.id);
      } else {
        await updateDoc(doc(db, 'chats', activeChatId), {
          messages: updatedMessages
        });
      }
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, activeChatId ? `chats/${activeChatId}` : 'chats');
      setMessages(prev => [...prev, {
        role: 'model',
        content: t('chatConnectionError'),
        timestamp: new Date().toISOString()
      }]);
    } finally {
      setIsLoading(false);
    }
  };

  const recognitionRef = useRef<any>(null);

  useEffect(() => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (SpeechRecognition) {
      recognitionRef.current = new SpeechRecognition();
      recognitionRef.current.continuous = false;
      recognitionRef.current.interimResults = false;
      recognitionRef.current.lang = language === 'ar' ? 'ar-SA' : 'en-US';

      recognitionRef.current.onresult = (event: any) => {
        const transcript = event.results[0][0].transcript;
        setInput(transcript);
        if (user && persona) {
          localStorage.setItem(`chat_draft_${user.uid}_${persona}`, transcript);
        }
        setIsListening(false);
      };

      recognitionRef.current.onerror = (event: any) => {
        console.error('Speech recognition error:', event.error);
        setIsListening(false);
      };

      recognitionRef.current.onend = () => {
        setIsListening(false);
      };
    }

    return () => {
      if (recognitionRef.current) {
        recognitionRef.current.stop();
      }
      if (audioRef.current) {
        audioRef.current.pause();
      }
    };
  }, [language]);

  const toggleVoice = () => {
    if (!recognitionRef.current) {
      alert(language === 'ar' ? 'متصفحك لا يدعم التعرف على الكلام.' : 'Your browser does not support speech recognition.');
      return;
    }

    if (isListening) {
      recognitionRef.current.stop();
      setIsListening(false);
    } else {
      try {
        recognitionRef.current.start();
        setIsListening(true);
      } catch (error) {
        console.error('Speech recognition start error:', error);
        setIsListening(false);
      }
    }
  };

  return (
    <div className="flex flex-col h-full bg-white rounded-[3rem] border border-zinc-100 shadow-2xl overflow-hidden relative">
      {/* Background Decorative Elements */}
      <div className="absolute top-0 right-0 w-64 h-64 bg-brand/5 rounded-full -translate-y-1/2 translate-x-1/2 blur-3xl pointer-events-none" />
      <div className="absolute bottom-0 left-0 w-48 h-48 bg-brand-gold/5 rounded-full translate-y-1/2 -translate-x-1/2 blur-3xl pointer-events-none" />

      {/* Chat Header */}
      <div className="p-8 border-b border-zinc-50 flex flex-col sm:flex-row sm:items-center justify-between gap-6 bg-white/80 backdrop-blur-xl z-10">
        <div className="flex items-center gap-5">
          <div className={cn(
            "w-16 h-16 rounded-[1.5rem] flex items-center justify-center text-white relative overflow-hidden shadow-xl transform transition-transform hover:scale-105",
            personas[persona].color
          )}>
            <div className="absolute inset-0 bg-gradient-to-br opacity-50 animate-pulse" />
            {React.createElement(personas[persona].icon, { className: "w-8 h-8 relative z-10" })}
          </div>
          <div>
            <h3 className="text-2xl font-black text-zinc-900 font-display tracking-tight">{personas[persona].name}</h3>
            <div className="flex items-center gap-2 mt-1">
              <div className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse shadow-[0_0_8px_rgba(16,185,129,0.5)]" />
              <span className="text-[10px] text-zinc-400 font-black uppercase tracking-[0.2em]">{personas[persona].desc}</span>
            </div>
          </div>
        </div>
        
        <div className="flex items-center gap-4">
          <div className="flex bg-zinc-50 p-1.5 rounded-2xl border border-zinc-100 shadow-inner">
            {(['advisor', 'khaled', 'hr'] as Persona[]).map((p) => (
              <button
                key={p}
                onClick={() => setPersona(p)}
                className={cn(
                  "px-5 py-2.5 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all duration-500",
                  persona === p 
                    ? `bg-zinc-900 text-white shadow-lg scale-105` 
                    : "text-zinc-400 hover:text-zinc-600 hover:bg-zinc-100"
                )}
              >
                {t(`${p}Name`)}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-4 bg-zinc-50 p-1.5 rounded-2xl border border-zinc-100 shadow-inner">
            <button
              onClick={() => setIsAudioEnabled(!isAudioEnabled)}
              className={cn(
                "p-3 rounded-xl transition-all duration-300",
                isAudioEnabled ? "bg-brand text-white shadow-lg" : "text-zinc-400 hover:text-zinc-600"
              )}
              title={isAudioEnabled ? t('mute') : t('unmute')}
            >
              {isAudioEnabled ? (
                volume === 0 ? <VolumeX className="w-5 h-5" /> : 
                volume < 0.5 ? <Volume1 className="w-5 h-5" /> : 
                <Volume2 className="w-5 h-5" />
              ) : (
                <VolumeX className="w-5 h-5" />
              )}
            </button>
            {isAudioEnabled && (
              <div className="flex items-center gap-2 pr-2">
                <input
                  type="range"
                  min="0"
                  max="1"
                  step="0.1"
                  value={volume}
                  onChange={(e) => setVolume(parseFloat(e.target.value))}
                  className="w-24 h-1.5 bg-zinc-200 rounded-full appearance-none cursor-pointer accent-brand"
                />
              </div>
            )}
          </div>

          <button 
            onClick={() => { setMessages([]); setActiveChatId(null); stopReading(); }}
            className="p-4 text-zinc-400 hover:text-brand hover:bg-brand/10 rounded-2xl transition-all duration-300 border border-transparent hover:border-brand/20 shadow-sm hover:shadow-md"
            title={t('newChat')}
          >
            <RefreshCw className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Messages Area */}
      <div ref={scrollRef} className="flex-1 overflow-y-auto p-10 space-y-12 bg-[#fdfdfd] custom-scrollbar">
        {messages.length === 0 && (
          <div className="h-full flex flex-col items-center justify-center text-center max-w-lg mx-auto space-y-10">
            <div className="relative">
              <div className="w-40 h-40 bg-brand/10 rounded-[3rem] flex items-center justify-center relative z-10 animate-fluid shadow-2xl shadow-brand/10">
                <MessageSquareIcon className="w-16 h-16 text-brand" />
              </div>
              <div className="absolute inset-0 bg-brand/5 rounded-[3rem] animate-ping opacity-20" />
              <div className="absolute -top-6 -right-6 w-16 h-16 bg-brand-gold/20 rounded-2xl flex items-center justify-center animate-bounce shadow-lg">
                <Sparkles className="w-8 h-8 text-brand-gold" />
              </div>
            </div>
            <div className="space-y-4">
              <h4 className="text-4xl font-black text-zinc-900 font-display tracking-tight">{t('howCanIHelp')}</h4>
              <p className="text-zinc-500 leading-relaxed font-medium text-lg">
                {t('chatWelcomeDesc')}
              </p>
            </div>
            <div className="grid grid-cols-1 gap-4 w-full pt-6">
              {[t('sampleQuestion1'), t('sampleQuestion2'), t('sampleQuestion3')].map((q, i) => (
                <button
                  key={i}
                  onClick={() => setInput(q)}
                  className={cn(
                    "px-8 py-6 text-base font-black text-zinc-600 bg-white border border-zinc-100 rounded-[2rem] hover:border-brand hover:text-brand hover:shadow-2xl hover:-translate-y-1 transition-all duration-500 shadow-md group flex items-center justify-between",
                    language === 'ar' ? "text-right" : "text-left"
                  )}
                >
                  <span className="flex-1 tracking-tight">{q}</span>
                  <div className="w-10 h-10 bg-zinc-50 rounded-xl flex items-center justify-center group-hover:bg-brand/10 transition-colors">
                    <ChevronDown className={cn("w-5 h-5 opacity-0 group-hover:opacity-100 transition-all", language === 'ar' ? "rotate-90" : "-rotate-90")} />
                  </div>
                </button>
              ))}
            </div>
          </div>
        )}

        <AnimatePresence initial={false}>
          {messages.map((msg, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 30, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ duration: 0.6, ease: [0.23, 1, 0.32, 1] }}
              className={cn(
                "flex gap-6 max-w-[90%] lg:max-w-[85%]",
                msg.role === 'user' ? "mr-auto flex-row-reverse" : "ml-auto"
              )}
            >
              <div className={cn(
                "w-14 h-14 rounded-[1.25rem] flex items-center justify-center flex-shrink-0 shadow-xl transition-all hover:scale-110 hover:rotate-3",
                msg.role === 'user' ? "bg-zinc-900 text-white" : personas[persona].color + " text-white"
              )}>
                {msg.role === 'user' ? (
                  <UserIcon className="w-7 h-7" />
                ) : (
                  React.createElement(personas[persona].icon, { className: "w-7 h-7" })
                )}
              </div>
              <div className="space-y-2 flex-1">
                <div className={cn(
                  "p-8 rounded-[2.5rem] text-base leading-relaxed shadow-lg relative group/msg transition-all duration-500",
                  msg.role === 'user' 
                    ? "bg-zinc-900 text-white rounded-tr-none hover:shadow-2xl" 
                    : "bg-white text-zinc-800 rounded-tl-none border border-zinc-100 hover:shadow-2xl"
                )}>
                  <div className={cn(
                    "prose prose-lg max-w-none font-medium",
                    msg.role === 'user' ? "prose-invert" : "prose-zinc"
                  )}>
                    <ReactMarkdown>
                      {msg.content}
                    </ReactMarkdown>
                  </div>
                  
                  {/* Message Actions */}
                  <div className={cn(
                    "absolute top-6 flex flex-col gap-3 opacity-0 group-hover/msg:opacity-100 transition-all duration-500",
                    msg.role === 'user' ? "left-full ml-4" : "right-full mr-4"
                  )}>
                    {msg.role === 'model' && (
                      <button
                        onClick={() => readingMessageId === i ? stopReading() : speakText(msg.content, i, true)}
                        className={cn(
                          "p-4 rounded-2xl shadow-xl border transition-all transform hover:scale-110 active:scale-90",
                          readingMessageId === i 
                            ? "bg-brand text-white border-brand animate-pulse" 
                            : "bg-white text-zinc-400 hover:text-brand border-zinc-100 hover:border-brand/20"
                        )}
                        title={readingMessageId === i ? t('mute') : t('audioOutput')}
                      >
                        {readingMessageId === i ? <Pause className="w-5 h-5" /> : <Play className="w-5 h-5" />}
                      </button>
                    )}
                    <button
                      onClick={() => copyToClipboard(msg.content, i)}
                      className="p-4 bg-white text-zinc-400 hover:text-brand rounded-2xl shadow-xl border border-zinc-100 hover:border-brand/20 transition-all transform hover:scale-110 active:scale-90"
                      title={t('copy')}
                    >
                      {copiedId === i ? <Check className="w-5 h-5" /> : <Copy className="w-5 h-5" />}
                    </button>
                  </div>
                </div>
                <div className={cn(
                  "text-[10px] font-black text-zinc-300 uppercase tracking-widest px-4",
                  msg.role === 'user' ? "text-right" : "text-left"
                )}>
                  {new Date(msg.timestamp).toLocaleTimeString(language === 'ar' ? 'ar-SA' : 'en-US', { hour: '2-digit', minute: '2-digit' })}
                </div>
              </div>
            </motion.div>
          ))}
        </AnimatePresence>

        {isLoading && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex gap-6 ml-auto">
            <div className={cn("w-14 h-14 rounded-[1.25rem] flex items-center justify-center shadow-xl animate-breathe text-white", personas[persona].color)}>
              {React.createElement(personas[persona].icon, { className: "w-7 h-7" })}
            </div>
            <div className="bg-white border border-zinc-100 p-8 rounded-[2.5rem] rounded-tl-none shadow-lg flex items-center gap-3">
              <div className="w-2.5 h-2.5 bg-brand rounded-full animate-bounce" />
              <div className="w-2.5 h-2.5 bg-brand rounded-full animate-bounce [animation-delay:0.2s]" />
              <div className="w-2.5 h-2.5 bg-brand rounded-full animate-bounce [animation-delay:0.4s]" />
            </div>
          </motion.div>
        )}
      </div>

      {/* Input Area */}
      <div className="p-10 bg-white border-t border-zinc-50 relative z-20">
        <div className="relative flex items-center gap-6 bg-zinc-50 p-3 rounded-[3rem] border border-zinc-100 focus-within:border-brand focus-within:ring-[12px] focus-within:ring-brand/5 transition-all duration-700 shadow-inner group/input">
          <button
            onClick={toggleVoice}
            className={cn(
              "p-5 rounded-[1.5rem] transition-all duration-500 transform hover:scale-105 active:scale-95",
              isListening ? "bg-red-500 text-white shadow-2xl animate-pulse" : "text-zinc-400 hover:text-brand hover:bg-brand/10"
            )}
          >
            <Mic className="w-7 h-7" />
          </button>
          <input
            type="text"
            value={input}
            onChange={(e) => {
              const val = e.target.value;
              setInput(val);
              if (user && persona) {
                if (val.trim()) {
                  localStorage.setItem(`chat_draft_${user.uid}_${persona}`, val);
                } else {
                  localStorage.removeItem(`chat_draft_${user.uid}_${persona}`);
                }
              }
            }}
            onKeyDown={(e) => e.key === 'Enter' && handleSend()}
            placeholder={isListening ? (language === 'ar' ? 'جاري الاستماع...' : 'Listening...') : t('typeQuestion')}
            className="flex-1 bg-transparent px-4 py-5 text-lg font-medium focus:outline-none placeholder:text-zinc-300 tracking-tight"
          />
          <div className="flex items-center gap-3 pr-2">
            <button
              onClick={handleSend}
              disabled={!input.trim() || isLoading}
              className="bg-brand text-white p-6 rounded-[1.5rem] hover:bg-brand-dark disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-500 shadow-2xl shadow-brand/30 active:scale-95 group-focus-within/input:scale-110"
            >
              {isLoading ? <Loader2 className="w-7 h-7 animate-spin" /> : <Send className="w-7 h-7" />}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
