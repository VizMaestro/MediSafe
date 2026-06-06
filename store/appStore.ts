import { create } from 'zustand';

interface AppState {
  isAuthenticated: boolean;
  isDbReady: boolean;
  lastDoseLogId: string | null;
  lastDoseLogTimestamp: number | null;
  setAuthenticated: (value: boolean) => void;
  setDbReady: (value: boolean) => void;
  setLastDoseLog: (id: string, timestamp: number) => void;
  clearLastDoseLog: () => void;
}

export const useAppStore = create<AppState>((set) => ({
  isAuthenticated: false,
  isDbReady: false,
  lastDoseLogId: null,
  lastDoseLogTimestamp: null,
  setAuthenticated: (value) => set({ isAuthenticated: value }),
  setDbReady: (value) => set({ isDbReady: value }),
  setLastDoseLog: (id, timestamp) => set({ lastDoseLogId: id, lastDoseLogTimestamp: timestamp }),
  clearLastDoseLog: () => set({ lastDoseLogId: null, lastDoseLogTimestamp: null }),
}));
