import React, { useState, useRef, useEffect } from 'react';
import { User as FirebaseUser } from 'firebase/auth';
import { motion, AnimatePresence } from 'motion/react';
import { 
  ShieldCheck, 
  Upload, 
  FileText, 
  CheckCircle2, 
  AlertCircle, 
  XCircle, 
  Clock, 
  ArrowRight,
  Download,
  Loader2,
  Plus,
  X,
  FileSearch,
  CheckCircle,
  AlertTriangle,
  Info,
  User,
  Camera,
  Image as ImageIcon
} from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';
import { auditLegalDocuments } from '../services/gemini';
import { db, auth, handleFirestoreError, OperationType } from '../firebase';
import { collection, addDoc, serverTimestamp, getDoc, doc } from 'firebase/firestore';
import { LegalAuditReport, LegalDocumentData, Audit } from '../types';
import { toast } from 'sonner';

interface LegalAuditorToolProps {
  user: any;
  auditId?: string;
}

export default function LegalAuditorTool({ user, auditId }: LegalAuditorToolProps) {
  const { t, language, isRtl } = useLanguage();
  const [files, setFiles] = useState<{ file: File; preview: string; type: 'document' | 'image' }[]>([]);
  const [selectedFileForPreview, setSelectedFileForPreview] = useState<{ file: File; preview: string; type: 'document' | 'image' } | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [fileAnalysisStates, setFileAnalysisStates] = useState<Record<string, { step: string; progress: number }>>({});
  const [report, setReport] = useState<LegalAuditReport | null>(null);
  const [cameraActive, setCameraActive] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const imageInputRef = useRef<HTMLInputElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (auditId && user) {
      const loadAudit = async () => {
        try {
          const auditDoc = await getDoc(doc(db, 'audits', auditId));
          if (auditDoc.exists()) {
            const auditData = auditDoc.data() as Audit;
            if (auditData.legalReport) {
              setReport(auditData.legalReport);
            }
          }
        } catch (error) {
          console.error('Error loading legal audit:', error);
        }
      };
      loadAudit();
    }
  }, [auditId, user]);

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>, type: 'document' | 'image' = 'document') => {
    const selectedFiles = Array.from(e.target.files || []);
    const newFiles = selectedFiles.map(file => ({
      file,
      preview: URL.createObjectURL(file),
      type
    }));
    setFiles(prev => [...prev, ...newFiles]);
  };

  const startCamera = async () => {
    setCameraActive(true);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } });
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }
    } catch (err) {
      console.error("Camera error:", err);
      toast.error(language === 'ar' ? 'فشل في تشغيل الكاميرا' : 'Failed to start camera');
      setCameraActive(false);
    }
  };

  const stopCamera = () => {
    if (videoRef.current?.srcObject) {
      (videoRef.current.srcObject as MediaStream).getTracks().forEach(track => track.stop());
    }
    setCameraActive(false);
  };

  const captureImage = () => {
    if (videoRef.current && canvasRef.current) {
      const context = canvasRef.current.getContext('2d');
      if (context) {
        canvasRef.current.width = videoRef.current.videoWidth;
        canvasRef.current.height = videoRef.current.videoHeight;
        context.drawImage(videoRef.current, 0, 0);
        
        canvasRef.current.toBlob((blob) => {
          if (blob) {
            const file = new File([blob], `capture_${Date.now()}.jpg`, { type: 'image/jpeg' });
            const preview = URL.createObjectURL(file);
            setFiles(prev => [...prev, { file, preview, type: 'image' }]);
            stopCamera();
            toast.success(language === 'ar' ? 'تم التقاط الصورة' : 'Image captured');
          }
        }, 'image/jpeg');
      }
    }
  };

  const removeFile = (index: number) => {
    const fileToRemove = files[index];
    if (fileToRemove) {
      URL.revokeObjectURL(fileToRemove.preview);
    }
    setFiles(prev => prev.filter((_, i) => i !== index));
  };

  const startAnalysis = async () => {
    if (files.length === 0) {
      toast.error(language === 'ar' ? 'يرجى رفع المستندات أولاً' : 'Please upload documents first');
      return;
    }

    setIsAnalyzing(true);
    
    // Initialize progress for each file
    const initialStates: Record<string, { step: string; progress: number }> = {};
    files.forEach(f => {
      initialStates[f.file.name] = { step: t('legalAuditStepReading'), progress: 10 };
    });
    setFileAnalysisStates(initialStates);

    // Simulate progress while API is running
    const progressInterval = setInterval(() => {
      setFileAnalysisStates(prev => {
        const next = { ...prev };
        let updated = false;
        Object.keys(next).forEach(name => {
          if (next[name].progress < 92) {
            updated = true;
            const newProgress = next[name].progress + Math.random() * 3;
            let step = next[name].step;
            if (newProgress > 25 && newProgress <= 55) step = t('legalAuditStepExtracting');
            if (newProgress > 55 && newProgress <= 85) step = t('legalAuditStepVerifying');
            if (newProgress > 85) step = t('legalAuditStepFinalizing');
            next[name] = { step, progress: Math.min(newProgress, 92) };
          }
        });
        return updated ? next : prev;
      });
    }, 600);

    try {
      const fileData = await Promise.all(files.map(async ({ file }) => {
        const reader = new FileReader();
        const base64 = await new Promise<string>((resolve) => {
          reader.onload = () => resolve((reader.result as string).split(',')[1]);
          reader.readAsDataURL(file);
        });
        return {
          data: base64,
          mimeType: file.type,
          name: file.name
        };
      }));

      const result = await auditLegalDocuments(fileData);
      
      // Complete all progress
      clearInterval(progressInterval);
      const finalStates: Record<string, { step: string; progress: number }> = {};
      files.forEach(f => {
        finalStates[f.file.name] = { step: t('legalAuditStepFinalizing'), progress: 100 };
      });
      setFileAnalysisStates(finalStates);
      
      // Small delay to show 100%
      await new Promise(resolve => setTimeout(resolve, 800));
      
      setReport(result);

      // Save to Firestore
      if (user) {
        try {
          const auditData: Omit<Audit, 'id'> = {
            uid: user.uid,
            type: 'legal',
            fileName: files.map(f => f.file.name).join(', '),
            readiness: result.complianceScore,
            riskScore: 100 - result.complianceScore,
            issues: result.alerts.map(a => ({ type: a.type === 'critical' ? 'error' : a.type === 'warning' ? 'warning' : 'info', message: a.message })),
            legalReport: result,
            createdAt: serverTimestamp(),
          };

          await addDoc(collection(db, 'audits'), auditData);
        } catch (error) {
          handleFirestoreError(error, OperationType.WRITE, 'audits');
        }
      }

      toast.success(language === 'ar' ? 'اكتمل التحليل بنجاح' : 'Analysis completed successfully');
    } catch (error) {
      clearInterval(progressInterval);
      console.error('Analysis error:', error);
      toast.error(language === 'ar' ? 'حدث خطأ أثناء التحليل' : 'An error occurred during analysis');
    } finally {
      setIsAnalyzing(false);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'valid': return 'text-emerald-700 bg-emerald-100 border-emerald-200 shadow-sm shadow-emerald-500/10';
      case 'expiring_soon': return 'text-amber-700 bg-amber-100 border-amber-200 shadow-sm shadow-amber-500/10';
      case 'expired': return 'text-red-700 bg-red-100 border-red-200 shadow-sm shadow-red-500/10';
      case 'missing': return 'text-zinc-500 bg-zinc-100 border-zinc-200';
      default: return 'text-zinc-500 bg-zinc-50 border-zinc-200';
    }
  };

  const getStatusCardStyles = (status: string) => {
    switch (status) {
      case 'valid': return 'border-emerald-100 bg-emerald-50/30';
      case 'expiring_soon': return 'border-amber-100 bg-amber-50/30';
      case 'expired': return 'border-red-100 bg-red-50/30';
      case 'missing': return 'border-zinc-100 bg-zinc-50/50';
      default: return 'border-zinc-100 bg-white';
    }
  };

  const getOverallStatusIcon = (status: string) => {
    switch (status) {
      case 'accepted': return <CheckCircle2 className="w-8 h-8 text-emerald-500" />;
      case 'needs_completion': return <AlertCircle className="w-8 h-8 text-amber-500" />;
      case 'rejected': return <XCircle className="w-8 h-8 text-red-500" />;
      default: return null;
    }
  };

  const getStatusIcon = (status: string, size = "w-3 h-3") => {
    switch (status) {
      case 'valid': return <CheckCircle2 className={size} />;
      case 'expiring_soon': return <AlertTriangle className={size} />;
      case 'expired': return <XCircle className={size} />;
      case 'missing': return <Plus className={size} />;
      default: return null;
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case 'valid': return t('legalAuditValid');
      case 'expiring_soon': return t('legalAuditExpiring');
      case 'expired': return t('legalAuditExpired');
      case 'missing': return t('legalAuditMissing');
      default: return status;
    }
  };

  const renderDocCard = (title: string, data: LegalDocumentData) => (
    <div className={`p-6 rounded-3xl border shadow-sm space-y-4 transition-all duration-500 ${getStatusCardStyles(data.status)}`}>
      <div className="flex items-center justify-between">
        <h5 className="font-black text-zinc-900 tracking-tight">{title}</h5>
        <div className={`px-3 py-1.5 rounded-xl text-[10px] font-black uppercase tracking-wider border flex items-center gap-1.5 transition-colors duration-500 ${getStatusColor(data.status)}`}>
          {getStatusIcon(data.status, "w-3.5 h-3.5")}
          {getStatusText(data.status)}
        </div>
      </div>

      {data.status !== 'missing' && (
        <>
          <div className="grid grid-cols-2 gap-4">
            {Object.entries(data.extractedData).map(([key, value]) => (
              <div key={key} className="space-y-1">
                <p className="text-[10px] font-black text-zinc-400 uppercase tracking-widest">
                  {key.replace(/_/g, ' ')}
                </p>
                <p className="text-xs font-bold text-zinc-700">{value}</p>
              </div>
            ))}
          </div>

          {data.expiryDate && (
            <div className="flex items-center gap-2 text-xs font-medium text-zinc-500 pt-2 border-t border-zinc-50">
              <Clock className="w-3 h-3" />
              {t('legalAuditExpiry')} {data.daysUntilExpiry} {t('legalAuditDays')} ({data.expiryDate})
            </div>
          )}

          {data.issues.length > 0 && (
            <div className="space-y-2 pt-2 border-t border-zinc-50">
              <p className="text-[10px] font-black text-red-400 uppercase tracking-widest">{t('legalAuditNotes')}</p>
              {data.issues.map((issue, i) => (
                <div key={i} className="flex items-start gap-2 text-[10px] text-red-600 font-bold">
                  <AlertTriangle className="w-3 h-3 mt-0.5 flex-shrink-0" />
                  {issue}
                </div>
              ))}
            </div>
          )}
        </>
      )}

      {data.status === 'missing' && (
        <div className="py-8 flex flex-col items-center justify-center text-center space-y-2">
          <div className="w-12 h-12 bg-zinc-50 rounded-2xl flex items-center justify-center">
            <Plus className="w-6 h-6 text-zinc-300" />
          </div>
          <p className="text-xs font-bold text-zinc-400">{t('legalAuditRequired')}</p>
        </div>
      )}
    </div>
  );

  return (
    <div className="max-w-6xl mx-auto p-4 lg:p-8 space-y-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="space-y-2">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 bg-brand rounded-2xl flex items-center justify-center shadow-lg shadow-brand/20">
              <ShieldCheck className="w-6 h-6 text-white" />
            </div>
            <h1 className="text-3xl font-black text-zinc-900 tracking-tight font-display">
              {t('legalAuditTitle')}
            </h1>
          </div>
          <p className="text-zinc-500 font-medium max-w-xl">
            {t('legalAuditDesc')}
          </p>
        </div>

        {!report && (
          <div className="flex items-center gap-3">
            <div className="hidden md:flex items-center gap-2">
              <button
                onClick={() => fileInputRef.current?.click()}
                className="px-4 py-2.5 bg-white border border-zinc-200 text-zinc-700 rounded-xl font-bold text-xs hover:bg-zinc-50 transition-all flex items-center gap-2 shadow-sm"
                title={t('legalAuditTradeLicense')}
              >
                <FileText className="w-4 h-4 text-brand" />
                {language === 'ar' ? 'مستند' : 'Document'}
              </button>
              <button
                onClick={() => imageInputRef.current?.click()}
                className="px-4 py-2.5 bg-white border border-zinc-200 text-zinc-700 rounded-xl font-bold text-xs hover:bg-zinc-50 transition-all flex items-center gap-2 shadow-sm"
              >
                <ImageIcon className="w-4 h-4 text-emerald-500" />
                {language === 'ar' ? 'صورة' : 'Image'}
              </button>
              <button
                onClick={startCamera}
                className="px-4 py-2.5 bg-white border border-zinc-200 text-zinc-700 rounded-xl font-bold text-xs hover:bg-zinc-50 transition-all flex items-center gap-2 shadow-sm"
              >
                <Camera className="w-4 h-4 text-amber-500" />
                {language === 'ar' ? 'كاميرا' : 'Camera'}
              </button>
            </div>

            <button
              onClick={() => fileInputRef.current?.click()}
              className="md:hidden p-3 bg-white border border-zinc-200 text-zinc-700 rounded-2xl font-bold text-sm hover:bg-zinc-50 transition-all shadow-sm"
            >
              <Plus className="w-5 h-5" />
            </button>

            <button
              onClick={startAnalysis}
              disabled={isAnalyzing || files.length === 0}
              className="px-8 py-3 bg-zinc-900 text-white rounded-2xl font-bold text-sm hover:bg-zinc-800 disabled:opacity-50 disabled:cursor-not-allowed transition-all flex items-center gap-2 shadow-xl"
            >
              {isAnalyzing ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <FileSearch className="w-4 h-4" />
              )}
              {isAnalyzing ? t('legalAuditAnalyzing') : t('legalAuditAnalyze')}
            </button>
          </div>
        )}
      </div>

      <input
        type="file"
        ref={fileInputRef}
        onChange={(e) => handleFileSelect(e, 'document')}
        multiple
        className="hidden"
        accept="application/pdf"
      />

      <input
        type="file"
        ref={imageInputRef}
        onChange={(e) => handleFileSelect(e, 'image')}
        multiple
        className="hidden"
        accept="image/*"
      />

      {!report ? (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Upload Area or Progress View */}
          <div className="lg:col-span-2 space-y-6">
            {cameraActive ? (
              <motion.div 
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="relative bg-black rounded-[3rem] overflow-hidden aspect-video shadow-2xl"
              >
                <video ref={videoRef} autoPlay playsInline className="w-full h-full object-cover" />
                <div className="absolute inset-0 border-[40px] border-black/40 pointer-events-none">
                  <div className="w-full h-full border-2 border-white/50 border-dashed rounded-2xl" />
                </div>
                <div className="absolute bottom-10 left-0 right-0 flex justify-center gap-6">
                  <button 
                    onClick={stopCamera}
                    className="w-16 h-16 bg-white/10 backdrop-blur-md text-white rounded-full flex items-center justify-center hover:bg-white/20 transition-all"
                  >
                    <X className="w-8 h-8" />
                  </button>
                  <button 
                    onClick={captureImage}
                    className="w-20 h-20 bg-white rounded-full flex items-center justify-center shadow-2xl hover:scale-110 transition-all border-8 border-white/20"
                  >
                    <div className="w-12 h-12 bg-brand rounded-full" />
                  </button>
                </div>
                <canvas ref={canvasRef} className="hidden" />
              </motion.div>
            ) : isAnalyzing ? (
              <motion.div 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-white p-10 rounded-[3rem] border border-zinc-100 shadow-sm space-y-10"
              >
                <div className="flex items-center justify-between">
                  <div className="space-y-1">
                    <h3 className="text-2xl font-black text-zinc-900 tracking-tight">{t('legalAuditAnalyzing')}</h3>
                    <p className="text-sm font-medium text-zinc-500">
                      {language === 'ar' ? `جاري معالجة ${files.length} مستندات...` : `Processing ${files.length} documents...`}
                    </p>
                  </div>
                  <div className="w-12 h-12 bg-brand/10 rounded-2xl flex items-center justify-center">
                    <Loader2 className="w-6 h-6 text-brand animate-spin" />
                  </div>
                </div>
                
                <div className="space-y-8">
                  {files.map((file, idx) => {
                    const state = fileAnalysisStates[file.file.name] || { step: '', progress: 0 };
                    return (
                      <div key={idx} className="space-y-4">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-4">
                            <div className="w-10 h-10 bg-zinc-50 rounded-xl flex items-center justify-center">
                              <FileText className="w-5 h-5 text-zinc-400" />
                            </div>
                            <div className="flex flex-col">
                              <span className="text-sm font-bold text-zinc-900 truncate max-w-[250px]">{file.file.name}</span>
                              <span className="text-[10px] font-black text-brand uppercase tracking-widest">{state.step}</span>
                            </div>
                          </div>
                          <span className="text-xs font-black text-zinc-400">{Math.round(state.progress)}%</span>
                        </div>
                        <div className="h-2.5 bg-zinc-50 rounded-full overflow-hidden border border-zinc-100">
                          <motion.div 
                            className="h-full bg-brand"
                            initial={{ width: 0 }}
                            animate={{ width: `${state.progress}%` }}
                            transition={{ duration: 0.5 }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </motion.div>
            ) : (
              <>
                <div 
                  onClick={() => fileInputRef.current?.click()}
                  className="aspect-[21/9] border-2 border-dashed border-zinc-200 rounded-[2.5rem] bg-white hover:bg-zinc-50 hover:border-brand/30 transition-all cursor-pointer flex flex-col items-center justify-center p-8 group"
                >
                  <div className="w-16 h-16 bg-zinc-50 rounded-3xl flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                    <Upload className="w-8 h-8 text-zinc-400 group-hover:text-brand" />
                  </div>
                  <h3 className="text-lg font-black text-zinc-900 mb-2">{t('auditorDropzone')}</h3>
                  <p className="text-xs text-zinc-400 font-bold uppercase tracking-widest">{t('supportedFormats')}</p>
                </div>

                {files.length > 0 && (
                  <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
                    <AnimatePresence>
                      {files.map((file, idx) => (
                        <motion.div
                          key={idx}
                          initial={{ opacity: 0, scale: 0.8 }}
                          animate={{ opacity: 1, scale: 1 }}
                          exit={{ opacity: 0, scale: 0.8 }}
                          className="relative group aspect-square rounded-2xl overflow-hidden border border-zinc-100 bg-white shadow-sm"
                        >
                          {file.type === 'image' ? (
                            <img 
                              src={file.preview} 
                              alt="Preview" 
                              className="w-full h-full object-cover"
                              referrerPolicy="no-referrer"
                            />
                          ) : (
                            <div className="w-full h-full flex flex-col items-center justify-center bg-zinc-50 gap-2 p-4">
                              <FileText className="w-8 h-8 text-brand" />
                              <span className="text-[8px] font-black text-zinc-400 uppercase tracking-widest text-center truncate w-full">
                                {file.file.name}
                              </span>
                            </div>
                          )}
                          <div 
                            className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2"
                            onClick={() => setSelectedFileForPreview(file)}
                          >
                            <button 
                              onClick={(e) => { e.stopPropagation(); setSelectedFileForPreview(file); }}
                              className="p-2 bg-white/20 backdrop-blur-md rounded-full hover:bg-white/40 transition-colors"
                              title={language === 'ar' ? 'معاينة' : 'Preview'}
                            >
                              <FileSearch className="w-4 h-4 text-white" />
                            </button>
                            <button 
                              onClick={(e) => { e.stopPropagation(); removeFile(idx); }}
                              className="p-2 bg-white/20 backdrop-blur-md rounded-full hover:bg-white/40 transition-colors"
                              title={language === 'ar' ? 'حذف' : 'Remove'}
                            >
                              <X className="w-4 h-4 text-white" />
                            </button>
                          </div>
                          <div className="absolute top-2 left-2">
                            <div className={`px-1.5 py-0.5 rounded-md text-[8px] font-black uppercase tracking-widest ${file.type === 'image' ? 'bg-emerald-500 text-white' : 'bg-brand text-white'}`}>
                              {file.type === 'image' ? (language === 'ar' ? 'صورة' : 'IMG') : (language === 'ar' ? 'مستند' : 'DOC')}
                            </div>
                          </div>
                        </motion.div>
                      ))}
                    </AnimatePresence>
                  </div>
                )}
              </>
            )}
          </div>

          {/* Requirements Sidebar */}
          <div className="space-y-6">
            <div className="bg-zinc-900 p-8 rounded-[2.5rem] text-white space-y-6">
              <h4 className="text-xs font-black uppercase tracking-[0.2em] text-zinc-400">
                {language === 'ar' ? 'المستندات المطلوبة' : 'Required Documents'}
              </h4>
              <div className="space-y-4">
                {[
                  { label: t('legalAuditTradeLicense'), icon: FileText },
                  { label: t('legalAuditRepCard'), icon: User },
                  { label: t('legalAuditPermit'), icon: ShieldCheck }
                ].map((item, i) => (
                  <div key={i} className="flex items-center gap-4 p-4 bg-white/5 rounded-2xl border border-white/10">
                    <div className="w-10 h-10 bg-white/10 rounded-xl flex items-center justify-center">
                      <item.icon className="w-5 h-5 text-brand" />
                    </div>
                    <span className="text-sm font-bold">{item.label}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-brand/5 p-8 rounded-[2.5rem] border border-brand/10 space-y-4">
              <div className="flex items-center gap-3 text-brand">
                <Info className="w-5 h-5" />
                <h4 className="text-xs font-black uppercase tracking-widest">{language === 'ar' ? 'نصيحة ذكية' : 'Smart Tip'}</h4>
              </div>
              <p className="text-xs font-medium text-brand/80 leading-relaxed">
                {language === 'ar' 
                  ? 'تأكد من أن جميع المستندات سارية المفعول وأن النشاط التجاري في الرخصة يطابق التصاريح المرفقة لتجنب رفض الطلب.'
                  : 'Ensure all documents are valid and the business activity in the license matches the attached permits to avoid application rejection.'}
              </p>
            </div>
          </div>
        </div>
      ) : (
        <div className="space-y-8">
          {/* Report Summary */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2 bg-white p-10 rounded-[3rem] border border-zinc-100 shadow-sm flex flex-col md:flex-row items-center gap-10">
              <div className="relative">
                <svg className="w-40 h-40 transform -rotate-90">
                  <circle
                    cx="80"
                    cy="80"
                    r="70"
                    stroke="currentColor"
                    strokeWidth="12"
                    fill="transparent"
                    className="text-zinc-50"
                  />
                  <motion.circle
                    cx="80"
                    cy="80"
                    r="70"
                    stroke="currentColor"
                    strokeWidth="12"
                    fill="transparent"
                    strokeDasharray={440}
                    initial={{ strokeDashoffset: 440 }}
                    animate={{ strokeDashoffset: 440 - (440 * report.complianceScore) / 100 }}
                    transition={{ duration: 1.5, ease: "easeOut" }}
                    className="text-brand"
                  />
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                  <span className="text-4xl font-black text-zinc-900">{report.complianceScore}%</span>
                  <span className="text-[10px] font-black text-zinc-400 uppercase tracking-widest">{t('legalAuditCompliance')}</span>
                </div>
              </div>

              <div className="flex-1 space-y-6 text-center md:text-start">
                <div className="flex flex-col md:flex-row items-center gap-4">
                  {getOverallStatusIcon(report.overallStatus)}
                  <div>
                    <h2 className="text-2xl font-black text-zinc-900 tracking-tight">
                      {report.overallStatus === 'accepted' ? t('legalAuditAccepted') : 
                       report.overallStatus === 'needs_completion' ? t('legalAuditNeedsCompletion') : 
                       t('legalAuditRejected')}
                    </h2>
                    <p className="text-sm font-medium text-zinc-500">{t('legalAuditStatus')}</p>
                  </div>
                </div>

                <div className="flex flex-wrap justify-center md:justify-start gap-3">
                  <button 
                    onClick={() => setReport(null)}
                    className="px-6 py-2.5 bg-zinc-900 text-white rounded-xl text-xs font-bold hover:bg-zinc-800 transition-all"
                  >
                    {language === 'ar' ? 'إعادة الفحص' : 'Re-audit'}
                  </button>
                  <button className="px-6 py-2.5 bg-white border border-zinc-200 text-zinc-700 rounded-xl text-xs font-bold hover:bg-zinc-50 transition-all flex items-center gap-2">
                    <Download className="w-4 h-4" />
                    {language === 'ar' ? 'تصدير التقرير PDF' : 'Export Report PDF'}
                  </button>
                </div>
              </div>
            </div>

            <div className="bg-zinc-900 p-10 rounded-[3rem] text-white space-y-6">
              <h4 className="text-xs font-black uppercase tracking-[0.2em] text-zinc-400">{t('legalAuditRequirements')}</h4>
              <div className="space-y-4">
                {report.requirements.map((req, i) => (
                  <div key={i} className="flex items-start gap-3">
                    <div className="w-5 h-5 bg-brand/20 rounded-full flex items-center justify-center mt-0.5">
                      <ArrowRight className={`w-3 h-3 text-brand ${isRtl ? 'rotate-180' : ''}`} />
                    </div>
                    <p className="text-sm font-medium text-zinc-300">{req}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Document Details */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {renderDocCard(t('legalAuditTradeLicense'), report.documents.tradeLicense)}
            {renderDocCard(t('legalAuditRepCard'), report.documents.representativeCard)}
            {renderDocCard(t('legalAuditPermit'), report.documents.activityPermit)}
          </div>

          {/* Alerts & Location Analysis */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* Smart Alerts */}
            <div className="bg-white p-10 rounded-[3rem] border border-zinc-100 shadow-sm space-y-6">
              <div className="flex items-center gap-3 text-amber-500">
                <AlertTriangle className="w-6 h-6" />
                <h4 className="text-xs font-black uppercase tracking-[0.2em] text-zinc-400">{t('legalAuditAlerts')}</h4>
              </div>
              <div className="space-y-4">
                {report.alerts.map((alert, i) => (
                  <div 
                    key={i} 
                    className={`p-4 rounded-2xl border flex items-start gap-4 transition-all duration-300 ${
                      alert.type === 'critical' ? 'bg-red-50 border-red-100 text-red-700 shadow-sm shadow-red-500/5' :
                      alert.type === 'warning' ? 'bg-amber-50 border-amber-100 text-amber-700 shadow-sm shadow-amber-500/5' :
                      'bg-blue-50 border-blue-100 text-blue-700 shadow-sm shadow-blue-500/5'
                    }`}
                  >
                    <div className="mt-1">
                      {alert.type === 'critical' ? <XCircle className="w-4 h-4" /> :
                       alert.type === 'warning' ? <AlertTriangle className="w-4 h-4" /> :
                       <Info className="w-4 h-4" />}
                    </div>
                    <div className="space-y-1">
                      <p className="text-sm font-bold">{alert.message}</p>
                      {alert.daysRemaining !== undefined && (
                        <p className="text-[10px] font-black uppercase tracking-widest opacity-70">
                          {t('legalAuditExpiry')} {alert.daysRemaining} {t('legalAuditDays')}
                        </p>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Location Analysis */}
            {report.locationAnalysis && (
              <div className="bg-white p-10 rounded-[3rem] border border-zinc-100 shadow-sm space-y-6">
                <div className="flex items-center gap-3 text-brand">
                  <FileSearch className="w-6 h-6" />
                  <h4 className="text-xs font-black uppercase tracking-[0.2em] text-zinc-400">{t('legalAuditLocation')}</h4>
                </div>
                
                <div className="p-6 bg-zinc-50 rounded-[2rem] border border-zinc-100 space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-black text-zinc-400 uppercase tracking-widest">{t('status')}</span>
                    <div className={`px-3 py-1.5 rounded-xl text-[10px] font-black uppercase tracking-wider border flex items-center gap-1.5 transition-colors duration-500 ${
                      report.locationAnalysis.status === 'verified' ? 'text-emerald-700 bg-emerald-100 border-emerald-200 shadow-sm shadow-emerald-500/10' :
                      report.locationAnalysis.status === 'mismatch' ? 'text-red-700 bg-red-100 border-red-200 shadow-sm shadow-red-500/10' :
                      'text-amber-700 bg-amber-100 border-amber-200 shadow-sm shadow-amber-500/10'
                    }`}>
                      {report.locationAnalysis.status === 'verified' ? <CheckCircle2 className="w-3.5 h-3.5" /> :
                       report.locationAnalysis.status === 'mismatch' ? <XCircle className="w-3.5 h-3.5" /> :
                       <AlertTriangle className="w-3.5 h-3.5" />}
                      {report.locationAnalysis.status === 'verified' ? t('legalAuditLocationVerified') :
                       report.locationAnalysis.status === 'mismatch' ? t('legalAuditLocationMismatch') :
                       t('legalAuditLocationUncertain')}
                    </div>
                  </div>
                  
                  <p className="text-sm font-bold text-zinc-700 leading-relaxed">
                    {report.locationAnalysis.details}
                  </p>

                  <div className="space-y-2 pt-2 border-t border-zinc-200">
                    <p className="text-[10px] font-black text-zinc-400 uppercase tracking-widest">{t('legalAuditRecommendations')}</p>
                    {report.locationAnalysis.recommendations.map((rec, i) => (
                      <div key={i} className="flex items-start gap-2 text-[10px] text-zinc-600 font-bold">
                        <CheckCircle className="w-3 h-3 mt-0.5 flex-shrink-0 text-emerald-500" />
                        {rec}
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Recommendations */}
          <div className="bg-white p-10 rounded-[3rem] border border-zinc-100 shadow-sm space-y-6">
            <h4 className="text-xs font-black uppercase tracking-[0.2em] text-zinc-400">{t('legalAuditRecommendations')}</h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {report.recommendations.map((rec, i) => (
                <div key={i} className="flex items-start gap-4 p-6 bg-zinc-50 rounded-[2rem] border border-zinc-100">
                  <div className="w-10 h-10 bg-white rounded-xl flex items-center justify-center shadow-sm">
                    <Sparkles className="w-5 h-5 text-brand" />
                  </div>
                  <p className="text-sm font-bold text-zinc-700 leading-relaxed">{rec}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Preview Modal */}
      <AnimatePresence>
        {selectedFileForPreview && (
          <div className="fixed inset-0 z-[110] flex items-center justify-center p-4 md:p-8">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSelectedFileForPreview(null)}
              className="absolute inset-0 bg-zinc-950/80 backdrop-blur-sm"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="relative w-full max-w-5xl bg-white rounded-[3rem] overflow-hidden shadow-2xl flex flex-col max-h-[90vh]"
            >
              <div className="p-6 border-b border-zinc-100 flex items-center justify-between bg-white sticky top-0 z-10">
                <div className="flex items-center gap-4">
                  <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${selectedFileForPreview.type === 'image' ? 'bg-emerald-50 text-emerald-500' : 'bg-brand/5 text-brand'}`}>
                    {selectedFileForPreview.type === 'image' ? <ImageIcon className="w-5 h-5" /> : <FileText className="w-5 h-5" />}
                  </div>
                  <div>
                    <h3 className="font-black text-zinc-900 tracking-tight truncate max-w-[200px] md:max-w-md">
                      {selectedFileForPreview.file.name}
                    </h3>
                    <p className="text-[10px] font-black text-zinc-400 uppercase tracking-widest">
                      {(selectedFileForPreview.file.size / 1024 / 1024).toFixed(2)} MB • {selectedFileForPreview.file.type}
                    </p>
                  </div>
                </div>
                <button 
                  onClick={() => setSelectedFileForPreview(null)}
                  className="w-10 h-10 bg-zinc-50 rounded-full flex items-center justify-center hover:bg-zinc-100 transition-colors"
                >
                  <X className="w-5 h-5 text-zinc-400" />
                </button>
              </div>

              <div className="flex-1 overflow-auto bg-zinc-50 p-4 md:p-8 flex items-center justify-center min-h-[400px]">
                {selectedFileForPreview.type === 'image' ? (
                  <img 
                    src={selectedFileForPreview.preview} 
                    alt="Full Preview" 
                    className="max-w-full max-h-full object-contain rounded-2xl shadow-lg"
                    referrerPolicy="no-referrer"
                  />
                ) : (
                  <iframe 
                    src={selectedFileForPreview.preview} 
                    className="w-full h-full min-h-[600px] rounded-2xl border border-zinc-200 bg-white"
                    title="Document Preview"
                  />
                )}
              </div>

              <div className="p-6 border-t border-zinc-100 bg-white flex justify-end gap-3">
                <button 
                  onClick={() => setSelectedFileForPreview(null)}
                  className="px-6 py-2.5 bg-zinc-100 text-zinc-600 rounded-xl text-xs font-bold hover:bg-zinc-200 transition-all"
                >
                  {language === 'ar' ? 'إغلاق' : 'Close'}
                </button>
                <button 
                  onClick={() => {
                    const idx = files.findIndex(f => f.preview === selectedFileForPreview.preview);
                    if (idx !== -1) removeFile(idx);
                    setSelectedFileForPreview(null);
                  }}
                  className="px-6 py-2.5 bg-red-50 text-red-600 rounded-xl text-xs font-bold hover:bg-red-100 transition-all flex items-center gap-2"
                >
                  <XCircle className="w-4 h-4" />
                  {language === 'ar' ? 'حذف الملف' : 'Delete File'}
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}

function Sparkles({ className }: { className?: string }) {
  return (
    <svg 
      className={className} 
      viewBox="0 0 24 24" 
      fill="none" 
      stroke="currentColor" 
      strokeWidth="2" 
      strokeLinecap="round" 
      strokeLinejoin="round"
    >
      <path d="m12 3-1.912 5.813a2 2 0 0 1-1.275 1.275L3 12l5.813 1.912a2 2 0 0 1 1.275 1.275L12 21l1.912-5.813a2 2 0 0 1 1.275-1.275L21 12l-5.813-1.912a2 2 0 0 1-1.275-1.275L12 3Z" />
      <path d="M5 3v4" />
      <path d="M19 17v4" />
      <path d="M3 5h4" />
      <path d="M17 19h4" />
    </svg>
  );
}
