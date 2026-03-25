import React from 'react';
import { motion } from 'motion/react';
import { useLanguage } from '../contexts/LanguageContext';
import { Bot, ShieldCheck, Globe, Coins, FileText, ChevronRight } from 'lucide-react';

export default function ServicesList({ onViewChange }: { onViewChange: (view: any, options?: any) => void }) {
  const { t, language, isRtl } = useLanguage();

  const services = [
    {
      id: 'advisorTool',
      title: t('advisorTitle'),
      description: t('advisorDesc'),
      icon: Bot,
      color: 'from-blue-500 to-cyan-500',
      bg: 'bg-blue-50'
    },
    {
      id: 'auditorTool',
      title: t('auditorTitle'),
      description: t('auditorSubtitle'),
      icon: ShieldCheck,
      color: 'from-emerald-500 to-teal-500',
      bg: 'bg-emerald-50'
    },
    {
      id: 'tradeAdvisor',
      title: t('tradeTitle'),
      description: t('tradeDesc'),
      icon: Globe,
      color: 'from-purple-500 to-pink-500',
      bg: 'bg-purple-50'
    },
    {
      id: 'gold',
      title: t('goldPricesTitle'),
      description: t('goldPricesSubtitle'),
      icon: Coins,
      color: 'from-amber-500 to-orange-500',
      bg: 'bg-amber-50'
    },
    {
      id: 'files',
      title: t('files'),
      description: t('viewFiles'),
      icon: FileText,
      color: 'from-zinc-500 to-zinc-700',
      bg: 'bg-zinc-50'
    }
  ];

  return (
    <div className="max-w-6xl mx-auto space-y-8 p-4 lg:p-8">
      <div className="flex flex-col space-y-2">
        <h1 className="text-3xl font-black font-display text-zinc-900 tracking-tight">{t('services')}</h1>
        <p className="text-zinc-500 font-medium">{language === 'ar' ? 'استكشف خدماتنا الذكية والمبتكرة' : 'Explore our smart and innovative services'}</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {services.map((service, idx) => (
          <motion.button
            key={service.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: idx * 0.1 }}
            onClick={() => onViewChange('serviceDetails', { serviceId: service.id })}
            className="bg-white p-6 rounded-[2rem] border border-zinc-100 shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-300 text-start group relative overflow-hidden flex flex-col h-full"
          >
            <div className={`absolute top-0 right-0 w-32 h-32 ${service.bg} rounded-full -mr-16 -mt-16 blur-3xl opacity-50 group-hover:opacity-100 transition-opacity`} />
            
            <div className={`w-14 h-14 rounded-2xl bg-gradient-to-br ${service.color} flex items-center justify-center text-white shadow-lg mb-6 relative z-10 group-hover:scale-110 transition-transform`}>
              <service.icon className="w-7 h-7" />
            </div>
            
            <div className="flex-1 relative z-10 space-y-2">
              <h3 className="text-xl font-black text-zinc-900 tracking-tight">{service.title}</h3>
              <p className="text-sm text-zinc-500 leading-relaxed line-clamp-3">{service.description}</p>
            </div>

            <div className="mt-6 flex items-center text-sm font-bold text-zinc-400 group-hover:text-brand transition-colors relative z-10">
              {t('serviceDetails')}
              <ChevronRight className={`w-4 h-4 ml-1 ${isRtl ? 'rotate-180 mr-1 ml-0' : ''}`} />
            </div>
          </motion.button>
        ))}
      </div>
    </div>
  );
}
