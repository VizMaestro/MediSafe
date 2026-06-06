import { v4 as uuidv4 } from 'uuid';
import { getDatabase } from './migrations';

export interface DoseLogRecord {
  id: string;
  medicine_id: string;
  family_member_id: string | null;
  quantity_taken: number;
  taken_at: number;
  notes: string | null;
}

export interface CreateDoseLogInput {
  medicine_id: string;
  family_member_id?: string;
  quantity_taken: number;
  notes?: string;
}

export async function logDose(data: CreateDoseLogInput): Promise<DoseLogRecord> {
  const db = getDatabase();
  const id = uuidv4();
  const taken_at = Date.now();

  await db.runAsync(
    `INSERT INTO dose_logs (id, medicine_id, family_member_id, quantity_taken, taken_at, notes)
     VALUES (?, ?, ?, ?, ?, ?)`,
    [id, data.medicine_id, data.family_member_id ?? null, data.quantity_taken, taken_at, data.notes ?? null],
  );

  await db.runAsync(
    `UPDATE medicines
     SET remaining_quantity = MAX(0, COALESCE(remaining_quantity, 0) - ?),
         updated_at = ?
     WHERE id = ?`,
    [data.quantity_taken, taken_at, data.medicine_id],
  );

  return {
    id,
    medicine_id: data.medicine_id,
    family_member_id: data.family_member_id ?? null,
    quantity_taken: data.quantity_taken,
    taken_at,
    notes: data.notes ?? null,
  };
}

export async function getDoseLogs(medicineId: string, limit = 20): Promise<DoseLogRecord[]> {
  const db = getDatabase();
  return db.getAllAsync<DoseLogRecord>(
    'SELECT * FROM dose_logs WHERE medicine_id = ? ORDER BY taken_at DESC LIMIT ?',
    [medicineId, limit],
  );
}

export async function deleteDoseLog(id: string): Promise<void> {
  const db = getDatabase();
  await db.runAsync('DELETE FROM dose_logs WHERE id = ?', [id]);
}

export async function undoDose(
  doseLogId: string,
  medicineId: string,
  quantityToRestore: number,
): Promise<void> {
  const db = getDatabase();
  await db.runAsync('BEGIN TRANSACTION');
  try {
    await db.runAsync('DELETE FROM dose_logs WHERE id = ?', [doseLogId]);
    await db.runAsync(
      `UPDATE medicines
       SET remaining_quantity = COALESCE(remaining_quantity, 0) + ?,
           updated_at = ?
       WHERE id = ?`,
      [quantityToRestore, Date.now(), medicineId],
    );
    await db.runAsync('COMMIT');
  } catch (error) {
    await db.runAsync('ROLLBACK');
    console.error('Failed to undo dose:', error);
    throw error;
  }
}
