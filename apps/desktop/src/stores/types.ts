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

export const TUTORING_TYPES: TutoringType[] = ['午辅导', '晚辅导', '晚自修'];
