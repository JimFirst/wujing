import type { Class, TutoringRecord, TutoringType } from './types';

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
