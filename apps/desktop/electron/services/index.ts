export { initDatabase, saveDatabase, getDatabase } from './db';
export type { ClassRecord } from './class.service';
export { getClasses, addClass, updateClass, deleteClass } from './class.service';
export type { TutoringRecord, TutoringFilters, SummaryRecord } from './tutoring.service';
export {
  getTutoringRecords,
  addTutoringRecords,
  deleteTutoringRecord,
  deleteTutoringRecordsByClassId,
  getSummary,
} from './tutoring.service';
export type { StudentRecord } from './student.service';
export {
  getStudents,
  addStudent,
  addStudents,
  updateStudent,
  deleteStudent,
  getStudentById,
  getStudentByName,
  clearAllStudents,
} from './student.service';
export type { ExamRecord } from './exam.service';
export { getExams, addExam, updateExam, deleteExam, getExamById } from './exam.service';
export type { ScoreRecord, ScoreWithStudent, GradeStats } from './score.service';
export {
  calculateGrade,
  addScores,
  updateScore,
  deleteScore,
  getScoresByExam,
  getScoresByStudent,
  getGradeStats,
  getPreviousExamStats,
  getAllScoresByClass,
} from './score.service';
