import React from 'react';
import { motion } from 'motion/react';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer, 
  LineChart, 
  Line, 
  PieChart, 
  Pie, 
  Cell,
  AreaChart,
  Area
} from 'recharts';
import { useLanguage } from '../contexts/LanguageContext';
import { 
  TrendingUp, 
  Users, 
  FileCheck, 
  AlertCircle, 
  ArrowUpRight, 
  ArrowDownRight,
  Activity,
  ShieldCheck,
  Zap
} from 'lucide-react';

const data = [
  { name: 'Jan', audits: 400, compliance: 85, risk: 15 },
  { name: 'Feb', audits: 300, compliance: 88, risk: 12 },
  { name: 'Mar', audits: 600, compliance: 82, risk: 18 },
  { name: 'Apr', audits: 800, compliance: 90, risk: 10 },
  { name: 'May', audits: 500, compliance: 87, risk: 13 },
  { name: 'Jun', audits: 700, compliance: 92, risk: 8 },
];

const pieData = [
  { name: 'Compliant', value: 75, color: '#10b981' },
  { name: 'Warning', value: 15, color: '#f59e0b' },
  { name: 'Critical', value: 10, color: '#ef4444' },
];

export default function Statistics() {
  const { t, language } = useLanguage();

  return (
    <div className="max-w-7xl mx-auto p-4 lg:p-8 space-y-8">
      <div className="flex flex-col space-y-2">
        <h1 className="text-3xl font-black font-display text-zinc-900 tracking-tight">{t('statistics')}</h1>
        <p className="text-zinc-500 font-medium">{t('performanceAnalysis')}</p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {[
          { label: t('totalAudits'), value: '3,240', change: '+12.5%', icon: FileCheck, color: 'text-blue-600', bg: 'bg-blue-50' },
          { label: t('complianceRate'), value: '92.4%', change: '+2.1%', icon: ShieldCheck, color: 'text-emerald-600', bg: 'bg-emerald-50' },
          { label: t('activeUsers'), value: '850', change: '+5.4%', icon: Users, color: 'text-purple-600', bg: 'bg-purple-50' },
          { label: t('riskLevel'), value: t('low'), change: '-4.2%', icon: AlertCircle, color: 'text-amber-600', bg: 'bg-amber-50' },
        ].map((stat, idx) => (
          <motion.div 
            key={idx}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: idx * 0.1 }}
            className="bg-white p-6 rounded-[2.5rem] border border-zinc-100 shadow-sm space-y-4"
          >
            <div className="flex items-center justify-between">
              <div className={`w-12 h-12 ${stat.bg} ${stat.color} rounded-2xl flex items-center justify-center`}>
                <stat.icon className="w-6 h-6" />
              </div>
              <div className={`flex items-center gap-1 text-xs font-black ${stat.change.startsWith('+') ? 'text-emerald-600' : 'text-red-600'}`}>
                {stat.change}
                {stat.change.startsWith('+') ? <ArrowUpRight className="w-3 h-3" /> : <ArrowDownRight className="w-3 h-3" />}
              </div>
            </div>
            <div className="space-y-1">
              <p className="text-[10px] font-black text-zinc-400 uppercase tracking-widest">{stat.label}</p>
              <p className="text-2xl font-black text-zinc-900">{stat.value}</p>
            </div>
          </motion.div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Main Chart */}
        <div className="lg:col-span-8 bg-white p-8 rounded-[3rem] border border-zinc-100 shadow-sm space-y-6">
          <div className="flex items-center justify-between">
            <h3 className="font-black text-zinc-900 uppercase tracking-widest text-sm flex items-center gap-2">
              <Activity className="w-4 h-4 text-brand" />
              {t('monthlyAuditActivity')}
            </h3>
            <select className="text-xs font-bold bg-zinc-50 border border-zinc-100 rounded-xl px-4 py-2 focus:outline-none">
              <option>{t('last6Months')}</option>
              <option>{t('lastYear')}</option>
            </select>
          </div>
          <div className="h-[300px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={data}>
                <defs>
                  <linearGradient id="colorAudits" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10b981" stopOpacity={0.1}/>
                    <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f4f4f5" />
                <XAxis 
                  dataKey="name" 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{ fontSize: 10, fontWeight: 700, fill: '#a1a1aa' }}
                  dy={10}
                />
                <YAxis 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{ fontSize: 10, fontWeight: 700, fill: '#a1a1aa' }}
                />
                <Tooltip 
                  contentStyle={{ borderRadius: '1rem', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
                />
                <Area 
                  type="monotone" 
                  dataKey="audits" 
                  stroke="#10b981" 
                  strokeWidth={3}
                  fillOpacity={1} 
                  fill="url(#colorAudits)" 
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Pie Chart */}
        <div className="lg:col-span-4 bg-white p-8 rounded-[3rem] border border-zinc-100 shadow-sm space-y-6">
          <h3 className="font-black text-zinc-900 uppercase tracking-widest text-sm flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-emerald-500" />
            {t('complianceDistribution')}
          </h3>
          <div className="h-[250px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={pieData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={80}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {pieData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="space-y-3">
            {pieData.map((item, idx) => (
              <div key={idx} className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 rounded-full" style={{ backgroundColor: item.color }} />
                  <span className="text-xs font-bold text-zinc-600">
                    {item.name === 'Compliant' ? t('compliant') : item.name === 'Warning' ? t('warning') : t('critical')}
                  </span>
                </div>
                <span className="text-xs font-black text-zinc-900">{item.value}%</span>
              </div>
            ))}
          </div>
        </div>

        {/* Performance Metrics */}
        <div className="lg:col-span-12 grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="bg-zinc-900 p-8 rounded-[3rem] text-white space-y-6">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-emerald-500 rounded-2xl flex items-center justify-center">
                <Zap className="w-5 h-5" />
              </div>
              <h3 className="font-black uppercase tracking-widest text-xs">{t('aiPerformance')}</h3>
            </div>
            <div className="space-y-4">
              <div className="space-y-2">
                <div className="flex justify-between text-[10px] font-black uppercase tracking-widest text-zinc-400">
                  <span>{t('accuracyRate')}</span>
                  <span>99.2%</span>
                </div>
                <div className="h-1.5 bg-white/10 rounded-full overflow-hidden">
                  <div className="h-full bg-emerald-500 w-[99.2%]" />
                </div>
              </div>
              <div className="space-y-2">
                <div className="flex justify-between text-[10px] font-black uppercase tracking-widest text-zinc-400">
                  <span>{t('processingSpeed')}</span>
                  <span>0.8 {t('docPerSec')}</span>
                </div>
                <div className="h-1.5 bg-white/10 rounded-full overflow-hidden">
                  <div className="h-full bg-blue-500 w-[85%]" />
                </div>
              </div>
            </div>
          </div>

          <div className="md:col-span-2 bg-white p-8 rounded-[3rem] border border-zinc-100 shadow-sm space-y-6">
            <h3 className="font-black text-zinc-900 uppercase tracking-widest text-sm flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-brand" />
              {t('monthlyComplianceRate')}
            </h3>
            <div className="h-[150px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={data}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f4f4f5" />
                  <XAxis dataKey="name" hide />
                  <YAxis hide domain={[70, 100]} />
                  <Tooltip />
                  <Line 
                    type="monotone" 
                    dataKey="compliance" 
                    stroke="#10b981" 
                    strokeWidth={4} 
                    dot={{ r: 4, fill: '#10b981', strokeWidth: 2, stroke: '#fff' }}
                    activeDot={{ r: 6 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
