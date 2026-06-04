import { getDatabase, saveDatabase } from './db';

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

  if (!result.length) return [];
  return result[0].values.map((row: any) => ({
    id: row[0],
    classId: row[1],
    type: row[2],
    date: row[3],
    remark: row[4],
    createdAt: row[5],
  }));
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
    result[0].values.forEach((row: any) => {
      summary[row[0] as keyof SummaryRecord] = row[1] as number;
    });
  }
  return summary;
}
