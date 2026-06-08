import { getDatabase, saveDatabase, queryToObjects } from './db';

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
  return queryToObjects<ExamRecord>(result);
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
  const exams = queryToObjects<ExamRecord>(result);
  return exams[0] || null;
}
