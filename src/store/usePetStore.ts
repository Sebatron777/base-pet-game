import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export interface PetStats {
  hunger: number;
  energy: number;
  hygiene: number;
  happiness: number;
}

export interface Inventory {
  cosmoSausages: number;
  saturnDonuts: number;
  pinkMilk: number;
  hasCrown: boolean;
}

export type PetMood = 'idle' | 'happy' | 'sad' | 'hungry' | 'sleeping' | 'eating' | 'cleaning';

interface PetState {
  stats: PetStats;
  baseCoins: number;
  petTokens: number;
  level: number;
  experience: number;
  inventory: Inventory;
  lastCheckIn: number | null;
  checkInDay: number;
  lastTick: number;
  temporaryMood: PetMood | null;
  temporaryMoodUntil: number;
  
  // Actions
  tick: () => void;
  feed: (foodType: 'sausage' | 'donut' | 'milk') => void;
  sleep: () => void;
  clean: () => void;
  play: () => void;
  buyItem: (item: keyof Inventory, cost: number, currency: 'coins' | 'tokens') => void;
  claimDaily: () => void;
  addExperience: (amount: number) => void;
  getMood: () => PetMood;
}

const MAX_STAT = 100;
const TICK_RATE = 1000 * 60; // 1 minute in real time

