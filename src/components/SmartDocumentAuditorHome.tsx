import React from 'react';
import { motion } from 'motion/react';
import { 
  FileText, 
  Truck, 
  CreditCard, 
  Headphones, 
  Home, 
  Grid, 
  Bell, 
  User,
  ChevronRight,
  Bot,
  ShieldCheck,
  Globe,
  Coins,
  TrendingUp,
  Settings
} from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';
import { cn } from '../lib/utils';

interface SmartDocumentAuditorHomeProps {
  onViewChange: (view: any, options?: any) => void;
}

export default function SmartDocumentAuditorHome({ onViewChange }: SmartDocumentAuditorHomeProps) {
  const { t, language } = useLanguage();

  const services = [
    { id: 'goldIntelligence', label: t('gicsTitle'), icon: Coins, color: 'bg-amber-500', gradient: 'from-amber-400 to-amber-600' },
    { id: 'advisorTool', label: t('advisorTitle'), icon: Bot, color: 'bg-brand', gradient: 'from-brand to-brand-dark' },
    { id: 'auditorTool', label: t('auditorTitle'), icon: ShieldCheck, color: 'bg-zinc-900', gradient: 'from-zinc-800 to-zinc-950' },
    { id: 'legalAuditor', label: t('legalAuditTitle'), icon: ShieldCheck, color: 'bg-brand', gradient: 'from-brand/80 to-brand' },
    { id: 'tradeAdvisor', label: t('tradeTitle'), icon: Globe, color: 'bg-brand-gold', gradient: 'from-brand-gold to-amber-600' },
    { id: 'customsDeclaration', label: t('customsDeclaration'), icon: FileText, color: 'bg-brand', gradient: 'from-brand/80 to-brand' },
    { id: 'history', label: t('shipmentTracking'), icon: Truck, color: 'bg-zinc-900', gradient: 'from-zinc-800 to-zinc-950' },
    { id: 'gold', label: t('feesAndTaxes'), icon: CreditCard, color: 'bg-brand-gold', gradient: 'from-brand-gold to-amber-600' },
    { id: 'statistics', label: t('statistics'), icon: TrendingUp, color: 'bg-emerald-500', gradient: 'from-emerald-400 to-emerald-600' },
    { id: 'settings', label: t('settings'), icon: Settings, color: 'bg-zinc-500', gradient: 'from-zinc-400 to-zinc-600' },
  ];

  return (
    <div className="p-4 lg:p-8 flex flex-col relative overflow-hidden">
      {/* Header */}
      <header className="pb-12 flex flex-col items-center relative z-10">
        <div className="mt-8 text-center space-y-2">
          <h1 className="text-4xl font-black text-zinc-900 font-display tracking-tight">
            {t('appName')}
          </h1>
          <p className="text-xs font-black text-zinc-400 uppercase tracking-[0.3em]">
            {t('smartServicesPortal')}
          </p>
        </div>
      </header>

      {/* Main Services Grid */}
      <main className="flex-1 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 max-w-5xl mx-auto w-full relative z-10">
        {services.map((service, i) => (
          <motion.button
            key={service.id}
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1, duration: 0.6, ease: [0.23, 1, 0.32, 1] }}
            whileHover={{ scale: 1.05, y: -8 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => {
              if (service.id === 'goldIntelligence') {
                onViewChange('goldIntelligence');
              } else if (service.id === 'customsDeclaration') {
                onViewChange('customsDeclaration');
              } else if (service.id === 'statistics') {
                onViewChange('statistics');
              } else if (service.id === 'settings') {
                onViewChange('settings');
              } else {
                onViewChange('serviceDetails', { serviceId: service.id });
              }
            }}
            className="bg-white p-8 rounded-[3rem] shadow-sm border border-zinc-100 flex flex-col items-center text-center group transition-all hover:shadow-2xl hover:border-brand/20"
          >
            <div className={cn(
              "w-20 h-20 rounded-[1.5rem] flex items-center justify-center text-white mb-6 shadow-2xl group-hover:rotate-12 transition-all duration-500 bg-gradient-to-br",
              service.gradient
            )}>
              <service.icon className="w-10 h-10" />
            </div>
            <span className="text-lg font-black text-zinc-900 leading-tight tracking-tight group-hover:text-brand transition-colors">
              {service.label}
            </span>
            <div className="mt-4 w-8 h-1 bg-zinc-100 rounded-full group-hover:w-16 group-hover:bg-brand transition-all duration-500" />
          </motion.button>
        ))}
      </main>
    </div>
  );
}
