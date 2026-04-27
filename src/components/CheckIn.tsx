'use client';

import { usePetStore } from '@/store/usePetStore';
import { Calendar, Check, Loader2 } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useAccount, useSendTransaction } from 'wagmi';
import { parseEther } from 'viem';

export default function CheckIn() {
  const { checkInDay, lastCheckIn, claimDaily } = usePetStore();
  const [canClaim, setCanClaim] = useState(false);
  
  const { address, isConnected } = useAccount();
  const { sendTransaction, isPending } = useSendTransaction();

  const handleClaim = () => {
    if (!isConnected || !address) {
      alert("Пожалуйста, подключите кошелек сначала!");
      return;
    }
    
    // Send a 0-value transaction as a "Check In" proof on Base
    sendTransaction(
      { to: address, value: parseEther('0'), data: '0x42617365506574436865636b496e' }, // "BasePetCheckIn" hex
      {
        onSuccess: () => {
          claimDaily();
        },
        onError: (err) => {
          console.error('Transaction failed:', err);
          alert('Транзакция отменена или не удалась');
        }
      }
    );
  };

  useEffect(() => {
    const checkStatus = () => {
      const now = Date.now();
      const DAY_MS = 1000 * 60 * 60 * 24;
      setCanClaim(!lastCheckIn || now - lastCheckIn >= DAY_MS);
    };
    
    checkStatus();
    const interval = setInterval(checkStatus, 60000);
    return () => clearInterval(interval);
  }, [lastCheckIn]);

  return (
    <div className="neo-box p-6 mb-6">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <Calendar className="text-base-blue" />
          <h2 className="text-xl font-bold text-base-dark">Ежедневный бонус</h2>
        </div>
        <button 
          onClick={handleClaim}
          disabled={!canClaim || isPending}
          className={`neo-btn-primary px-4 py-2 font-bold text-sm flex items-center gap-2 ${!canClaim ? 'opacity-50 cursor-not-allowed bg-gray-400' : ''}`}
        >
          {isPending && <Loader2 size={16} className="animate-spin" />}
          {canClaim ? (isPending ? 'Транзакция...' : 'Забрать награду') : 'Ждите завтра'}
        </button>
      </div>

      <div className="flex justify-between gap-2">
        {[1, 2, 3, 4, 5, 6, 7].map((day) => {
          const isPast = day <= checkInDay;
          const isToday = day === checkInDay + 1 && canClaim;
          
          return (
            <div 
              key={day}
              className={`flex-1 flex flex-col items-center p-2 rounded-xl text-xs font-bold transition-all
                ${isPast ? 'neo-box-inset text-base-blue' : isToday ? 'neo-box border-2 border-base-blue text-base-dark' : 'neo-box opacity-50'}
              `}
            >
              <span className="mb-1">Д {day}</span>
              {isPast ? <Check size={16} className="text-base-pink" /> : 
                <span className="text-[10px]">{day === 7 ? '10 💎' : '💰'}</span>
              }
            </div>
          );
        })}
      </div>
    </div>
  );
}
