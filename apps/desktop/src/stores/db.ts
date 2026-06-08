import type {
  Class,
  TutoringRecord,
  TutoringType,
  Student,
  Exam,
  Score,
  GradeStats,
} from './types';

const api = window.electronAPI;

export async function getClasses(): Promise<Class[]> {
  return api.invoke('db:getClasses');
}

export async function addClass(
  name: string,
  startDate?: string,
  endDate?: string
): Promise<number> {
  return api.invoke('db:addClass', name, startDate, endDate);
}

export async function updateClass(
  id: number,
  name: string,
  startDate?: string,
  endDate?: string
): Promise<void> {
  return api.invoke('db:updateClass', id, name, startDate, endDate);
}

export async function deleteClass(id: number): Promise<void> {
  return api.invoke('db:deleteClass', id);
}

export async function getTutoringRecords(filters?: {
  classId?: number;
  type?: TutoringType;
  startDate?: string;
  endDate?: string;
}): Promise<TutoringRecord[]> {
  return api.invoke('db:getTutoringRecords', filters);
}

export async function addTutoringRecords(
  classId: number,
  types: TutoringType[],
  date: string,
  remark?: string
): Promise<void> {
  return api.invoke('db:addTutoringRecords', classId, types, date, remark);
}

export async function deleteTutoringRecord(id: number): Promise<void> {
  return api.invoke('db:deleteTutoringRecord', id);
}

export async function deleteTutoringRecordsByClassId(classId: number): Promise<void> {
  return api.invoke('db:deleteTutoringRecordsByClassId', classId);
}

export async function getSummary(filters?: {
  classId?: number;
  startDate?: string;
  endDate?: string;
}): Promise<Record<TutoringType, number>> {
  return api.invoke('db:getSummary', filters);
}

// Student APIs
export async function getStudents(classId?: number): Promise<Student[]> {
  return api.invoke('db:getStudents', classId);
}

export async function addStudent(name: string, classId: number): Promise<number> {
  return api.invoke('db:addStudent', name, classId);
}

export async function addStudents(students: { name: string; classId: number }[]): Promise<number> {
  return api.invoke('db:addStudents', students);
}

export async function updateStudent(id: number, name: string): Promise<void> {
  return api.invoke('db:updateStudent', id, name);
}

export async function deleteStudent(id: number): Promise<void> {
  return api.invoke('db:deleteStudent', id);
}

export async function getStudentByName(name: string, classId: number): Promise<Student | null> {
  return api.invoke('db:getStudentByName', name, classId);
}

export async function clearAllStudents(): Promise<void> {
  return api.invoke('db:clearAllStudents');
}

// Exam APIs
export async function getExams(classId?: number): Promise<Exam[]> {
  return api.invoke('db:getExams', classId);
}

export async function addExam(
  name: string,
  classId: number,
  date: string,
  aThreshold: number,
  bThreshold: number,
  cThreshold: number
): Promise<number> {
  return api.invoke('db:addExam', name, classId, date, aThreshold, bThreshold, cThreshold);
}

export async function updateExam(
  id: number,
  name: string,
  date: string,
  aThreshold: number,
  bThreshold: number,
  cThreshold: number
): Promise<void> {
  return api.invoke('db:updateExam', id, name, date, aThreshold, bThreshold, cThreshold);
}

export async function deleteExam(id: number): Promise<void> {
  return api.invoke('db:deleteExam', id);
}

export async function getExamById(id: number): Promise<Exam | null> {
  return api.invoke('db:getExamById', id);
}

// Score APIs
export async function addScores(
  scores: { studentId: number; examId: number; score: number }[]
): Promise<number> {
  return api.invoke('db:addScores', scores);
}

export async function updateScore(id: number, score: number, examId: number): Promise<void> {
  return api.invoke('db:updateScore', id, score, examId);
}

export async function deleteScore(id: number): Promise<void> {
  return api.invoke('db:deleteScore', id);
}

export async function getScoresByExam(examId: number): Promise<Score[]> {
  return api.invoke('db:getScoresByExam', examId);
}

export async function getScoresByStudent(studentId: number): Promise<Score[]> {
  return api.invoke('db:getScoresByStudent', studentId);
}

export async function getGradeStats(examId: number): Promise<GradeStats> {
  return api.invoke('db:getGradeStats', examId);
}

export async function getPreviousExamStats(
  classId: number,
  currentExamId: number
): Promise<GradeStats | null> {
  return api.invoke('db:getPreviousExamStats', classId, currentExamId);
}

export async function getAllScoresByClass(classId: number): Promise<Score[]> {
  return api.invoke('db:getAllScoresByClass', classId);
}
