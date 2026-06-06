import { create } from 'zustand';
import { FamilyRecord } from '../lib/db/families';

interface FamilyState {
  families: FamilyRecord[];
  selectedFamilyId: string | null;
  setFamilies: (families: FamilyRecord[]) => void;
  setSelectedFamily: (id: string | null) => void;
  addFamily: (family: FamilyRecord) => void;
  updateFamily: (id: string, data: Partial<FamilyRecord>) => void;
  removeFamily: (id: string) => void;
}

export const useFamilyStore = create<FamilyState>((set) => ({
  families: [],
  selectedFamilyId: null,
  setFamilies: (families) => set({ families }),
  setSelectedFamily: (id) => set({ selectedFamilyId: id }),
  addFamily: (family) => set((state) => ({ families: [...state.families, family] })),
  updateFamily: (id, data) =>
    set((state) => ({
      families: state.families.map((f) => (f.id === id ? { ...f, ...data } : f)),
    })),
  removeFamily: (id) =>
    set((state) => ({ families: state.families.filter((f) => f.id !== id) })),
}));
