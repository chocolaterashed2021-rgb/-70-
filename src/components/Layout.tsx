import React, { useState, useEffect } from 'react';
import { auth, db, handleFirestoreError, OperationType } from '../firebase';
import { onAuthStateChanged, signInWithPopup, GoogleAuthProvider, signOut, User as FirebaseUser } from 'firebase/auth';
import { LayoutDashboard, MessageSquare, FileCheck, History, LogOut, Menu, X, ShieldAlert, Languages, Coins, FileText, Home, User, Bot, ShieldCheck, Globe, Bell, Settings, TrendingUp, Grid } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { useLanguage } from '../contexts/LanguageContext';
import { cn } from '../lib/utils';

interface LayoutProps {
  children: React.ReactNode;
  activeView: string;
  onViewChange: (view: any) => void;
  user: FirebaseUser | null;
}

export default function Layout({ children, activeView, onViewChange, user }: LayoutProps) {
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const { t, language, setLanguage } = useLanguage();

  const navItems = [
    { id: 'home', label: t('home'), icon: Home },
    { id: 'goldIntelligence', label: t('gicsTitle'), icon: Coins },
    { id: 'statistics', label: t('statistics'), icon: TrendingUp },
    { id: 'notifications', label: t('notifications'), icon: Bell },
    { id: 'profile', label: t('profile'), icon: User },
    { id: 'settings', label: t('settings'), icon: Settings },
  ];

  const handleLogin = async () => {
    try {
      await signInWithPopup(auth, new GoogleAuthProvider());
    } catch (error) {
      console.error('Login error:', error);
    }
  };

  const handleLogout = async () => {
    try {
      await signOut(auth);
    } catch (error) {
      console.error('Logout error:', error);
    }
  };

  return (
    <div className="flex h-screen bg-[#fdfdfd] overflow-hidden">
      {/* Sidebar - Hidden on mobile, shown on desktop */}
      <aside className="hidden lg:flex w-72 bg-white border-l border-zinc-100 flex-col shadow-[4px_0_24px_rgba(0,0,0,0.02)] relative overflow-hidden">
        {/* Decorative elements */}
        <div className="absolute top-0 right-0 w-32 h-32 bg-brand/5 rounded-full -mr-16 -mt-16 blur-3xl opacity-50" />
        <div className="absolute bottom-0 left-0 w-32 h-32 bg-brand-gold/5 rounded-full -ml-16 -mb-16 blur-3xl opacity-50" />

        <div className="p-8 relative z-10">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 bg-gradient-to-br from-brand to-brand-gold rounded-2xl flex items-center justify-center text-white shadow-lg shadow-brand/20 transform hover:rotate-6 transition-transform duration-500">
              <ShieldAlert className="w-7 h-7" />
            </div>
            <div className="flex flex-col">
              <span className="text-xl font-black font-display tracking-tight text-zinc-900 leading-none">{t('appName')}</span>
              <span className="text-[10px] font-bold text-brand uppercase tracking-widest mt-1">{t('tagline')}</span>
            </div>
          </div>
        </div>

        <nav className="flex-1 px-4 py-4 space-y-2 overflow-y-auto relative z-10 custom-scrollbar">
          {navItems.map((item) => (
            <button
              key={item.id}
              onClick={() => onViewChange(item.id)}
              className={cn(
                "w-full flex items-center gap-4 px-5 py-4 rounded-2xl transition-all duration-500 group relative overflow-hidden",
                activeView === item.id 
                  ? "bg-brand text-white shadow-lg shadow-brand/20" 
                  : "text-zinc-500 hover:bg-zinc-50 hover:text-zinc-900"
              )}
            >
              {activeView === item.id && (
                <motion.div
                  layoutId="nav-glow"
                  className="absolute inset-0 bg-gradient-to-r from-white/0 via-white/10 to-white/0 animate-shimmer"
                />
              )}
              <item.icon className={cn(
                "w-5 h-5 transition-all duration-500 relative z-10",
                activeView === item.id ? "text-white scale-110" : "text-zinc-400 group-hover:text-brand group-hover:scale-110"
              )} />
              <span className="text-sm font-bold tracking-tight relative z-10">{item.label}</span>
              
              {activeView === item.id && (
                <motion.div
                  layoutId="sidebar-active-indicator"
                  className="absolute left-0 w-1.5 h-6 bg-white rounded-r-full"
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                />
              )}
            </button>
          ))}
        </nav>

        <div className="p-6 border-t border-zinc-50 space-y-4 relative z-10 bg-white/80 backdrop-blur-sm">
          <button
            onClick={() => setLanguage(language === 'ar' ? 'en' : 'ar')}
            className="w-full flex items-center justify-between px-5 py-4 bg-zinc-50 rounded-2xl text-xs font-bold text-zinc-500 hover:text-brand hover:bg-brand/5 transition-all duration-300 group"
          >
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-xl bg-white shadow-sm flex items-center justify-center group-hover:scale-110 transition-transform">
                <Languages className="w-4 h-4" />
              </div>
              <span>{language === 'ar' ? 'English' : 'العربية'}</span>
            </div>
            <div className="w-1.5 h-1.5 rounded-full bg-brand/30 group-hover:bg-brand animate-pulse" />
          </button>

          {user ? (
            <div className="flex items-center justify-between px-2 py-2 bg-zinc-50/50 rounded-2xl border border-zinc-100/50">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-gradient-to-br from-brand/10 to-brand-gold/10 rounded-xl flex items-center justify-center text-brand font-bold text-sm shadow-inner">
                  {user.displayName?.[0] || user.email?.[0]?.toUpperCase()}
                </div>
                <div className="flex flex-col overflow-hidden">
                  <span className="text-xs font-bold text-zinc-900 truncate">{user.displayName || user.email?.split('@')[0]}</span>
                  <span className="text-[10px] text-zinc-400 truncate font-medium">{user.email}</span>
                </div>
              </div>
              <button 
                onClick={handleLogout}
                className="p-2 text-zinc-300 hover:text-red-500 hover:bg-red-50 rounded-lg transition-all duration-300"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <button
              onClick={handleLogin}
              className="w-full py-4 bg-gradient-to-r from-brand to-brand-gold text-white rounded-2xl font-bold text-sm hover:shadow-xl hover:shadow-brand/30 transition-all duration-500 active:scale-[0.98]"
            >
              {t('login')}
            </button>
          )}
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0 relative">
        {/* Header */}
        <header className="h-24 flex items-center justify-between px-8 lg:px-12 bg-white/80 backdrop-blur-xl border-b border-zinc-100/80 z-20 sticky top-0">
          <div className="flex flex-col">
            <h2 className="text-2xl font-black text-zinc-900 font-display tracking-tight">
              {navItems.find(i => i.id === activeView)?.label || t('home')}
            </h2>
            <p className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest mt-1">
              {new Date().toLocaleDateString(language === 'ar' ? 'ar-AE' : 'en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
            </p>
          </div>

          <div className="flex items-center gap-4">
            <div className="hidden md:flex items-center gap-2 px-4 py-2 bg-zinc-50 rounded-xl border border-zinc-100">
              <div className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse" />
              <span className="text-[10px] font-bold text-zinc-500 uppercase tracking-wider">{t('systemOnline')}</span>
            </div>
            <div className="w-12 h-12 bg-white rounded-2xl shadow-sm border border-zinc-100 flex items-center justify-center text-zinc-400 hover:text-brand hover:border-brand/30 transition-all duration-300 cursor-pointer group">
              <User className="w-6 h-6 group-hover:scale-110 transition-transform" />
            </div>
          </div>
        </header>

        {/* View Content */}
        <main className="flex-1 overflow-y-auto relative pb-24 lg:pb-0">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeView}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.3 }}
              className="h-full"
            >
              {children}
            </motion.div>
          </AnimatePresence>
        </main>

        {/* Bottom Navigation for Mobile */}
        <nav className="lg:hidden fixed bottom-0 left-0 right-0 bg-white border-t border-zinc-100 px-4 py-3 flex items-center justify-between z-50 shadow-[0_-10px_40px_rgba(0,0,0,0.04)]">
          {navItems.map((item) => (
            <button
              key={item.id}
              onClick={() => onViewChange(item.id)}
              className={cn(
                "flex flex-col items-center gap-1 transition-all duration-300 min-w-[50px]",
                activeView === item.id ? "text-brand scale-110" : "text-zinc-300"
              )}
            >
              <item.icon className="w-5 h-5" />
              <span className="text-[8px] font-black uppercase tracking-tighter">{item.label}</span>
            </button>
          ))}
        </nav>
      </div>
    </div>
  );
}
