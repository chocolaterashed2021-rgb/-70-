import { FileCheck, MessageSquare, Calendar, Trash2, ShieldCheck, Activity } from 'lucide-react';
import { motion } from 'motion/react';
import { db } from '../firebase';
import { doc, deleteDoc } from 'firebase/firestore';
import { useLanguage } from '../contexts/LanguageContext';

function cn(...inputs: any[]) {
  return inputs.filter(Boolean).join(' ');
}

interface HistoryProps {
  chats: any[];
  audits: any[];
  onViewChange: (view: any, options?: any) => void;
}

export default function HistoryView({ chats, audits, onViewChange }: HistoryProps) {
  const { t, language } = useLanguage();
  const handleDelete = async (collectionName: string, id: string) => {
    if (!window.confirm(language === 'ar' ? 'هل أنت متأكد من حذف هذا السجل؟' : 'Are you sure you want to delete this record?')) return;
    try {
      await deleteDoc(doc(db, collectionName, id));
    } catch (error) {
      console.error('Delete error:', error);
    }
  };

  const getAuditIcon = (type: string) => {
    switch (type) {
      case 'legal': return <ShieldCheck className="w-8 h-8" />;
      case 'gold': return <Activity className="w-8 h-8" />;
      default: return <FileCheck className="w-8 h-8" />;
    }
  };

  const getAuditView = (type: string) => {
    switch (type) {
      case 'legal': return 'legalAuditor';
      case 'gold': return 'goldIntelligence';
      default: return 'audit';
    }
  };

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="p-6 lg:p-10 space-y-12 max-w-7xl mx-auto h-full overflow-y-auto custom-scrollbar"
    >
      <header className="relative text-center space-y-6 py-12 overflow-hidden rounded-[3rem] bg-white border border-zinc-100 shadow-2xl shadow-zinc-200/50 group">
        <div className="absolute top-0 right-0 w-96 h-96 bg-brand/5 rounded-full -translate-y-1/2 translate-x-1/2 blur-3xl group-hover:bg-brand/10 transition-colors duration-700" />
        <div className="absolute bottom-0 left-0 w-64 h-64 bg-brand-gold/5 rounded-full translate-y-1/2 -translate-x-1/2 blur-3xl group-hover:bg-brand-gold/10 transition-colors duration-700" />
        
        <div className="relative z-10 space-y-4">
          <h1 className="text-5xl lg:text-6xl font-black font-display text-zinc-900 tracking-tight">{t('historyTitle')}</h1>
          <p className="text-zinc-500 max-w-2xl mx-auto text-lg font-medium leading-relaxed">
            {t('historySubtitle')}
          </p>
        </div>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
        {/* Chat History */}
        <section className="space-y-8">
          <div className="flex items-center justify-between px-4">
            <h2 className="text-2xl font-black font-display text-zinc-900 flex items-center gap-4">
              <div className="w-14 h-14 bg-brand/10 rounded-2xl flex items-center justify-center text-brand shadow-lg shadow-brand/10 transform transition-transform group-hover:scale-110">
                <MessageSquare className="w-7 h-7" />
              </div>
              {t('chatHistory')}
            </h2>
            <span className="text-[10px] font-black text-brand uppercase tracking-[0.2em] bg-brand/5 px-4 py-2 rounded-full border border-brand/10">
              {chats.length} {t('chatCount')}
            </span>
          </div>
          
          <div className="bg-white rounded-[3rem] border border-zinc-100 shadow-xl overflow-hidden divide-y divide-zinc-50 group">
            {chats.length > 0 ? (
              chats.map((chat, i) => (
                <motion.div 
                  key={chat.id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.05 }}
                  className="p-8 flex items-center justify-between hover:bg-brand/[0.02] transition-all group/row relative overflow-hidden"
                >
                  <div className="absolute left-0 top-0 w-1 h-full bg-brand scale-y-0 group-hover/row:scale-y-100 transition-transform origin-top duration-500" />
                  
                  <div className="flex items-center gap-6 cursor-pointer flex-1" onClick={() => onViewChange('chat', { chatId: chat.id })}>
                    <div className="w-16 h-16 bg-zinc-50 text-zinc-400 rounded-[1.5rem] flex items-center justify-center group-hover/row:bg-brand/10 group-hover/row:text-brand transition-all duration-500 shadow-sm group-hover/row:shadow-md group-hover/row:rotate-3">
                      <MessageSquare className="w-8 h-8" />
                    </div>
                    <div className="space-y-2">
                      <p className="text-lg font-black text-zinc-900 group-hover/row:text-brand transition-colors truncate max-w-[300px] tracking-tight">{chat.title}</p>
                      <div className="flex items-center gap-4 text-xs text-zinc-400 font-bold">
                        <div className="flex items-center gap-1.5">
                          <Calendar className="w-3.5 h-3.5" />
                          {chat.createdAt?.toDate() ? new Date(chat.createdAt.toDate()).toLocaleDateString(language === 'ar' ? 'ar-SA' : 'en-US') : t('today')}
                        </div>
                        <div className="w-1.5 h-1.5 bg-zinc-200 rounded-full" />
                        <span className="bg-zinc-100 px-2 py-0.5 rounded-md">{chat.messages?.length || 0} {t('messagesCount')}</span>
                      </div>
                    </div>
                  </div>
                  <button 
                    onClick={(e) => { e.stopPropagation(); handleDelete('chats', chat.id); }}
                    className="p-4 text-zinc-300 hover:text-red-500 hover:bg-red-50 rounded-2xl opacity-0 group-hover/row:opacity-100 transition-all transform hover:scale-110 active:scale-90"
                  >
                    <Trash2 className="w-6 h-6" />
                  </button>
                </motion.div>
              ))
            ) : (
              <div className="p-24 text-center space-y-6">
                <div className="w-24 h-24 bg-zinc-50 rounded-[2rem] flex items-center justify-center mx-auto shadow-inner">
                  <MessageSquare className="w-12 h-12 text-zinc-200" />
                </div>
                <div className="space-y-2">
                  <p className="text-xl font-black text-zinc-900 tracking-tight">{t('noChatHistory')}</p>
                  <p className="text-sm text-zinc-400 font-medium">Start a new conversation to see it here.</p>
                </div>
              </div>
            )}
          </div>
        </section>

        {/* Audit History */}
        <section className="space-y-8">
          <div className="flex items-center justify-between px-4">
            <h2 className="text-2xl font-black font-display text-zinc-900 flex items-center gap-4">
              <div className="w-14 h-14 bg-brand-gold/10 rounded-2xl flex items-center justify-center text-brand-gold shadow-lg shadow-brand-gold/10 transform transition-transform group-hover:scale-110">
                <FileCheck className="w-7 h-7" />
              </div>
              {t('auditHistory')}
            </h2>
            <span className="text-[10px] font-black text-brand-gold uppercase tracking-[0.2em] bg-brand-gold/5 px-4 py-2 rounded-full border border-brand-gold/10">
              {audits.length} {t('auditCount')}
            </span>
          </div>

          <div className="bg-white rounded-[3rem] border border-zinc-100 shadow-xl overflow-hidden divide-y divide-zinc-50 group">
            {audits.length > 0 ? (
              audits.map((audit, i) => (
                <motion.div 
                  key={audit.id}
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.05 }}
                  className="p-8 flex items-center justify-between hover:bg-brand-gold/[0.02] transition-all group/row relative overflow-hidden"
                >
                  <div className="absolute right-0 top-0 w-1 h-full bg-brand-gold scale-y-0 group-hover/row:scale-y-100 transition-transform origin-top duration-500" />
                  
                  <div className="flex items-center gap-6 cursor-pointer flex-1" onClick={() => onViewChange(getAuditView(audit.type), { auditId: audit.id })}>
                    <div className="w-16 h-16 bg-zinc-50 text-zinc-400 rounded-[1.5rem] flex items-center justify-center group-hover/row:bg-brand-gold/10 group-hover/row:text-brand-gold transition-all duration-500 shadow-sm group-hover/row:shadow-md group-hover/row:rotate-3">
                      {getAuditIcon(audit.type)}
                    </div>
                    <div className="space-y-2">
                      <p className="text-lg font-black text-zinc-900 group-hover/row:text-brand-gold transition-colors truncate max-w-[300px] tracking-tight">{audit.fileName}</p>
                      <div className="flex items-center gap-4 text-xs text-zinc-400 font-bold">
                        <div className="flex items-center gap-1.5">
                          <Calendar className="w-3.5 h-3.5" />
                          {audit.createdAt?.toDate() ? new Date(audit.createdAt.toDate()).toLocaleDateString(language === 'ar' ? 'ar-SA' : 'en-US') : t('today')}
                        </div>
                        <div className="w-1.5 h-1.5 bg-zinc-200 rounded-full" />
                        <span className={cn(
                          "px-3 py-1 rounded-md font-black text-[10px] uppercase tracking-wider",
                          audit.readiness > 80 ? "bg-emerald-500/10 text-emerald-600" : "bg-brand-gold/10 text-brand-gold"
                        )}>
                          {t('readinessLabel')} {audit.readiness}%
                        </span>
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <button 
                      onClick={(e) => { e.stopPropagation(); handleDelete('audits', audit.id); }}
                      className="p-4 text-zinc-300 hover:text-red-500 hover:bg-red-50 rounded-2xl opacity-0 group-hover/row:opacity-100 transition-all transform hover:scale-110 active:scale-90"
                    >
                      <Trash2 className="w-6 h-6" />
                    </button>
                  </div>
                </motion.div>
              ))
            ) : (
              <div className="p-24 text-center space-y-6">
                <div className="w-24 h-24 bg-zinc-50 rounded-[2rem] flex items-center justify-center mx-auto shadow-inner">
                  <FileCheck className="w-12 h-12 text-zinc-200" />
                </div>
                <div className="space-y-2">
                  <p className="text-xl font-black text-zinc-900 tracking-tight">{t('noAuditHistory')}</p>
                  <p className="text-sm text-zinc-400 font-medium">Upload a document to start your first audit.</p>
                </div>
              </div>
            )}
          </div>
        </section>
      </div>
    </motion.div>
  );
}
