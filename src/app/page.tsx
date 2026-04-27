'use client';

import { useEffect, useState } from 'react';
import { usePetStore } from '@/store/usePetStore';
import Pet from '@/components/Pet';
import Stats from '@/components/Stats';
import Kitchen from '@/components/Kitchen';
import Shop from '@/components/Shop';
import CheckIn from '@/components/CheckIn';
import Actions from '@/components/Actions';
import { useAccount, useConnect, useDisconnect } from 'wagmi';
import { injected } from 'wagmi/connectors';

export default function Home() {
  const tick = usePetStore((state) => state.tick);
  const [mounted, setMounted] = useState(false);
  
  const { address, isConnected } = useAccount();
  const { connect } = useConnect();
  const { disconnect } = useDisconnect();

  const handleConnect = () => {
    if (isConnected) {
      disconnect();
    } else {
      connect({ connector: injected() });
    }
  };

  useEffect(() => {
    setMounted(true);
    // Real-time tick every minute
    const interval = setInterval(() => {
      tick();
    }, 60000);

    // Initial tick catchup
    tick();

    return () => clearInterval(interval);
  }, [tick]);

  if (!mounted) return null; // Wait for hydration since we use local storage

  return (
    <main className="min-h-screen bg-[var(--background)] text-[var(--foreground)] p-4 sm:p-8 max-w-2xl mx-auto pb-24">
      <header className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-3xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-base-blue to-base-pink" style={{ textShadow: '2px 2px 4px rgba(0,0,0,0.1)' }}>
            Base Pet
          </h1>
          <p className="text-xs text-base-light font-medium">Космический Пушистик</p>
        </div>
        <button 
          onClick={handleConnect}
          className="neo-btn px-4 py-2 text-sm font-bold text-base-blue flex items-center gap-2"
        >
          {isConnected && address ? (
            <>
              <div className="w-2 h-2 rounded-full bg-green-400 animate-pulse" />
              {address.substring(0, 6)}...{address.slice(-4)}
            </>
          ) : (
            'Connect Wallet'
          )}
        </button>
      </header>

      <Stats />
      
      <div className="neo-box mb-6 py-8 relative overflow-hidden">
        {/* Background stars effect */}
        <div className="absolute inset-0 opacity-10 bg-[url('https://www.transparenttextures.com/patterns/stardust.png')]" />
        <Pet />
      </div>

      <Actions />
      <Kitchen />
      <Shop />
      <CheckIn />
    </main>
  );
}
