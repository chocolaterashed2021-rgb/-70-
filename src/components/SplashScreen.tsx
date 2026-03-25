import React, { useEffect } from 'react';
import { motion } from 'motion/react';
import { ShieldCheck } from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';

interface SplashScreenProps {
  onFinish: () => void;
}

export default function SplashScreen({ onFinish }: SplashScreenProps) {
  const { t } = useLanguage();
  useEffect(() => {
    const timer = setTimeout(() => {
      onFinish();
    }, 3500); // 3.5 seconds splash
    return () => clearTimeout(timer);
  }, [onFinish]);

  return (
    <div className="fixed inset-0 z-[100] bg-zinc-950 flex flex-col items-center justify-center overflow-hidden">
      {/* Atmospheric Background */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        <motion.div 
          animate={{ 
            scale: [1, 1.5, 1],
            opacity: [0.3, 0.6, 0.3],
            x: [0, 100, 0],
            y: [0, -100, 0],
          }}
          transition={{ duration: 15, repeat: Infinity, ease: "easeInOut" }}
          className="absolute top-0 right-0 w-[1000px] h-[1000px] bg-brand/20 rounded-full blur-[150px]" 
        />
        <motion.div 
          animate={{ 
            scale: [1, 1.3, 1],
            opacity: [0.2, 0.4, 0.2],
            x: [0, -150, 0],
            y: [0, 150, 0],
          }}
          transition={{ duration: 18, repeat: Infinity, ease: "easeInOut" }}
          className="absolute bottom-0 left-0 w-[800px] h-[800px] bg-brand-gold/15 rounded-full blur-[120px]" 
        />
        <div className="absolute inset-0 opacity-[0.05] bg-[radial-gradient(#F27D26_1px,transparent_1px)] [background-size:30px_30px]" />
        
        {/* Scanning Line Effect */}
        <motion.div
          animate={{ y: ["0%", "100%"] }}
          transition={{ duration: 4, repeat: Infinity, ease: "linear" }}
          className="absolute inset-x-0 h-px bg-gradient-to-r from-transparent via-brand/50 to-transparent z-20"
        />
      </div>

      {/* Main Content */}
      <div className="relative z-10 flex flex-col items-center justify-center">
        <motion.div
          initial={{ scale: 0.8, opacity: 0, y: 40 }}
          animate={{ scale: 1, opacity: 1, y: 0 }}
          transition={{ duration: 1.2, ease: [0.23, 1, 0.32, 1] }}
          className="relative mb-16"
        >
          {/* Glowing background */}
          <motion.div 
            animate={{ 
              scale: [1, 1.4, 1],
              opacity: [0.3, 0.7, 0.3]
            }}
            transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
            className="absolute inset-0 bg-brand/40 rounded-full blur-[80px]"
          />
          
          <div className="w-48 h-48 bg-zinc-900 rounded-[4rem] flex items-center justify-center shadow-[0_0_50px_rgba(242,125,38,0.3)] relative z-10 border border-zinc-800">
            <motion.div
              animate={{ rotateY: [0, 360] }}
              transition={{ duration: 6, repeat: Infinity, ease: "linear" }}
            >
              <ShieldCheck className="w-24 h-24 text-brand" />
            </motion.div>
          </div>
        </motion.div>

        <motion.div
          initial={{ y: 30, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.6, duration: 1.2, ease: [0.23, 1, 0.32, 1] }}
          className="text-center space-y-8"
        >
          <div className="space-y-2">
            <motion.h1 
              initial={{ letterSpacing: "0.5em", opacity: 0 }}
              animate={{ letterSpacing: "0em", opacity: 1 }}
              transition={{ delay: 0.8, duration: 1.5, ease: "easeOut" }}
              className="text-7xl font-black font-display text-white tracking-tight"
            >
              مدقق المستندات <span className="text-brand">الذكي</span>
            </motion.h1>
            <motion.h2 
              initial={{ letterSpacing: "1em", opacity: 0 }}
              animate={{ letterSpacing: "0.4em", opacity: 1 }}
              transition={{ delay: 1, duration: 1.5, ease: "easeOut" }}
              className="text-2xl font-black text-zinc-500 uppercase"
            >
              Smart Document <span className="text-brand">Auditor</span>
            </motion.h2>
          </div>
          
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 1.5, duration: 1 }}
            className="flex items-center justify-center gap-4"
          >
            <div className="h-px w-12 bg-zinc-800" />
            <span className="text-[10px] font-black text-zinc-600 uppercase tracking-[0.5em]">
              {t('precisionCompliance')}
            </span>
            <div className="h-px w-12 bg-zinc-800" />
          </motion.div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1.8, duration: 1 }}
          className="mt-24"
        >
          <div className="flex flex-col items-center gap-6">
            <div className="w-80 h-1 bg-zinc-900 rounded-full overflow-hidden relative">
              <motion.div 
                initial={{ x: "-100%" }}
                animate={{ x: "100%" }}
                transition={{ duration: 2.5, repeat: Infinity, ease: "easeInOut" }}
                className="absolute inset-y-0 w-1/2 bg-gradient-to-r from-transparent via-brand to-transparent"
              />
            </div>
            <div className="flex items-center gap-3">
              <motion.div 
                animate={{ opacity: [0.3, 1, 0.3] }}
                transition={{ duration: 1.5, repeat: Infinity }}
                className="w-1.5 h-1.5 bg-brand rounded-full"
              />
              <p className="text-[10px] font-black text-zinc-500 uppercase tracking-[0.4em]">
                {t('initializingAi')}
              </p>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
