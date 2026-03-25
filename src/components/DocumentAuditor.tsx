import React, { useState, useCallback, useRef, useEffect } from 'react';
import { Upload, FileText, AlertCircle, CheckCircle2, AlertTriangle, Info, Loader2, ShieldAlert, TrendingUp, DollarSign, Scale, Hash, ListChecks, Trash2, Calendar, MessageSquare, X, Search, ChevronDown, Sparkles } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { auditDocumentOld, getHSCodeDescriptions } from '../services/gemini';
import { db, handleFirestoreError, OperationType } from '../firebase';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';
import { Audit } from '../types';
import { useLanguage } from '../contexts/LanguageContext';
import { toast } from 'sonner';

const ALLOWED_TYPES = [
  'application/pdf',
  'image/png',
  'image/jpeg',
  'text/plain'
];

// Common HS Codes for Dubai/UAE for autocomplete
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

function cn(...inputs: any[]) {
  return inputs.filter(Boolean).join(' ');
}

interface DocumentAuditorProps {
  user: any;
  onAuditComplete: (audit: Audit) => void;
  auditId?: string;
}

export default function DocumentAuditor({ user, onAuditComplete, auditId }: DocumentAuditorProps) {
  const { t, language } = useLanguage();
  const [isDragging, setIsDragging] = useState(false);
  const [analyzingFiles, setAnalyzingFiles] = useState<Record<string, { name: string, message: string, progress: number }>>({});
  const [currentAudit, setCurrentAudit] = useState<Audit | null>(null);

  useEffect(() => {
    if (auditId && user) {
      const loadAudit = async () => {
        try {
          const { getDoc, doc } = await import('firebase/firestore');
          const auditDoc = await getDoc(doc(db, 'audits', auditId));
          if (auditDoc.exists()) {
            setCurrentAudit({ id: auditDoc.id, ...auditDoc.data() } as Audit);
          }
        } catch (error) {
          console.error('Error loading audit:', error);
        }
      };
      loadAudit();
    }
  }, [auditId, user]);
  const [isSearchingHS, setIsSearchingHS] = useState(false);
  const [hsSearchQuery, setHsSearchQuery] = useState('');
  const [hsSuggestions, setHsSuggestions] = useState<typeof COMMON_HS_CODES>([]);
  const [isSuggestingDescriptions, setIsSuggestingDescriptions] = useState(false);
  const [suggestedDescriptions, setSuggestedDescriptions] = useState<{ en: string, ar: string }[]>([]);
  const [isFetchingDescriptions, setIsFetchingDescriptions] = useState(false);
  const hsSearchRef = useRef<HTMLDivElement>(null);
  const descriptionRef = useRef<HTMLDivElement>(null);

  const [uploadErrors, setUploadErrors] = useState<{ id: string, message: string }[]>([]);

  // Close HS search when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (hsSearchRef.current && !hsSearchRef.current.contains(event.target as Node)) {
        setIsSearchingHS(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Close description suggestions when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (descriptionRef.current && !descriptionRef.current.contains(event.target as Node)) {
        setIsSuggestingDescriptions(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const fetchDescriptionsForCode = async (code: string) => {
    if (!code) return;
    setIsFetchingDescriptions(true);
    try {
      const descriptions = await getHSCodeDescriptions(code);
      setSuggestedDescriptions(descriptions);
      setIsSuggestingDescriptions(true);
    } catch (error) {
      console.error('Error fetching descriptions:', error);
      toast.error(language === 'ar' ? 'فشل في جلب الأوصاف' : 'Failed to fetch descriptions');
    } finally {
      setIsFetchingDescriptions(false);
    }
  };

  const updateDescription = async (desc: string) => {
    if (currentAudit && currentAudit.id) {
      try {
        const updatedAudit = {
          ...currentAudit,
          hsCodeValidity: {
            ...currentAudit.hsCodeValidity,
            description: desc
          }
        };
        
        // Update local state first
        setCurrentAudit(updatedAudit);
        setIsSuggestingDescriptions(false);
        
        // Update Firestore
        const { doc, updateDoc } = await import('firebase/firestore');
        await updateDoc(doc(db, 'audits', currentAudit.id), {
          hsCodeValidity: updatedAudit.hsCodeValidity
        });
        
        toast.success(language === 'ar' ? 'تم تحديث الوصف' : 'Description updated successfully');
      } catch (error: any) {
        handleFirestoreError(error, OperationType.UPDATE, 'audits');
      }
    }
  };

  const handleHSSearch = (query: string) => {
    setHsSearchQuery(query);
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

  const selectHSSuggestion = async (item: typeof COMMON_HS_CODES[0]) => {
    if (currentAudit && currentAudit.id) {
      try {
        const updatedAudit = {
          ...currentAudit,
          hsCodeValidity: {
            ...currentAudit.hsCodeValidity,
            code: item.code,
            description: item.description[language],
            status: 'valid' as const
          }
        };
        
        // Update local state first
        setCurrentAudit(updatedAudit);
        setIsSearchingHS(false);
        setHsSearchQuery('');
        setHsSuggestions([]);
        
        // Update Firestore
        const { doc, updateDoc } = await import('firebase/firestore');
        await updateDoc(doc(db, 'audits', currentAudit.id), {
          hsCodeValidity: updatedAudit.hsCodeValidity
        });
        
        toast.success(language === 'ar' ? 'تم تحديث الرمز المنسق' : 'HS Code updated successfully');
      } catch (error: any) {
        handleFirestoreError(error, OperationType.UPDATE, 'audits');
      }
    }
  };

  const persona = {
    name: t('khaledName'),
    desc: t('khaledDesc'),
    icon: ShieldAlert,
    color: 'bg-amber-500'
  };

  const isAnalyzing = Object.keys(analyzingFiles).length > 0;

  const loadingSteps = [
    t('loadingStep1'),
    t('loadingStep2'),
    t('loadingStep3'),
    t('loadingStep4')
  ];

  const handleFilesUpload = async (files: FileList | File[]) => {
    if (!files || files.length === 0 || !user) return;
    
    const filesArray = Array.from(files);
    
    // Filter valid files and show toast for invalid ones
    const validFiles = filesArray.filter(file => {
      const isSupported = ALLOWED_TYPES.includes(file.type);
      if (!isSupported) {
        toast.error(`${file.name}: ${t('invalidFileType')}`, {
          duration: 4000,
          position: language === 'ar' ? 'top-left' : 'top-right'
        });
        return false;
      }
      return true;
    });

    validFiles.forEach(async (file) => {
      const fileId = Math.random().toString(36).substring(7);
      
      setAnalyzingFiles(prev => ({
        ...prev,
        [fileId]: { name: file.name, message: loadingSteps[0], progress: 10 }
      }));

      let stepIndex = 0;
      const interval = setInterval(() => {
        stepIndex++;
        const progress = Math.min(10 + (stepIndex * 20), 90);
        setAnalyzingFiles(prev => ({
          ...prev,
          [fileId]: { 
            ...prev[fileId], 
            message: loadingSteps[stepIndex % loadingSteps.length],
            progress
          }
        }));
      }, 2000);

      try {
        const reader = new FileReader();
        
        reader.onerror = () => {
          const errorMsg = language === 'ar' ? 'فشل في قراءة الملف' : 'Failed to read file';
          setUploadErrors(prev => [...prev, { 
            id: Math.random().toString(36).substring(7), 
            message: language === 'ar' 
              ? `فشل في تدقيق ${file.name}: ${errorMsg}`
              : `Failed to audit ${file.name}: ${errorMsg}`
          }]);
          clearInterval(interval);
          setAnalyzingFiles(prev => {
            const next = { ...prev };
            delete next[fileId];
            return next;
          });
        };

        reader.onload = async (e) => {
          try {
            const dataUrl = e.target?.result as string;
            const base64Data = dataUrl.split(',')[1];
            const result = await auditDocumentOld(file.name, base64Data, file.type);
            
            const auditData: Audit = {
              uid: user.uid,
              type: 'document',
              fileName: file.name,
              fileType: file.type,
              readiness: result.readiness,
              riskScore: result.riskScore,
              riskReason: result.riskReason,
              suggestion: result.suggestion,
              issues: result.issues,
              valueValidation: result.valueValidation,
              weightConsistency: result.weightConsistency,
              hsCodeValidity: result.hsCodeValidity,
              mandatoryFields: result.mandatoryFields,
              createdAt: new Date(),
            };

            // Save to Firestore
            const docRef = await addDoc(collection(db, 'audits'), {
              ...auditData,
              createdAt: serverTimestamp()
            });
            
            const completeAudit = { ...auditData, id: docRef.id };
            setCurrentAudit(completeAudit);
            onAuditComplete(completeAudit);
            
            clearInterval(interval);
            setAnalyzingFiles(prev => ({
              ...prev,
              [fileId]: { 
                ...prev[fileId], 
                message: language === 'ar' ? 'اكتمل التحليل بنجاح' : 'Analysis completed successfully', 
                progress: 100 
              }
            }));
            
            setTimeout(() => {
              setAnalyzingFiles(prev => {
                const next = { ...prev };
                delete next[fileId];
                return next;
              });
            }, 1500);
          } catch (error: any) {
            handleFirestoreError(error, OperationType.WRITE, 'audits');
            setUploadErrors(prev => [...prev, { 
              id: Math.random().toString(36).substring(7), 
              message: language === 'ar' 
                ? `فشل في تدقيق ${file.name}: ${error.message || 'خطأ غير معروف'}`
                : `Failed to audit ${file.name}: ${error.message || 'Unknown error'}`
            }]);
            clearInterval(interval);
            setAnalyzingFiles(prev => {
              const next = { ...prev };
              delete next[fileId];
              return next;
            });
          }
        };
        reader.readAsDataURL(file);
      } catch (error: any) {
        console.error('File reading setup error:', error);
        setUploadErrors(prev => [...prev, { 
          id: Math.random().toString(36).substring(7), 
          message: language === 'ar' 
            ? `فشل في تدقيق ${file.name}: ${error.message || 'خطأ غير معروف'}`
            : `Failed to audit ${file.name}: ${error.message || 'Unknown error'}`
        }]);
        clearInterval(interval);
        setAnalyzingFiles(prev => {
          const next = { ...prev };
          delete next[fileId];
          return next;
        });
      }
    });
  };

  const onDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files) handleFilesUpload(e.dataTransfer.files);
  }, []);

  return (
    <div className="space-y-12 max-w-6xl mx-auto pb-12">
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-8 bg-white p-8 rounded-[3rem] border border-zinc-100 shadow-[0_8px_30px_rgba(0,0,0,0.02)] relative overflow-hidden group">
        <div className="absolute top-0 right-0 w-64 h-64 bg-brand/5 rounded-full -mr-32 -mt-32 blur-3xl opacity-50 group-hover:scale-110 transition-transform duration-700" />
        
        <div className="flex items-center gap-6 relative z-10">
          <div className={cn(
            "w-20 h-20 rounded-[2.5rem] flex items-center justify-center text-white shadow-2xl transform hover:rotate-6 transition-all duration-500",
            persona.color,
            "bg-gradient-to-br from-brand to-brand-gold"
          )}>
            <persona.icon className="w-10 h-10" />
          </div>
          <div className={language === 'ar' ? 'text-right' : 'text-left'}>
            <h2 className="text-3xl font-black font-display text-zinc-900 tracking-tight">{persona.name}</h2>
            <p className="text-zinc-500 font-bold text-sm uppercase tracking-widest mt-1">{persona.desc}</p>
          </div>
        </div>
        
        <div className="flex items-center gap-4 px-8 py-4 bg-zinc-50 rounded-2xl border border-zinc-100 relative z-10">
          <div className="relative">
            <div className="w-3 h-3 bg-emerald-500 rounded-full animate-pulse" />
            <div className="absolute inset-0 bg-emerald-500 rounded-full animate-ping opacity-20" />
          </div>
          <span className="text-xs font-black text-zinc-600 uppercase tracking-widest">{t('systemOnline')}</span>
        </div>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
        {/* Upload Section */}
        <div className="lg:col-span-4 space-y-10">
          <div
            onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
            onDragLeave={() => setIsDragging(false)}
            onDrop={onDrop}
            className={cn(
              "relative border-2 border-dashed rounded-[3rem] p-12 transition-all duration-500 flex flex-col items-center justify-center text-center min-h-[400px] group overflow-hidden shadow-sm",
              isDragging ? "border-brand bg-brand/5 scale-[1.02]" : "border-zinc-200 bg-white hover:border-brand hover:shadow-xl hover:shadow-brand/5"
            )}
          >
            {isAnalyzing && (
              <div className="absolute inset-0 pointer-events-none z-30">
                <div className="w-full h-1.5 bg-gradient-to-r from-transparent via-brand to-transparent animate-scan absolute top-0" />
                <div className="absolute inset-0 bg-brand/5 backdrop-blur-[2px]" />
              </div>
            )}
            
            <input
              type="file"
              multiple
              onChange={(e) => e.target.files && handleFilesUpload(e.target.files)}
              className="absolute inset-0 opacity-0 cursor-pointer z-20"
            />
            
            <div className={cn(
              "w-28 h-28 rounded-[2.5rem] flex items-center justify-center mb-10 transition-all duration-700 relative z-10 shadow-inner",
              isAnalyzing ? "bg-brand text-white animate-breathe shadow-brand/20" : "bg-zinc-50 text-zinc-300 group-hover:bg-brand/10 group-hover:text-brand group-hover:rotate-12"
            )}>
              {isAnalyzing ? (
                <Loader2 className="w-14 h-14 animate-spin" />
              ) : (
                <Upload className="w-14 h-14" />
              )}
            </div>
            
            <div className="relative z-10 space-y-4">
              <h3 className={cn(
                "text-2xl font-black text-zinc-900 font-display transition-all duration-500 tracking-tight",
                isAnalyzing && "animate-pulse"
              )}>
                {isAnalyzing ? t('analyzingDocument') : t('dropFilesHere')}
              </h3>
              <p className="text-xs font-bold text-zinc-400 uppercase tracking-widest leading-relaxed">{t('supportedFormats')}</p>
            </div>
          </div>

          {/* Progress List */}
          <AnimatePresence>
            {(isAnalyzing || uploadErrors.length > 0) && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 20 }}
                className="space-y-4"
              >
                {/* Analyzing Files */}
                {Object.entries(analyzingFiles).map(([id, file]) => (
                  <motion.div 
                    key={id} 
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, scale: 0.95 }}
                    className="bg-white p-6 rounded-3xl border border-zinc-100 shadow-md space-y-4 relative overflow-hidden group"
                  >
                    <div className="flex items-center justify-between relative z-10">
                      <div className="flex items-center gap-3 min-w-0">
                        <div className={cn(
                          "w-8 h-8 rounded-xl flex items-center justify-center transition-colors",
                          file.progress === 100 ? "bg-emerald-50 text-emerald-500" : "bg-brand/10 text-brand"
                        )}>
                          {file.progress === 100 ? (
                            <CheckCircle2 className="w-5 h-5" />
                          ) : (
                            <Loader2 className="w-5 h-5 animate-spin" />
                          )}
                        </div>
                        <span className="text-sm font-black text-zinc-900 truncate tracking-tight">{file.name}</span>
                      </div>
                      <span className={cn(
                        "text-[10px] font-black px-3 py-1 rounded-full uppercase tracking-widest",
                        file.progress === 100 ? "bg-emerald-50 text-emerald-600" : "bg-brand/5 text-brand"
                      )}>
                        {file.progress}%
                      </span>
                    </div>
                    
                    <div className="relative w-full bg-zinc-50 h-3 rounded-full overflow-hidden shadow-inner">
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${file.progress}%` }}
                        transition={{ duration: 0.8, ease: "circOut" }}
                        className={cn(
                          "h-full rounded-full relative",
                          file.progress === 100 ? "bg-gradient-to-r from-emerald-400 to-emerald-600" : "bg-gradient-to-r from-brand to-brand-gold"
                        )}
                      >
                        {file.progress < 100 && (
                          <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/40 to-transparent animate-shimmer" />
                        )}
                      </motion.div>
                    </div>
                    
                    <div className="flex items-center justify-between relative z-10">
                      <p className={cn(
                        "text-[10px] font-bold uppercase tracking-widest transition-colors",
                        file.progress === 100 ? "text-emerald-600" : "text-zinc-400"
                      )}>
                        {file.message}
                      </p>
                    </div>
                  </motion.div>
                ))}

                {/* Error Header with Clear All */}
                {uploadErrors.length > 0 && (
                  <div className="flex items-center justify-between px-4">
                    <h5 className="text-[10px] font-black text-red-500 uppercase tracking-[0.2em]">
                      {language === 'ar' ? 'الأخطاء المكتشفة' : 'Detected Errors'}
                    </h5>
                    <button 
                      onClick={() => setUploadErrors([])}
                      className="text-[10px] font-black text-zinc-400 hover:text-red-500 transition-all uppercase tracking-widest"
                    >
                      {language === 'ar' ? 'مسح الكل' : 'Clear All'}
                    </button>
                  </div>
                )}

                {/* Upload Errors */}
                {uploadErrors.map((error) => (
                  <motion.div
                    key={error.id}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    className="bg-red-50/50 p-6 rounded-3xl border border-red-100 shadow-sm flex gap-4 items-start relative group hover:bg-red-50 transition-colors"
                  >
                    <div className="w-10 h-10 bg-white rounded-xl flex items-center justify-center text-red-500 shadow-sm flex-shrink-0">
                      <AlertCircle className="w-6 h-6" />
                    </div>
                    <p className="text-xs text-red-700 font-bold leading-relaxed pr-8">{error.message}</p>
                    <button
                      onClick={() => setUploadErrors(prev => prev.filter(e => e.id !== error.id))}
                      className="absolute top-4 right-4 p-1.5 text-red-300 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-all"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </motion.div>
                ))}
              </motion.div>
            )}
          </AnimatePresence>

          <div className="bg-gradient-to-br from-amber-50 to-orange-50/30 border border-amber-100 p-8 rounded-[2.5rem] flex gap-5 shadow-sm relative overflow-hidden group">
            <div className="absolute top-0 right-0 w-24 h-24 bg-white/40 rounded-full -mr-12 -mt-12 blur-2xl" />
            <div className="w-12 h-12 bg-white rounded-2xl flex items-center justify-center text-amber-600 shadow-sm flex-shrink-0 transform group-hover:scale-110 transition-transform">
              <Info className="w-6 h-6" />
            </div>
            <p className="text-sm text-amber-900/80 font-medium leading-relaxed relative z-10">
              {t('auditorTip')}
            </p>
          </div>
        </div>

        {/* Results Section */}
        <div className="lg:col-span-8">
          <AnimatePresence mode="wait">
            {currentAudit ? (
              <motion.div
                initial={{ opacity: 0, scale: 0.98, y: 20 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                className="space-y-10"
              >
                {/* Scores */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-8">
                  <div className="bg-white p-10 rounded-[3rem] border border-zinc-100 shadow-[0_8px_30px_rgba(0,0,0,0.02)] relative overflow-hidden group hover:shadow-xl hover:shadow-emerald-500/5 transition-all duration-500">
                    <div className="absolute top-0 right-0 w-40 h-40 bg-emerald-50/50 rounded-full -mr-20 -mt-20 transition-transform duration-700 group-hover:scale-125" />
                    <div className="relative z-10">
                      <div className="flex items-center justify-between mb-8">
                        <span className="text-[10px] font-black text-zinc-400 uppercase tracking-[0.2em]">{t('documentReadiness')}</span>
                        <div className="w-12 h-12 bg-emerald-50 rounded-2xl flex items-center justify-center text-emerald-600 shadow-inner">
                          <TrendingUp className="w-6 h-6" />
                        </div>
                      </div>
                      <div className="flex items-end gap-4">
                        <span className="text-6xl font-black font-display text-zinc-900 tracking-tighter">{currentAudit.readiness}%</span>
                        <span className={cn(
                          "text-[10px] font-black px-4 py-2 rounded-full mb-2 shadow-sm uppercase tracking-widest",
                          currentAudit.readiness > 80 ? "bg-emerald-100 text-emerald-700" : "bg-amber-100 text-amber-700"
                        )}>
                          {currentAudit.readiness > 80 ? t('excellent') : t('needsAdjustment')}
                        </span>
                      </div>
                      <div className="w-full bg-zinc-50 h-3 rounded-full mt-10 overflow-hidden shadow-inner">
                        <motion.div
                          initial={{ width: 0 }}
                          animate={{ width: `${currentAudit.readiness}%` }}
                          transition={{ duration: 1.5, ease: "circOut" }}
                          className={cn(
                            "h-full rounded-full relative",
                            currentAudit.readiness > 80 ? "bg-gradient-to-r from-emerald-400 to-emerald-600" : "bg-gradient-to-r from-amber-400 to-amber-600"
                          )}
                        >
                          <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent animate-shimmer" />
                        </motion.div>
                      </div>
                    </div>
                  </div>

                  <div className="bg-white p-10 rounded-[3rem] border border-zinc-100 shadow-[0_8px_30px_rgba(0,0,0,0.02)] relative overflow-hidden group hover:shadow-xl hover:shadow-red-500/5 transition-all duration-500">
                    <div className="absolute top-0 right-0 w-40 h-40 bg-red-50/50 rounded-full -mr-20 -mt-20 transition-transform duration-700 group-hover:scale-125" />
                    <div className="relative z-10">
                      <div className="flex items-center justify-between mb-8">
                        <span className="text-[10px] font-black text-zinc-400 uppercase tracking-[0.2em]">{t('riskLevelLabel')}</span>
                        <div className="w-12 h-12 bg-red-50 rounded-2xl flex items-center justify-center text-red-600 shadow-inner">
                          <ShieldAlert className="w-6 h-6" />
                        </div>
                      </div>
                      <div className="flex items-end gap-4">
                        <span className="text-6xl font-black font-display text-zinc-900 tracking-tighter">{currentAudit.riskScore}%</span>
                        <span className={cn(
                          "text-[10px] font-black px-4 py-2 rounded-full mb-2 shadow-sm uppercase tracking-widest",
                          currentAudit.riskScore < 30 ? "bg-emerald-100 text-emerald-700" : "bg-red-100 text-red-700"
                        )}>
                          {currentAudit.riskScore < 30 ? t('safe') : t('high')}
                        </span>
                      </div>
                      <div className="w-full bg-zinc-50 h-3 rounded-full mt-10 overflow-hidden shadow-inner">
                        <motion.div
                          initial={{ width: 0 }}
                          animate={{ width: `${currentAudit.riskScore}%` }}
                          transition={{ duration: 1.5, ease: "circOut" }}
                          className={cn(
                            "h-full rounded-full relative",
                            currentAudit.riskScore < 30 ? "bg-gradient-to-r from-emerald-400 to-emerald-600" : "bg-gradient-to-r from-red-400 to-red-600"
                          )}
                        >
                          <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent animate-shimmer" />
                        </motion.div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Risk Reason & Suggestion */}
                <div className="bg-zinc-900 text-white p-12 rounded-[3.5rem] shadow-2xl relative overflow-hidden group">
                  <div className="absolute top-0 left-0 w-96 h-96 bg-brand/10 rounded-full -ml-48 -mt-48 blur-[100px] opacity-50 group-hover:scale-110 transition-transform duration-1000" />
                  <div className="absolute bottom-0 right-0 w-96 h-96 bg-brand-gold/10 rounded-full -mr-48 -mb-48 blur-[100px] opacity-50 group-hover:scale-110 transition-transform duration-1000" />
                  
                  <div className="relative z-10 space-y-8">
                    <div className="space-y-4">
                      <h4 className="text-2xl font-black flex items-center gap-4 font-display tracking-tight">
                        <div className="w-12 h-12 bg-red-500/20 rounded-2xl flex items-center justify-center text-red-400 border border-red-500/20">
                          <ShieldAlert className="w-7 h-7" />
                        </div>
                        {t('riskAnalysis')}
                      </h4>
                      <p className="text-zinc-400 leading-relaxed text-lg font-medium">{currentAudit.riskReason}</p>
                    </div>
                    
                    <div className="bg-white/5 p-8 rounded-3xl border border-white/10 backdrop-blur-md hover:bg-white/10 transition-colors duration-500">
                      <div className="flex items-center gap-3 mb-4">
                        <div className="w-2 h-2 bg-brand rounded-full animate-pulse" />
                        <p className="text-[10px] font-black uppercase tracking-[0.3em] text-brand">{t('aiRecommendation')}</p>
                      </div>
                      <p className="text-white leading-relaxed text-lg font-medium">{currentAudit.suggestion}</p>
                    </div>
                  </div>
                </div>

                {/* Detailed Checks */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-8">
                  {[
                    { label: t('valueValidation'), data: currentAudit.valueValidation, icon: <DollarSign className="w-6 h-6" /> },
                    { label: t('weightConsistency'), data: currentAudit.weightConsistency, icon: <Scale className="w-6 h-6" /> },
                    { label: t('hsCodeValidity'), data: currentAudit.hsCodeValidity, icon: <Hash className="w-6 h-6" /> },
                    { label: t('mandatoryFields'), data: currentAudit.mandatoryFields, icon: <ListChecks className="w-6 h-6" /> }
                  ].map((check, i) => (
                    <div key={i} className="bg-white p-8 rounded-[2.5rem] border border-zinc-100 shadow-sm group hover:border-brand hover:shadow-xl hover:shadow-brand/5 transition-all duration-500">
                      <h5 className="text-[10px] font-black text-zinc-400 uppercase tracking-[0.2em] mb-6">{check.label}</h5>
                      <div className="flex items-start gap-6">
                        <div className={cn(
                          "w-16 h-16 rounded-[1.5rem] flex items-center justify-center flex-shrink-0 shadow-sm transition-all duration-500 group-hover:rotate-6 group-hover:scale-110",
                          (check.data.status === 'valid' || check.data.status === 'consistent' || check.data.status === 'complete') ? "bg-emerald-50 text-emerald-600" : 
                          (check.data.status === 'suspicious' || check.data.status === 'uncertain') ? "bg-amber-50 text-amber-600" : "bg-red-50 text-red-600"
                        )}>
                          {(check.data.status === 'valid' || check.data.status === 'consistent' || check.data.status === 'complete') ? <CheckCircle2 className="w-8 h-8" /> : <AlertTriangle className="w-8 h-8" />}
                        </div>
                        <div className="space-y-2 flex-1">
                          <p className="text-xl font-black text-zinc-900 tracking-tight">
                            {(check.data.status === 'valid' || check.data.status === 'consistent' || check.data.status === 'complete') ? t('compliant') : 
                             (check.data.status === 'suspicious' || check.data.status === 'uncertain') ? t('suspicious') : t('nonCompliant')}
                          </p>
                          
                          {/* HS Code specific rendering */}
                          {check.label === t('hsCodeValidity') && check.data.status === 'valid' && (
                            <div className="space-y-3 mb-3">
                              <div className="flex items-center gap-3">
                                {(check.data as any).code && (
                                  <p className="text-sm font-mono font-black text-brand bg-brand/5 px-3 py-1 rounded-lg border border-brand/10">
                                    {(check.data as any).code}
                                  </p>
                                )}
                                <button 
                                  onClick={() => setIsSearchingHS(!isSearchingHS)}
                                  className="p-2 text-zinc-400 hover:text-brand hover:bg-brand/5 rounded-xl transition-all border border-transparent hover:border-brand/20"
                                  title={t('searchHSCode')}
                                >
                                  <Search className="w-4 h-4" />
                                </button>
                              </div>

                              <AnimatePresence>
                                {isSearchingHS && (
                                  <motion.div 
                                    initial={{ opacity: 0, y: -10 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    exit={{ opacity: 0, y: -10 }}
                                    className="relative z-50"
                                    ref={hsSearchRef}
                                  >
                                    <div className="relative">
                                      <input
                                        type="text"
                                        value={hsSearchQuery}
                                        onChange={(e) => handleHSSearch(e.target.value)}
                                        placeholder={t('enterHSCode')}
                                        className="w-full text-sm px-4 py-3 bg-zinc-50 border border-zinc-100 rounded-xl focus:outline-none focus:border-brand focus:ring-4 focus:ring-brand/5 transition-all"
                                        autoFocus
                                      />
                                      <div className="absolute inset-y-0 right-4 flex items-center pointer-events-none">
                                        <ChevronDown className="w-4 h-4 text-zinc-400" />
                                      </div>
                                    </div>

                                    {hsSuggestions.length > 0 && (
                                      <div className="absolute z-50 w-full mt-2 bg-white border border-zinc-100 rounded-2xl shadow-2xl max-h-60 overflow-y-auto custom-scrollbar p-2">
                                        {hsSuggestions.map((item, idx) => (
                                          <button
                                            key={idx}
                                            onClick={() => selectHSSuggestion(item)}
                                            className="w-full text-right px-4 py-3 text-xs hover:bg-zinc-50 rounded-xl flex flex-col gap-1 transition-colors group/item"
                                          >
                                            <span className="font-mono font-black text-brand group-hover/item:scale-105 transition-transform origin-right">{item.code}</span>
                                            <span className="text-zinc-500 font-medium truncate">{item.description[language]}</span>
                                          </button>
                                        ))}
                                      </div>
                                    )}
                                  </motion.div>
                                )}
                              </AnimatePresence>
                            </div>
                          )}

                          <p className="text-sm text-zinc-500 leading-relaxed font-medium">
                            {/* Valid HS Code: Description */}
                            {check.label === t('hsCodeValidity') && check.data.status === 'valid' && (check.data as any).description && (
                              <div className="relative" ref={descriptionRef}>
                                <button 
                                  onClick={() => fetchDescriptionsForCode((check.data as any).code)}
                                  disabled={isFetchingDescriptions}
                                  className="w-full text-right block mb-2 italic text-zinc-600 bg-zinc-50 p-3 rounded-xl border border-zinc-100 hover:bg-zinc-100 transition-colors group/desc"
                                >
                                  <span className="flex items-center justify-between mb-1">
                                    <span className="font-black not-italic text-zinc-800 text-[10px] uppercase tracking-widest">{t('description')}</span>
                                    {isFetchingDescriptions ? (
                                      <Loader2 className="w-3 h-3 animate-spin text-brand" />
                                    ) : (
                                      <Sparkles className="w-3 h-3 text-brand opacity-0 group-hover/desc:opacity-100 transition-opacity" />
                                    )}
                                  </span>
                                  <span className="block">{(check.data as any).description}</span>
                                </button>

                                <AnimatePresence>
                                  {isSuggestingDescriptions && (
                                    <motion.div
                                      initial={{ opacity: 0, y: 10 }}
                                      animate={{ opacity: 1, y: 0 }}
                                      exit={{ opacity: 0, y: 10 }}
                                      className="absolute z-50 w-full mt-2 bg-white border border-zinc-100 rounded-2xl shadow-2xl max-h-60 overflow-y-auto custom-scrollbar p-2"
                                    >
                                      <div className="p-2 border-b border-zinc-50 mb-2">
                                        <p className="text-[10px] font-black text-brand uppercase tracking-widest">{t('suggestedDescriptions')}</p>
                                      </div>
                                      {suggestedDescriptions.map((desc, idx) => (
                                        <button
                                          key={idx}
                                          onClick={() => updateDescription(desc[language])}
                                          className="w-full text-right px-4 py-3 text-xs hover:bg-zinc-50 rounded-xl flex flex-col gap-1 transition-colors group/item"
                                        >
                                          <span className="text-zinc-900 font-bold group-hover/item:text-brand transition-colors">{desc[language]}</span>
                                          <span className="text-[10px] text-zinc-400 font-medium">{desc[language === 'ar' ? 'en' : 'ar']}</span>
                                        </button>
                                      ))}
                                    </motion.div>
                                  )}
                                </AnimatePresence>
                              </div>
                            )}

                            {/* Invalid HS Code: Reason */}
                            {check.label === t('hsCodeValidity') && check.data.status === 'invalid' && (
                              <span className="block mb-2 text-red-600 bg-red-50 p-3 rounded-xl border border-red-100">
                                <span className="font-black block mb-1 text-[10px] uppercase tracking-widest">{t('reason')}</span>
                                {'details' in check.data ? check.data.details : ''}
                              </span>
                            )}

                            {/* Default rendering for other checks or non-HS code specific states */}
                            {check.label !== t('hsCodeValidity') ? (
                              'details' in check.data ? check.data.details : 
                              'missingFields' in check.data ? `${t('missing')}${check.data.missingFields.join('، ')}` : ''
                            ) : (
                              /* For HS Code, if it's not valid or invalid (e.g. uncertain), show details if available */
                              check.data.status !== 'valid' && check.data.status !== 'invalid' && 'details' in check.data ? check.data.details : null
                            )}
                          </p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Issues List */}
                <div className="bg-white rounded-[3rem] border border-zinc-100 shadow-[0_8px_30px_rgba(0,0,0,0.02)] overflow-hidden">
                  <div className="p-10 border-b border-zinc-50 bg-zinc-50/30 flex items-center justify-between">
                    <h4 className="text-xl font-black text-zinc-900 font-display tracking-tight">{t('detailedNotes')}</h4>
                    <div className="px-4 py-2 bg-white rounded-xl border border-zinc-100 shadow-sm">
                      <span className="text-xs font-black text-brand uppercase tracking-widest">{currentAudit.issues.length} {t('issuesFound')}</span>
                    </div>
                  </div>
                  <div className="divide-y divide-zinc-50">
                    {currentAudit.issues.map((issue, i) => (
                      <div key={i} className="p-8 flex gap-6 items-start hover:bg-zinc-50/50 transition-all duration-300 group">
                        <div className={cn(
                          "w-12 h-12 rounded-2xl flex items-center justify-center flex-shrink-0 shadow-sm transition-transform group-hover:scale-110",
                          issue.type === 'error' ? "bg-red-50 text-red-500" : issue.type === 'warning' ? "bg-amber-50 text-amber-500" : "bg-blue-50 text-blue-500"
                        )}>
                          {issue.type === 'error' ? <AlertCircle className="w-6 h-6" /> : issue.type === 'warning' ? <AlertTriangle className="w-6 h-6" /> : <Info className="w-6 h-6" />}
                        </div>
                        <p className="text-base text-zinc-700 leading-relaxed pt-2 font-medium">{issue.message}</p>
                      </div>
                    ))}
                  </div>
                </div>
              </motion.div>
            ) : (
              <div className="h-full min-h-[600px] bg-white rounded-[4rem] border-2 border-zinc-100 border-dashed flex flex-col items-center justify-center text-center p-20 space-y-10 relative overflow-hidden group">
                <div className="absolute inset-0 bg-brand/5 opacity-0 group-hover:opacity-100 transition-opacity duration-700" />
                <div className="w-40 h-40 bg-zinc-50 rounded-[3rem] flex items-center justify-center relative transform group-hover:rotate-12 transition-transform duration-700">
                  <div className="absolute inset-0 bg-zinc-100 rounded-[3rem] animate-pulse" />
                  <FileText className="w-20 h-20 text-zinc-300 relative z-10" />
                </div>
                <div className="space-y-4 relative z-10">
                  <h3 className="text-3xl font-black text-zinc-900 font-display tracking-tight">{t('waitingForUpload')}</h3>
                  <p className="text-zinc-500 max-w-md mx-auto leading-relaxed text-lg font-medium">
                    {t('waitingForUploadDesc')}
                  </p>
                </div>
                <div className="flex items-center gap-2 text-brand font-black text-xs uppercase tracking-[0.2em] relative z-10 animate-bounce">
                  <ChevronDown className="w-4 h-4" />
                  <span>{t('startByUploading')}</span>
                </div>
              </div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