export const usePetStore = create<PetState>()(
  persist(
    (set, get) => ({
      stats: {
        hunger: 80,
        energy: 100,
        hygiene: 100,
        happiness: 80,
      },
      baseCoins: 100,
      petTokens: 10,
      level: 1,
      experience: 0,
      inventory: {
        cosmoSausages: 2,
        saturnDonuts: 1,
        pinkMilk: 0,
        hasCrown: false,
      },
      lastCheckIn: null,
      checkInDay: 0,
      lastTick: Date.now(),
      temporaryMood: null,
      temporaryMoodUntil: 0,

      getMood: () => {
        const { stats, temporaryMood, temporaryMoodUntil } = get();
        
        // Check temporary mood first (from recent actions)
        if (temporaryMood && Date.now() < temporaryMoodUntil) {
          return temporaryMood;
        }
        
        // Derive mood from stats
        if (stats.energy < 20) return 'sleeping';
        if (stats.hunger < 20) return 'hungry';
        if (stats.happiness < 25 || stats.hygiene < 20) return 'sad';
        if (stats.happiness > 75 && stats.hunger > 60) return 'happy';
        return 'idle';
      },

      tick: () => {
        const now = Date.now();
        const { lastTick } = get();
        const diffMs = now - lastTick;
        
        const ticksPassed = Math.floor(diffMs / TICK_RATE);
        
        if (ticksPassed > 0) {
          set((state) => ({
            stats: {
              hunger: Math.max(0, state.stats.hunger - ticksPassed * 1.5),
              energy: Math.max(0, state.stats.energy - ticksPassed * 0.5),
              hygiene: Math.max(0, state.stats.hygiene - ticksPassed * 1),
              happiness: Math.max(0, state.stats.happiness - ticksPassed * 1.2),
            },
            lastTick: now,
          }));
        }
      },

      addExperience: (amount) => {
        set((state) => {
          let newExp = state.experience + amount;
          let newLevel = state.level;
          const expNeeded = newLevel * 100;
          
          if (newExp >= expNeeded && newLevel < 50) {
            newExp -= expNeeded;
            newLevel += 1;
          }
          
          return { experience: newExp, level: newLevel };
        });
      },

      feed: (foodType) => {
        const { inventory } = get();
        if (foodType === 'sausage' && inventory.cosmoSausages > 0) {
          set((state) => ({
            stats: { ...state.stats, hunger: Math.min(MAX_STAT, state.stats.hunger + 30) },
            inventory: { ...state.inventory, cosmoSausages: state.inventory.cosmoSausages - 1 },
            temporaryMood: 'eating' as PetMood,
            temporaryMoodUntil: Date.now() + 3000,
          }));
          get().addExperience(10);
        } else if (foodType === 'donut' && inventory.saturnDonuts > 0) {
          set((state) => ({
            stats: { ...state.stats, hunger: Math.min(MAX_STAT, state.stats.hunger + 20), happiness: Math.min(MAX_STAT, state.stats.happiness + 10) },
            inventory: { ...state.inventory, saturnDonuts: state.inventory.saturnDonuts - 1 },
            temporaryMood: 'eating' as PetMood,
            temporaryMoodUntil: Date.now() + 3000,
          }));
          get().addExperience(15);
        } else if (foodType === 'milk' && inventory.pinkMilk > 0) {
          set((state) => ({
            stats: { ...state.stats, hunger: Math.min(MAX_STAT, state.stats.hunger + 40), energy: Math.min(MAX_STAT, state.stats.energy + 20) },
            inventory: { ...state.inventory, pinkMilk: state.inventory.pinkMilk - 1 },
            temporaryMood: 'eating' as PetMood,
            temporaryMoodUntil: Date.now() + 3000,
          }));
          get().addExperience(25);
        }
      },

      sleep: () => {
        set((state) => ({
          stats: { ...state.stats, energy: Math.min(MAX_STAT, state.stats.energy + 40) },
          temporaryMood: 'sleeping' as PetMood,
          temporaryMoodUntil: Date.now() + 3000,
        }));
        get().addExperience(5);
      },

      clean: () => {
        set((state) => ({
          stats: { ...state.stats, hygiene: MAX_STAT },
          temporaryMood: 'cleaning' as PetMood,
          temporaryMoodUntil: Date.now() + 3000,
        }));
        get().addExperience(5);
      },

      play: () => {
        set((state) => {
          if (state.stats.energy >= 10) {
            return {
              stats: { 
                ...state.stats, 
                happiness: Math.min(MAX_STAT, state.stats.happiness + 30),
                energy: state.stats.energy - 10,
                hunger: Math.max(0, state.stats.hunger - 10)
              },
              baseCoins: state.baseCoins + 10,
              temporaryMood: 'happy' as PetMood,
              temporaryMoodUntil: Date.now() + 3000,
            };
          }
          return state;
        });
        get().addExperience(15);
      },

      buyItem: (item, cost, currency) => {
        const state = get();
        if (currency === 'coins' && state.baseCoins >= cost) {
          set({
            baseCoins: state.baseCoins - cost,
            inventory: { ...state.inventory, [item]: (state.inventory[item] as number) + 1 }
          });
        } else if (currency === 'tokens' && state.petTokens >= cost) {
          if (item === 'hasCrown' && state.inventory.hasCrown) return;
          
          set({
            petTokens: state.petTokens - cost,
            inventory: { 
              ...state.inventory, 
              [item]: item === 'hasCrown' ? true : (state.inventory[item] as number) + 1 
            }
          });
        }
      },

      claimDaily: () => {
        const { lastCheckIn, checkInDay } = get();
        const now = Date.now();
        const DAY_MS = 1000 * 60 * 60 * 24;
        
        if (!lastCheckIn || now - lastCheckIn >= DAY_MS) {
          const isMissedDay = lastCheckIn && (now - lastCheckIn >= DAY_MS * 2);
          const newDay = isMissedDay ? 1 : (checkInDay % 7) + 1;
          
          const rewardTokens = newDay === 7 ? 10 : 2;
          const rewardCoins = 50 * newDay;

          set((state) => ({
            lastCheckIn: now,
            checkInDay: newDay,
            baseCoins: state.baseCoins + rewardCoins,
            petTokens: state.petTokens + rewardTokens,
            temporaryMood: 'happy' as PetMood,
            temporaryMoodUntil: Date.now() + 3000,
          }));
        }
      }
    }),
    {
      name: 'base-pet-storage',
    }
  )
);
