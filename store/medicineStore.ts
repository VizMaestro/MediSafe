import { create } from 'zustand';
import { MedicineRecord } from '../lib/db/medicines';

interface MedicineState {
  medicines: MedicineRecord[];
  setMedicines: (medicines: MedicineRecord[]) => void;
  addMedicine: (medicine: MedicineRecord) => void;
  updateMedicine: (id: string, data: Partial<MedicineRecord>) => void;
  removeMedicine: (id: string) => void;
}

export const useMedicineStore = create<MedicineState>((set) => ({
  medicines: [],
  setMedicines: (medicines) => set({ medicines }),
  addMedicine: (medicine) => set((state) => ({ medicines: [...state.medicines, medicine] })),
  updateMedicine: (id, data) =>
    set((state) => ({
      medicines: state.medicines.map((m) => (m.id === id ? { ...m, ...data } : m)),
    })),
  removeMedicine: (id) =>
    set((state) => ({ medicines: state.medicines.filter((m) => m.id !== id) })),
}));
