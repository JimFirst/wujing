import initSqlJs, { Database as SqlJsDatabase } from 'sql.js';
import path from 'path';
import fs from 'fs';
import { app } from 'electron';

const dbPath = path.join(app.getPath('userData'), 'wujing.db');

let db: SqlJsDatabase | null = null;

export async function initDatabase(): Promise<void> {
  if (db) return;

  const SQL = await initSqlJs();

  if (fs.existsSync(dbPath)) {
    const buffer = fs.readFileSync(dbPath);
    db = new SQL.Database(buffer);
  } else {
    db = new SQL.Database();
  }

  db.run(`
    CREATE TABLE IF NOT EXISTS classes (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      startDate TEXT,
      endDate TEXT,
      createdAt TEXT NOT NULL
    )
  `);

  db.run(`
    CREATE TABLE IF NOT EXISTS tutoring_records (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      classId INTEGER NOT NULL,
      type TEXT NOT NULL,
      date TEXT NOT NULL,
      remark TEXT,
      createdAt TEXT NOT NULL,
      FOREIGN KEY (classId) REFERENCES classes(id)
    )
  `);

  db.run(`
    CREATE TABLE IF NOT EXISTS student (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      classId INTEGER NOT NULL,
      createdAt TEXT NOT NULL,
      FOREIGN KEY (classId) REFERENCES classes(id) ON DELETE CASCADE
    )
  `);

  db.run(`
    CREATE TABLE IF NOT EXISTS exam (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      classId INTEGER NOT NULL,
      date TEXT NOT NULL,
      aThreshold REAL NOT NULL,
      bThreshold REAL NOT NULL,
      cThreshold REAL NOT NULL,
      createdAt TEXT NOT NULL,
      FOREIGN KEY (classId) REFERENCES classes(id) ON DELETE CASCADE
    )
  `);

  db.run(`
    CREATE TABLE IF NOT EXISTS score (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      studentId INTEGER NOT NULL,
      examId INTEGER NOT NULL,
      score REAL NOT NULL,
      grade TEXT NOT NULL,
      rank INTEGER,
      createdAt TEXT NOT NULL,
      FOREIGN KEY (studentId) REFERENCES student(id) ON DELETE CASCADE,
      FOREIGN KEY (examId) REFERENCES exam(id) ON DELETE CASCADE
    )
  `);

  // 迁移：如果 rank 列不存在，添加它
  try {
    db.run('ALTER TABLE score ADD COLUMN rank INTEGER');
  } catch (e) {
    // 列已存在，忽略错误
  }

  saveDatabase();
}

export function saveDatabase(): void {
  if (!db) return;
  const data = db.export();
  fs.writeFileSync(dbPath, Buffer.from(data));
}

export function getDatabase(): SqlJsDatabase {
  if (!db) {
    throw new Error('Database not initialized. Call initDatabase() first.');
  }
  return db;
}

export interface QueryResult {
  columns: string[];
  values: any[][];
}

/**
 * 将 sql.js 的查询结果转换为对象数组
 * 基于列名映射数据，避免因表结构变化导致索引错误
 */
export function queryToObjects<T extends Record<string, any>>(result: QueryResult[]): T[] {
  if (!result.length) return [];
  const { columns, values } = result[0];
  return values.map(row => {
    const obj: Record<string, any> = {};
    columns.forEach((col, index) => {
      obj[col] = row[index];
    });
    return obj as T;
  });
}
