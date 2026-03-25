import React from 'react';
import { 
  MessageSquare, 
  FileCheck, 
  ShieldAlert, 
  TrendingUp, 
  Coins, 
  FileText, 
  ChevronRight,
  Activity,
  Zap,
  Globe,
  Clock,
  ArrowUpRight
} from 'lucide-react';
import { motion } from 'motion/react';
import { useLanguage } from '../contexts/LanguageContext';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { cn } from '../lib/utils';

interface DashboardProps {
  onViewChange: (view: string, options?: any) => void;
  recentAudits: any[];
  user: any;
}

const chartData = [
  { name: 'Jan', value: 400 },
  { name: 'Feb', value: 300 },
  { name: 'Mar', value: 600 },
  { name: 'Apr', value: 800 },
  { name: 'May', value: 500 },
  { name: 'Jun', value: 900 },
  { name: 'Jul', value: 700 },
];

export default function Dashboard({ onViewChange, recentAudits, user }: DashboardProps) {
  const { t, language } = useLanguage();

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1
      }
    }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0 }
  };

  return (
    <motion.div 
      variants={containerVariants}
      initial="hidden"
      animate="visible"
      className="p-6 lg:p-10 space-y-10 max-w-7xl mx-auto h-full overflow-y-auto custom-scrollbar"
    >
      {/* Hero Section - Bento Card Large */}
      <motion.section 
        variants={itemVariants}
        className="relative overflow-hidden bg-gradient-to-br from-brand via-brand-dark to-zinc-900 rounded-5xl p-8 lg:p-14 text-white shadow-2xl shadow-brand/30 border border-white/10"
      >
        {/* Decorative elements */}
        <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-brand-gold/20 rounded-full -translate-y-1/2 translate-x-1/2 blur-[120px] animate-pulse" />
        <div className="absolute bottom-0 left-0 w-[300px] h-[300px] bg-brand/10 rounded-full translate-y-1/2 -translate-x-1/2 blur-[80px]" />
        <div className="absolute top-1/2 left-1/4 w-px h-1/2 bg-gradient-to-b from-transparent via-white/20 to-transparent" />
        
        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-12">
          <div className="space-y-8 max-w-xl">
            <div className="inline-flex items-center gap-2 px-5 py-2.5 bg-white/10 backdrop-blur-xl rounded-full border border-white/20 text-[10px] font-black uppercase tracking-[0.2em] text-brand-gold shadow-lg">
              <div className="w-2 h-2 bg-brand-gold rounded-full animate-ping" />
              <span>{t('systemActive')}</span>
            </div>
            <div className="space-y-4">
              <h1 className="text-5xl lg:text-7xl font-black font-display tracking-tighter leading-[0.9]">
                {t('welcomeBack')}, <br />
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-brand-gold via-orange-400 to-brand-gold animate-shimmer bg-[length:200%_auto]">
                  {user?.displayName?.split(' ')[0] || t('guest')}
                </span>
              </h1>
              <p className="text-white/70 text-xl font-medium leading-relaxed max-w-md">
                {t('dashboardSubtitle')}
              </p>
            </div>
            <div className="flex flex-wrap gap-5 pt-4">
              <button 
                onClick={() => onViewChange('audit')}
                className="group relative px-10 py-5 bg-white text-brand font-black rounded-2xl shadow-2xl hover:shadow-brand/40 transition-all active:scale-95 flex items-center gap-3 overflow-hidden"
              >
                <div className="absolute inset-0 bg-gradient-to-r from-brand-gold/0 via-brand-gold/10 to-brand-gold/0 translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-1000" />
                <span className="relative z-10">{t('startAudit')}</span>
                <ArrowUpRight className="w-6 h-6 transition-transform group-hover:translate-x-1 group-hover:-translate-y-1 relative z-10" />
              </button>
              <button 
                onClick={() => onViewChange('chat')}
                className="px-10 py-5 bg-white/5 backdrop-blur-xl border border-white/10 text-white font-black rounded-2xl hover:bg-white/10 transition-all active:scale-95 shadow-xl"
              >
                {t('askAdvisor')}
              </button>
            </div>
          </div>

          <div className="relative group">
            <div className="absolute -inset-4 bg-brand-gold/20 rounded-[3rem] blur-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
            <div className="relative bg-white/5 backdrop-blur-2xl border border-white/10 rounded-4xl p-12 flex flex-col items-center justify-center text-center min-w-[320px] shadow-2xl">
              <div className="relative mb-6">
                <svg className="w-40 h-40 transform -rotate-90 drop-shadow-[0_0_15px_rgba(255,165,0,0.3)]">
                  <circle
                    cx="80"
                    cy="80"
                    r="72"
                    stroke="currentColor"
                    strokeWidth="10"
                    fill="transparent"
                    className="text-white/5"
                  />
                  <circle
                    cx="80"
                    cy="80"
                    r="72"
                    stroke="currentColor"
                    strokeWidth="10"
                    fill="transparent"
                    strokeDasharray={452.4}
                    strokeDashoffset={452.4 * (1 - 0.85)}
                    strokeLinecap="round"
                    className="text-brand-gold transition-all duration-1000 ease-out"
                  />
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                  <span className="text-5xl font-black font-display tracking-tighter">85%</span>
                  <span className="text-[10px] font-black uppercase tracking-[0.2em] text-white/40 mt-1">{t('auditScore')}</span>
                </div>
              </div>
              <div className="flex items-center gap-2 text-emerald-400 font-black text-xs bg-emerald-400/10 px-4 py-2 rounded-full border border-emerald-400/20">
                <TrendingUp className="w-4 h-4" />
                <span>+12% {t('lastMonth')}</span>
              </div>
            </div>
          </div>
        </div>
      </motion.section>

      {/* Bento Grid Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
        <StatCard 
          icon={FileCheck} 
          label={t('totalAudits')} 
          value="1,284" 
          trend="+5.4%" 
          color="bg-brand/10 text-brand"
          delay={0.1}
        />
        <StatCard 
          icon={ShieldAlert} 
          label={t('riskAlerts')} 
          value="12" 
          trend="-2.1%" 
          color="bg-red-500/10 text-red-500"
          delay={0.2}
        />
        <StatCard 
          icon={Coins} 
          label={t('goldPricesTitle')} 
          value="AED 245.50" 
          trend="+0.8%" 
          color="bg-brand-gold/10 text-brand-gold"
          delay={0.3}
        />
        <StatCard 
          icon={MessageSquare} 
          label={t('aiInteractions')} 
          value="452" 
          trend="+18%" 
          color="bg-emerald-500/10 text-emerald-500"
          delay={0.4}
        />
      </div>

      {/* Charts & Activity - Main Bento Area */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
        {/* Compliance Trends Chart */}
        <motion.div 
          variants={itemVariants}
          className="lg:col-span-2 bento-card overflow-hidden group"
        >
          <div className="absolute top-0 right-0 w-64 h-64 bg-brand/5 rounded-full -translate-y-1/2 translate-x-1/2 blur-3xl group-hover:bg-brand/10 transition-colors duration-500" />
          
          <div className="relative z-10 flex flex-col sm:flex-row sm:items-center justify-between gap-6 mb-12">
            <div className="space-y-2">
              <h3 className="text-2xl font-black text-zinc-900 font-display tracking-tight">{t('complianceTrends')}</h3>
              <p className="text-sm text-zinc-400 font-bold">{t('monthlyOverview')}</p>
            </div>
            <div className="flex gap-1.5 p-1.5 bg-zinc-100/50 backdrop-blur-sm rounded-2xl border border-zinc-200/50">
              {['1D', '1W', '1M', 'ALL'].map(p => (
                <button 
                  key={p} 
                  className={cn(
                    "px-5 py-2.5 rounded-xl text-[10px] font-black transition-all",
                    p === '1M' ? "bg-white text-brand shadow-md" : "text-zinc-400 hover:text-zinc-600 hover:bg-white/50"
                  )}
                >
                  {p}
                </button>
              ))}
            </div>
          </div>
          <div className="h-[380px] w-full relative z-10">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData}>
                <defs>
                  <linearGradient id="colorValue" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#FF8C00" stopOpacity={0.4}/>
                    <stop offset="95%" stopColor="#FF8C00" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f0f0f0" />
                <XAxis 
                  dataKey="name" 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{fontSize: 11, fill: '#A1A1AA', fontWeight: 800}} 
                  dy={15} 
                />
                <YAxis 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{fontSize: 11, fill: '#A1A1AA', fontWeight: 800}} 
                />
                <Tooltip 
                  contentStyle={{ 
                    borderRadius: '24px', 
                    border: '1px solid rgba(0,0,0,0.05)', 
                    boxShadow: '0 25px 50px -12px rgba(0,0,0,0.15)',
                    padding: '16px 20px',
                    background: 'rgba(255,255,255,0.95)',
                    backdropFilter: 'blur(10px)'
                  }}
                  itemStyle={{ fontWeight: 900, color: '#FF8C00' }}
                  labelStyle={{ fontWeight: 800, marginBottom: '4px', color: '#18181B' }}
                />
                <Area 
                  type="monotone" 
                  dataKey="value" 
                  stroke="#FF8C00" 
                  strokeWidth={5} 
                  fillOpacity={1} 
                  fill="url(#colorValue)" 
                  animationDuration={2500}
                  strokeLinecap="round"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </motion.div>

        {/* Recent Activity Feed */}
        <motion.div 
          variants={itemVariants}
          className="bento-card flex flex-col group relative overflow-hidden"
        >
          <div className="absolute bottom-0 left-0 w-48 h-48 bg-brand-gold/5 rounded-full translate-y-1/2 -translate-x-1/2 blur-3xl" />
          
          <div className="relative z-10 flex items-center justify-between mb-10">
            <h3 className="text-2xl font-black text-zinc-900 font-display tracking-tight">{t('recentActivity')}</h3>
            <div className="p-3 bg-brand/10 rounded-2xl">
              <Activity className="w-6 h-6 text-brand" />
            </div>
          </div>
          <div className="relative z-10 flex-1 space-y-8 overflow-y-auto custom-scrollbar pr-2">
            <ActivityItem 
              icon={FileText} 
              title={t('hsCodeAudit')} 
              time={t('minsAgo')} 
              status="completed" 
              color="text-brand"
              bg="bg-brand/10"
            />
            <ActivityItem 
              icon={ShieldAlert} 
              title={t('riskDetected')} 
              time={t('minsAgo')} 
              status="alert" 
              color="text-red-500"
              bg="bg-red-500/10"
            />
            <ActivityItem 
              icon={MessageSquare} 
              title={t('aiConsultation')} 
              time={t('hoursAgo')} 
              status="completed" 
              color="text-emerald-500"
              bg="bg-emerald-500/10"
            />
            <ActivityItem 
              icon={Globe} 
              title={t('globalSync')} 
              time={t('hoursAgo')} 
              status="pending" 
              color="text-blue-500"
              bg="bg-blue-500/10"
            />
            <ActivityItem 
              icon={Clock} 
              title={t('systemBackup')} 
              time={t('hoursAgo')} 
              status="completed" 
              color="text-zinc-500"
              bg="bg-zinc-500/10"
            />
          </div>
          <button className="relative z-10 mt-10 w-full py-5 bg-zinc-50 text-zinc-900 font-black rounded-2xl hover:bg-zinc-100 transition-all text-sm flex items-center justify-center gap-2 border border-zinc-200/50">
            {t('viewAll')}
            <ChevronRight className="w-5 h-5" />
          </button>
        </motion.div>
      </div>
    </motion.div>
  );
}

