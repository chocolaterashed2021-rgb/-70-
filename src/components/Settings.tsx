import React from 'react';
import { motion } from 'motion/react';
import { useLanguage } from '../contexts/LanguageContext';
import { Settings as SettingsIcon, Languages, Moon, Bell } from 'lucide-react';

export default function Settings() {
  const { t, language, setLanguage } = useLanguage();

  return (
    <div className="max-w-4xl mx-auto p-4 lg:p-8 space-y-8">
      <div className="flex flex-col space-y-2">
        <h1 className="text-3xl font-black font-display text-zinc-900 tracking-tight">{t('settings')}</h1>
      </div>
      
      <div className="bg-white rounded-[3rem] border border-zinc-100 p-8 md:p-12 shadow-sm space-y-8">
        <div className="space-y-6">
          <div className="flex items-center justify-between p-6 bg-zinc-50 rounded-3xl border border-zinc-100">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-white rounded-2xl flex items-center justify-center text-zinc-400 shadow-sm">
                <Languages className="w-6 h-6" />
              </div>
              <div>
                <h3 className="font-bold text-zinc-900">{t('languageSetting')}</h3>
                <p className="text-sm text-zinc-500 font-medium">{t('changeLanguage')}</p>
              </div>
            </div>
            <button 
              onClick={() => setLanguage(language === 'ar' ? 'en' : 'ar')}
              className="px-6 py-3 bg-zinc-900 text-white rounded-xl font-bold hover:bg-zinc-800 transition-colors"
            >
              {language === 'ar' ? 'English' : 'العربية'}
            </button>
          </div>

          <div className="flex items-center justify-between p-6 bg-zinc-50 rounded-3xl border border-zinc-100 opacity-50 cursor-not-allowed">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-white rounded-2xl flex items-center justify-center text-zinc-400 shadow-sm">
                <Moon className="w-6 h-6" />
              </div>
              <div>
                <h3 className="font-bold text-zinc-900">{t('darkMode')}</h3>
                <p className="text-sm text-zinc-500 font-medium">{t('comingSoon')}</p>
              </div>
            </div>
            <div className="w-12 h-6 bg-zinc-200 rounded-full relative">
              <div className="absolute left-1 top-1 w-4 h-4 bg-white rounded-full" />
            </div>
          </div>

          <div className="flex items-center justify-between p-6 bg-zinc-50 rounded-3xl border border-zinc-100 opacity-50 cursor-not-allowed">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-white rounded-2xl flex items-center justify-center text-zinc-400 shadow-sm">
                <Bell className="w-6 h-6" />
              </div>
              <div>
                <h3 className="font-bold text-zinc-900">{t('appNotifications')}</h3>
                <p className="text-sm text-zinc-500 font-medium">{t('comingSoon')}</p>
              </div>
            </div>
            <div className="w-12 h-6 bg-zinc-200 rounded-full relative">
              <div className="absolute left-1 top-1 w-4 h-4 bg-white rounded-full" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
