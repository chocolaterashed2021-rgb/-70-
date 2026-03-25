import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  ShieldCheck, 
  Upload, 
  FileText, 
  AlertTriangle, 
  CheckCircle2, 
  XCircle, 
  TrendingDown, 
  TrendingUp, 
  Scale, 
  Coins, 
  ChevronRight, 
  Loader2,
  Save,
  History,
  Info,
  ArrowRight,
  Search,
  Hash,
  Activity,
  UserCheck,
  Zap,
  Globe,
  Brain
} from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';
import { toast } from 'sonner';
import { auditDocument } from '../services/gemini';

import { db, handleFirestoreError, OperationType } from '../firebase';
import { collection, addDoc, serverTimestamp, getDoc, doc } from 'firebase/firestore';
import { Audit } from '../types';

interface GICSData {
  description: string;
  hsCode: string;
  netWeight: string;
  grossWeight: string;
  declaredValue: string;
  currency: string;
  purity: string;
  makingCharges: string;
}

interface GICSReport {
  riskScore: number;
  trustScore: number;
  riskLevel: 'HIGH' | 'MEDIUM' | 'LOW';
  observations: { ar: string; en: string }[];
  msveResults: {
    supplier: { status: 'pass' | 'fail' | 'warning'; details: { ar: string; en: string } };
    price: { status: 'pass' | 'fail' | 'warning'; details: { ar: string; en: string } };
    pattern: { status: 'pass' | 'fail' | 'warning'; details: { ar: string; en: string } };
    market: { status: 'pass' | 'fail' | 'warning'; details: { ar: string; en: string } };
    network: { status: 'pass' | 'fail' | 'warning'; details: { ar: string; en: string } };
  };
  financials: {
    declaredValue: number;
    estimatedValue: number;
    difference: number;
    deviation: number;
  };
  behaviorAnalysis: { ar: string; en: string };
  correctiveActions: { ar: string; en: string }[];
  expertRecommendation: { ar: string; en: string };
  executiveSummaryText?: string;
}

interface GoldIntelligenceSystemProps {
  user: any;
  auditId?: string;
}

