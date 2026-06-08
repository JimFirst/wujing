import { getDatabase, saveDatabase, queryToObjects } from './db';

export interface TutoringRecord {
  id: number;
  classId: number;
  type: string;
  date: string;
  remark: string | null;
  createdAt: string;
}

export interface TutoringFilters {
  classId?: number;
  type?: string;
  startDate?: string;
  endDate?: string;
}

export function getTutoringRecords(filters?: TutoringFilters): TutoringRecord[] {
  const db = getDatabase();
  let sql = 'SELECT * FROM tutoring_records WHERE 1=1';
  const params: any[] = [];

  if (filters?.classId) {
    sql += ' AND classId = ?';
    params.push(filters.classId);
  }
  if (filters?.type) {
    sql += ' AND type = ?';
    params.push(filters.type);
  }
  if (filters?.startDate) {
    sql += ' AND date >= ?';
    params.push(filters.startDate);
  }
  if (filters?.endDate) {
    sql += ' AND date <= ?';
    params.push(filters.endDate);
  }

  sql += ' ORDER BY date DESC, createdAt DESC';
  const result = db.exec(sql, params);
  return queryToObjects<TutoringRecord>(result);
}

export function addTutoringRecords(
  classId: number,
  types: string[],
  date: string,
  remark?: string
): void {
  const db = getDatabase();
  const createdAt = new Date().toISOString();
  for (const type of types) {
    db.run(
      'INSERT INTO tutoring_records (classId, type, date, remark, createdAt) VALUES (?, ?, ?, ?, ?)',
      [classId, type, date, remark || null, createdAt]
    );
  }
  saveDatabase();
}

export function deleteTutoringRecord(id: number): void {
  const db = getDatabase();
  db.run('DELETE FROM tutoring_records WHERE id = ?', [id]);
  saveDatabase();
}

export function deleteTutoringRecordsByClassId(classId: number): void {
  const db = getDatabase();
  db.run('DELETE FROM tutoring_records WHERE classId = ?', [classId]);
  saveDatabase();
}

export interface SummaryRecord {
  午辅导: number;
  晚辅导: number;
  晚自修: number;
}

export function getSummary(filters?: TutoringFilters): SummaryRecord {
  const db = getDatabase();
  let sql = 'SELECT type, COUNT(*) as count FROM tutoring_records WHERE 1=1';
  const params: any[] = [];

  if (filters?.classId) {
    sql += ' AND classId = ?';
    params.push(filters.classId);
  }
  if (filters?.startDate) {
    sql += ' AND date >= ?';
    params.push(filters.startDate);
  }
  if (filters?.endDate) {
    sql += ' AND date <= ?';
    params.push(filters.endDate);
  }

  sql += ' GROUP BY type';
  const result = db.exec(sql, params);

  const summary: SummaryRecord = { 午辅导: 0, 晚辅导: 0, 晚自修: 0 };
  if (result.length) {
    const rows = queryToObjects<{ type: string; count: number }>(result);
    rows.forEach(row => {
      summary[row.type as keyof SummaryRecord] = row.count;
    });
  }
  return summary;
}
