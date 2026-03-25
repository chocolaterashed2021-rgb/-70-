import React from 'react';
import { motion } from 'motion/react';
import { useLanguage } from '../contexts/LanguageContext';
import { Bot, ShieldCheck, Globe, Coins, FileText, ArrowLeft, ArrowRight, CheckCircle2 } from 'lucide-react';

export default function ServiceDetails({ serviceId, onViewChange }: { serviceId: string, onViewChange: (view: any, options?: any) => void }) {
  const { t, language, isRtl } = useLanguage();

  const getServiceData = () => {
    switch (serviceId) {
      case 'advisorTool':
        return {
          title: t('advisorTitle'),
          desc: t('advisorDesc'),
          icon: Bot,
          color: 'from-blue-500 to-cyan-500',
          features: [
            language === 'ar' ? 'استشارات جمركية فورية' : 'Instant customs consultations',
            language === 'ar' ? 'تحليل المستندات والصور' : 'Document and image analysis',
            language === 'ar' ? 'إجابات دقيقة وموثوقة' : 'Accurate and reliable answers'
          ]
        };
      case 'auditorTool':
        return {
          title: t('auditorTitle'),
          desc: t('auditorSubtitle'),
          icon: ShieldCheck,
          color: 'from-emerald-500 to-teal-500',
          features: [
            language === 'ar' ? 'تدقيق آلي للبيانات الجمركية' : 'Automated customs data auditing',
            language === 'ar' ? 'اكتشاف الأخطاء والتناقضات' : 'Detect errors and inconsistencies',
            language === 'ar' ? 'تقارير مفصلة وتوصيات' : 'Detailed reports and recommendations'
          ]
        };
      case 'legalAuditor':
        return {
          title: t('legalAuditTitle'),
          desc: t('legalAuditDesc'),
          icon: ShieldCheck,
          color: 'from-brand to-brand-dark',
          features: [
            language === 'ar' ? 'تحليل الرخص التجارية وبطاقات المندوبين' : 'Analysis of trade licenses and rep cards',
            language === 'ar' ? 'التحقق التلقائي من الصلاحية والنشاط' : 'Automatic validity and activity verification',
            language === 'ar' ? 'إصدار تقارير امتثال ذكية ونواقص' : 'Smart compliance and missing docs reports'
          ]
        };
      case 'tradeAdvisor':
        return {
          title: t('tradeTitle'),
          desc: t('tradeDesc'),
          icon: Globe,
          color: 'from-purple-500 to-pink-500',
          features: [
            language === 'ar' ? 'مقارنة الأسواق العالمية' : 'Global market comparison',
            language === 'ar' ? 'تحليل الرسوم الجمركية' : 'Customs duties analysis',
            language === 'ar' ? 'نصائح استباقية للتجار' : 'Proactive tips for traders'
          ]
        };
      case 'gold':
        return {
          title: t('goldPricesTitle'),
          desc: t('goldPricesSubtitle'),
          icon: Coins,
          color: 'from-amber-500 to-orange-500',
          features: [
            language === 'ar' ? 'تحديث مباشر للأسعار' : 'Live price updates',
            language === 'ar' ? 'أسعار الجرام والسبائك' : 'Gram and bullion prices',
            language === 'ar' ? 'دعم العملات (درهم ودولار)' : 'Currency support (AED & USD)'
          ]
        };
      case 'files':
        return {
          title: t('files'),
          desc: t('viewFiles'),
          icon: FileText,
          color: 'from-zinc-500 to-zinc-700',
          features: [
            language === 'ar' ? 'إدارة المستندات المرفوعة' : 'Manage uploaded documents',
            language === 'ar' ? 'سجل التدقيقات السابقة' : 'Previous audits history',
            language === 'ar' ? 'الوصول السريع للملفات' : 'Quick access to files'
          ]
        };
      default:
        return null;
    }
  };

  const service = getServiceData();

  if (!service) return null;

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="max-w-4xl mx-auto space-y-8 p-4 lg:p-8"
    >
      <button 
        onClick={() => onViewChange('services')}
        className="flex items-center gap-2 text-zinc-500 hover:text-zinc-900 font-bold transition-colors"
      >
        {isRtl ? <ArrowRight className="w-5 h-5" /> : <ArrowLeft className="w-5 h-5" />}
        {t('services')}
      </button>

      <div className="bg-white p-10 rounded-[3rem] border border-zinc-100 shadow-xl relative overflow-hidden">
        <div className={`absolute top-0 right-0 w-64 h-64 bg-gradient-to-br ${service.color} rounded-full -mr-32 -mt-32 blur-3xl opacity-20`} />
        
        <div className="relative z-10 flex flex-col md:flex-row gap-8 items-start">
          <div className={`w-24 h-24 rounded-[2.5rem] bg-gradient-to-br ${service.color} flex items-center justify-center text-white shadow-2xl shrink-0`}>
            <service.icon className="w-12 h-12" />
          </div>
          
          <div className="space-y-6 flex-1">
            <div className="space-y-2">
              <h1 className="text-4xl font-black font-display text-zinc-900 tracking-tight">{service.title}</h1>
              <p className="text-lg text-zinc-500 leading-relaxed">{service.desc}</p>
            </div>

            <div className="space-y-4">
              <h3 className="text-lg font-bold text-zinc-900">{language === 'ar' ? 'مميزات الخدمة' : 'Service Features'}</h3>
              <ul className="space-y-3">
                {service.features.map((feature, idx) => (
                  <li key={idx} className="flex items-center gap-3 text-zinc-600 font-medium">
                    <CheckCircle2 className="w-5 h-5 text-emerald-500 shrink-0" />
                    {feature}
                  </li>
                ))}
              </ul>
            </div>

            <div className="pt-8 flex gap-4">
              <button 
                onClick={() => onViewChange(serviceId)}
                className="px-8 py-4 bg-zinc-900 text-white rounded-2xl font-bold hover:bg-zinc-800 transition-all shadow-xl shadow-zinc-900/20 active:scale-[0.98]"
              >
                {t('requestService')}
              </button>
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
