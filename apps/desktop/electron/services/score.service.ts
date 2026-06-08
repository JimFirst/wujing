import { getDatabase, saveDatabase } from './db';
import { getExamById } from './exam.service';

export interface ScoreRecord {
  id: number;
  studentId: number;
  examId: number;
  score: number;
  grade: string;
  createdAt: string;
}

export interface ScoreWithStudent extends ScoreRecord {
  studentName: string;
}

export interface GradeStats {
  aCount: number;
  bCount: number;
  cCount: number;
  dCount: number;
  total: number;
  aRate: number;
  bRate: number;
  cRate: number;
  dRate: number;
}

export function calculateGrade(
  score: number,
  exam: { aThreshold: number; bThreshold: number; cThreshold: number }
): string {
  if (score >= exam.aThreshold) return 'A';
  if (score >= exam.bThreshold) return 'B';
  if (score >= exam.cThreshold) return 'C';
  return 'D';
}

/**
 * 更新某次考试的排名
 */
export function updateExamRanks(examId: number): void {
  const db = getDatabase();
  // 获取该考试所有成绩，按分数降序排列
  const result = db.exec(`SELECT id FROM score WHERE examId = ? ORDER BY score DESC`, [examId]);
  if (!result.length) return;

  // 更新每个学生的排名
  result[0].values.forEach((row, index) => {
    const scoreId = row[0];
    db.run('UPDATE score SET rank = ? WHERE id = ?', [index + 1, scoreId]);
  });
  saveDatabase();
}

export function addScores(scores: { studentId: number; examId: number; score: number }[]): number {
  const db = getDatabase();
  const createdAt = new Date().toISOString();

  // 收集涉及到的考试ID
  const examIds = new Set<number>();

  for (const item of scores) {
    const exam = getExamById(item.examId);
    if (!exam) continue;
    const grade = calculateGrade(item.score, exam);
    examIds.add(item.examId);
    db.run(
      'INSERT INTO score (studentId, examId, score, grade, createdAt) VALUES (?, ?, ?, ?, ?)',
      [item.studentId, item.examId, item.score, grade, createdAt]
    );
  }
  saveDatabase();

  // 更新涉及考试的排名
  examIds.forEach(examId => updateExamRanks(examId));

  return scores.length;
}

export function updateScore(id: number, score: number, examId: number): void {
  const db = getDatabase();
  const exam = getExamById(examId);
  if (!exam) return;
  const grade = calculateGrade(score, exam);
  db.run('UPDATE score SET score = ?, grade = ? WHERE id = ?', [score, grade, id]);
  saveDatabase();
  // 更新该考试的排名
  updateExamRanks(examId);
}

export function deleteScore(id: number): void {
  const db = getDatabase();
  db.run('DELETE FROM score WHERE id = ?', [id]);
  saveDatabase();
}

export function getScoresByExam(examId: number): (ScoreWithStudent & { rank: number })[] {
  const db = getDatabase();
  const result = db.exec(
    `
    SELECT s.id, s.studentId, s.examId, s.score, s.grade, s.rank, s.createdAt, st.name as studentName
    FROM score s
    JOIN student st ON s.studentId = st.id
    WHERE s.examId = ?
    ORDER BY s.rank ASC
  `,
    [examId]
  );
  if (!result.length) return [];
  const scores = result[0].values.map((row: any): ScoreWithStudent & { rank: number } => ({
    id: row[0],
    studentId: row[1],
    examId: row[2],
    score: row[3],
    grade: row[4],
    rank: row[5] ?? 0,
    createdAt: row[6],
    studentName: row[7],
  }));
  return scores;
}

export function getScoresByStudent(studentId: number): (ScoreWithStudent & { rank: number })[] {
  const db = getDatabase();
  const result = db.exec(
    `
    SELECT s.id, s.studentId, s.examId, s.score, s.grade, s.rank, s.createdAt, st.name as studentName, e.classId
    FROM score s
    JOIN student st ON s.studentId = st.id
    JOIN exam e ON s.examId = e.id
    WHERE s.studentId = ?
    ORDER BY e.date DESC
  `,
    [studentId]
  );
  if (!result.length) return [];

  const scores = result[0].values.map((row: any) => ({
    id: row[0],
    studentId: row[1],
    examId: row[2],
    score: row[3],
    grade: row[4],
    rank: row[5] ?? 0,
    createdAt: row[6],
    studentName: row[7],
    classId: row[8],
  }));

  return scores as unknown as (ScoreWithStudent & { rank: number })[];
}

export function getGradeStats(examId: number): GradeStats {
  const scores = getScoresByExam(examId);
  const total = scores.length;
  if (total === 0) {
    return {
      aCount: 0,
      bCount: 0,
      cCount: 0,
      dCount: 0,
      total: 0,
      aRate: 0,
      bRate: 0,
      cRate: 0,
      dRate: 0,
    };
  }
  const aCount = scores.filter(s => s.grade === 'A').length;
  const bCount = scores.filter(s => s.grade === 'B').length;
  const cCount = scores.filter(s => s.grade === 'C').length;
  const dCount = scores.filter(s => s.grade === 'D').length;
  return {
    aCount,
    bCount,
    cCount,
    dCount,
    total,
    aRate: (aCount / total) * 100,
    bRate: (bCount / total) * 100,
    cRate: (cCount / total) * 100,
    dRate: (dCount / total) * 100,
  };
}

export function getPreviousExamStats(classId: number, currentExamId: number): GradeStats | null {
  const db = getDatabase();
  // 获取当前考试的日期
  const currentExamResult = db.exec(
    `SELECT date FROM exam WHERE id = ?`,
    [currentExamId]
  );
  if (!currentExamResult.length || !currentExamResult[0].values.length) return null;
  const currentDate = currentExamResult[0].values[0][0] as string;

  // 查找日期严格小于当前考试的最近一次考试
  const result = db.exec(
    `
    SELECT id FROM exam
    WHERE classId = ? AND date < ?
    ORDER BY date DESC
    LIMIT 1
  `,
    [classId, currentDate]
  );
  if (!result.length || !result[0].values.length) return null;
  const prevExamId = result[0].values[0][0] as number;
  return getGradeStats(prevExamId);
}

export function getAllScoresByClass(classId: number): ScoreWithStudent[] {
  const db = getDatabase();
  const result = db.exec(
    `
    SELECT s.id, s.studentId, s.examId, s.score, s.grade, s.rank, s.createdAt, st.name as studentName
    FROM score s
    JOIN student st ON s.studentId = st.id
    JOIN exam e ON s.examId = e.id
    WHERE e.classId = ?
    ORDER BY st.name, e.date DESC
  `,
    [classId]
  );
  if (!result.length) return [];
  return result[0].values.map((row: any) => ({
    id: row[0],
    studentId: row[1],
    examId: row[2],
    score: row[3],
    grade: row[4],
    rank: row[5],
    createdAt: row[6],
    studentName: row[7],
  }));
}
