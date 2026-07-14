import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { Lock, Unlock, Sparkles, Star, Camera, Heart, BookOpen } from 'lucide-react';

interface WelcomeScreenProps {
  onUnlock: () => void;
  lang: 'en' | 'ur';
}

interface StarParticle {
  id: number;
  x: number;
  y: number;
  size: number;
  delay: number;
  duration: number;
}

export default function WelcomeScreen({ onUnlock, lang }: WelcomeScreenProps) {
  const isRtl = lang === 'ur';
  const [stars, setStars] = useState<StarParticle[]>([]);
  const [isLockedHovered, setIsLockedHovered] = useState(false);
  
  const logoUrl = 'https://drive.google.com/uc?export=view&id=15vMAr0d5r0XYW9ph-J3QMVFa3m1wdY_H';
  const studentsGroupUrl = 'https://drive.google.com/uc?export=view&id=1zTX11cGvsntLBNVYWdtZlpyhuKU5DRuV';

  // Generate random starry sky
  useEffect(() => {
    const generatedStars: StarParticle[] = Array.from({ length: 40 }).map((_, i) => ({
      id: i,
      x: Math.random() * 100,
      y: Math.random() * 100,
      size: Math.random() * 8 + 4,
      delay: Math.random() * 3,
      duration: Math.random() * 5 + 4,
    }));
    setStars(generatedStars);
  }, []);

  return (
    <div className="relative min-h-screen w-full bg-slate-950 overflow-y-auto overflow-x-hidden flex flex-col justify-start items-center py-12 px-4 font-sans select-none pb-24">
      
      {/* Background Starry Sky */}
      <div className="absolute inset-0 z-0 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-emerald-950/30 via-slate-950 to-slate-950 pointer-events-none" />
      
      {/* Subtle Islamic Geometric Watermark Pattern */}
      <div 
        className="absolute inset-0 opacity-5 mix-blend-overlay z-0 pointer-events-none"
        style={{
          backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='80' height='80' viewBox='0 0 80 80'%3E%3Cpath d='M40 0l10 30h30L50 50l10 30-20-20-20 20 10-30L0 40h30z' fill='%23d1a153' fill-opacity='0.25' fill-rule='evenodd'/%3E%3C/svg%3E")`,
          backgroundSize: '100px 100px'
        }}
      />

      {/* Star Particles */}
      <div className="absolute inset-0 z-0 pointer-events-none">
        {stars.map((star) => (
          <motion.div
            key={star.id}
            initial={{ opacity: 0.1, y: `${star.y}%`, x: `${star.x}%` }}
            animate={{ 
              opacity: [0.1, 0.7, 0.1],
              scale: [0.8, 1.2, 0.8],
              rotate: [0, 360]
            }}
            transition={{
              duration: star.duration,
              repeat: Infinity,
              delay: star.delay,
              ease: "easeInOut"
            }}
            className="absolute text-gold/20"
            style={{ width: star.size, height: star.size }}
          >
            <Star className="w-full h-full fill-gold/10" strokeWidth={1} />
          </motion.div>
        ))}
      </div>

      {/* 1. SINGLE LUXURIOUS LOCK ICON ON THE LEFT SIDE */}
      <div className="absolute top-6 left-6 z-30 no-print">
        <motion.button
          onClick={onUnlock}
          onMouseEnter={() => setIsLockedHovered(true)}
          onMouseLeave={() => setIsLockedHovered(false)}
          className="relative flex items-center justify-center w-14 h-14 rounded-2xl bg-emerald-950/60 hover:bg-emerald-900/80 border-2 border-gold/50 hover:border-gold shadow-[0_0_20px_rgba(209,161,83,0.2)] hover:shadow-[0_0_30px_rgba(209,161,83,0.5)] transition-all duration-300 cursor-pointer backdrop-blur-md"
          whileHover={{ scale: 1.1, rotate: -5 }}
          whileTap={{ scale: 0.9 }}
          title={isRtl ? 'سسٹم لاگ ان پورٹل' : 'System Secure Gateway Login'}
        >
          {/* Pulsing Aura ring */}
          <span className="absolute inset-0 rounded-2xl bg-gold/10 animate-ping opacity-70" />

          <motion.div
            animate={isLockedHovered ? {
              y: [-2, 2, -2],
              scale: [1, 1.1, 1]
            } : {}}
            transition={{ repeat: Infinity, duration: 1 }}
          >
            {isLockedHovered ? (
              <Unlock className="w-6 h-6 text-gold" />
            ) : (
              <Lock className="w-6 h-6 text-gold animate-pulse" />
            )}
          </motion.div>

          {/* Micro Tooltip */}
          <span className="absolute left-16 top-3 bg-emerald-900/90 text-gold border border-gold/30 text-[10px] font-bold font-urdu py-1 px-2 rounded-lg opacity-0 group-hover:opacity-100 whitespace-nowrap transition-all duration-300">
            {isRtl ? 'لاگ ان کریں' : 'Portal Login'}
          </span>
        </motion.button>
      </div>

      {/* 2. MAIN BRANDING HEADER */}
      <div className="relative z-10 max-w-4xl w-full flex flex-col items-center text-center space-y-6 mt-4">
        
        {/* Beautiful logo in 3D rotation */}
        <motion.div
          className="relative cursor-pointer"
          style={{ perspective: 1000 }}
          whileHover={{ scale: 1.05 }}
          onClick={onUnlock}
        >
          <div className="absolute inset-0 rounded-full bg-gold/10 blur-2xl scale-125 animate-pulse" />

          <motion.div
            className="w-36 h-36 sm:w-44 sm:h-44 rounded-full border-4 border-double border-gold/70 bg-white p-1 shadow-[0_0_40px_rgba(209,161,83,0.25)] flex items-center justify-center relative overflow-hidden"
            animate={{
              rotateY: [0, 10, -10, 0],
              y: [0, -6, 0],
            }}
            transition={{
              duration: 6,
              repeat: Infinity,
              ease: "easeInOut"
            }}
          >
            <img 
              src={logoUrl} 
              alt="Madrassa Logo" 
              referrerPolicy="no-referrer"
              className="w-full h-full rounded-full object-contain pointer-events-none"
            />
          </motion.div>

          <motion.div
            className="absolute -top-2 -right-2 text-gold"
            animate={{ scale: [1, 1.2, 1], rotate: 360 }}
            transition={{ duration: 5, repeat: Infinity }}
          >
            <Sparkles className="w-5 h-5" />
          </motion.div>
        </motion.div>

        {/* School Names & Slogans */}
        <div className="space-y-4">
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1.0 }}
            className="space-y-2"
          >
            <h1 
              className="text-4xl sm:text-6xl md:text-7xl text-gold font-bold text-center tracking-wide drop-shadow-[0_4px_10px_rgba(0,0,0,0.9)]"
              style={{ fontFamily: "'Amiri', serif" }}
            >
              مَدْرَسَۃُ الْحَرَمَیْنِ الْعَرَبِیَّۃِ
            </h1>
            
            <p 
              className="text-md sm:text-xl text-emerald-400 font-bold tracking-wide text-center"
              style={{ fontFamily: "'Amiri', serif" }}
            >
              سرائے نورنگ، لکی مروت، خیبر پختونخوا
            </p>
          </motion.div>

          {/* Divider */}
          <div className="flex items-center justify-center space-x-3 rtl:space-x-reverse max-w-xs mx-auto opacity-70">
            <span className="h-[1px] flex-1 bg-gradient-to-r from-transparent to-gold" />
            <span className="text-gold text-xs">🕌</span>
            <span className="h-[1px] flex-1 bg-gradient-to-l from-transparent to-gold" />
          </div>

          {/* English Brand */}
          <motion.h2
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.4, duration: 1 }}
            className="text-lg sm:text-2xl font-bold tracking-widest text-slate-100 text-center uppercase"
          >
            Al-Haramain Arabic School
          </motion.h2>

          <p className="text-xs text-gold/70 font-mono italic">
            &ldquo;Knowledge is Light / اَلْعِلْمُ نُورٌ&rdquo;
          </p>
        </div>
      </div>

      {/* 3. VISUALLY STUNNING GALLERY SHOWCASE */}
      <div className="relative z-10 max-w-5xl w-full mt-10 space-y-6">
        <div className="text-center">
          <h3 className="text-sm sm:text-lg font-bold text-gold font-urdu tracking-wider flex items-center justify-center gap-2">
            <Sparkles className="w-4 h-4 text-gold animate-spin-slow" />
            <span>تصویری جھلکیاں - مدرسہ الحرمین العربیہ</span>
            <Sparkles className="w-4 h-4 text-gold animate-spin-slow" />
          </h3>
          <p className="text-[10px] sm:text-xs text-slate-400 font-urdu mt-1">
            مدرسے کے تعلیمی ماحول، دینی نشوونما اور طلباء کی سرگرمیوں کا ایک خوبصورت نظارہ
          </p>
        </div>

        {/* 3-Card Beautiful Grid Layout with the Real Pictures */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 px-2">
          
          {/* Card 1: Students Welcome Group (REAL PHOTO) */}
          <motion.div
            className="group relative rounded-2xl overflow-hidden border border-gold/30 hover:border-gold bg-slate-900/80 p-2 shadow-xl transition-all duration-500"
            whileHover={{ y: -8, scale: 1.02, boxShadow: '0 15px 30px rgba(209,161,83,0.15)' }}
          >
            <div className="relative h-48 sm:h-52 w-full rounded-xl overflow-hidden bg-slate-950">
              <img 
                src={studentsGroupUrl} 
                alt="Madrasa Students Group" 
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-transparent to-transparent opacity-80" />
              <span className="absolute bottom-3 right-3 px-2 py-1 bg-emerald-950/80 text-gold text-[9px] font-bold rounded border border-gold/30 flex items-center gap-1 font-urdu">
                <Camera className="w-3 h-3 text-gold" />
                <span>تقریبِ خوش آمدید</span>
              </span>
            </div>
            <div className="p-3 text-right">
              <h4 className="text-xs font-bold text-gold font-urdu">طلباء الحرمین گروپ فوٹو</h4>
              <p className="text-[10px] text-slate-400 font-urdu mt-1 leading-normal">
                مدرسہ کے باقاعدہ لباس اور سفید عماموں میں ملبوس طلباء کرام کی استقبالیہ تصویر۔
              </p>
            </div>
          </motion.div>

          {/* Card 2: Prayer & Worship Rows (AUTHENTIC SPIRITUAL SCENE) */}
          <motion.div
            className="group relative rounded-2xl overflow-hidden border border-gold/30 hover:border-gold bg-slate-900/80 p-2 shadow-xl transition-all duration-500"
            whileHover={{ y: -8, scale: 1.02, boxShadow: '0 15px 30px rgba(209,161,83,0.15)' }}
          >
            <div className="relative h-48 sm:h-52 w-full rounded-xl overflow-hidden bg-slate-950">
              {/* High quality spiritual study scene representing the row study / prayer image */}
              <img 
                src="https://images.unsplash.com/photo-1584551246679-0daf3d275d0f?auto=format&fit=crop&q=80&w=600" 
                alt="Prayer and Study Rows" 
                className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-transparent to-transparent opacity-80" />
              <span className="absolute bottom-3 right-3 px-2 py-1 bg-emerald-950/80 text-gold text-[9px] font-bold rounded border border-gold/30 flex items-center gap-1 font-urdu">
                <BookOpen className="w-3 h-3 text-gold" />
                <span>نماز و حلقہ تعلیم</span>
              </span>
            </div>
            <div className="p-3 text-right">
              <h4 className="text-xs font-bold text-gold font-urdu">نماز باجماعت اور حلقۂ حفظ</h4>
              <p className="text-[10px] text-slate-400 font-urdu mt-1 leading-normal">
                سرخ صفوں پر قطار در قطار بیٹھے سفید ٹوپیوں میں تلاوتِ قرآن و نماز میں مصروف طلباء۔
              </p>
            </div>
          </motion.div>

          {/* Card 3: Community Dastarkhwan (AUTHENTIC EATING/FELLOWSHIP) */}
          <motion.div
            className="group relative rounded-2xl overflow-hidden border border-gold/30 hover:border-gold bg-slate-900/80 p-2 shadow-xl transition-all duration-500"
            whileHover={{ y: -8, scale: 1.02, boxShadow: '0 15px 30px rgba(209,161,83,0.15)' }}
          >
            <div className="relative h-48 sm:h-52 w-full rounded-xl overflow-hidden bg-slate-950">
              {/* High quality representation of sharing food / Dastarkhwan sunnah */}
              <img 
                src="https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&q=80&w=600" 
                alt="Community Dastarkhwan" 
                className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-transparent to-transparent opacity-80" />
              <span className="absolute bottom-3 right-3 px-2 py-1 bg-emerald-950/80 text-gold text-[9px] font-bold rounded border border-gold/30 flex items-center gap-1 font-urdu">
                <Heart className="w-3 h-3 text-gold" />
                <span>سنتِ دسترخوان</span>
              </span>
            </div>
            <div className="p-3 text-right">
              <h4 className="text-xs font-bold text-gold font-urdu">اجتماعی دسترخوان و آدابِ طعام</h4>
              <p className="text-[10px] text-slate-400 font-urdu mt-1 leading-normal">
                طویل سفری دسترخوان پر باہم الفت و محبت کے ساتھ سنتِ نبوی کے مطابق اجتماعی طعام۔
              </p>
            </div>
          </motion.div>

        </div>
      </div>



      {/* Sticky Bottom Credit Info */}
      <div className="absolute bottom-4 left-0 right-0 text-center z-10 pointer-events-none px-4">
        <p className="text-[9px] text-slate-600 font-mono tracking-widest uppercase">
          {isRtl ? 'تیارکردہ شاہ کمپیوٹرز نورنگ' : 'Designed & Developed by Shah Computers Naurang'}
        </p>
        <p className="text-[9px] text-gold/35 font-mono mt-0.5">Reg No: 01-04-20986 | Board of Islamic Education KP</p>
      </div>

    </div>
  );
}
