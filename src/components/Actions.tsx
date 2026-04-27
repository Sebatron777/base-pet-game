'use client';

import { usePetStore } from '@/store/usePetStore';
import { Gamepad2, Moon, Sparkles } from 'lucide-react';
import { playSound } from '@/utils/sound';

export default function Actions() {
  const { play, sleep, clean } = usePetStore();

  return (
    <div className="flex gap-4 mb-6">
      <button onClick={() => { playSound('click'); play(); }} className="neo-btn flex-1 flex flex-col items-center p-4 hover:scale-105">
        <Gamepad2 className="text-base-pink mb-2" size={32} />
        <span className="font-bold text-base-dark text-sm">Играть</span>
      </button>
      
      <button onClick={() => { playSound('click'); sleep(); }} className="neo-btn flex-1 flex flex-col items-center p-4 hover:scale-105">
        <Moon className="text-base-blue mb-2" size={32} />
        <span className="font-bold text-base-dark text-sm">Спать</span>
      </button>

      <button onClick={() => { playSound('click'); clean(); }} className="neo-btn flex-1 flex flex-col items-center p-4 hover:scale-105">
        <Sparkles className="text-cyan-500 mb-2" size={32} />
        <span className="font-bold text-base-dark text-sm">Мыть</span>
      </button>
    </div>
  );
}
