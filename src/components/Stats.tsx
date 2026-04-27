'use client';

import { usePetStore } from '@/store/usePetStore';
import { useEffect, useRef } from 'react';
import confetti from 'canvas-confetti';
import { playSound } from '@/utils/sound';

export default function Stats() {
  const { stats, level, experience } = usePetStore();
  const prevLevelRef = useRef(level);

  useEffect(() => {
    if (level > prevLevelRef.current) {
      playSound('levelUp');
      confetti({
        particleCount: 100,
        spread: 70,
        origin: { y: 0.6 },
        colors: ['#007BFF', '#FF0080', '#00FFFF']
      });
      prevLevelRef.current = level;
    }
  }, [level]);

  const expNeeded = level * 100;
  const expPercent = (experience / expNeeded) * 100;

  return (
    <div className="w-full max-w-md mx-auto neo-box p-6 mb-6">
      <div className="mb-4">
        <div className="flex justify-between items-center mb-2">
          <h2 className="text-xl font-bold text-base-dark">Уровень {level}</h2>
          <span className="text-sm font-bold text-base-pink">{Math.round(expPercent)}% EXP</span>
        </div>
        <div className="w-full h-4 bg-blue-100 rounded-full overflow-hidden neo-box-inset">
          <div 
            className="h-full bg-gradient-to-r from-base-pink to-purple-500 transition-all duration-500 rounded-full" 
            style={{ width: `${expPercent}%` }}
          />
        </div>
        <p className="text-xs text-gray-500 mt-1">{experience} / {expNeeded} XP до уровня {level + 1}</p>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <StatBar label="Голод" value={stats.hunger} color="bg-orange-400" />
        <StatBar label="Энергия" value={stats.energy} color="bg-yellow-400" />
        <StatBar label="Гигиена" value={stats.hygiene} color="bg-cyan-400" />
        <StatBar label="Счастье" value={stats.happiness} color="bg-pink-400" />
      </div>
    </div>
  );
}

function StatBar({ label, value, color }: { label: string; value: number; color: string }) {
  return (
    <div>
      <div className="flex justify-between text-sm mb-1 text-gray-700 font-medium">
        <span>{label}</span>
        <span>{Math.round(value)}%</span>
      </div>
      <div className="h-3 w-full bg-blue-100 rounded-full neo-box-inset overflow-hidden">
        <div 
          className={`h-full ${color} transition-all duration-500`}
          style={{ width: `${value}%` }}
        />
      </div>
    </div>
  );
}
