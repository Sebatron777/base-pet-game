'use client';

import { usePetStore, PetMood } from '@/store/usePetStore';
import { motion, AnimatePresence } from 'framer-motion';
import Image from 'next/image';
import { useEffect, useState, useRef } from 'react';

const MOOD_SPRITES: Record<PetMood, string> = {
  idle: '/cat/idle_clean.png',
  happy: '/cat/happy_clean.png',
  sad: '/cat/sad_clean.png',
  hungry: '/cat/hungry_clean.png',
  sleeping: '/cat/sleeping_clean.png',
  eating: '/cat/eating_clean.png',
  cleaning: '/cat/cleaning_clean.png',
};

const MOOD_LABELS: Record<PetMood, string> = {
  idle: '😊 Спокоен',
  happy: '✨ Счастлив!',
  sad: '😿 Грустит...',
  hungry: '🐟 Голоден!',
  sleeping: '💤 Спит...',
  eating: '😋 Кушает!',
  cleaning: '🛁 Купается!',
};

export default function Pet() {
  const { level, inventory, getMood } = usePetStore();
  const [mood, setMood] = useState<PetMood>('idle');
  const containerRef = useRef<HTMLDivElement>(null);
  const [tilt, setTilt] = useState({ x: 0, y: 0 });

  // Poll mood every 500ms
  useEffect(() => {
    const interval = setInterval(() => {
      setMood(getMood());
    }, 500);
    setMood(getMood());
    return () => clearInterval(interval);
  }, [getMood]);

  // 3D tilt effect on mouse/touch move
  const handlePointerMove = (e: React.PointerEvent) => {
    if (!containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const centerX = rect.left + rect.width / 2;
    const centerY = rect.top + rect.height / 2;
    const rotateY = ((e.clientX - centerX) / (rect.width / 2)) * 12;
    const rotateX = ((centerY - e.clientY) / (rect.height / 2)) * 8;
    setTilt({ x: rotateX, y: rotateY });
  };

  const handlePointerLeave = () => {
    setTilt({ x: 0, y: 0 });
  };

  // Size based on level
  let size = 200;
  if (level >= 10 && level < 30) size = 240;
  else if (level >= 30 && level < 50) size = 280;
  else if (level >= 50) size = 320;

  // Different animation per mood
  const getAnimation = () => {
    switch (mood) {
      case 'happy':
        return { y: [0, -15, 0], rotate: [0, 3, -3, 0] };
      case 'sleeping':
        return { y: [0, -3, 0], scale: [1, 1.03, 1] };
      case 'eating':
        return { y: [0, -5, 0], scale: [1, 1.05, 1] };
      case 'cleaning':
        return { y: [0, -4, 0], rotate: [-2, 2, -2] };
      case 'sad':
        return { y: [0, -2, 0] };
      case 'hungry':
        return { y: [0, -8, 0], x: [-3, 3, -3] };
      default:
        return { y: [0, -6, 0] };
    }
  };

  return (
    <div
      ref={containerRef}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      className="relative flex flex-col items-center justify-center py-4"
      style={{ perspective: '800px' }}
    >
      {/* Crown — floats above when owned */}
      {inventory.hasCrown && (
        <motion.div
          animate={{ y: [0, -8, 0] }}
          transition={{ repeat: Infinity, duration: 2.5, ease: 'easeInOut' }}
          className="absolute z-10 text-5xl"
          style={{
            top: '-10px',
            filter: 'drop-shadow(0 0 12px rgba(255, 0, 128, 0.7))',
          }}
        >
          👑
        </motion.div>
      )}

      {/* 3D Cat container */}
      <motion.div
        style={{
          transformStyle: 'preserve-3d',
          transform: `rotateX(${tilt.x}deg) rotateY(${tilt.y}deg)`,
          transition: 'transform 0.15s ease-out',
        }}
      >
        {/* Shadow on the ground */}
        <div
          className="absolute bottom-[-10px] left-1/2 -translate-x-1/2 rounded-[50%]"
          style={{
            width: size * 0.6,
            height: size * 0.12,
            background: 'radial-gradient(ellipse, rgba(0,50,180,0.25) 0%, transparent 70%)',
            filter: 'blur(6px)',
            transform: `translateZ(-20px) translateX(-50%)`,
          }}
        />

        {/* Cat sprite */}
        <AnimatePresence mode="wait">
          <motion.div
            key={mood}
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{
              opacity: 1,
              scale: 1,
              ...getAnimation(),
            }}
            exit={{ opacity: 0, scale: 0.9 }}
            transition={{
              opacity: { duration: 0.3 },
              scale: { duration: 0.3 },
              y: { repeat: Infinity, duration: mood === 'sleeping' ? 4 : 2.5, ease: 'easeInOut' },
              x: { repeat: Infinity, duration: 1.5, ease: 'easeInOut' },
              rotate: { repeat: Infinity, duration: 1.5, ease: 'easeInOut' },
            }}
            className="relative"
            style={{
              width: size,
              height: size,
              filter: 'drop-shadow(0 8px 20px rgba(0, 60, 200, 0.3))',
            }}
          >
            <Image
              src={MOOD_SPRITES[mood]}
              alt={`Кот — ${MOOD_LABELS[mood]}`}
              fill
              className="object-contain"
              priority
            />
          </motion.div>
        </AnimatePresence>
      </motion.div>

      {/* Mood label */}
      <motion.div
        key={mood + '-label'}
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="mt-3 px-4 py-1 rounded-full text-sm font-bold neo-box text-base-dark"
      >
        {MOOD_LABELS[mood]}
      </motion.div>

      {/* Level badge */}
      <div className="absolute top-2 right-4 text-xs font-bold px-3 py-1 rounded-full bg-base-blue text-white shadow-lg">
        Ур. {level}
      </div>
    </div>
  );
}
