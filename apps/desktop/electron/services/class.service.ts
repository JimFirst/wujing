import { getDatabase, saveDatabase } from './db';

export interface ClassRecord {
  id: number;
  name: string;
  startDate: string | null;
  endDate: string | null;
  createdAt: string;
}

export function getClasses(): ClassRecord[] {
  const db = getDatabase();
  const result = db.exec('SELECT * FROM classes ORDER BY createdAt DESC');
  if (!result.length) return [];
  return result[0].values.map((row: any) => ({
    id: row[0],
    name: row[1],
    startDate: row[2],
    endDate: row[3],
    createdAt: row[4],
  }));
}

export function addClass(name: string, startDate?: string, endDate?: string): number {
  const db = getDatabase();
  const createdAt = new Date().toISOString();
  db.run('INSERT INTO classes (name, startDate, endDate, createdAt) VALUES (?, ?, ?, ?)', [
    name,
    startDate || null,
    endDate || null,
    createdAt,
  ]);
  saveDatabase();
  const result = db.exec('SELECT last_insert_rowid()');
  return result[0].values[0][0] as number;
}

export function updateClass(id: number, name: string, startDate?: string, endDate?: string): void {
  const db = getDatabase();
  db.run('UPDATE classes SET name = ?, startDate = ?, endDate = ? WHERE id = ?', [
    name,
    startDate || null,
    endDate || null,
    id,
  ]);
  saveDatabase();
}

export function deleteClass(id: number): void {
  const db = getDatabase();
  db.run('DELETE FROM tutoring_records WHERE classId = ?', [id]);
  db.run('DELETE FROM classes WHERE id = ?', [id]);
  saveDatabase();
}
