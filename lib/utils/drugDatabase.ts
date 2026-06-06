import drugData from '../../assets/drug-db/indian-medicines.json';

export interface DrugRecord {
  barcode: string;
  name: string;
  manufacturer?: string;
  form?: string;
}

const database: DrugRecord[] = drugData as DrugRecord[];

export function lookupByBarcode(barcode: string): DrugRecord | null {
  const found = database.find((d) => d.barcode === barcode);
  return found ?? null;
}

export function searchByName(query: string): DrugRecord[] {
  if (query.trim().length === 0) return [];
  const lower = query.toLowerCase();
  return database.filter((d) => d.name.toLowerCase().includes(lower));
}
