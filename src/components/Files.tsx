import React from 'react';
import { FileText, Download, Eye, Trash2, Search, Filter, ShieldCheck, Activity } from 'lucide-react';
import { motion } from 'motion/react';
import { useLanguage } from '../contexts/LanguageContext';
import { Audit } from '../types';
import { cn } from '../lib/utils';

interface FilesProps {
  audits: Audit[];
}

export default function FilesView({ audits }: FilesProps) {
  const { t, language } = useLanguage();
  const [searchTerm, setSearchTerm] = React.useState('');

  const filteredAudits = audits.filter(audit => 
    audit.fileName.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const getAuditIcon = (type: string) => {
    switch (type) {
      case 'legal': return <ShieldCheck className="w-6 h-6" />;
      case 'gold': return <Activity className="w-6 h-6" />;
      default: return <FileText className="w-6 h-6" />;
    }
  };

  const getAuditTypeLabel = (type: string) => {
    switch (type) {
      case 'legal': return t('legalAuditTitle');
      case 'gold': return t('goldIntelligenceTitle');
      default: return t('documentAuditorTitle');
    }
  };

  return (
    <div className="space-y-10">
      {/* Header Section */}
      <div className="relative p-10 rounded-[3rem] bg-zinc-900 overflow-hidden group">
        <div className="absolute inset-0 bg-gradient-to-br from-brand/20 via-transparent to-brand-gold/20 opacity-50 group-hover:opacity-70 transition-opacity duration-700" />
        <div className="absolute -top-24 -right-24 w-64 h-64 bg-brand/10 rounded-full blur-3xl animate-pulse" />
        <div className="absolute -bottom-24 -left-24 w-64 h-64 bg-brand-gold/10 rounded-full blur-3xl animate-pulse delay-700" />
        
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-8">
          <div className="space-y-2">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 bg-brand rounded-2xl flex items-center justify-center shadow-lg shadow-brand/20">
                <FileText className="w-6 h-6 text-white" />
              </div>
              <h2 className="text-4xl font-black text-white font-display tracking-tight">{t('files')}</h2>
            </div>
            <p className="text-zinc-400 font-medium text-sm max-w-md">
              {language === 'ar' 
                ? 'إدارة ومراجعة كافة المستندات والبيانات الجمركية المؤرشفة.' 
                : 'Manage and review all archived customs documents and declarations.'}
            </p>
          </div>
          
          <div className="flex items-center gap-4">
            <div className="relative group/search">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-zinc-500 group-focus-within/search:text-brand transition-colors" />
              <input
                type="text"
                placeholder={t('search')}
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-12 pr-6 py-4 bg-white/5 border border-white/10 rounded-2xl text-white text-sm focus:outline-none focus:border-brand/50 focus:bg-white/10 w-full md:w-80 transition-all backdrop-blur-md"
              />
            </div>
            <button className="p-4 bg-white/5 border border-white/10 rounded-2xl text-zinc-400 hover:text-brand hover:border-brand/50 hover:bg-white/10 transition-all backdrop-blur-md group/filter">
              <Filter className="w-6 h-6 group-hover/filter:rotate-180 transition-transform duration-500" />
            </button>
          </div>
        </div>
      </div>

      {/* Table Section */}
      <div className="bg-white rounded-[3rem] border border-zinc-100 shadow-2xl shadow-zinc-200/50 overflow-hidden relative">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-zinc-50/50 border-b border-zinc-100">
                <th className="px-8 py-6 text-[11px] font-black text-zinc-400 uppercase tracking-[0.2em]">{t('fileName')}</th>
                <th className="px-8 py-6 text-[11px] font-black text-zinc-400 uppercase tracking-[0.2em]">{t('date')}</th>
                <th className="px-8 py-6 text-[11px] font-black text-zinc-400 uppercase tracking-[0.2em]">{t('status')}</th>
                <th className="px-8 py-6 text-[11px] font-black text-zinc-400 uppercase tracking-[0.2em] text-right">{t('actions')}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-50">
              {filteredAudits.map((audit, i) => (
                <motion.tr
                  key={audit.id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.05, duration: 0.5, ease: [0.23, 1, 0.32, 1] }}
                  className="hover:bg-zinc-50/80 transition-all group cursor-pointer"
                >
                  <td className="px-8 py-6">
                    <div className="flex items-center gap-4">
                      <div className="w-14 h-14 bg-white border border-zinc-100 rounded-2xl flex items-center justify-center text-brand shadow-sm group-hover:scale-110 group-hover:rotate-3 transition-all duration-500">
                        {getAuditIcon(audit.type)}
                      </div>
                      <div className="flex flex-col">
                        <span className="font-black text-zinc-900 group-hover:text-brand transition-colors">{audit.fileName}</span>
                        <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest">{getAuditTypeLabel(audit.type)}</span>
                      </div>
                    </div>
                  </td>
                  <td className="px-8 py-6">
                    <div className="flex flex-col">
                      <span className="text-sm font-bold text-zinc-600">
                        {new Date(audit.createdAt?.toDate()).toLocaleDateString(language === 'ar' ? 'ar-SA' : 'en-US')}
                      </span>
                      <span className="text-[10px] font-medium text-zinc-400">
                        {new Date(audit.createdAt?.toDate()).toLocaleTimeString(language === 'ar' ? 'ar-SA' : 'en-US', { hour: '2-digit', minute: '2-digit' })}
                      </span>
                    </div>
                  </td>
                  <td className="px-8 py-6">
                    <div className={cn(
                      "inline-flex items-center gap-2 px-4 py-2 rounded-xl text-[11px] font-black uppercase tracking-wider shadow-sm",
                      audit.readiness > 80 
                        ? "bg-emerald-50 text-emerald-600 border border-emerald-100" 
                        : "bg-amber-50 text-amber-600 border border-amber-100"
                    )}>
                      <div className={cn(
                        "w-1.5 h-1.5 rounded-full animate-pulse",
                        audit.readiness > 80 ? "bg-emerald-500" : "bg-amber-500"
                      )} />
                      {audit.readiness}% {t('ready')}
                    </div>
                  </td>
                  <td className="px-8 py-6">
                    <div className="flex items-center justify-end gap-3">
                      <button className="w-10 h-10 flex items-center justify-center text-zinc-400 hover:text-brand hover:bg-brand/10 border border-transparent hover:border-brand/20 rounded-xl transition-all duration-300">
                        <Eye className="w-5 h-5" />
                      </button>
                      <button className="w-10 h-10 flex items-center justify-center text-zinc-400 hover:text-brand-gold hover:bg-brand-gold/10 border border-transparent hover:border-brand-gold/20 rounded-xl transition-all duration-300">
                        <Download className="w-5 h-5" />
                      </button>
                      <button className="w-10 h-10 flex items-center justify-center text-zinc-400 hover:text-red-500 hover:bg-red-50 border border-transparent hover:border-red-100 rounded-xl transition-all duration-300">
                        <Trash2 className="w-5 h-5" />
                      </button>
                    </div>
                  </td>
                </motion.tr>
              ))}
              {filteredAudits.length === 0 && (
                <tr>
                  <td colSpan={4} className="px-8 py-32 text-center">
                    <motion.div 
                      initial={{ scale: 0.8, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      className="flex flex-col items-center"
                    >
                      <div className="w-24 h-24 bg-zinc-50 rounded-[2rem] flex items-center justify-center mb-6 relative">
                        <div className="absolute inset-0 bg-brand/5 rounded-[2rem] animate-ping" />
                        <FileText className="w-10 h-10 text-zinc-200 relative z-10" />
                      </div>
                      <h3 className="text-xl font-black text-zinc-900 mb-2">{t('noFilesFound')}</h3>
                      <p className="text-zinc-400 font-medium max-w-xs mx-auto">
                        {language === 'ar' 
                          ? 'لم يتم العثور على أي ملفات تطابق بحثك. جرب كلمات بحث أخرى.' 
                          : 'No files found matching your search. Try different keywords.'}
                      </p>
                    </motion.div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
