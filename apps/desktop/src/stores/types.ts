export type TutoringType = '午辅导' | '晚辅导' | '晚自修';

export interface Class {
  id: number;
  name: string;
  startDate: string | null;
  endDate: string | null;
  createdAt: string;
}

export interface TutoringRecord {
  id: number;
  classId: number;
  type: TutoringType;
  date: string;
  remark: string | null;
  createdAt: string;
}

export interface Student {
  id: number;
  name: string;
  classId: number;
  createdAt: string;
}

export interface Exam {
  id: number;
  name: string;
  classId: number;
  date: string;
  aThreshold: number;
  bThreshold: number;
  cThreshold: number;
  createdAt: string;
}

export interface Score {
  id: number;
  studentId: number;
  examId: number;
  score: number;
  grade: string;
  rank?: number;
  createdAt: string;
  studentName?: string;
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

export const TUTORING_TYPES: TutoringType[] = ['午辅导', '晚辅导', '晚自修'];
