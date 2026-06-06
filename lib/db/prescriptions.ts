import { v4 as uuidv4 } from 'uuid';
import { getDatabase } from './migrations';

export interface PrescriptionRecord {
  id: string;
  family_member_id: string | null;
  doctor_name: string | null;
  date: string | null;
  notes: string | null;
  photo_uri: string | null;
  created_at: number;
}

export interface CreatePrescriptionInput {
  family_member_id?: string;
  doctor_name?: string;
  date?: string;
  notes?: string;
  photo_uri?: string;
}

export async function createPrescription(data: CreatePrescriptionInput): Promise<PrescriptionRecord> {
  const db = getDatabase();
  const id = uuidv4();
  const created_at = Date.now();

  await db.runAsync(
    `INSERT INTO prescriptions (id, family_member_id, doctor_name, date, notes, photo_uri, created_at)
     VALUES (?, ?, ?, ?, ?, ?, ?)`,
    [
      id,
      data.family_member_id ?? null,
      data.doctor_name ?? null,
      data.date ?? null,
      data.notes ?? null,
      data.photo_uri ?? null,
      created_at,
    ],
  );

  return {
    id,
    family_member_id: data.family_member_id ?? null,
    doctor_name: data.doctor_name ?? null,
    date: data.date ?? null,
    notes: data.notes ?? null,
    photo_uri: data.photo_uri ?? null,
    created_at,
  };
}

export async function getPrescriptions(familyMemberId?: string): Promise<PrescriptionRecord[]> {
  const db = getDatabase();
  if (familyMemberId !== undefined) {
    return db.getAllAsync<PrescriptionRecord>(
      'SELECT * FROM prescriptions WHERE family_member_id = ? ORDER BY created_at DESC',
      [familyMemberId],
    );
  }
  return db.getAllAsync<PrescriptionRecord>('SELECT * FROM prescriptions ORDER BY created_at DESC');
}

export async function getPrescriptionById(id: string): Promise<PrescriptionRecord | null> {
  const db = getDatabase();
  const row = await db.getFirstAsync<PrescriptionRecord>(
    'SELECT * FROM prescriptions WHERE id = ?',
    [id],
  );
  return row ?? null;
}

export async function updatePrescription(
  id: string,
  data: Partial<PrescriptionRecord>,
): Promise<void> {
  const db = getDatabase();
  const fields: string[] = [];
  const values: (string | number | null)[] = [];

  if (data.family_member_id !== undefined) { fields.push('family_member_id = ?'); values.push(data.family_member_id); }
  if (data.doctor_name !== undefined) { fields.push('doctor_name = ?'); values.push(data.doctor_name); }
  if (data.date !== undefined) { fields.push('date = ?'); values.push(data.date); }
  if (data.notes !== undefined) { fields.push('notes = ?'); values.push(data.notes); }
  if (data.photo_uri !== undefined) { fields.push('photo_uri = ?'); values.push(data.photo_uri); }

  if (fields.length === 0) return;

  values.push(id);
  await db.runAsync(`UPDATE prescriptions SET ${fields.join(', ')} WHERE id = ?`, values);
}

export async function deletePrescription(id: string): Promise<void> {
  const db = getDatabase();
  await db.runAsync('DELETE FROM prescriptions WHERE id = ?', [id]);
}
