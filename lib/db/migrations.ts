import * as SQLite from 'expo-sqlite';
import { DB_NAME, CREATE_TABLES_SQL, createIndexes } from './schema';

let dbInstance: SQLite.SQLiteDatabase | null = null;

export async function initDatabase(key: string): Promise<SQLite.SQLiteDatabase> {
  try {
    const database = await SQLite.openDatabaseAsync(DB_NAME);

    await database.execAsync(`PRAGMA key = '${key}'`);
    await database.execAsync('PRAGMA journal_mode = WAL');
    await database.execAsync('PRAGMA foreign_keys = ON');

    for (const sql of CREATE_TABLES_SQL) {
      await database.execAsync(sql);
    }

    for (const sql of createIndexes) {
      await database.execAsync(sql);
    }

    dbInstance = database;
    return database;
  } catch (error) {
    console.error('Failed to initialize database:', error);
    throw error;
  }
}

export function getDatabase(): SQLite.SQLiteDatabase {
  if (dbInstance === null) {
    throw new Error('Database not initialized. Call initDatabase first.');
  }
  return dbInstance;
}