function StatCard({ icon: Icon, label, value, trend, color, delay }: any) {
  return (
    <motion.div
      variants={{
        hidden: { opacity: 0, y: 20 },
        visible: { opacity: 1, y: 0 }
      }}
      className="bento-card !p-8 group relative overflow-hidden"
    >
      <div className="absolute top-0 right-0 w-32 h-32 bg-current opacity-[0.02] rounded-full -translate-y-1/2 translate-x-1/2 blur-2xl transition-all group-hover:opacity-[0.05]" />
      
      <div className={cn("w-16 h-16 rounded-3xl flex items-center justify-center mb-8 transition-all duration-500 group-hover:scale-110 group-hover:rotate-6 shadow-lg", color)}>
        <Icon className="w-8 h-8" />
      </div>
      <div className="space-y-3">
        <span className="text-[11px] font-black text-zinc-400 uppercase tracking-[0.25em]">{label}</span>
        <div className="flex items-end justify-between gap-4">
          <span className="text-4xl font-black text-zinc-900 font-display tracking-tighter">{value}</span>
          <div className={cn(
            "flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-[10px] font-black shadow-sm",
            trend.startsWith('+') ? "bg-emerald-500/10 text-emerald-600" : "bg-red-500/10 text-red-600"
          )}>
            {trend.startsWith('+') ? <TrendingUp className="w-3.5 h-3.5" /> : <TrendingUp className="w-3.5 h-3.5 rotate-180" />}
            {trend}
          </div>
        </div>
      </div>
    </motion.div>
  );
}

function ActivityItem({ icon: Icon, title, time, status, color, bg }: any) {
  return (
    <div className="flex items-center gap-5 group cursor-pointer">
      <div className={cn("w-14 h-14 rounded-2xl flex items-center justify-center transition-all duration-500 group-hover:scale-110 group-hover:rotate-3 shadow-md", bg, color)}>
        <Icon className="w-7 h-7" />
      </div>
      <div className="flex-1 flex flex-col min-w-0">
        <span className="text-base font-black text-zinc-900 truncate group-hover:text-brand transition-colors tracking-tight">{title}</span>
        <span className="text-xs text-zinc-400 font-bold mt-0.5">{time}</span>
      </div>
      <div className="relative">
        <div className={cn(
          "w-3 h-3 rounded-full ring-4 ring-white shadow-sm",
          status === 'completed' ? "bg-emerald-500" : status === 'alert' ? "bg-red-500" : "bg-brand-gold"
        )} />
        {status === 'alert' && (
          <div className="absolute inset-0 w-3 h-3 bg-red-500 rounded-full animate-ping opacity-40" />
        )}
      </div>
    </div>
  );
}
