import { create } from 'zustand';
import { persist } from 'zustand/middleware';

interface ConfigState {
  useMockData: boolean;
  setUseMockData: (value: boolean) => void;
}

export const useConfigStore = create<ConfigState>()(
  persist(
    (set) => ({
      useMockData: true, // Default to mock data for development
      setUseMockData: (value: boolean) => set({ useMockData: value }),
    }),
    {
      name: 'config-storage',
    }
  )
);