export default function GoldIntelligenceSystem({ user, auditId }: GoldIntelligenceSystemProps) {
  const { t, language, isRtl } = useLanguage();
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [report, setReport] = useState<GICSReport | null>(null);
  const [showDeepInvestigation, setShowDeepInvestigation] = useState(false);
  const [files, setFiles] = useState<File[]>([]);
  const [data, setData] = useState<GICSData>({
    description: '',
    hsCode: '',
    netWeight: '',
    grossWeight: '',
    declaredValue: '',
    currency: 'AED',
    purity: '24',
    makingCharges: ''
  });
  const [step, setStep] = useState(1);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (auditId && user) {
      const loadAudit = async () => {
        try {
          const auditDoc = await getDoc(doc(db, 'audits', auditId));
          if (auditDoc.exists()) {
            const auditData = auditDoc.data() as Audit;
            if (auditData.goldReport) {
              setReport(auditData.goldReport);
              setStep(3);
            }
          }
        } catch (error) {
          console.error('Error loading gold audit:', error);
        }
      };
      loadAudit();
    }
  }, [auditId, user]);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      const newFiles = Array.from(e.target.files);
      setFiles(prev => [...prev, ...newFiles]);
      toast.success(language === 'ar' ? 'تم رفع المستندات بنجاح' : 'Documents uploaded successfully');
      
      // Simulate OCR extraction
      setTimeout(() => {
        setData(prev => ({
          ...prev,
          description: language === 'ar' ? 'مجوهرات ذهبية عيار 21' : '21K Gold Jewelry',
          hsCode: '7113.19.00',
          netWeight: '500',
          grossWeight: '520',
          declaredValue: '120000',
          makingCharges: '50'
        }));
        toast.info(language === 'ar' ? 'تم استخراج البيانات تلقائياً' : 'Data extracted automatically');
      }, 1500);
    }
  };

  const runAnalysis = async () => {
    if (!data.declaredValue || !data.netWeight) {
      toast.error(language === 'ar' ? 'يرجى إكمال البيانات الأساسية' : 'Please complete basic data');
      return;
    }

    setIsAnalyzing(true);
    setStep(2);

    try {
      // Simulate deep analysis
      await new Promise(resolve => setTimeout(resolve, 3000));

      const mockReport: GICSReport = {
        riskScore: 75,
        trustScore: 45,
        riskLevel: 'HIGH',
        observations: [
          { ar: 'قيمة أقل من السعر السوقي بنسبة 15%', en: 'Value 15% lower than market price' },
          { ar: 'مصنعية غير منطقية مقارنة بنوع المنتج', en: 'Illogical making charges compared to product type' },
          { ar: 'اختلاف طفيف في الوزن بين المستندات', en: 'Slight weight discrepancy between documents' }
        ],
        msveResults: {
          supplier: { 
            status: 'warning', 
            details: { ar: 'مورد جديد + شحنة عالية القيمة', en: 'New supplier + high value shipment' } 
          },
          price: { 
            status: 'fail', 
            details: { ar: 'المصنعية لا تتوافق مع بلد المنشأ', en: 'Making charges inconsistent with origin country' } 
          },
          pattern: { 
            status: 'warning', 
            details: { ar: 'اشتباه في تجزئة الشحنات للتهرب', en: 'Suspicion of shipment fragmentation for evasion' } 
          },
          market: { 
            status: 'pass', 
            details: { ar: 'الوصف يتوافق مع الأنماط التجارية', en: 'Description matches trade patterns' } 
          },
          network: { 
            status: 'fail', 
            details: { ar: 'ارتباط بشبكة تجارية مشبوهة', en: 'Linked to a suspicious trade network' } 
          }
        },
        financials: {
          declaredValue: Number(data.declaredValue),
          estimatedValue: Number(data.declaredValue) * 1.15,
          difference: Number(data.declaredValue) * 0.15,
          deviation: 15
        },
        behaviorAnalysis: {
          ar: 'تغير مفاجئ في نمط الشحنات لهذا التاجر مقارنة بآخر 6 أشهر.',
          en: 'Sudden change in shipment pattern for this trader compared to the last 6 months.'
        },
        correctiveActions: [
          { ar: 'إعادة تقييم القيمة بناءً على سعر الذهب العالمي اليوم', en: 'Re-evaluate value based on today\'s global gold price' },
          { ar: 'طلب كشف تفصيلي للمصنعية من المصنع', en: 'Request detailed making charges breakdown from manufacturer' },
          { ar: 'إحالة عينة للمختبر للتأكد من العيار', en: 'Refer sample to lab to verify purity' }
        ],
        expertRecommendation: {
          ar: 'بناءً على التحليل، يُوصى بعدم اعتماد البيانات الحالية قبل إعادة تقييم المصنعية والتأكد من صحة التصنيف الجمركي، نظرًا لوجود مؤشرات على تقليل القيمة للتهرب من الرسوم.',
          en: 'Based on the analysis, it is recommended not to approve the current data before re-evaluating the making charges and ensuring the correctness of the customs classification, given indicators of value reduction to evade duties.'
        }
      };

      setReport(mockReport);
      setStep(3);

      // Save to Firestore
      if (user) {
        try {
          const auditData: Omit<Audit, 'id'> = {
            uid: user.uid,
            type: 'gold',
            fileName: files.length > 0 ? files.map(f => f.name).join(', ') : (language === 'ar' ? 'بيانات مدخلة يدوياً' : 'Manual Entry'),
            readiness: mockReport.trustScore,
            riskScore: mockReport.riskScore,
            issues: mockReport.observations.map(o => ({ type: 'warning', message: language === 'ar' ? o.ar : o.en })),
            goldReport: mockReport,
            createdAt: serverTimestamp(),
          };

          await addDoc(collection(db, 'audits'), auditData);
        } catch (error) {
          handleFirestoreError(error, OperationType.WRITE, 'audits');
        }
      }
    } catch (error) {
      toast.error('Analysis failed');
    } finally {
      setIsAnalyzing(false);
    }
  };

  const getRiskColor = (level: string) => {
    switch (level) {
      case 'HIGH': return 'text-red-600 bg-red-50 border-red-100';
      case 'MEDIUM': return 'text-amber-600 bg-amber-50 border-amber-100';
      case 'LOW': return 'text-emerald-600 bg-emerald-50 border-emerald-100';
      default: return 'text-zinc-600 bg-zinc-50 border-zinc-100';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'pass': return <CheckCircle2 className="w-4 h-4 text-emerald-500" />;
      case 'fail': return <XCircle className="w-4 h-4 text-red-500" />;
      case 'warning': return <AlertTriangle className="w-4 h-4 text-amber-500" />;
      default: return null;
    }
  };

  const getTrustScoreLabel = (score: number) => {
    if (score >= 80) return { text: t('msveTrusted'), color: 'text-emerald-600', bg: 'bg-emerald-50' };
    if (score >= 50) return { text: t('msveNeedsReview'), color: 'text-amber-600', bg: 'bg-amber-50' };
    return { text: t('msveHighSuspicion'), color: 'text-red-600', bg: 'bg-red-50' };
  };

  return (
    <div className="max-w-6xl mx-auto p-4 lg:p-8 space-y-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="space-y-2">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 bg-amber-500 rounded-2xl flex items-center justify-center text-white shadow-lg shadow-amber-500/20">
              <Coins className="w-6 h-6" />
            </div>
            <h1 className="text-3xl font-black font-display text-zinc-900 tracking-tight">
              {t('gicsTitle')}
            </h1>
          </div>
          <p className="text-zinc-500 font-medium max-w-2xl">
            {t('gicsObjective')}
          </p>
        </div>
        
        <div className="flex items-center gap-3">
          <button className="p-3 bg-white border border-zinc-100 rounded-2xl text-zinc-400 hover:text-zinc-600 hover:border-zinc-200 transition-all">
            <History className="w-5 h-5" />
          </button>
          <button className="p-3 bg-white border border-zinc-100 rounded-2xl text-zinc-400 hover:text-zinc-600 hover:border-zinc-200 transition-all">
            <Save className="w-5 h-5" />
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left Column: Input & Analysis */}
        <div className="lg:col-span-7 space-y-8">
          {/* Step 1: Upload */}
          <section className="bg-white p-8 rounded-[3rem] border border-zinc-100 shadow-sm space-y-6">
            <div className="flex items-center gap-3 mb-2">
              <div className="w-8 h-8 bg-blue-50 rounded-xl flex items-center justify-center text-blue-600">
                <Upload className="w-4 h-4" />
              </div>
              <h3 className="font-black text-zinc-900 uppercase tracking-widest text-sm">{t('gicsSmartUpload')}</h3>
            </div>

            <div 
              onClick={() => fileInputRef.current?.click()}
              className="border-2 border-dashed border-zinc-100 rounded-[2rem] p-12 flex flex-col items-center justify-center gap-4 hover:border-blue-400 hover:bg-blue-50/30 transition-all cursor-pointer group"
            >
              <div className="w-16 h-16 bg-zinc-50 rounded-2xl flex items-center justify-center text-zinc-400 group-hover:scale-110 group-hover:text-blue-500 transition-all">
                <Upload className="w-8 h-8" />
              </div>
              <div className="text-center">
                <p className="font-bold text-zinc-900">{t('auditorDropzone')}</p>
                <p className="text-xs text-zinc-400 mt-1">{t('supportedFormats')}</p>
              </div>
              <input 
                type="file" 
                ref={fileInputRef} 
                onChange={handleFileUpload} 
                multiple 
                className="hidden" 
              />
            </div>

            {files.length > 0 && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {files.map((file, idx) => (
                  <div key={idx} className="flex items-center gap-3 p-3 bg-zinc-50 rounded-2xl border border-zinc-100">
                    <FileText className="w-4 h-4 text-zinc-400" />
                    <span className="text-xs font-bold text-zinc-600 truncate">{file.name}</span>
                  </div>
                ))}
              </div>
            )}
          </section>

          {/* Step 2: Data Entry */}
          <section className="bg-white p-8 rounded-[3rem] border border-zinc-100 shadow-sm space-y-8">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 bg-emerald-50 rounded-xl flex items-center justify-center text-emerald-600">
                <Zap className="w-4 h-4" />
              </div>
              <h3 className="font-black text-zinc-900 uppercase tracking-widest text-sm">{t('gicsManualSmartAssist')}</h3>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="md:col-span-2 space-y-2">
                <label className="text-[10px] font-black text-zinc-400 uppercase tracking-widest px-1">{t('gicsGoodsDescription')}</label>
                <div className="relative">
                  <textarea 
                    value={data.description}
                    onChange={(e) => setData({...data, description: e.target.value})}
                    className="w-full bg-zinc-50 border border-zinc-100 rounded-2xl p-4 text-sm font-medium focus:outline-none focus:border-emerald-500 transition-all resize-none"
                    rows={2}
                  />
                  <div className="absolute bottom-3 right-3">
                    <div className="px-2 py-1 bg-emerald-100 text-emerald-700 text-[8px] font-black rounded-lg uppercase">Auto-Suggest</div>
                  </div>
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-[10px] font-black text-zinc-400 uppercase tracking-widest px-1">{t('gicsHSCode')}</label>
                <div className="relative">
                  <input 
                    type="text"
                    value={data.hsCode}
                    onChange={(e) => setData({...data, hsCode: e.target.value})}
                    className="w-full bg-zinc-50 border border-zinc-100 rounded-2xl p-4 text-sm font-mono focus:outline-none focus:border-emerald-500 transition-all"
                  />
                  <Search className="absolute right-4 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-300" />
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-[10px] font-black text-zinc-400 uppercase tracking-widest px-1">{t('gicsPurity')}</label>
                <select 
                  value={data.purity}
                  onChange={(e) => setData({...data, purity: e.target.value})}
                  className="w-full bg-zinc-50 border border-zinc-100 rounded-2xl p-4 text-sm font-bold focus:outline-none focus:border-emerald-500 transition-all appearance-none"
                >
                  <option value="24">24K (999.9)</option>
                  <option value="22">22K (916)</option>
                  <option value="21">21K (875)</option>
                  <option value="18">18K (750)</option>
                </select>
              </div>

              <div className="space-y-2">
                <label className="text-[10px] font-black text-zinc-400 uppercase tracking-widest px-1">{t('gicsNetWeight')} (g)</label>
                <input 
                  type="number"
                  value={data.netWeight}
                  onChange={(e) => setData({...data, netWeight: e.target.value})}
                  className="w-full bg-zinc-50 border border-zinc-100 rounded-2xl p-4 text-sm font-bold focus:outline-none focus:border-emerald-500 transition-all"
                />
              </div>

              <div className="space-y-2">
                <label className="text-[10px] font-black text-zinc-400 uppercase tracking-widest px-1">{t('gicsGrossWeight')} (g)</label>
                <input 
                  type="number"
                  value={data.grossWeight}
                  onChange={(e) => setData({...data, grossWeight: e.target.value})}
                  className="w-full bg-zinc-50 border border-zinc-100 rounded-2xl p-4 text-sm font-bold focus:outline-none focus:border-emerald-500 transition-all"
                />
              </div>

              <div className="space-y-2">
                <label className="text-[10px] font-black text-zinc-400 uppercase tracking-widest px-1">{t('gicsDeclaredValue')}</label>
                <div className="relative">
                  <input 
                    type="number"
                    value={data.declaredValue}
                    onChange={(e) => setData({...data, declaredValue: e.target.value})}
                    className="w-full bg-zinc-50 border border-zinc-100 rounded-2xl p-4 text-sm font-bold focus:outline-none focus:border-emerald-500 transition-all"
                  />
                  <span className="absolute right-4 top-1/2 -translate-y-1/2 text-[10px] font-black text-zinc-400 uppercase tracking-widest">AED</span>
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-[10px] font-black text-zinc-400 uppercase tracking-widest px-1">{t('gicsMakingCharges')}</label>
                <div className="relative">
                  <input 
                    type="number"
                    value={data.makingCharges}
                    onChange={(e) => setData({...data, makingCharges: e.target.value})}
                    className="w-full bg-zinc-50 border border-zinc-100 rounded-2xl p-4 text-sm font-bold focus:outline-none focus:border-emerald-500 transition-all"
                  />
                  <span className="absolute right-4 top-1/2 -translate-y-1/2 text-[10px] font-black text-zinc-400 uppercase tracking-widest">AED/g</span>
                </div>
              </div>
            </div>

            <button 
              onClick={runAnalysis}
              disabled={isAnalyzing}
              className="w-full py-5 bg-zinc-900 text-white rounded-3xl font-black uppercase tracking-widest text-sm shadow-xl shadow-zinc-900/20 hover:scale-[1.02] active:scale-[0.98] transition-all flex items-center justify-center gap-3 disabled:opacity-50 disabled:scale-100"
            >
              {isAnalyzing ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" />
                  {t('auditorAnalyzing')}
                </>
              ) : (
                <>
                  <Activity className="w-5 h-5" />
                  {t('gicsAnalyze')}
                </>
              )}
            </button>
          </section>
        </div>

        {/* Right Column: Report & Results */}
        <div className="lg:col-span-5 space-y-8">
          <AnimatePresence mode="wait">
            {!report ? (
              <motion.div 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                className="h-full min-h-[400px] bg-zinc-50 rounded-[3rem] border-2 border-dashed border-zinc-200 flex flex-col items-center justify-center p-12 text-center gap-4"
              >
                <div className="w-20 h-20 bg-white rounded-3xl flex items-center justify-center text-zinc-300 shadow-sm">
                  <FileText className="w-10 h-10" />
                </div>
                <div className="space-y-2">
                  <h3 className="font-bold text-zinc-900">{t('gicsWaitingForUpload')}</h3>
                  <p className="text-sm text-zinc-400 max-w-xs mx-auto">{t('gicsWaitingForUploadDesc')}</p>
                </div>
              </motion.div>
            ) : (
              <motion.div 
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="bg-white rounded-[3rem] border border-zinc-100 shadow-xl overflow-hidden"
              >
                {/* Report Header */}
                <div className="bg-zinc-900 p-8 text-white relative overflow-hidden">
                  <div className="absolute top-0 right-0 w-64 h-64 bg-emerald-500/10 rounded-full -translate-y-1/2 translate-x-1/2 blur-3xl" />
                  <div className="relative z-10 space-y-4">
                    <div className="flex items-center justify-between">
                      <div className="px-3 py-1 bg-white/10 backdrop-blur-md rounded-lg text-[10px] font-black uppercase tracking-widest">
                        {t('gicsExpertReport')}
                      </div>
                      <div className={`px-4 py-1 rounded-full text-[10px] font-black uppercase tracking-widest border ${getRiskColor(report.riskLevel)}`}>
                        {report.riskLevel} RISK
                      </div>
                    </div>
                    <h2 className="text-xl font-black font-display leading-tight">{t('gicsReportTitle')}</h2>
                  </div>
                </div>

                <div className="p-8 space-y-8">
                  {/* Risk & Trust Scores */}
                  <div className="grid grid-cols-2 gap-4 p-6 bg-zinc-50 rounded-3xl border border-zinc-100">
                    <div className="space-y-1">
                      <p className="text-[10px] font-black text-zinc-400 uppercase tracking-widest">{t('gicsRiskScore')}</p>
                      <div className="flex items-baseline gap-1">
                        <span className="text-3xl font-black text-zinc-900">{report.riskScore}</span>
                        <span className="text-xs font-bold text-zinc-400">/100</span>
                      </div>
                      <div className="w-full h-1.5 bg-zinc-200 rounded-full overflow-hidden mt-2">
                        <motion.div 
                          initial={{ width: 0 }}
                          animate={{ width: `${report.riskScore}%` }}
                          className={`h-full ${report.riskScore > 70 ? 'bg-red-500' : report.riskScore > 40 ? 'bg-amber-500' : 'bg-emerald-500'}`}
                        />
                      </div>
                    </div>
                    <div className="space-y-1">
                      <p className="text-[10px] font-black text-zinc-400 uppercase tracking-widest">{t('msveTrustScore')}</p>
                      <div className="flex items-baseline gap-1">
                        <span className="text-3xl font-black text-zinc-900">{report.trustScore}</span>
                        <span className="text-xs font-bold text-zinc-400">/100</span>
                      </div>
                      <div className="flex items-center gap-2 mt-2">
                        <div className={`px-2 py-0.5 rounded-md text-[8px] font-black uppercase tracking-widest ${getTrustScoreLabel(report.trustScore).bg} ${getTrustScoreLabel(report.trustScore).color}`}>
                          {getTrustScoreLabel(report.trustScore).text}
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* MSVE Results */}
                  <div className="space-y-4">
                    <h4 className="text-[10px] font-black text-zinc-400 uppercase tracking-widest flex items-center gap-2">
                      <Globe className="w-3 h-3" />
                      {t('msveResults')}
                    </h4>
                    <div className="grid grid-cols-1 gap-2">
                      {[
                        { key: 'supplier', label: t('msveSupplierCheck') },
                        { key: 'price', label: t('msvePriceCheck') },
                        { key: 'pattern', label: t('msvePatternCheck') },
                        { key: 'market', label: t('msveMarketCheck') },
                        { key: 'network', label: t('msveNetworkCheck') }
                      ].map((item) => {
                        const res = report.msveResults[item.key as keyof typeof report.msveResults];
                        return (
                          <div key={item.key} className="flex items-center justify-between p-3 bg-zinc-50 rounded-2xl border border-zinc-100">
                            <div className="flex items-center gap-3">
                              {getStatusIcon(res.status)}
                              <span className="text-xs font-bold text-zinc-700">{item.label}</span>
                            </div>
                            <span className="text-[10px] text-zinc-400 font-medium">{res.details[language]}</span>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {/* Executive Summary */}
                  <div className="space-y-3">
                    <h4 className="text-[10px] font-black text-zinc-400 uppercase tracking-widest flex items-center gap-2">
                      <Info className="w-3 h-3" />
                      {t('gicsExecutiveSummary')}
                    </h4>
                    <p className="text-sm text-zinc-600 font-medium leading-relaxed">
                      {report.executiveSummaryText || t('gicsExecutiveSummaryText')}
                    </p>
                  </div>

                  {/* Observations */}
                  <div className="space-y-4">
                    <h4 className="text-[10px] font-black text-zinc-400 uppercase tracking-widest flex items-center gap-2">
                      <AlertTriangle className="w-3 h-3" />
                      {t('gicsObservations')}
                    </h4>
                    <div className="space-y-2">
                      {report.observations.map((obs, idx) => (
                        <div key={idx} className="flex items-start gap-3 p-4 bg-red-50/50 rounded-2xl border border-red-100/50">
                          <XCircle className="w-4 h-4 text-red-500 mt-0.5 flex-shrink-0" />
                          <p className="text-xs font-bold text-red-700">{obs[language]}</p>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Financial Analysis */}
                  <div className="space-y-4">
                    <h4 className="text-[10px] font-black text-zinc-400 uppercase tracking-widest flex items-center gap-2">
                      <TrendingDown className="w-3 h-3" />
                      {t('gicsFinancialAnalysis')}
                    </h4>
                    <div className="grid grid-cols-2 gap-4">
                      <div className="p-4 bg-zinc-50 rounded-2xl border border-zinc-100">
                        <p className="text-[8px] font-black text-zinc-400 uppercase tracking-widest mb-1">{t('gicsDeclaredValue')}</p>
                        <p className="text-sm font-black text-zinc-900">{report.financials.declaredValue.toLocaleString()} AED</p>
                      </div>
                      <div className="p-4 bg-zinc-50 rounded-2xl border border-zinc-100">
                        <p className="text-[8px] font-black text-zinc-400 uppercase tracking-widest mb-1">{t('gicsEstimatedValue')}</p>
                        <p className="text-sm font-black text-emerald-600">{report.financials.estimatedValue.toLocaleString()} AED</p>
                      </div>
                      <div className="p-4 bg-zinc-50 rounded-2xl border border-zinc-100">
                        <p className="text-[8px] font-black text-zinc-400 uppercase tracking-widest mb-1">{t('gicsFinancialDiff')}</p>
                        <p className="text-sm font-black text-red-600">+{report.financials.difference.toLocaleString()} AED</p>
                      </div>
                      <div className="p-4 bg-zinc-50 rounded-2xl border border-zinc-100">
                        <p className="text-[8px] font-black text-zinc-400 uppercase tracking-widest mb-1">{t('gicsDeviationPercent')}</p>
                        <p className="text-sm font-black text-red-600">{report.financials.deviation}%</p>
                      </div>
                    </div>
                  </div>

                  {/* Behavior Analysis */}
                  <div className="p-6 bg-blue-50 rounded-3xl border border-blue-100 space-y-2">
                    <h4 className="text-[10px] font-black text-blue-600 uppercase tracking-widest flex items-center gap-2">
                      <UserCheck className="w-3 h-3" />
                      {t('gicsTraderBehavior')}
                    </h4>
                    <p className="text-xs font-bold text-blue-800 leading-relaxed">
                      {report.behaviorAnalysis[language]}
                    </p>
                  </div>

                  {/* Corrective Actions */}
                  <div className="space-y-4">
                    <h4 className="text-[10px] font-black text-zinc-400 uppercase tracking-widest flex items-center gap-2">
                      <ShieldCheck className="w-3 h-3" />
                      {t('gicsCorrectiveActions')}
                    </h4>
                    <div className="space-y-2">
                      {report.correctiveActions.map((action, idx) => (
                        <div key={idx} className="flex items-center gap-3 p-3 bg-emerald-50 rounded-xl border border-emerald-100">
                          <CheckCircle2 className="w-4 h-4 text-emerald-500 flex-shrink-0" />
                          <p className="text-xs font-bold text-emerald-800">{action[language]}</p>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Expert Recommendation */}
                  <div className="p-6 bg-zinc-900 rounded-[2rem] text-white space-y-3">
                    <div className="flex items-center justify-between">
                      <h4 className="text-[10px] font-black text-emerald-400 uppercase tracking-widest flex items-center gap-2">
                        <Zap className="w-3 h-3" />
                        {t('gicsExpertRecommendation')}
                      </h4>
                      {report.riskLevel === 'HIGH' && (
                        <button 
                          onClick={() => setShowDeepInvestigation(!showDeepInvestigation)}
                          className="px-3 py-1 bg-brand text-white text-[8px] font-black uppercase tracking-widest rounded-lg hover:bg-brand-dark transition-all"
                        >
                          {t('msveDeepInvestigation')}
                        </button>
                      )}
                    </div>
                    <p className="text-xs font-medium leading-relaxed italic text-zinc-300">
                      "{report.expertRecommendation[language]}"
                    </p>
                  </div>

                  {/* Deep Investigation Section */}
                  <AnimatePresence>
                    {showDeepInvestigation && (
                      <motion.div 
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        className="overflow-hidden"
                      >
                        <div className="p-6 bg-brand/5 border border-brand/20 rounded-[2rem] space-y-6">
                          <div className="flex items-center gap-3">
                            <Brain className="w-5 h-5 text-brand" />
                            <h4 className="text-sm font-black text-brand uppercase tracking-widest">{t('msveDeepInvestigation')}</h4>
                          </div>

                          {/* Network Graph Placeholder */}
                          <div className="space-y-3">
                            <h5 className="text-[10px] font-black text-zinc-500 uppercase tracking-widest">{t('msveNetworkGraph')}</h5>
                            <div className="aspect-video bg-white rounded-2xl border border-brand/10 flex items-center justify-center relative">
                              <div className="absolute inset-0 opacity-10 bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-brand via-transparent to-transparent" />
                              <div className="flex flex-col items-center gap-2">
                                <Activity className="w-8 h-8 text-brand/30 animate-pulse" />
                                <p className="text-[10px] font-bold text-brand/40 uppercase tracking-widest">Visualizing Network...</p>
                              </div>
                            </div>
                          </div>

                          <div className="grid grid-cols-1 gap-4">
                            <div className="p-4 bg-white rounded-2xl border border-brand/10 space-y-2">
                              <h5 className="text-[10px] font-black text-zinc-500 uppercase tracking-widest">{t('msveTraderHistory')}</h5>
                              <div className="flex items-center justify-between">
                                <span className="text-xs font-bold text-zinc-700">Compliance Score</span>
                                <span className="text-xs font-black text-red-500">32%</span>
                              </div>
                              <div className="flex items-center justify-between">
                                <span className="text-xs font-bold text-zinc-700">Previous Seizures</span>
                                <span className="text-xs font-black text-red-500">2</span>
                              </div>
                            </div>

                            <div className="p-4 bg-white rounded-2xl border border-brand/10 space-y-2">
                              <h5 className="text-[10px] font-black text-zinc-500 uppercase tracking-widest">{t('msveSimilarShipments')}</h5>
                              <div className="space-y-2">
                                <div className="flex items-center justify-between p-2 bg-zinc-50 rounded-lg">
                                  <span className="text-[10px] font-bold text-zinc-600">SH-2024-001</span>
                                  <span className="text-[10px] font-black text-red-500">92% Match</span>
                                </div>
                                <div className="flex items-center justify-between p-2 bg-zinc-50 rounded-lg">
                                  <span className="text-[10px] font-bold text-zinc-600">SH-2023-982</span>
                                  <span className="text-[10px] font-black text-red-500">88% Match</span>
                                </div>
                              </div>
                            </div>
                          </div>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>

                  {/* Decision Support */}
                  <div className="pt-4 border-t border-zinc-100 space-y-4">
                    <div className="flex items-center gap-3 p-4 bg-amber-50 rounded-2xl border border-amber-100">
                      <AlertTriangle className="w-5 h-5 text-amber-600 flex-shrink-0" />
                      <p className="text-xs font-bold text-amber-800">
                        {language === 'ar' 
                          ? 'يتطلب النظام تأكيداً يدوياً نظراً لارتفاع مستوى الخطورة.' 
                          : 'System requires manual confirmation due to high risk level.'}
                      </p>
                    </div>
                    
                    <div className="grid grid-cols-2 gap-3">
                      <button className="py-4 bg-zinc-100 text-zinc-600 rounded-2xl text-xs font-black uppercase tracking-widest hover:bg-zinc-200 transition-all">
                        {t('gicsSaveAnalysis')}
                      </button>
                      <button className="py-4 bg-emerald-600 text-white rounded-2xl text-xs font-black uppercase tracking-widest shadow-lg shadow-emerald-600/20 hover:scale-[1.02] active:scale-[0.98] transition-all">
                        {t('gicsConfirmDecision')}
                      </button>
                    </div>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
