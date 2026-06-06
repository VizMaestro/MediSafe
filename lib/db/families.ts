import { v4 as uuidv4 } from 'uuid';
import { getDatabase } from './migrations';

export interface FamilyRecord {
  id: string;
  name: string;
  dob: string | null;
  avatar_color: string | null;
  created_at: number;
}

export interface CreateFamilyInput {
  name: string;
  dob?: string;
  avatar_color?: string;
}

export async function createFamily(data: CreateFamilyInput): Promise<FamilyRecord> {
  const db = getDatabase();
  const id = uuidv4();
  const created_at = Date.now();

  await db.runAsync(
    'INSERT INTO families (id, name, dob, avatar_color, created_at) VALUES (?, ?, ?, ?, ?)',
    [id, data.name, data.dob ?? null, data.avatar_color ?? null, created_at],
  );

  return {
    id,
    name: data.name,
    dob: data.dob ?? null,
    avatar_color: data.avatar_color ?? null,
    created_at,
  };
}

export async function getFamilies(): Promise<FamilyRecord[]> {
  const db = getDatabase();
  const rows = await db.getAllAsync<FamilyRecord>(
    'SELECT * FROM families ORDER BY created_at ASC',
  );
  return rows;
}

export async function updateFamily(id: string, data: Partial<FamilyRecord>): Promise<void> {
  const db = getDatabase();
  const fields: string[] = [];
  const values: (string | number | null)[] = [];

  if (data.name !== undefined) {
    fields.push('name = ?');
    values.push(data.name);
  }
  if (data.dob !== undefined) {
    fields.push('dob = ?');
    values.push(data.dob);
  }
  if (data.avatar_color !== undefined) {
    fields.push('avatar_color = ?');
    values.push(data.avatar_color);
  }

  if (fields.length === 0) return;

  values.push(id);
  await db.runAsync(`UPDATE families SET ${fields.join(', ')} WHERE id = ?`, values);
}

export async function deleteFamily(id: string): Promise<void> {
  const db = getDatabase();
  await db.runAsync('DELETE FROM families WHERE id = ?', [id]);
}
