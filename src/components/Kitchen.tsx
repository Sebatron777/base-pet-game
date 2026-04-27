'use client';

import { usePetStore } from '@/store/usePetStore';
import { Utensils } from 'lucide-react';
import Image from 'next/image';
import { playSound } from '@/utils/sound';

export default function Kitchen() {
  const { inventory, feed } = usePetStore();

  return (
    <div className="neo-box p-6 mb-6">
      <div className="flex items-center gap-2 mb-4">
        <Utensils className="text-base-blue" />
        <h2 className="text-xl font-bold text-base-dark">Кухня (Репликатор)</h2>
      </div>
      
      <div className="grid grid-cols-3 gap-4">
        <FoodItem 
          name="Космо-сосиска" 
          emoji="🌭" 
          count={inventory.cosmoSausages} 
          onClick={() => { playSound('eat'); feed('sausage'); }} 
        />
        <FoodItem 
          name="Сатурн-пончик" 
          emoji="🍩" 
          count={inventory.saturnDonuts} 
          onClick={() => { playSound('eat'); feed('donut'); }} 
        />
        <FoodItem 
          name="Розовое молоко" 
          icon="/cat/pink_milk_clean.png"
          count={inventory.pinkMilk} 
          onClick={() => { playSound('eat'); feed('milk'); }} 
        />
      </div>
    </div>
  );
}

function FoodItem({ name, emoji, icon, count, onClick }: { name: string; emoji?: string; icon?: string; count: number; onClick: () => void }) {
  return (
    <button 
      onClick={onClick}
      disabled={count <= 0}
      className={`neo-btn flex flex-col items-center justify-center p-3 h-24 ${count <= 0 ? 'opacity-50 cursor-not-allowed' : 'hover:scale-105'}`}
    >
      {icon ? (
        <div className="relative w-8 h-8 mb-1">
          <Image src={icon} alt={name} fill className="object-contain" />
        </div>
      ) : (
        <span className="text-3xl mb-1">{emoji}</span>
      )}
      <span className="text-xs text-center font-medium leading-tight">{name}</span>
      <span className="text-xs font-bold text-base-blue mt-1">x{count}</span>
    </button>
  );
}
