import { v4 as uuidv4 } from 'uuid';
import { getDatabase } from './migrations';

export type MedicineForm = 'tablet' | 'syrup' | 'capsule' | 'ointment' | 'drops' | 'injection' | 'other';
export type DosageUnit = 'tablet' | 'ml' | 'mg' | 'drop' | 'application';

export interface MedicineRecord {
  id: string;
  prescription_id: string | null;
  family_member_id: string | null;
  name: string;
  barcode: string | null;
  photo_uri: string | null;
  form: MedicineForm | null;
  dosage_unit: DosageUnit | null;
  total_quantity: number | null;
  remaining_quantity: number | null;
  default_dose_quantity: number | null;
  expiry_date: string | null;
  purpose: string | null;
  notes: string | null;
  created_at: number;
  updated_at: number;
}

export interface CreateMedicineInput {
  prescription_id?: string;
  family_member_id?: string;
  name: string;
  barcode?: string;
  photo_uri?: string;
  form?: MedicineForm;
  dosage_unit?: DosageUnit;
  total_quantity?: number;
  remaining_quantity?: number;
  default_dose_quantity?: number;
  expiry_date?: string;
  purpose?: string;
  notes?: string;
}

export async function createMedicine(data: CreateMedicineInput): Promise<MedicineRecord> {
  const db = getDatabase();
  const id = uuidv4();
  const now = Date.now();

  await db.runAsync(
    `INSERT INTO medicines (
      id, prescription_id, family_member_id, name, barcode, photo_uri,
      form, dosage_unit, total_quantity, remaining_quantity,
      default_dose_quantity, expiry_date, purpose, notes, created_at, updated_at
    ) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)`,
    [
      id,
      data.prescription_id ?? null,
      data.family_member_id ?? null,
      data.name,
      data.barcode ?? null,
      data.photo_uri ?? null,
      data.form ?? null,
      data.dosage_unit ?? null,
      data.total_quantity ?? null,
      data.remaining_quantity ?? data.total_quantity ?? null,
      data.default_dose_quantity ?? null,
      data.expiry_date ?? null,
      data.purpose ?? null,
      data.notes ?? null,
      now,
      now,
    ],
  );

  return {
    id,
    prescription_id: data.prescription_id ?? null,
    family_member_id: data.family_member_id ?? null,
    name: data.name,
    barcode: data.barcode ?? null,
    photo_uri: data.photo_uri ?? null,
    form: data.form ?? null,
    dosage_unit: data.dosage_unit ?? null,
    total_quantity: data.total_quantity ?? null,
    remaining_quantity: data.remaining_quantity ?? data.total_quantity ?? null,
    default_dose_quantity: data.default_dose_quantity ?? null,
    expiry_date: data.expiry_date ?? null,
    purpose: data.purpose ?? null,
    notes: data.notes ?? null,
    created_at: now,
    updated_at: now,
  };
}

export async function getMedicines(familyMemberId?: string): Promise<MedicineRecord[]> {
  const db = getDatabase();
  if (familyMemberId !== undefined) {
    return db.getAllAsync<MedicineRecord>(
      'SELECT * FROM medicines WHERE family_member_id = ? ORDER BY name ASC',
      [familyMemberId],
    );
  }
  return db.getAllAsync<MedicineRecord>('SELECT * FROM medicines ORDER BY name ASC');
}

export async function getMedicineById(id: string): Promise<MedicineRecord | null> {
  const db = getDatabase();
  const row = await db.getFirstAsync<MedicineRecord>(
    'SELECT * FROM medicines WHERE id = ?',
    [id],
  );
  return row ?? null;
}

export async function updateMedicine(id: string, data: Partial<MedicineRecord>): Promise<void> {
  const db = getDatabase();
  const fields: string[] = [];
  const values: (string | number | null)[] = [];

  const updatableFields: (keyof MedicineRecord)[] = [
    'name', 'barcode', 'photo_uri', 'form', 'dosage_unit',
    'total_quantity', 'remaining_quantity', 'default_dose_quantity',
    'expiry_date', 'purpose', 'notes', 'prescription_id', 'family_member_id',
  ];

  for (const field of updatableFields) {
    if (data[field] !== undefined) {
      fields.push(`${field} = ?`);
      values.push(data[field] as string | number | null);
    }
  }

  fields.push('updated_at = ?');
  values.push(Date.now());
  values.push(id);

  await db.runAsync(`UPDATE medicines SET ${fields.join(', ')} WHERE id = ?`, values);
}

export async function deleteMedicine(id: string): Promise<void> {
  const db = getDatabase();
  await db.runAsync('DELETE FROM medicines WHERE id = ?', [id]);
}

export async function getMedicineNames(): Promise<string[]> {
  const db = getDatabase();
  const rows = await db.getAllAsync<{ name: string }>(
    'SELECT DISTINCT name FROM medicines ORDER BY name ASC',
  );
  return rows.map((r) => r.name);
}

export async function getExpiringMedicines(daysAhead: number): Promise<MedicineRecord[]> {
  const db = getDatabase();
  const now = new Date();
  const future = new Date();
  future.setDate(future.getDate() + daysAhead);

  const nowISO = now.toISOString().split('T')[0];
  const futureISO = future.toISOString().split('T')[0];

  return db.getAllAsync<MedicineRecord>(
    `SELECT * FROM medicines WHERE expiry_date IS NOT NULL
     AND expiry_date <= ? AND expiry_date >= ?
     ORDER BY expiry_date ASC`,
    [futureISO, nowISO],
  );
}
