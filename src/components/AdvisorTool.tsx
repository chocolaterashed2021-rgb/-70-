import React, { useState, useRef, useEffect } from 'react';
import { 
  Send, 
  Paperclip, 
  Mic, 
  Image as ImageIcon, 
  CheckCircle2,
  X, 
  Loader2, 
  Sparkles, 
  ShieldCheck, 
  MessageSquare, 
  MoreVertical,
  ChevronRight,
  Maximize2,
  Minimize2,
  Info,
  User,
  Bot,
  Hash,
  Search,
  ChevronDown
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { getCustomsAdvice, getHSCodeDescriptions } from '../services/gemini';
import { ChatMessage, UserRole } from '../types';
import { useLanguage } from '../contexts/LanguageContext';
import { toast } from 'sonner';

const COMMON_HS_CODES = [
  { code: '7113.19.00', description: { ar: 'مجوهرات من ذهب', en: 'Gold Jewelry' } },
  { code: '8703.23.00', description: { ar: 'سيارات ركوب بمحرك احتراق داخلي', en: 'Passenger cars with internal combustion engine' } },
  { code: '8517.12.00', description: { ar: 'هواتف ذكية للشبكات الخلوية', en: 'Smartphones for cellular networks' } },
  { code: '8471.30.00', description: { ar: 'آلات معالجة بيانات رقمية محمولة (لابتوب)', en: 'Portable digital data processing machines (Laptops)' } },
  { code: '0901.21.00', description: { ar: 'بن محمص غير منزوع الكافيين', en: 'Roasted coffee, not decaffeinated' } },
  { code: '3303.00.00', description: { ar: 'عطور ومياه تجميل', en: 'Perfumes and toilet waters' } },
  { code: '6109.10.00', description: { ar: 'قمصان (تي شيرت) من قطن', en: 'T-shirts of cotton' } },
  { code: '0402.10.00', description: { ar: 'حليب ومجفف (بودرة)', en: 'Milk and cream in powder' } },
  { code: '1006.30.00', description: { ar: 'أرز مضروب كلياً أو جزئياً', en: 'Semi-milled or wholly milled rice' } },
  { code: '1701.99.00', description: { ar: 'سكر قصب أو بنجر مكرر', en: 'Refined cane or beet sugar' } }
];

interface AdvisorToolProps {
  userRole: UserRole;
}

const AdvisorTool: React.FC<AdvisorToolProps> = ({ userRole }) => {
  const { t, language, isRtl } = useLanguage();
  const [messages, setMessages] = useState<ChatMessage[]>([
    { role: 'model', text: t('advisorWelcome'), confidence: 100 }
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [selectedImage, setSelectedImage] = useState<{ data: string, preview: string, mimeType: string } | null>(null);
  const chatEndRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // HS Code Search State
  const [showHSLookup, setShowHSLookup] = useState(false);
  const [hsSearchQuery, setHsSearchQuery] = useState('');
  const [hsSuggestions, setHsSuggestions] = useState<typeof COMMON_HS_CODES>([]);
  const [selectedHSCode, setSelectedHSCode] = useState<typeof COMMON_HS_CODES[0] | null>(null);
  const [isFetchingDescriptions, setIsFetchingDescriptions] = useState(false);
  const [suggestedDescriptions, setSuggestedDescriptions] = useState<{ en: string, ar: string }[]>([]);
  const [isSearchingHS, setIsSearchingHS] = useState(false);
  const hsSearchRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (hsSearchRef.current && !hsSearchRef.current.contains(event.target as Node)) {
        setIsSearchingHS(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleHSSearch = (query: string) => {
    setHsSearchQuery(query);
    setIsSearchingHS(true);
    if (query.length > 0) {
      const filtered = COMMON_HS_CODES.filter(item => 
        item.code.includes(query) || 
        item.description.en.toLowerCase().includes(query.toLowerCase()) ||
        item.description.ar.includes(query)
      );
      setHsSuggestions(filtered);
    } else {
      setHsSuggestions([]);
    }
  };

  const selectHSSuggestion = (item: typeof COMMON_HS_CODES[0]) => {
    setSelectedHSCode(item);
    setIsSearchingHS(false);
    setHsSearchQuery(item.code);
    setSuggestedDescriptions([]);
  };

  const fetchDescriptionsForCode = async (code: string) => {
    if (!code) return;
    setIsFetchingDescriptions(true);
    try {
      const descriptions = await getHSCodeDescriptions(code);
      setSuggestedDescriptions(descriptions);
    } catch (error) {
      console.error('Error fetching descriptions:', error);
      toast.error(language === 'ar' ? 'فشل في جلب الأوصاف' : 'Failed to fetch descriptions');
    } finally {
      setIsFetchingDescriptions(false);
    }
  };

  const scrollToBottom = () => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleImageSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        const base64 = (event.target?.result as string).split(',')[1];
        setSelectedImage({
          data: base64,
          preview: event.target?.result as string,
          mimeType: file.type
        });
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSend = async () => {
    if (!input.trim() && !selectedImage) {
      toast.error(t('emptyMessageError'));
      return;
    }
    if (loading) return;

    const userMessage: ChatMessage = { role: 'user', text: input || t('advisorImageAttached') };
    setMessages(prev => [...prev, userMessage]);
    setInput('');
    setLoading(true);

    try {
      const prompt = input || t('advisorAnalyzeImagePrompt');
      const response = await getCustomsAdvice(prompt, userRole, selectedImage || undefined);
      
      setMessages(prev => [...prev, { 
        role: 'model', 
        text: response.text, 
        confidence: response.confidence 
      }]);
      setSelectedImage(null);
    } catch (error) {
      console.error("Advisor error:", error);
      toast.error(language === 'ar' ? 'فشل في الحصول على المشورة' : 'Failed to get advice');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-5xl mx-auto h-[calc(100vh-12rem)] flex flex-col bg-white rounded-[3rem] border border-zinc-100 shadow-2xl overflow-hidden relative">
      {/* Header */}
      <div className="p-6 border-b border-zinc-50 bg-zinc-50/50 flex items-center justify-between relative z-10">
        <div className="flex items-center gap-4">
          <div className="relative">
            <div className="w-12 h-12 bg-gradient-to-br from-brand to-brand-gold rounded-2xl flex items-center justify-center text-white shadow-lg">
              <ShieldCheck className="w-7 h-7" />
            </div>
            <div className="absolute -bottom-1 -right-1 w-4 h-4 bg-emerald-500 rounded-full border-2 border-white animate-pulse" />
          </div>
          <div>
            <h2 className="text-xl font-black font-display text-zinc-900 tracking-tight">{t('advisorTitle')}</h2>
            <div className="flex items-center gap-2">
              <span className="text-[10px] font-black text-emerald-600 uppercase tracking-widest">{t('advisorStatus')}</span>
              <span className="w-1 h-1 bg-zinc-300 rounded-full" />
              <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest">{t('advisorConnected')}</span>
            </div>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button 
            onClick={() => setShowHSLookup(!showHSLookup)}
            className={`p-2 rounded-xl transition-all border ${showHSLookup ? 'bg-brand/10 text-brand border-brand/20' : 'hover:bg-zinc-50 text-zinc-400 border-transparent hover:border-zinc-200'}`}
            title={language === 'ar' ? 'البحث عن رمز منسق (HS Code)' : 'HS Code Lookup'}
          >
            <Hash className="w-5 h-5" />
          </button>
          <button className="p-2 hover:bg-white rounded-xl text-zinc-400 transition-all border border-transparent hover:border-zinc-100">
            <MoreVertical className="w-5 h-5" />
          </button>
        </div>
      </div>

      <div className="flex-1 flex overflow-hidden relative z-10">
        <div className="flex-1 flex flex-col relative">
          {/* Chat Area */}
          <div className="flex-1 overflow-y-auto p-8 space-y-8 custom-scrollbar bg-gradient-to-b from-white to-zinc-50/30">
            {messages.map((msg, idx) => (
              <motion.div 
                key={idx}
                initial={{ opacity: 0, y: 10, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                className={`flex items-start gap-4 ${msg.role === 'user' ? (isRtl ? 'flex-row-reverse' : 'flex-row') : (isRtl ? 'flex-row' : 'flex-row-reverse')}`}
              >
                <div className={`w-10 h-10 rounded-xl flex items-center justify-center shadow-sm flex-shrink-0 ${msg.role === 'user' ? 'bg-zinc-100 text-zinc-500' : 'bg-brand/10 text-brand'}`}>
                  {msg.role === 'user' ? <User className="w-5 h-5" /> : <Bot className="w-5 h-5" />}
                </div>
                <div className={`flex flex-col max-w-[80%] ${msg.role === 'user' ? (isRtl ? 'items-end' : 'items-start') : (isRtl ? 'items-start' : 'items-end')}`}>
                  <div className={`p-6 rounded-[2rem] shadow-sm relative group ${msg.role === 'user' ? 'bg-zinc-900 text-white rounded-tr-none' : 'bg-white border border-zinc-100 text-zinc-800 rounded-tl-none'}`}>
                    <p className="text-sm font-medium leading-relaxed whitespace-pre-wrap">{msg.text}</p>
                    
                    {msg.role === 'model' && msg.confidence && (
                      <div className="mt-4 pt-4 border-t border-zinc-50 flex items-center justify-between gap-4">
                        <div className="flex items-center gap-2">
                          <div className="w-1.5 h-1.5 bg-emerald-500 rounded-full" />
                          <span className="text-[8px] font-black text-zinc-400 uppercase tracking-widest">{t('advisorConfidence')}: {msg.confidence}%</span>
                        </div>
                        <button className="text-[8px] font-black text-brand uppercase tracking-widest hover:underline flex items-center gap-1">
                          {t('advisorSources')} <ChevronRight className={`w-2 h-2 ${isRtl ? 'rotate-180' : ''}`} />
                        </button>
                      </div>
                    )}
                  </div>
                  <span className="mt-2 text-[8px] font-bold text-zinc-400 uppercase tracking-widest px-2">
                    {new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </span>
                </div>
              </motion.div>
            ))}
            {loading && (
              <motion.div 
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className={`flex items-start gap-4 ${isRtl ? 'flex-row' : 'flex-row-reverse'}`}
              >
                <div className="w-10 h-10 bg-brand/10 rounded-xl flex items-center justify-center text-brand animate-pulse">
                  <Bot className="w-5 h-5" />
                </div>
                <div className="bg-white border border-zinc-100 p-6 rounded-[2rem] rounded-tl-none shadow-sm flex items-center gap-3">
                  <div className="flex gap-1">
                    <div className="w-1.5 h-1.5 bg-brand rounded-full animate-bounce [animation-delay:-0.3s]" />
                    <div className="w-1.5 h-1.5 bg-brand rounded-full animate-bounce [animation-delay:-0.15s]" />
                    <div className="w-1.5 h-1.5 bg-brand rounded-full animate-bounce" />
                  </div>
                  <span className="text-xs font-bold text-zinc-400 uppercase tracking-widest">{language === 'ar' ? 'جاري التفكير...' : 'Thinking...'}</span>
                </div>
              </motion.div>
            )}
            <div ref={chatEndRef} />
          </div>

          {/* Input Area */}
          <div className="p-6 bg-white border-t border-zinc-50 relative z-10">
            <AnimatePresence>
              {selectedImage && (
                <motion.div 
                  initial={{ opacity: 0, y: 20, scale: 0.9 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 20, scale: 0.9 }}
                  className="absolute bottom-full left-6 mb-4 p-4 bg-white rounded-3xl border border-zinc-100 shadow-2xl flex items-center gap-4 group"
                >
                  <div className="relative w-20 h-20 rounded-2xl overflow-hidden shadow-inner">
                    <img src={selectedImage.preview} alt="Preview" className="w-full h-full object-cover" />
                    <div className="absolute inset-0 bg-black/20 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                      <Maximize2 className="w-5 h-5 text-white" />
                    </div>
                  </div>
                  <div className="pr-4">
                    <p className="text-xs font-black text-zinc-900 mb-1">{t('advisorImageReady')}</p>
                    <p className="text-[10px] text-zinc-400 font-medium uppercase tracking-widest">Analysis Mode Active</p>
                  </div>
                  <button 
                    onClick={() => setSelectedImage(null)}
                    className="p-2 bg-red-50 text-red-500 rounded-xl hover:bg-red-100 transition-all"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </motion.div>
              )}
            </AnimatePresence>

            <div className="relative flex items-end gap-4 bg-zinc-50 p-4 rounded-[2.5rem] border border-zinc-100 focus-within:border-brand focus-within:bg-white focus-within:shadow-xl focus-within:shadow-brand/5 transition-all duration-500">
              <div className="flex items-center gap-2 pb-2">
                <button 
                  onClick={() => fileInputRef.current?.click()}
                  className="p-3 bg-white text-zinc-400 hover:text-brand hover:bg-brand/10 rounded-2xl transition-all shadow-sm border border-zinc-100"
                >
                  <ImageIcon className="w-5 h-5" />
                </button>
                <input 
                  type="file" 
                  ref={fileInputRef} 
                  onChange={handleImageSelect} 
                  className="hidden" 
                  accept="image/*" 
                />
                <button className="p-3 bg-white text-zinc-400 hover:text-brand hover:bg-brand/10 rounded-2xl transition-all shadow-sm border border-zinc-100">
                  <Paperclip className="w-5 h-5" />
                </button>
              </div>
              
              <textarea
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault();
                    handleSend();
                  }
                }}
                placeholder={selectedImage ? t('advisorImagePlaceholder') : t('advisorPlaceholder')}
                className="flex-1 bg-transparent border-none focus:ring-0 text-sm font-medium py-3 min-h-[48px] max-h-32 resize-none custom-scrollbar"
                rows={1}
              />

              <div className="flex items-center gap-2 pb-2">
                <button className="p-3 bg-white text-zinc-400 hover:text-brand hover:bg-brand/10 rounded-2xl transition-all shadow-sm border border-zinc-100">
                  <Mic className="w-5 h-5" />
                </button>
                <button 
                  onClick={handleSend}
                  className={`p-4 rounded-2xl transition-all shadow-xl flex items-center justify-center ${(!input.trim() && !selectedImage) || loading ? 'bg-zinc-200 text-zinc-400' : 'bg-brand text-white shadow-brand/20 hover:scale-110 active:scale-95'}`}
                >
                  {loading ? <Loader2 className="w-6 h-6 animate-spin" /> : <Send className={`w-6 h-6 ${isRtl ? 'rotate-180' : ''}`} />}
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* HS Lookup Panel */}
        <AnimatePresence>
          {showHSLookup && (
            <motion.div
              initial={{ width: 0, opacity: 0 }}
              animate={{ width: 380, opacity: 1 }}
              exit={{ width: 0, opacity: 0 }}
              className="border-l border-zinc-100 bg-zinc-50/50 overflow-y-auto custom-scrollbar flex flex-col flex-shrink-0"
            >
              <div className="p-6 space-y-6">
                <div className="flex items-center justify-between">
                  <h4 className="text-sm font-black text-zinc-900 uppercase tracking-widest flex items-center gap-3">
                    <Hash className="w-4 h-4 text-brand" />
                    {language === 'ar' ? 'البحث عن رمز منسق (HS Code)' : 'HS Code Lookup'}
                  </h4>
                  <button 
                    onClick={() => setShowHSLookup(false)}
                    className="p-2 hover:bg-zinc-200 rounded-xl text-zinc-400 transition-all"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
                
                <div className="space-y-4 relative" ref={hsSearchRef}>
                  <div className="relative">
                    <input
                      type="text"
                      value={hsSearchQuery}
                      onChange={(e) => handleHSSearch(e.target.value)}
                      onFocus={() => setIsSearchingHS(true)}
                      placeholder={language === 'ar' ? 'أدخل الرمز أو الوصف...' : 'Enter code or description...'}
                      className="w-full text-sm px-4 py-3 bg-white border border-zinc-200 rounded-xl focus:outline-none focus:border-brand focus:ring-4 focus:ring-brand/5 transition-all"
                    />
                    <div className="absolute inset-y-0 right-4 flex items-center pointer-events-none">
                      <Search className="w-4 h-4 text-zinc-400" />
                    </div>
                  </div>

                  <AnimatePresence>
                    {isSearchingHS && hsSuggestions.length > 0 && (
                      <motion.div 
                        initial={{ opacity: 0, y: -10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -10 }}
                        className="absolute top-full left-0 right-0 mt-2 bg-white border border-zinc-100 rounded-xl shadow-2xl overflow-hidden z-50 max-h-60 overflow-y-auto custom-scrollbar"
                      >
                        {hsSuggestions.map((item, idx) => (
                          <button
                            key={idx}
                            onClick={() => selectHSSuggestion(item)}
                            className="w-full text-start px-4 py-3 hover:bg-zinc-50 border-b border-zinc-50 last:border-0 transition-colors flex flex-col gap-1"
                          >
                            <span className="text-sm font-black text-brand">{item.code}</span>
                            <span className="text-xs font-medium text-zinc-600 line-clamp-1">
                              {language === 'ar' ? item.description.ar : item.description.en}
                            </span>
                          </button>
                        ))}
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>

                {selectedHSCode && (
                  <motion.div 
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="bg-white p-6 rounded-2xl border border-brand/20 shadow-sm space-y-4"
                  >
                    <div className="flex items-start justify-between gap-4">
                      <div>
                        <p className="text-[10px] font-black text-brand uppercase tracking-widest mb-1">{language === 'ar' ? 'الرمز المنسق المحدد' : 'Selected HS Code'}</p>
                        <h5 className="text-2xl font-black text-zinc-900 tracking-tight">{selectedHSCode.code}</h5>
                      </div>
                      <div className="w-10 h-10 bg-brand/10 rounded-xl flex items-center justify-center text-brand">
                        <CheckCircle2 className="w-5 h-5" />
                      </div>
                    </div>
                    <p className="text-sm font-medium text-zinc-600 leading-relaxed">
                      {language === 'ar' ? selectedHSCode.description.ar : selectedHSCode.description.en}
                    </p>
                    
                    <button
                      onClick={() => fetchDescriptionsForCode(selectedHSCode.code)}
                      disabled={isFetchingDescriptions}
                      className="w-full py-3 bg-zinc-900 text-white rounded-xl font-bold text-sm hover:bg-zinc-800 transition-all flex items-center justify-center gap-2 disabled:opacity-50"
                    >
                      {isFetchingDescriptions ? (
                        <Loader2 className="w-4 h-4 animate-spin" />
                      ) : (
                        <Sparkles className="w-4 h-4" />
                      )}
                      {language === 'ar' ? 'توليد أوصاف جمركية قياسية' : 'Generate Standard Descriptions'}
                    </button>
                  </motion.div>
                )}

                {suggestedDescriptions.length > 0 && (
                  <motion.div 
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="space-y-3"
                  >
                    <h5 className="text-xs font-black text-zinc-900 uppercase tracking-widest">{language === 'ar' ? 'الأوصاف المقترحة' : 'Suggested Descriptions'}</h5>
                    <div className="space-y-2">
                      {suggestedDescriptions.map((desc, idx) => (
                        <div key={idx} className="p-4 bg-white border border-zinc-100 rounded-xl hover:border-brand/30 transition-all group cursor-pointer">
                          <p className="text-sm font-medium text-zinc-700 group-hover:text-zinc-900">
                            {language === 'ar' ? desc.ar : desc.en}
                          </p>
                        </div>
                      ))}
                    </div>
                  </motion.div>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Decorative Elements */}
      <div className="absolute top-0 left-0 w-full h-full pointer-events-none overflow-hidden">
        <div className="absolute top-1/4 -left-20 w-64 h-64 bg-brand/5 rounded-full blur-3xl opacity-30" />
        <div className="absolute bottom-1/4 -right-20 w-64 h-64 bg-brand-gold/5 rounded-full blur-3xl opacity-30" />
      </div>
    </div>
  );
};

export default AdvisorTool;
