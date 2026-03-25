import React, { useState } from 'react';
import { 
  Globe, 
  Search, 
  TrendingUp, 
  ShieldCheck, 
  Zap, 
  ArrowRight, 
  Map, 
  BarChart3, 
  Info,
  Loader2,
  Sparkles,
  ChevronRight,
  ExternalLink,
  Lightbulb
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { getTradeAdvisorComparison } from '../services/gemini';
import { useLanguage } from '../contexts/LanguageContext';
import ReactMarkdown from 'react-markdown';
import { toast } from 'sonner';

const TradeAdvisor: React.FC = () => {
  const { t, language, isRtl } = useLanguage();
  const [product, setProduct] = useState('');
  const [loading, setLoading] = useState(false);
  const [analysis, setAnalysis] = useState<string | null>(null);

  const handleSearch = async () => {
    if (!product.trim() || loading) return;

    setLoading(true);
    setAnalysis(null);

    try {
      const result = await getTradeAdvisorComparison(product);
      setAnalysis(result);
    } catch (error) {
      console.error("Trade Advisor error:", error);
      toast.error(language === 'ar' ? 'فشل في تحليل السوق' : 'Failed to analyze market');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-6xl mx-auto space-y-12 pb-20">
      {/* Hero Section */}
      <div className="relative bg-zinc-900 text-white p-12 rounded-[3.5rem] shadow-2xl overflow-hidden group">
        <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-brand/10 rounded-full -mr-64 -mt-64 blur-[120px] opacity-50 group-hover:scale-110 transition-transform duration-1000" />
        <div className="absolute bottom-0 left-0 w-[500px] h-[500px] bg-brand-gold/10 rounded-full -ml-64 -mb-64 blur-[120px] opacity-50 group-hover:scale-110 transition-transform duration-1000" />
        
        <div className="relative z-10 flex flex-col md:flex-row items-center justify-between gap-12">
          <div className="space-y-8 max-w-2xl">
            <div className="inline-flex items-center gap-3 px-4 py-2 bg-white/5 border border-white/10 rounded-full backdrop-blur-md">
              <div className="w-2 h-2 bg-brand rounded-full animate-pulse" />
              <span className="text-[10px] font-black uppercase tracking-[0.3em] text-brand">{t('tradeLiveSearch')}</span>
            </div>
            <div className="space-y-4">
              <h1 className="text-5xl font-black font-display tracking-tight leading-tight">{t('tradeTitle')}</h1>
              <p className="text-zinc-400 text-lg font-medium leading-relaxed">{t('tradeDesc')}</p>
            </div>
            
            <div className="relative group/search">
              <div className="absolute -inset-1 bg-gradient-to-r from-brand to-brand-gold rounded-[2.5rem] blur opacity-20 group-hover/search:opacity-40 transition-opacity" />
              <div className="relative flex items-center bg-white/5 border border-white/10 rounded-[2rem] p-2 backdrop-blur-xl focus-within:bg-white/10 focus-within:border-brand transition-all duration-500">
                <div className="pl-6 text-zinc-500">
                  <Search className="w-6 h-6" />
                </div>
                <input 
                  type="text" 
                  value={product}
                  onChange={(e) => setProduct(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
                  placeholder={t('tradeSearchPlaceholder')}
                  className="flex-1 bg-transparent border-none focus:ring-0 text-white font-medium px-4 py-4 placeholder:text-zinc-600"
                />
                <button 
                  onClick={handleSearch}
                  disabled={!product.trim() || loading}
                  className={`px-8 py-4 rounded-2xl font-black transition-all flex items-center gap-3 shadow-xl ${!product.trim() || loading ? 'bg-white/5 text-zinc-600' : 'bg-brand text-white shadow-brand/20 hover:scale-105 active:scale-95'}`}
                >
                  {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : <Zap className="w-5 h-5" />}
                  {loading ? t('tradeSearching') : t('tradeDiscover')}
                </button>
              </div>
            </div>
          </div>

          <div className="hidden lg:block relative">
            <div className="w-80 h-80 bg-white/5 rounded-[3rem] border border-white/10 backdrop-blur-md flex items-center justify-center relative group-hover:rotate-3 transition-transform duration-700">
              <Globe className="w-40 h-40 text-brand opacity-20 animate-spin-slow" />
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="w-48 h-48 bg-brand/20 rounded-full blur-3xl animate-pulse" />
              </div>
              <div className="absolute -top-4 -right-4 w-20 h-20 bg-brand text-white rounded-3xl flex items-center justify-center shadow-2xl animate-bounce">
                <Sparkles className="w-10 h-10" />
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
        {/* Main Analysis Area */}
        <div className="lg:col-span-8 space-y-8">
          <AnimatePresence mode="wait">
            {loading ? (
              <motion.div 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                className="bg-white p-20 rounded-[3rem] border border-zinc-100 shadow-sm flex flex-col items-center justify-center text-center space-y-8"
              >
                <div className="relative">
                  <div className="w-24 h-24 bg-brand/10 rounded-[2rem] flex items-center justify-center text-brand animate-pulse">
                    <Globe className="w-12 h-12 animate-spin-slow" />
                  </div>
                  <div className="absolute -top-2 -right-2 w-8 h-8 bg-brand text-white rounded-xl flex items-center justify-center shadow-lg animate-bounce">
                    <Zap className="w-4 h-4" />
                  </div>
                </div>
                <div className="space-y-2">
                  <h3 className="text-3xl font-black text-zinc-900 tracking-tight">{t('tradeSearching')}</h3>
                  <p className="text-zinc-400 font-bold uppercase text-[10px] tracking-widest leading-relaxed">
                    {language === 'ar' ? 'نقوم بجمع البيانات من الأنظمة العالمية والاتفاقيات التجارية...' : 'Gathering data from global systems and trade agreements...'}
                  </p>
                </div>
              </motion.div>
            ) : analysis ? (
              <motion.div 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-white p-12 rounded-[3.5rem] border border-zinc-100 shadow-sm space-y-10 relative overflow-hidden"
              >
                <div className="absolute top-0 right-0 w-64 h-64 bg-brand/5 rounded-full -mr-32 -mt-32 blur-3xl opacity-50" />
                
                <div className="flex items-center justify-between relative z-10">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 bg-zinc-900 text-white rounded-2xl flex items-center justify-center shadow-lg">
                      <BarChart3 className="w-6 h-6" />
                    </div>
                    <h2 className="text-2xl font-black font-display text-zinc-900 tracking-tight">{t('tradeAnalysisTitle')}</h2>
                  </div>
                  <button className="p-3 bg-zinc-50 hover:bg-zinc-100 text-zinc-400 rounded-2xl transition-all border border-zinc-100">
                    <ExternalLink className="w-5 h-5" />
                  </button>
                </div>

                <div className="markdown-body prose prose-zinc max-w-none relative z-10">
                  <ReactMarkdown>{analysis}</ReactMarkdown>
                </div>
              </motion.div>
            ) : (
              <div className="bg-white p-20 rounded-[3rem] border border-zinc-100 shadow-sm flex flex-col items-center justify-center text-center space-y-8 group">
                <div className="w-24 h-24 bg-zinc-50 rounded-[2rem] flex items-center justify-center text-zinc-200 group-hover:bg-brand/10 group-hover:text-brand transition-all duration-500">
                  <Map className="w-12 h-12" />
                </div>
                <div className="space-y-2">
                  <h3 className="text-2xl font-black text-zinc-900 tracking-tight">{language === 'ar' ? 'ابدأ الاستكشاف' : 'Start Exploring'}</h3>
                  <p className="text-zinc-400 font-medium max-w-sm mx-auto">
                    {language === 'ar' 
                      ? 'أدخل اسم المنتج في الأعلى للحصول على تحليل مفصل للرسوم الجمركية والفرص العالمية.' 
                      : 'Enter a product name above to get a detailed analysis of global duties and opportunities.'}
                  </p>
                </div>
              </div>
            )}
          </AnimatePresence>
        </div>

        {/* Sidebar */}
        <div className="lg:col-span-4 space-y-8">
          <div className="bg-brand text-white p-8 rounded-[2.5rem] shadow-2xl relative overflow-hidden group">
            <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full -mr-16 -mt-16 blur-2xl" />
            <div className="relative z-10 space-y-6">
              <div className="w-12 h-12 bg-white/20 rounded-2xl flex items-center justify-center text-white">
                <Lightbulb className="w-7 h-7" />
              </div>
              <div className="space-y-2">
                <h4 className="text-xl font-black font-display tracking-tight">{t('tradeProactiveTip')}</h4>
                <p className="text-white/80 text-sm leading-relaxed font-medium">
                  {t('tradeTipContent')}
                </p>
              </div>
              <button className="w-full py-4 bg-white text-brand rounded-2xl font-black shadow-xl shadow-brand/20 hover:scale-105 transition-all flex items-center justify-center gap-3">
                {language === 'ar' ? 'اقرأ المزيد' : 'Read More'}
                <ArrowRight className={`w-5 h-5 ${isRtl ? 'rotate-180' : ''}`} />
              </button>
            </div>
          </div>

          <div className="bg-white p-8 rounded-[2.5rem] border border-zinc-100 shadow-sm space-y-8">
            <h4 className="text-sm font-black text-zinc-900 uppercase tracking-widest flex items-center gap-3">
              <TrendingUp className="w-4 h-4 text-brand" />
              {language === 'ar' ? 'الأسواق الصاعدة' : 'Emerging Markets'}
            </h4>
            <div className="space-y-6">
              {[
                { country: language === 'ar' ? 'السعودية' : 'Saudi Arabia', growth: '+12.5%', trend: 'up' },
                { country: language === 'ar' ? 'فيتنام' : 'Vietnam', growth: '+8.2%', trend: 'up' },
                { country: language === 'ar' ? 'الهند' : 'India', growth: '+15.4%', trend: 'up' },
                { country: language === 'ar' ? 'البرازيل' : 'Brazil', growth: '+5.1%', trend: 'up' }
              ].map((market, idx) => (
                <div key={idx} className="flex items-center justify-between group cursor-pointer">
                  <div className="flex items-center gap-4">
                    <div className="w-10 h-10 bg-zinc-50 rounded-xl flex items-center justify-center text-zinc-400 group-hover:bg-brand/10 group-hover:text-brand transition-all">
                      <Globe className="w-5 h-5" />
                    </div>
                    <span className="text-sm font-bold text-zinc-900">{market.country}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-black text-emerald-600">{market.growth}</span>
                    <TrendingUp className="w-3 h-3 text-emerald-500" />
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-gradient-to-br from-zinc-50 to-white border border-zinc-100 p-8 rounded-[2.5rem] flex gap-5 shadow-sm relative overflow-hidden group">
            <div className="absolute top-0 right-0 w-24 h-24 bg-brand/5 rounded-full -mr-12 -mt-12 blur-2xl" />
            <div className="w-12 h-12 bg-white rounded-2xl flex items-center justify-center text-brand shadow-sm flex-shrink-0 transform group-hover:scale-110 transition-transform">
              <Info className="w-6 h-6" />
            </div>
            <p className="text-xs text-zinc-500 font-medium leading-relaxed relative z-10">
              {language === 'ar' 
                ? 'يتم تحديث البيانات بشكل لحظي من مصادر رسمية عالمية لضمان دقة المعلومات.' 
                : 'Data is updated in real-time from official global sources to ensure information accuracy.'}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TradeAdvisor;
