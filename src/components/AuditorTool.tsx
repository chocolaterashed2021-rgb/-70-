import React, { useState, useRef, useEffect } from 'react';
import { 
  Camera, 
  Upload, 
  History, 
  FileText, 
  CheckCircle2, 
  AlertCircle, 
  AlertTriangle, 
  TrendingUp, 
  ShieldCheck, 
  Zap, 
  ChevronRight,
  Loader2,
  X,
  Maximize2,
  ArrowRight,
  Sparkles,
  Search,
  ChevronDown,
  Hash,
  Copy,
  Check
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { auditDocument, getHSCodeDescriptions, searchHSCodesWithAI } from '../services/gemini';
import { useLanguage } from '../contexts/LanguageContext';
import { AuditReport } from '../types';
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

const AuditorTool: React.FC = () => {
  const { t, language, isRtl } = useLanguage();
  const [isScanning, setIsScanning] = useState(false);
  const [scanStep, setScanStep] = useState(0);
  const [report, setReport] = useState<AuditReport | null>(null);
  const [history, setHistory] = useState<any[]>([]);
  const [showHistory, setShowHistory] = useState(false);
  const [cameraActive, setCameraActive] = useState(false);
  const [capturedImage, setCapturedImage] = useState<string | null>(null);
  
  // HS Code Search State
  const [hsSearchQuery, setHsSearchQuery] = useState('');
  const [hsSuggestions, setHsSuggestions] = useState<typeof COMMON_HS_CODES>([]);
  const [selectedHSCode, setSelectedHSCode] = useState<typeof COMMON_HS_CODES[0] | null>(null);
  const [isFetchingDescriptions, setIsFetchingDescriptions] = useState(false);
  const [suggestedDescriptions, setSuggestedDescriptions] = useState<{ en: string, ar: string }[]>([]);
  const [isSearchingHS, setIsSearchingHS] = useState(false);
  const [isFetchingHSSuggestions, setIsFetchingHSSuggestions] = useState(false);
  const hsSearchRef = useRef<HTMLDivElement>(null);
  const searchTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  const [isManualHS, setIsManualHS] = useState(false);
  const [manualHSCode, setManualHSCode] = useState('');
  const [manualHSDescription, setManualHSDescription] = useState('');

  const handleManualAdd = () => {
    if (!manualHSCode || !manualHSDescription) {
      toast.error(language === 'ar' ? 'يرجى إدخال الرمز والوصف' : 'Please enter code and description');
      return;
    }
    const newItem = {
      code: manualHSCode,
      description: { ar: manualHSDescription, en: manualHSDescription }
    };
    setSelectedHSCode(newItem);
    setIsManualHS(false);
    setHsSearchQuery(manualHSCode);
    toast.success(language === 'ar' ? 'تمت إضافة الرمز يدوياً' : 'Code added manually');
  };

  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const scanSteps = [
    t('auditorOCR'),
    t('auditorFinancialCheck'),
    t('auditorWeightCheck'),
    t('auditorHSCheck'),
    t('auditorComplianceCheck'),
    t('auditorFinalizing')
  ];

  useEffect(() => {
    if (cameraActive && videoRef.current) {
      navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } })
        .then(stream => {
          if (videoRef.current) videoRef.current.srcObject = stream;
        })
        .catch(err => {
          console.error("Camera error:", err);
          toast.error(language === 'ar' ? 'فشل في تشغيل الكاميرا' : 'Failed to start camera');
          setCameraActive(false);
        });
    }
    return () => {
      if (videoRef.current?.srcObject) {
        (videoRef.current.srcObject as MediaStream).getTracks().forEach(track => track.stop());
      }
    };
  }, [cameraActive]);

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
    
    if (searchTimeoutRef.current) {
      clearTimeout(searchTimeoutRef.current);
    }

    if (query.length > 0) {
      setIsFetchingHSSuggestions(true);
      searchTimeoutRef.current = setTimeout(async () => {
        const filtered = COMMON_HS_CODES.filter(item => 
          item.code.includes(query) || 
          item.description.en.toLowerCase().includes(query.toLowerCase()) ||
          item.description.ar.includes(query)
        );
        
        if (filtered.length === 0 && query.length > 2) {
          try {
            const aiSuggestions = await searchHSCodesWithAI(query);
            setHsSuggestions(aiSuggestions);
          } catch (error) {
            console.error("AI HS Search error:", error);
            setHsSuggestions([]);
          }
        } else {
          setHsSuggestions(filtered);
        }
        setIsFetchingHSSuggestions(false);
      }, 500);
    } else {
      setHsSuggestions([]);
      setIsFetchingHSSuggestions(false);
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

  const handleCapture = () => {
    if (videoRef.current && canvasRef.current) {
      const context = canvasRef.current.getContext('2d');
      if (context) {
        canvasRef.current.width = videoRef.current.videoWidth;
        canvasRef.current.height = videoRef.current.videoHeight;
        context.drawImage(videoRef.current, 0, 0);
        const dataUrl = canvasRef.current.toDataURL('image/jpeg');
        setCapturedImage(dataUrl);
        setCameraActive(false);
        startAudit(dataUrl);
      }
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        const dataUrl = event.target?.result as string;
        setCapturedImage(dataUrl);
        startAudit(dataUrl);
      };
      reader.readAsDataURL(file);
    }
  };

  const startAudit = async (imageData: string) => {
    setIsScanning(true);
    setScanStep(0);
    setReport(null);

    // Simulate steps progress
    const stepInterval = setInterval(() => {
      setScanStep(prev => {
        if (prev < scanSteps.length - 1) return prev + 1;
        clearInterval(stepInterval);
        return prev;
      });
    }, 2000);

    try {
      const base64Data = imageData.split(',')[1];
      const result = await auditDocument(base64Data, 'image/jpeg');
      setReport(result);
      setHistory(prev => [{ ...result, date: new Date(), id: Date.now() }, ...prev]);
    } catch (error) {
      console.error("Audit error:", error);
      toast.error(language === 'ar' ? 'فشل في تدقيق المستند' : 'Failed to audit document');
    } finally {
      setIsScanning(false);
      clearInterval(stepInterval);
    }
  };

  return (
    <div className="max-w-6xl mx-auto space-y-8 pb-20">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 bg-white p-8 rounded-[2.5rem] border border-zinc-100 shadow-sm">
        <div className="flex items-center gap-6">
          <div className="w-16 h-16 bg-gradient-to-br from-brand to-brand-gold rounded-2xl flex items-center justify-center text-white shadow-lg">
            <ShieldCheck className="w-9 h-9" />
          </div>
          <div>
            <h1 className="text-3xl font-black font-display text-zinc-900 tracking-tight">{t('auditorTitle')}</h1>
            <p className="text-zinc-500 font-medium">{t('auditorDesc')}</p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <button 
            onClick={() => setShowHistory(!showHistory)}
            className="flex items-center gap-2 px-6 py-3 bg-zinc-50 hover:bg-zinc-100 text-zinc-600 rounded-2xl font-bold transition-all border border-zinc-200"
          >
            <History className="w-5 h-5" />
            {t('auditorHistory')}
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Main Action Area */}
        <div className="lg:col-span-8 space-y-8">
          {!capturedImage && !cameraActive && (
            <div className="bg-white p-12 rounded-[3rem] border-2 border-dashed border-zinc-200 flex flex-col items-center justify-center text-center space-y-8 hover:border-brand hover:bg-brand/5 transition-all group">
              <div className="w-24 h-24 bg-zinc-50 rounded-[2rem] flex items-center justify-center text-zinc-300 group-hover:bg-brand/10 group-hover:text-brand transition-all">
                <Upload className="w-12 h-12" />
              </div>
              <div className="space-y-2">
                <h3 className="text-2xl font-black text-zinc-900 tracking-tight">{t('auditorDropzone')}</h3>
                <p className="text-zinc-400 font-medium uppercase text-[10px] tracking-widest">PDF, PNG, JPG (MAX 10MB)</p>
              </div>
              <div className="flex flex-wrap justify-center gap-4">
                <button 
                  onClick={() => fileInputRef.current?.click()}
                  className="px-8 py-4 bg-brand text-white rounded-2xl font-black shadow-xl shadow-brand/20 hover:scale-105 transition-all flex items-center gap-3"
                >
                  <Upload className="w-5 h-5" />
                  {t('auditorAnalyze')}
                </button>
                <button 
                  onClick={() => setCameraActive(true)}
                  className="px-8 py-4 bg-zinc-900 text-white rounded-2xl font-black shadow-xl shadow-zinc-900/20 hover:scale-105 transition-all flex items-center gap-3"
                >
                  <Camera className="w-5 h-5" />
                  {t('auditorCamera')}
                </button>
              </div>
              <input 
                type="file" 
                ref={fileInputRef} 
                onChange={handleFileUpload} 
                className="hidden" 
                accept="image/*,application/pdf" 
              />
            </div>
          )}

          {cameraActive && (
            <div className="relative bg-black rounded-[3rem] overflow-hidden aspect-video shadow-2xl">
              <video ref={videoRef} autoPlay playsInline className="w-full h-full object-cover" />
              <div className="absolute inset-0 border-[40px] border-black/40 pointer-events-none">
                <div className="w-full h-full border-2 border-white/50 border-dashed rounded-2xl" />
              </div>
              <div className="absolute bottom-10 left-0 right-0 flex justify-center gap-6">
                <button 
                  onClick={() => setCameraActive(false)}
                  className="w-16 h-16 bg-white/10 backdrop-blur-md text-white rounded-full flex items-center justify-center hover:bg-white/20 transition-all"
                >
                  <X className="w-8 h-8" />
                </button>
                <button 
                  onClick={handleCapture}
                  className="w-20 h-20 bg-white rounded-full flex items-center justify-center shadow-2xl hover:scale-110 transition-all border-8 border-white/20"
                >
                  <div className="w-12 h-12 bg-brand rounded-full" />
                </button>
              </div>
              <canvas ref={canvasRef} className="hidden" />
            </div>
          )}

          {isScanning && (
            <div className="bg-white p-12 rounded-[3rem] border border-zinc-100 shadow-xl space-y-10 relative overflow-hidden">
              <div className="absolute top-0 left-0 w-full h-1 bg-zinc-50">
                <motion.div 
                  className="h-full bg-brand"
                  initial={{ width: 0 }}
                  animate={{ width: `${(scanStep + 1) / scanSteps.length * 100}%` }}
                />
              </div>
              
              <div className="flex flex-col items-center text-center space-y-6">
                <div className="relative">
                  <div className="w-24 h-24 bg-brand/10 rounded-[2rem] flex items-center justify-center text-brand animate-pulse">
                    <Zap className="w-12 h-12" />
                  </div>
                  <div className="absolute -top-2 -right-2 w-8 h-8 bg-brand text-white rounded-xl flex items-center justify-center shadow-lg animate-bounce">
                    <Sparkles className="w-4 h-4" />
                  </div>
                </div>
                <div className="space-y-2">
                  <h3 className="text-3xl font-black text-zinc-900 tracking-tight">{scanSteps[scanStep]}</h3>
                  <p className="text-zinc-400 font-bold uppercase text-[10px] tracking-widest">{t('auditorAnalyzing')}</p>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {scanSteps.map((step, idx) => (
                  <div key={idx} className={`flex items-center gap-4 p-4 rounded-2xl border transition-all ${idx <= scanStep ? 'bg-emerald-50 border-emerald-100 text-emerald-700' : 'bg-zinc-50 border-zinc-100 text-zinc-400'}`}>
                    <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${idx < scanStep ? 'bg-emerald-500 text-white' : idx === scanStep ? 'bg-brand text-white animate-spin' : 'bg-zinc-200 text-zinc-400'}`}>
                      {idx < scanStep ? <CheckCircle2 className="w-5 h-5" /> : idx === scanStep ? <Loader2 className="w-5 h-5" /> : <div className="w-2 h-2 bg-current rounded-full" />}
                    </div>
                    <span className="text-sm font-bold">{step}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {report && !isScanning && (
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="space-y-8"
            >
              {/* Summary Cards */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="bg-white p-8 rounded-[2.5rem] border border-zinc-100 shadow-sm relative overflow-hidden group">
                  <div className="absolute top-0 right-0 w-32 h-32 bg-emerald-50 rounded-full -mr-16 -mt-16 blur-2xl opacity-50" />
                  <div className="relative z-10 flex items-center justify-between">
                    <div>
                      <p className="text-[10px] font-black text-zinc-400 uppercase tracking-widest mb-2">{t('auditorScore')}</p>
                      <h4 className="text-5xl font-black font-display text-zinc-900 tracking-tighter">{report.readinessScore}%</h4>
                    </div>
                    <div className="w-16 h-16 bg-emerald-50 rounded-2xl flex items-center justify-center text-emerald-600 shadow-inner">
                      <TrendingUp className="w-8 h-8" />
                    </div>
                  </div>
                  <div className="mt-6 w-full bg-zinc-50 h-2 rounded-full overflow-hidden">
                    <motion.div 
                      className="h-full bg-emerald-500"
                      initial={{ width: 0 }}
                      animate={{ width: `${report.readinessScore}%` }}
                      transition={{ duration: 1, ease: "easeOut" }}
                    />
                  </div>
                </div>

                <div className="bg-white p-8 rounded-[2.5rem] border border-zinc-100 shadow-sm relative overflow-hidden group">
                  <div className={`absolute top-0 right-0 w-32 h-32 rounded-full -mr-16 -mt-16 blur-2xl opacity-50 ${report.complianceLevel === 'HIGH' ? 'bg-emerald-50' : report.complianceLevel === 'MEDIUM' ? 'bg-amber-50' : 'bg-red-50'}`} />
                  <div className="relative z-10 flex items-center justify-between">
                    <div>
                      <p className="text-[10px] font-black text-zinc-400 uppercase tracking-widest mb-2">{t('auditorCompliance')}</p>
                      <h4 className={`text-3xl font-black font-display tracking-tight ${report.complianceLevel === 'HIGH' ? 'text-emerald-600' : report.complianceLevel === 'MEDIUM' ? 'text-amber-600' : 'text-red-600'}`}>
                        {report.complianceLevel}
                      </h4>
                    </div>
                    <div className={`w-16 h-16 rounded-2xl flex items-center justify-center shadow-inner ${report.complianceLevel === 'HIGH' ? 'bg-emerald-50 text-emerald-600' : report.complianceLevel === 'MEDIUM' ? 'bg-amber-50 text-amber-600' : 'bg-red-50 text-red-600'}`}>
                      <ShieldCheck className="w-8 h-8" />
                    </div>
                  </div>
                </div>
              </div>

              {/* AI Summary */}
              {report.summary && (
                <div className="bg-white p-8 rounded-[2.5rem] border border-zinc-100 shadow-sm relative overflow-hidden group">
                  <div className="absolute top-0 left-0 w-2 h-full bg-brand" />
                  <div className="flex items-center gap-4 mb-4">
                    <div className="w-10 h-10 bg-brand/10 text-brand rounded-xl flex items-center justify-center">
                      <Sparkles className="w-6 h-6" />
                    </div>
                    <h3 className="text-xl font-black text-zinc-900 tracking-tight">{t('auditorSummary')}</h3>
                  </div>
                  <p className="text-zinc-600 leading-relaxed font-medium">
                    {report.summary[language]}
                  </p>
                </div>
              )}

              {/* Detailed Findings */}
              <div className="bg-white rounded-[3rem] border border-zinc-100 shadow-sm overflow-hidden">
                <div className="p-8 border-b border-zinc-50 flex items-center justify-between bg-zinc-50/30">
                  <h3 className="text-xl font-black text-zinc-900 tracking-tight">{t('auditorReport')}</h3>
                  <button 
                    onClick={() => setReport(null)}
                    className="p-2 hover:bg-white rounded-xl text-zinc-400 transition-all"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>

                <div className="p-8 space-y-10">
                  {/* Inconsistencies */}
                  <div className="space-y-4">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 bg-red-50 text-red-500 rounded-lg flex items-center justify-center">
                        <AlertCircle className="w-5 h-5" />
                      </div>
                      <h5 className="text-sm font-black text-zinc-900 uppercase tracking-widest">{t('auditorInconsistencies')}</h5>
                    </div>
                    <div className="grid grid-cols-1 gap-3">
                      {report.inconsistencies.map((item, idx) => (
                        <div key={idx} className="p-4 bg-red-50/50 border border-red-100 rounded-2xl text-sm font-medium text-red-800 flex items-start gap-3">
                          <div className="w-1.5 h-1.5 bg-red-400 rounded-full mt-1.5 flex-shrink-0" />
                          {item[language]}
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Missing Data */}
                  <div className="space-y-4">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 bg-amber-50 text-amber-500 rounded-lg flex items-center justify-center">
                        <AlertTriangle className="w-5 h-5" />
                      </div>
                      <h5 className="text-sm font-black text-zinc-900 uppercase tracking-widest">{t('auditorMissing')}</h5>
                    </div>
                    <div className="grid grid-cols-1 gap-3">
                      {report.missingData.map((item, idx) => (
                        <div key={idx} className="p-4 bg-amber-50/50 border border-amber-100 rounded-2xl text-sm font-medium text-amber-800 flex items-start gap-3">
                          <div className="w-1.5 h-1.5 bg-amber-400 rounded-full mt-1.5 flex-shrink-0" />
                          {item[language]}
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Recommendations */}
                  <div className="space-y-4">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 bg-brand/10 text-brand rounded-lg flex items-center justify-center">
                        <Zap className="w-5 h-5" />
                      </div>
                      <h5 className="text-sm font-black text-zinc-900 uppercase tracking-widest">{t('auditorRecommendations')}</h5>
                    </div>
                    <div className="grid grid-cols-1 gap-3">
                      {report.recommendations.map((item, idx) => (
                        <div key={idx} className="p-4 bg-zinc-50 border border-zinc-100 rounded-2xl text-sm font-medium text-zinc-800 flex items-start gap-3 group hover:border-brand transition-all">
                          <div className="w-1.5 h-1.5 bg-brand rounded-full mt-1.5 flex-shrink-0" />
                          {item[language]}
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Savings & Efficiency */}
                  <div className="pt-6 border-t border-zinc-100">
                    <div className="flex items-center gap-3 mb-6">
                      <div className="w-10 h-10 bg-emerald-50 text-emerald-600 rounded-xl flex items-center justify-center">
                        <TrendingUp className="w-6 h-6" />
                      </div>
                      <h5 className="text-lg font-black text-zinc-900 tracking-tight">{t('auditorSavings')}</h5>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div className="p-6 bg-emerald-50/50 border border-emerald-100 rounded-[2rem] space-y-3">
                        <p className="text-[10px] font-black text-emerald-600 uppercase tracking-widest">{t('auditorFinancial')}</p>
                        <p className="text-sm font-bold text-emerald-900">{report.savingsAndEfficiency.financial[language]}</p>
                      </div>
                      <div className="p-6 bg-blue-50/50 border border-blue-100 rounded-[2rem] space-y-3">
                        <p className="text-[10px] font-black text-blue-600 uppercase tracking-widest">{t('auditorOperational')}</p>
                        <p className="text-sm font-bold text-blue-900">{report.savingsAndEfficiency.operational[language]}</p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          )}
        </div>

        {/* Sidebar / History */}
        <div className="lg:col-span-4 space-y-8">
          <div className="bg-zinc-900 text-white p-8 rounded-[2.5rem] shadow-2xl relative overflow-hidden group">
            <div className="absolute top-0 right-0 w-32 h-32 bg-brand/10 rounded-full -mr-16 -mt-16 blur-2xl" />
            <div className="relative z-10 space-y-6">
              <div className="w-12 h-12 bg-white/10 rounded-2xl flex items-center justify-center text-brand">
                <Zap className="w-7 h-7" />
              </div>
              <div className="space-y-2">
                <h4 className="text-xl font-black font-display tracking-tight">AI Pre-Audit</h4>
                <p className="text-zinc-400 text-sm leading-relaxed">
                  {language === 'ar' 
                    ? 'اكتشف الأخطاء قبل تقديم المستندات رسمياً لتجنب الغرامات والتأخير.' 
                    : 'Catch errors before official submission to avoid fines and delays.'}
                </p>
              </div>
              <div className="pt-4 flex items-center justify-between border-t border-white/10">
                <div className="text-center">
                  <p className="text-2xl font-black text-brand">99%</p>
                  <p className="text-[8px] font-bold text-zinc-500 uppercase tracking-widest">Accuracy</p>
                </div>
                <div className="text-center">
                  <p className="text-2xl font-black text-emerald-400">40%</p>
                  <p className="text-[8px] font-bold text-zinc-500 uppercase tracking-widest">Faster</p>
                </div>
                <div className="text-center">
                  <p className="text-2xl font-black text-blue-400">0</p>
                  <p className="text-[8px] font-bold text-zinc-500 uppercase tracking-widest">Fines</p>
                </div>
              </div>
            </div>
          </div>

          <div className="bg-white p-8 rounded-[2.5rem] border border-zinc-100 shadow-sm space-y-6">
            <div className="flex items-center justify-between">
              <h4 className="text-sm font-black text-zinc-900 uppercase tracking-widest flex items-center gap-3">
                <Hash className="w-4 h-4 text-brand" />
                {language === 'ar' ? 'البحث عن رمز منسق (HS Code)' : 'HS Code Lookup'}
              </h4>
              <button 
                onClick={() => setIsManualHS(!isManualHS)}
                className="text-[10px] font-black text-brand uppercase tracking-widest hover:underline"
              >
                {isManualHS ? (language === 'ar' ? 'العودة للبحث' : 'Back to Search') : t('hsCodeManualInput')}
              </button>
            </div>
            
            <div className="space-y-4 relative" ref={hsSearchRef}>
              {!isManualHS ? (
                <>
                  <div className="relative">
                    <input
                      type="text"
                      value={hsSearchQuery}
                      onChange={(e) => handleHSSearch(e.target.value)}
                      onFocus={() => setIsSearchingHS(true)}
                      placeholder={language === 'ar' ? 'أدخل الرمز أو الوصف...' : 'Enter code or description...'}
                      className="w-full text-sm px-4 py-3 bg-zinc-50 border border-zinc-100 rounded-xl focus:outline-none focus:border-brand focus:ring-4 focus:ring-brand/5 transition-all"
                    />
                    <div className="absolute inset-y-0 right-4 flex items-center pointer-events-none">
                      <Search className="w-4 h-4 text-zinc-400" />
                    </div>
                  </div>

                  <AnimatePresence>
                    {isSearchingHS && (isFetchingHSSuggestions || hsSuggestions.length > 0) && (
                      <motion.div 
                        initial={{ opacity: 0, y: -10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -10 }}
                        className="absolute z-50 w-full mt-2 bg-white border border-zinc-100 rounded-2xl shadow-2xl max-h-60 overflow-y-auto custom-scrollbar p-2"
                      >
                        {isFetchingHSSuggestions ? (
                          <div className="flex items-center justify-center py-8">
                            <Loader2 className="w-6 h-6 animate-spin text-brand" />
                          </div>
                        ) : (
                          hsSuggestions.map((item, idx) => (
                            <button
                              key={idx}
                              onClick={() => selectHSSuggestion(item)}
                              className={`w-full text-start px-4 py-3 text-xs hover:bg-zinc-50 rounded-xl flex flex-col gap-1 transition-colors group/item ${selectedHSCode?.code === item.code ? 'bg-brand/5 border border-brand/20' : ''}`}
                            >
                              <span className={`font-mono font-black group-hover/item:scale-105 transition-transform origin-right ${selectedHSCode?.code === item.code ? 'text-brand' : 'text-zinc-700 group-hover/item:text-brand'}`}>{item.code}</span>
                              <span className={`font-medium truncate ${selectedHSCode?.code === item.code ? 'text-brand/80' : 'text-zinc-500'}`}>{item.description[language]}</span>
                            </button>
                          ))
                        )}
                      </motion.div>
                    )}
                  </AnimatePresence>
                </>
              ) : (
                <motion.div 
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="space-y-4 p-4 bg-zinc-50 rounded-2xl border border-zinc-100"
                >
                  <div className="space-y-1">
                    <label className="text-[10px] font-black text-zinc-400 uppercase tracking-widest">{t('hsCodeManualCode')}</label>
                    <div className="flex gap-2">
                      <input
                        type="text"
                        value={manualHSCode}
                        onChange={(e) => {
                          setManualHSCode(e.target.value);
                          setSuggestedDescriptions([]);
                        }}
                        placeholder="e.g. 7113.19.00"
                        className="flex-1 text-sm px-4 py-2 bg-white border border-zinc-100 rounded-xl focus:outline-none focus:border-brand transition-all"
                      />
                      <button
                        onClick={() => fetchDescriptionsForCode(manualHSCode)}
                        disabled={!manualHSCode || isFetchingDescriptions}
                        className="p-2 bg-brand/10 text-brand rounded-xl hover:bg-brand hover:text-white transition-all disabled:opacity-50"
                        title={language === 'ar' ? 'توليد أوصاف' : 'Fetch Suggestions'}
                      >
                        {isFetchingDescriptions ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
                      </button>
                    </div>
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] font-black text-zinc-400 uppercase tracking-widest">{t('hsCodeManualDescription')}</label>
                    <textarea
                      value={manualHSDescription}
                      onChange={(e) => setManualHSDescription(e.target.value)}
                      placeholder={language === 'ar' ? 'أدخل وصف المنتج...' : 'Enter product description...'}
                      rows={2}
                      className="w-full text-sm px-4 py-2 bg-white border border-zinc-100 rounded-xl focus:outline-none focus:border-brand transition-all resize-none"
                    />
                  </div>

                  {suggestedDescriptions.length > 0 && (
                    <div className="space-y-2 max-h-32 overflow-y-auto custom-scrollbar pr-1">
                      {suggestedDescriptions.map((desc, idx) => (
                        <button
                          key={idx}
                          onClick={() => {
                            setManualHSDescription(desc[language]);
                            toast.success(language === 'ar' ? 'تم تطبيق الوصف' : 'Description applied');
                          }}
                          className="w-full text-start p-2 bg-white rounded-lg border border-zinc-100 text-[10px] text-zinc-600 font-medium hover:border-brand transition-all"
                        >
                          {desc[language]}
                        </button>
                      ))}
                    </div>
                  )}
                  <button 
                    onClick={handleManualAdd}
                    className="w-full py-3 bg-brand text-white rounded-xl text-xs font-black shadow-lg shadow-brand/20 hover:scale-[1.02] active:scale-[0.98] transition-all"
                  >
                    {t('hsCodeManualAdd')}
                  </button>
                </motion.div>
              )}

              {selectedHSCode && (
                <div className="p-4 bg-brand/5 border border-brand/10 rounded-2xl space-y-4">
                  <div>
                    <p className="text-[10px] font-black text-brand uppercase tracking-widest mb-1">{language === 'ar' ? 'الرمز المنسق المحدد' : 'Selected HS Code'}</p>
                    <p className="font-mono font-black text-lg text-zinc-900">{selectedHSCode.code}</p>
                    <p className="text-sm font-medium text-zinc-600 mt-1">{selectedHSCode.description[language]}</p>
                  </div>
                  
                  <button 
                    onClick={() => fetchDescriptionsForCode(selectedHSCode.code)}
                    disabled={isFetchingDescriptions}
                    className="w-full py-2.5 bg-white border border-zinc-200 text-zinc-700 rounded-xl text-xs font-bold hover:bg-zinc-50 hover:border-zinc-300 transition-all flex items-center justify-center gap-2"
                  >
                    {isFetchingDescriptions ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      <Sparkles className="w-4 h-4 text-brand" />
                    )}
                    {language === 'ar' ? 'توليد أوصاف ذكية' : 'Generate Smart Descriptions'}
                  </button>

                  {suggestedDescriptions.length > 0 && (
                    <div className="space-y-3 mt-4 pt-4 border-t border-brand/10">
                      <p className="text-[10px] font-black text-zinc-400 uppercase tracking-widest">{language === 'ar' ? 'الأوصاف المقترحة' : 'Suggested Descriptions'}</p>
                      <div className="space-y-2 max-h-48 overflow-y-auto custom-scrollbar pr-1">
                        {suggestedDescriptions.map((desc, idx) => (
                          <div key={idx} className="group/desc p-3 bg-white rounded-xl border border-zinc-100 text-xs text-zinc-700 font-medium relative hover:border-brand/30 transition-all">
                            <p className="pr-16 leading-relaxed">{desc[language]}</p>
                            <div className="absolute top-2 right-2 flex gap-1 opacity-0 group-hover/desc:opacity-100 transition-opacity">
                              <button 
                                onClick={() => {
                                  navigator.clipboard.writeText(desc[language]);
                                  toast.success(language === 'ar' ? 'تم النسخ' : 'Copied to clipboard');
                                }}
                                className="p-1.5 bg-zinc-50 hover:bg-zinc-100 text-zinc-400 hover:text-brand rounded-lg transition-all"
                                title={language === 'ar' ? 'نسخ' : 'Copy'}
                              >
                                <Copy className="w-3 h-3" />
                              </button>
                              <button 
                                onClick={() => {
                                  if (selectedHSCode) {
                                    setSelectedHSCode({
                                      ...selectedHSCode,
                                      description: {
                                        ...selectedHSCode.description,
                                        [language]: desc[language]
                                      }
                                    });
                                    toast.success(language === 'ar' ? 'تم تطبيق الوصف' : 'Description applied');
                                  }
                                }}
                                className="p-1.5 bg-brand/10 hover:bg-brand text-brand hover:text-white rounded-lg transition-all"
                                title={language === 'ar' ? 'تطبيق' : 'Apply'}
                              >
                                <Check className="w-3 h-3" />
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>

          <div className="bg-white p-8 rounded-[2.5rem] border border-zinc-100 shadow-sm space-y-6">
            <h4 className="text-sm font-black text-zinc-900 uppercase tracking-widest flex items-center gap-3">
              <History className="w-4 h-4 text-brand" />
              {t('auditorHistory')}
            </h4>
            <div className="space-y-4">
              {history.length > 0 ? history.map((item, idx) => (
                <button 
                  key={idx}
                  onClick={() => setReport(item)}
                  className="w-full flex items-center gap-4 p-4 rounded-2xl hover:bg-zinc-50 transition-all border border-transparent hover:border-zinc-100 group"
                >
                  <div className={`w-10 h-10 rounded-xl flex items-center justify-center shadow-sm ${item.complianceLevel === 'HIGH' ? 'bg-emerald-50 text-emerald-500' : 'bg-amber-50 text-amber-500'}`}>
                    <FileText className="w-5 h-5" />
                  </div>
                  <div className="flex-1 text-start">
                    <p className="text-xs font-black text-zinc-900 truncate">{language === 'ar' ? 'تقرير تدقيق' : 'Audit Report'} #{item.id.toString().slice(-4)}</p>
                    <p className="text-[10px] text-zinc-400 font-medium">{item.date.toLocaleDateString()}</p>
                  </div>
                  <ChevronRight className={`w-4 h-4 text-zinc-300 group-hover:text-brand transition-all ${isRtl ? 'rotate-180' : ''}`} />
                </button>
              )) : (
                <div className="text-center py-10 space-y-4">
                  <div className="w-16 h-16 bg-zinc-50 rounded-full flex items-center justify-center text-zinc-200 mx-auto">
                    <History className="w-8 h-8" />
                  </div>
                  <p className="text-xs text-zinc-400 font-medium">{language === 'ar' ? 'لا يوجد سجل تدقيق بعد' : 'No audit history yet'}</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AuditorTool;
