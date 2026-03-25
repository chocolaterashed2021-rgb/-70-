import React from 'react';
import { motion } from 'motion/react';
import { useLanguage } from '../contexts/LanguageContext';
import { User as FirebaseUser } from 'firebase/auth';
import { User, Mail, Shield } from 'lucide-react';

export default function Profile({ user }: { user: FirebaseUser | null }) {
  const { t } = useLanguage();

  return (
    <div className="max-w-4xl mx-auto p-4 lg:p-8 space-y-8">
      <div className="flex flex-col space-y-2">
        <h1 className="text-3xl font-black font-display text-zinc-900 tracking-tight">{t('profile')}</h1>
      </div>
      
      <div className="bg-white rounded-[3rem] border border-zinc-100 p-8 md:p-12 shadow-sm space-y-8">
        <div className="flex items-center gap-6">
          <div className="w-24 h-24 bg-gradient-to-br from-brand to-brand-gold rounded-[2rem] flex items-center justify-center text-white text-3xl font-bold shadow-xl shadow-brand/20">
            {user?.displayName?.[0] || user?.email?.[0]?.toUpperCase() || <User className="w-10 h-10" />}
          </div>
          <div className="space-y-1">
            <h2 className="text-2xl font-black text-zinc-900">{user?.displayName || 'مستخدم'}</h2>
            <p className="text-zinc-500 font-medium">{user?.email}</p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="p-6 bg-zinc-50 rounded-3xl border border-zinc-100 flex items-center gap-4">
            <div className="w-12 h-12 bg-white rounded-2xl flex items-center justify-center text-zinc-400 shadow-sm">
              <Mail className="w-6 h-6" />
            </div>
            <div>
              <p className="text-sm text-zinc-500 font-medium">البريد الإلكتروني</p>
              <p className="font-bold text-zinc-900">{user?.email}</p>
            </div>
          </div>
          <div className="p-6 bg-zinc-50 rounded-3xl border border-zinc-100 flex items-center gap-4">
            <div className="w-12 h-12 bg-white rounded-2xl flex items-center justify-center text-zinc-400 shadow-sm">
              <Shield className="w-6 h-6" />
            </div>
            <div>
              <p className="text-sm text-zinc-500 font-medium">حالة الحساب</p>
              <p className="font-bold text-emerald-600">نشط</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
