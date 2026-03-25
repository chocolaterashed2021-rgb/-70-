import React from 'react';
import { Coins, TrendingUp, Calendar, Clock, User } from 'lucide-react';
import { motion } from 'motion/react';
import { useLanguage } from '../contexts/LanguageContext';

export default function GoldPrices() {
  const { t, language } = useLanguage();

  const goldPerGram = [
    { label: t('gold24k'), aed: '572.11', usd: '155.89' },
    { label: t('gold22k'), aed: '524.44', usd: '142.90' },
    { label: t('gold21k'), aed: '500.60', usd: '136.40' },
    { label: t('gold18k'), aed: '429.08', usd: '116.92' },
    { label: t('gold14k'), aed: '333.73', usd: '90.94' },
    { label: t('ounceSell'), aed: '17,794.62', usd: '4,848.67' },
    { label: t('ounceBuy'), aed: '17,798.29', usd: '4,849.67' },
  ];

  const bullionPrices = [
    { label: t('gram1'), aed: '629.32', usd: '171.48' },
    { label: t('gram2_5'), aed: '1,501.79', usd: '409.21' },
    { label: t('gram5'), aed: '2,974.98', usd: '810.62' },
    { label: t('coin21k'), aed: '4,805.74', usd: '1,309.47' },
    { label: t('coin22k'), aed: '5,034.58', usd: '1,371.82' },
    { label: t('coin24k'), aed: '5,492.27', usd: '1,496.53' },
    { label: t('gram10'), aed: '5,881.31', usd: '1,602.54' },
    { label: t('gram20'), aed: '11,682.52', usd: '3,183.25' },
    { label: t('ounceBar'), aed: '17,377.75', usd: '4,735.08' },
    { label: t('halfOunce'), aed: '9,101.95', usd: '2,480.09' },
    { label: t('ounceBarFull'), aed: '18,114.92', usd: '4,935.95' },
    { label: t('gram50'), aed: '29,006.06', usd: '7,903.56' },
    { label: t('gram100'), aed: '57,897.70', usd: '15,775.94' },
    { label: t('tola'), aed: '6,859.84', usd: '1,869.17' },
    { label: t('kilo1'), aed: '576,116.48', usd: '156,979.97' },
    { label: t('halfKilo'), aed: '288,573.14', usd: '78,630.28' },
  ];

  const formatCurrency = (value: string, currency: 'AED' | 'USD') => {
    const num = parseFloat(value.replace(/,/g, ''));
    return new Intl.NumberFormat(language === 'ar' ? 'ar-AE' : 'en-US', {
      style: 'currency',
      currency: currency,
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    }).format(num);
  };

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-12 max-w-7xl mx-auto p-4 lg:p-8"
    >
      <header className="flex flex-col lg:flex-row lg:items-center justify-between gap-8 bg-white p-10 rounded-[3rem] border border-zinc-100 shadow-2xl shadow-zinc-200/50 relative overflow-hidden group">
        <div className="absolute top-0 right-0 w-64 h-64 bg-brand-gold/5 rounded-full -translate-y-1/2 translate-x-1/2 blur-3xl group-hover:bg-brand-gold/10 transition-colors duration-700" />
        
        <div className="relative z-10 flex items-center gap-6">
          <div className="w-20 h-20 bg-gradient-to-br from-brand-gold to-brand-dark rounded-[2.5rem] flex items-center justify-center text-white shadow-2xl shadow-brand-gold/30 transform transition-transform duration-500 group-hover:scale-110 group-hover:rotate-6">
            <Coins className="w-10 h-10" />
          </div>
          <div className={language === 'ar' ? 'text-right space-y-1' : 'text-left space-y-1'}>
            <h2 className="text-4xl font-black font-display text-zinc-900 tracking-tight">{t('goldPricesTitle')}</h2>
            <p className="text-zinc-500 font-bold text-lg">{t('goldPricesSubtitle')}</p>
          </div>
        </div>
        
        <div className="relative z-10 flex flex-col items-end gap-3">
          <div className="flex items-center gap-4 px-8 py-4 bg-brand-gold/5 rounded-2xl border border-brand-gold/20 shadow-inner">
            <div className="p-2 bg-brand-gold/10 rounded-xl">
              <Clock className="w-5 h-5 text-brand-gold" />
            </div>
            <div className="flex flex-col">
              <span className="text-xs font-black text-brand-gold uppercase tracking-widest">{t('lastUpdate')}</span>
              <span className="text-xl font-black text-zinc-900 font-display">11:32 AM</span>
            </div>
          </div>
          <p className="text-[10px] text-zinc-400 font-black uppercase tracking-[0.3em] px-2">
            2026/03/18
          </p>
        </div>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
        {/* Gram Prices Table */}
        <section className="bg-white rounded-[3rem] border border-zinc-100 shadow-xl overflow-hidden group">
          <div className="p-10 border-b border-zinc-50 bg-zinc-50/30 flex items-center justify-between">
            <div className="space-y-1">
              <h3 className="text-2xl font-black text-zinc-900 font-display tracking-tight">{t('goldPrices')}</h3>
              <p className="text-xs text-zinc-400 font-bold uppercase tracking-widest">{t('perGram')}</p>
            </div>
            <div className="p-3 bg-brand/10 rounded-2xl">
              <TrendingUp className="w-6 h-6 text-brand" />
            </div>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-zinc-50/50 text-zinc-400 font-black uppercase tracking-[0.15em] text-[10px]">
                  <th className="px-8 py-6 text-start">{t('unit')}</th>
                  <th className="px-8 py-6 text-center">{t('priceAED')}</th>
                  <th className="px-8 py-6 text-center">{t('priceUSD')}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-50">
                {goldPerGram.map((item, i) => (
                  <tr key={i} className="hover:bg-brand-gold/[0.02] transition-colors group/row">
                    <td className="px-8 py-6 font-black text-zinc-900 text-base tracking-tight group-hover/row:text-brand transition-colors">{item.label}</td>
                    <td className="px-8 py-6 text-center">
                      <span className="px-4 py-2 bg-brand-gold/5 text-brand-gold font-black font-display text-lg rounded-xl border border-brand-gold/10">
                        {formatCurrency(item.aed, 'AED')}
                      </span>
                    </td>
                    <td className="px-8 py-6 text-center font-black text-zinc-400 text-base">{formatCurrency(item.usd, 'USD')}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {/* Bullion Prices Table */}
        <section className="bg-white rounded-[3rem] border border-zinc-100 shadow-xl overflow-hidden group">
          <div className="p-10 border-b border-zinc-50 bg-zinc-50/30 flex items-center justify-between">
            <div className="space-y-1">
              <h3 className="text-2xl font-black text-zinc-900 font-display tracking-tight">{t('bullionTitle')}</h3>
              <p className="text-xs text-zinc-400 font-bold uppercase tracking-widest">{t('investmentGrade')}</p>
            </div>
            <div className="p-3 bg-brand-gold/10 rounded-2xl">
              <Coins className="w-6 h-6 text-brand-gold" />
            </div>
          </div>
          <div className="overflow-x-auto max-h-[600px] overflow-y-auto custom-scrollbar">
            <table className="w-full text-sm">
              <thead className="sticky top-0 z-10 bg-white/95 backdrop-blur-md">
                <tr className="text-zinc-400 font-black uppercase tracking-[0.15em] text-[10px] border-b border-zinc-50">
                  <th className="px-8 py-6 text-start">{t('bullionSize')}</th>
                  <th className="px-8 py-6 text-center">{t('priceAED')}</th>
                  <th className="px-8 py-6 text-center">{t('priceUSD')}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-50">
                {bullionPrices.map((item, i) => (
                  <tr key={i} className="hover:bg-brand-gold/[0.02] transition-colors group/row">
                    <td className="px-8 py-6 font-black text-zinc-900 text-base tracking-tight group-hover/row:text-brand-gold transition-colors">{item.label}</td>
                    <td className="px-8 py-6 text-center">
                      <span className="px-4 py-2 bg-brand-gold/5 text-brand-gold font-black font-display text-lg rounded-xl border border-brand-gold/10">
                        {formatCurrency(item.aed, 'AED')}
                      </span>
                    </td>
                    <td className="px-8 py-6 text-center font-black text-zinc-400 text-base">{formatCurrency(item.usd, 'USD')}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </div>

      <footer className="bg-zinc-900 text-white p-12 rounded-[3rem] flex flex-col md:flex-row items-center justify-between gap-10 relative overflow-hidden">
        <div className="absolute top-0 left-0 w-64 h-64 bg-brand/10 rounded-full -translate-y-1/2 -translate-x-1/2 blur-3xl" />
        
        <div className="relative z-10 flex items-center gap-6">
          <div className="w-16 h-16 bg-white/5 backdrop-blur-xl border border-white/10 rounded-[1.5rem] flex items-center justify-center shadow-2xl">
            <User className="w-8 h-8 text-brand-gold" />
          </div>
          <div className="space-y-1">
            <p className="text-[10px] text-zinc-500 font-black uppercase tracking-[0.3em]">Author</p>
            <p className="text-2xl font-black font-display tracking-tight">سعد الناصر</p>
          </div>
        </div>
        <div className="relative z-10 text-center md:text-right max-w-lg">
          <p className="text-base text-zinc-400 font-medium leading-relaxed italic">
            {language === 'ar' 
              ? 'يوضح جدول أسعار جرام الذهب سعر الذهب الخام. يتم تحديث البيانات بشكل دوري لضمان الدقة والشفافية في التعاملات.'
              : 'The gold price table shows the price of raw gold. Data is updated periodically to ensure accuracy and transparency in transactions.'}
          </p>
        </div>
      </footer>
    </motion.div>
  );
}
