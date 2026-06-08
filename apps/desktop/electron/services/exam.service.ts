import { getDatabase, saveDatabase } from './db';

export interface ExamRecord {
  id: number;
  name: string;
  classId: number;
  date: string;
  aThreshold: number;
  bThreshold: number;
  cThreshold: number;
  createdAt: string;
}

export function getExams(classId?: number): ExamRecord[] {
  const db = getDatabase();
  const query = classId
    ? 'SELECT * FROM exam WHERE classId = ? ORDER BY date DESC'
    : 'SELECT * FROM exam ORDER BY date DESC';
  const result = classId ? db.exec(query, [classId]) : db.exec(query);
  if (!result.length) return [];
  return result[0].values.map((row: any) => ({
    id: row[0],
    name: row[1],
    classId: row[2],
    date: row[3],
    aThreshold: row[4],
    bThreshold: row[5],
    cThreshold: row[6],
    createdAt: row[7],
  }));
}

export function addExam(
  name: string,
  classId: number,
  date: string,
  aThreshold: number,
  bThreshold: number,
  cThreshold: number
): number {
  const db = getDatabase();
  const createdAt = new Date().toISOString();
  db.run(
    'INSERT INTO exam (name, classId, date, aThreshold, bThreshold, cThreshold, createdAt) VALUES (?, ?, ?, ?, ?, ?, ?)',
    [name, classId, date, aThreshold, bThreshold, cThreshold, createdAt]
  );
  saveDatabase();
  const result = db.exec('SELECT last_insert_rowid()');
  return result[0].values[0][0] as number;
}

export function updateExam(
  id: number,
  name: string,
  date: string,
  aThreshold: number,
  bThreshold: number,
  cThreshold: number
): void {
  const db = getDatabase();
  db.run(
    'UPDATE exam SET name = ?, date = ?, aThreshold = ?, bThreshold = ?, cThreshold = ? WHERE id = ?',
    [name, date, aThreshold, bThreshold, cThreshold, id]
  );
  saveDatabase();
}

export function deleteExam(id: number): void {
  const db = getDatabase();
  db.run('DELETE FROM score WHERE examId = ?', [id]);
  db.run('DELETE FROM exam WHERE id = ?', [id]);
  saveDatabase();
}

export function getExamById(id: number): ExamRecord | null {
  const db = getDatabase();
  const result = db.exec('SELECT * FROM exam WHERE id = ?', [id]);
  if (!result.length || !result[0].values.length) return null;
  const row = result[0].values[0];
  return {
    id: row[0] as number,
    name: row[1] as string,
    classId: row[2] as number,
    date: row[3] as string,
    aThreshold: row[4] as number,
    bThreshold: row[5] as number,
    cThreshold: row[6] as number,
    createdAt: row[7] as string,
  };
}