import React from 'react';
import { motion } from 'motion/react';
import { useLanguage } from '../contexts/LanguageContext';
import { Bell } from 'lucide-react';

export default function Notifications() {
  const { t } = useLanguage();

  return (
    <div className="max-w-4xl mx-auto p-4 lg:p-8 space-y-8">
      <div className="flex flex-col space-y-2">
        <h1 className="text-3xl font-black font-display text-zinc-900 tracking-tight">{t('notifications')}</h1>
      </div>
      
      <div className="bg-white rounded-3xl border border-zinc-100 p-12 flex flex-col items-center justify-center text-center space-y-4 shadow-sm">
        <div className="w-16 h-16 bg-zinc-50 rounded-2xl flex items-center justify-center text-zinc-400">
          <Bell className="w-8 h-8" />
        </div>
        <p className="text-zinc-500 font-medium">لا توجد إشعارات حالياً</p>
      </div>
    </div>
  );
}
