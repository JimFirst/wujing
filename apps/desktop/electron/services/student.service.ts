import { getDatabase, saveDatabase, queryToObjects } from './db';

export interface StudentRecord {
  id: number;
  name: string;
  classId: number;
  createdAt: string;
}

export function getStudents(classId?: number): StudentRecord[] {
  const db = getDatabase();
  const query = classId
    ? 'SELECT * FROM student WHERE classId = ? ORDER BY name'
    : 'SELECT * FROM student ORDER BY name';
  const result = classId ? db.exec(query, [classId]) : db.exec(query);
  return queryToObjects<StudentRecord>(result);
}

export function addStudent(name: string, classId: number): number {
  const db = getDatabase();
  const createdAt = new Date().toISOString();
  db.run('INSERT INTO student (name, classId, createdAt) VALUES (?, ?, ?)', [
    name,
    classId,
    createdAt,
  ]);
  saveDatabase();
  const result = db.exec('SELECT last_insert_rowid()');
  return result[0].values[0][0] as number;
}

export function addStudents(students: { name: string; classId: number }[]): number {
  const db = getDatabase();
  const createdAt = new Date().toISOString();
  for (const student of students) {
    db.run('INSERT INTO student (name, classId, createdAt) VALUES (?, ?, ?)', [
      student.name,
      student.classId,
      createdAt,
    ]);
  }
  saveDatabase();
  return students.length;
}

export function updateStudent(id: number, name: string): void {
  const db = getDatabase();
  db.run('UPDATE student SET name = ? WHERE id = ?', [name, id]);
  saveDatabase();
}

export function deleteStudent(id: number): void {
  const db = getDatabase();
  db.run('DELETE FROM score WHERE studentId = ?', [id]);
  db.run('DELETE FROM student WHERE id = ?', [id]);
  saveDatabase();
}

export function getStudentById(id: number): StudentRecord | null {
  const db = getDatabase();
  const result = db.exec('SELECT * FROM student WHERE id = ?', [id]);
  const students = queryToObjects<StudentRecord>(result);
  return students[0] || null;
}

export function getStudentByName(name: string, classId: number): StudentRecord | null {
  const db = getDatabase();
  const result = db.exec('SELECT * FROM student WHERE name = ? AND classId = ?', [name, classId]);
  const students = queryToObjects<StudentRecord>(result);
  return students[0] || null;
}

export function clearAllStudents(): void {
  const db = getDatabase();
  db.run('DELETE FROM score');
  db.run('DELETE FROM student');
  saveDatabase();
}
