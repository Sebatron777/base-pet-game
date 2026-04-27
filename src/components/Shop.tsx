'use client';

import { usePetStore } from '@/store/usePetStore';
import { Store, Coins, Hexagon } from 'lucide-react';
import Image from 'next/image';
import { playSound } from '@/utils/sound';

export default function Shop() {
  const { baseCoins, petTokens, buyItem, inventory } = usePetStore();

  return (
    <div className="neo-box p-6 mb-6">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <Store className="text-base-blue" />
          <h2 className="text-xl font-bold text-base-dark">Магазин</h2>
        </div>
        <div className="flex gap-4">
          <div className="flex items-center gap-1 font-bold text-base-blue">
            <Coins size={16} /> {baseCoins}
          </div>
          <div className="flex items-center gap-1 font-bold text-base-pink text-shadow-pink">
            <Hexagon size={16} /> {petTokens}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <ShopItem 
          name="Космо-сосиска" 
          emoji="🌭" 
          price={10} 
          currency="coins" 
          onBuy={() => { playSound('buy'); buyItem('cosmoSausages', 10, 'coins'); }} 
          disabled={baseCoins < 10}
        />
        <ShopItem 
          name="Сатурн-пончик" 
          emoji="🍩" 
          price={20} 
          currency="coins" 
          onBuy={() => { playSound('buy'); buyItem('saturnDonuts', 20, 'coins'); }} 
          disabled={baseCoins < 20}
        />
        <ShopItem 
          name="Розовое молоко" 
          icon="/cat/pink_milk_clean.png"
          price={5} 
          currency="tokens" 
          onBuy={() => { playSound('buy'); buyItem('pinkMilk', 5, 'tokens'); }} 
          disabled={petTokens < 5}
        />
        <ShopItem 
          name="BASE Корона" 
          emoji="👑" 
          price={50} 
          currency="tokens" 
          onBuy={() => { playSound('buy'); buyItem('hasCrown', 50, 'tokens'); }} 
          disabled={petTokens < 50 || inventory.hasCrown}
          isPremium
        />
      </div>
    </div>
  );
}

function ShopItem({ name, emoji, icon, price, currency, onBuy, disabled, isPremium }: any) {
  return (
    <div className="neo-box-inset p-3 flex items-center justify-between">
      <div className="flex items-center gap-2">
        {icon ? (
          <div className="relative w-7 h-7 flex-shrink-0">
            <Image src={icon} alt={name} fill className="object-contain" />
          </div>
        ) : (
          <span className="text-2xl">{emoji}</span>
        )}
        <div className="flex flex-col">
          <span className="text-sm font-bold text-base-dark">{name}</span>
          <span className={`text-xs font-bold flex items-center gap-1 ${currency === 'tokens' ? 'text-base-pink' : 'text-base-blue'}`}>
            {currency === 'tokens' ? <Hexagon size={10} /> : <Coins size={10} />} {price}
          </span>
        </div>
      </div>
      <button 
        onClick={onBuy}
        disabled={disabled}
        className={`neo-btn px-3 py-1 text-sm font-bold ${disabled ? 'opacity-50' : 'text-base-blue'}`}
      >
        Купить
      </button>
    </div>
  );
}
