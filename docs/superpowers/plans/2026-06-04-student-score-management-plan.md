# 学生管理与成绩分析系统实现计划

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 在现有Electron桌面应用中新增学生管理、成绩录入和成绩分析功能，支持ABCD等级率统计和成绩波动分析。

**Architecture:** 采用前后端分离架构，后端使用Electron IPC处理数据库操作，前端使用React+Ant Design构建UI。数据存储使用SQLite，新增student/exam/score三张表。

**Tech Stack:** Electron + React + Ant Design + sql.js + echarts-for-react

---

## 文件结构

```
apps/desktop/
├── electron/
│   ├── services/
│   │   ├── db.ts              # 修改: 添加新表初始化
│   │   ├── class.service.ts   # 修改: 添加删除时级联删除
│   │   ├── student.service.ts  # 新建: 学生CRUD服务
│   │   ├── exam.service.ts     # 新建: 考试CRUD服务
│   │   └── score.service.ts    # 新建: 成绩CRUD服务
│   └── main.ts                # 修改: 注册新IPC处理函数
├── src/
│   ├── stores/
│   │   ├── types.ts           # 修改: 添加学生/考试/成绩类型
│   │   └── db.ts              # 修改: 添加学生/考试/成绩接口
│   ├── components/
│   │   ├── StudentManagement.tsx  # 新建: 学生管理组件
│   │   ├── ExamManagement.tsx     # 新建: 考试管理组件
│   │   ├── ScoreEntry.tsx          # 新建: 成绩录入组件
│   │   └── ScoreAnalysis.tsx      # 新建: 成绩分析组件
│   └── App.tsx                # 修改: 添加成绩管理Tab
```

---

## 实现任务

### Task 1: 更新数据库初始化

**Files:**

- Modify: `apps/desktop/electron/services/db.ts`

```typescript
// 在 initDatabase() 函数中添加以下表创建语句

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
    createdAt TEXT NOT NULL,
    FOREIGN KEY (studentId) REFERENCES student(id) ON DELETE CASCADE,
    FOREIGN KEY (examId) REFERENCES exam(id) ON DELETE CASCADE
  )
`);
```

---

### Task 2: 添加学生服务

**Files:**

- Create: `apps/desktop/electron/services/student.service.ts`

```typescript
import { getDatabase, saveDatabase } from './db';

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
  if (!result.length) return [];
  return result[0].values.map((row: any) => ({
    id: row[0],
    name: row[1],
    classId: row[2],
    createdAt: row[3],
  }));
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
```

---

### Task 3: 添加考试服务

**Files:**

- Create: `apps/desktop/electron/services/exam.service.ts`

```typescript
import { getDatabase, saveDatabase } from './db';

export interface ExamRecord {
  id: number;
  name: string;
  classId: number;
  date: string;
  aThreshold: number;
  bThreshold: number;
  cThreshold: number;
  createdAt: string;
}

export function getExams(classId?: number): ExamRecord[] {
  const db = getDatabase();
  const query = classId
    ? 'SELECT * FROM exam WHERE classId = ? ORDER BY date DESC'
    : 'SELECT * FROM exam ORDER BY date DESC';
  const result = classId ? db.exec(query, [classId]) : db.exec(query);
  if (!result.length) return [];
  return result[0].values.map((row: any) => ({
    id: row[0],
    name: row[1],
    classId: row[2],
    date: row[3],
    aThreshold: row[4],
    bThreshold: row[5],
    cThreshold: row[6],
    createdAt: row[7],
  }));
}

export function addExam(
  name: string,
  classId: number,
  date: string,
  aThreshold: number,
  bThreshold: number,
  cThreshold: number
): number {
  const db = getDatabase();
  const createdAt = new Date().toISOString();
  db.run(
    'INSERT INTO exam (name, classId, date, aThreshold, bThreshold, cThreshold, createdAt) VALUES (?, ?, ?, ?, ?, ?, ?)',
    [name, classId, date, aThreshold, bThreshold, cThreshold, createdAt]
  );
  saveDatabase();
  const result = db.exec('SELECT last_insert_rowid()');
  return result[0].values[0][0] as number;
}

export function updateExam(
  id: number,
  name: string,
  date: string,
  aThreshold: number,
  bThreshold: number,
  cThreshold: number
): void {
  const db = getDatabase();
  db.run(
    'UPDATE exam SET name = ?, date = ?, aThreshold = ?, bThreshold = ?, cThreshold = ? WHERE id = ?',
    [name, date, aThreshold, bThreshold, cThreshold, id]
  );
  saveDatabase();
}

export function deleteExam(id: number): void {
  const db = getDatabase();
  db.run('DELETE FROM score WHERE examId = ?', [id]);
  db.run('DELETE FROM exam WHERE id = ?', [id]);
  saveDatabase();
}

export function getExamById(id: number): ExamRecord | null {
  const db = getDatabase();
  const result = db.exec('SELECT * FROM exam WHERE id = ?', [id]);
  if (!result.length || !result[0].values.length) return null;
  const row = result[0].values[0];
  return {
    id: row[0] as number,
    name: row[1] as string,
    classId: row[2] as number,
    date: row[3] as string,
    aThreshold: row[4] as number,
    bThreshold: row[5] as number,
    cThreshold: row[6] as number,
    createdAt: row[7] as string,
  };
}
```

---

### Task 4: 添加成绩服务

**Files:**

- Create: `apps/desktop/electron/services/score.service.ts`

```typescript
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

export function addScores(scores: { studentId: number; examId: number; score: number }[]): number {
  const db = getDatabase();
  const createdAt = new Date().toISOString();

  for (const item of scores) {
    const exam = getExamById(item.examId);
    if (!exam) continue;
    const grade = calculateGrade(item.score, exam);
    db.run(
      'INSERT INTO score (studentId, examId, score, grade, createdAt) VALUES (?, ?, ?, ?, ?)',
      [item.studentId, item.examId, item.score, grade, createdAt]
    );
  }
  saveDatabase();
  return scores.length;
}

export function updateScore(id: number, score: number, examId: number): void {
  const db = getDatabase();
  const exam = getExamById(examId);
  if (!exam) return;
  const grade = calculateGrade(score, exam);
  db.run('UPDATE score SET score = ?, grade = ? WHERE id = ?', [score, grade, id]);
  saveDatabase();
}

export function deleteScore(id: number): void {
  const db = getDatabase();
  db.run('DELETE FROM score WHERE id = ?', [id]);
  saveDatabase();
}

export function getScoresByExam(examId: number): ScoreWithStudent[] {
  const db = getDatabase();
  const result = db.exec(
    `
    SELECT s.*, st.name as studentName
    FROM score s
    JOIN student st ON s.studentId = st.id
    WHERE s.examId = ?
    ORDER BY st.name
  `,
    [examId]
  );
  if (!result.length) return [];
  return result[0].values.map((row: any) => ({
    id: row[0],
    studentId: row[1],
    examId: row[2],
    score: row[3],
    grade: row[4],
    createdAt: row[5],
    studentName: row[6],
  }));
}

export function getScoresByStudent(studentId: number): ScoreWithStudent[] {
  const db = getDatabase();
  const result = db.exec(
    `
    SELECT s.*, st.name as studentName
    FROM score s
    JOIN student st ON s.studentId = st.id
    WHERE s.studentId = ?
    ORDER BY s.createdAt
  `,
    [studentId]
  );
  if (!result.length) return [];
  return result[0].values.map((row: any) => ({
    id: row[0],
    studentId: row[1],
    examId: row[2],
    score: row[3],
    grade: row[4],
    createdAt: row[5],
    studentName: row[6],
  }));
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
  const result = db.exec(
    `
    SELECT id FROM exam
    WHERE classId = ? AND id != ?
    ORDER BY date DESC
    LIMIT 1
  `,
    [classId, currentExamId]
  );
  if (!result.length || !result[0].values.length) return null;
  const prevExamId = result[0].values[0][0] as number;
  return getGradeStats(prevExamId);
}
```

---

### Task 5: 更新IPC注册

**Files:**

- Modify: `apps/desktop/electron/services/index.ts`

```typescript
// 添加以下导入和注册

import * as studentService from './student.service';
import * as examService from './exam.service';
import * as scoreService from './score.service';

// 添加到 handle 方法中
'db:getStudents': (_, classId) => studentService.getStudents(classId),
'db:addStudent': (_, name, classId) => studentService.addStudent(name, classId),
'db:addStudents': (_, students) => studentService.addStudents(students),
'db:updateStudent': (_, id, name) => studentService.updateStudent(id, name),
'db:deleteStudent': (_, id) => studentService.deleteStudent(id),

'db:getExams': (_, classId) => examService.getExams(classId),
'db:addExam': (_, name, classId, date, aThreshold, bThreshold, cThreshold) =>
  examService.addExam(name, classId, date, aThreshold, bThreshold, cThreshold),
'db:updateExam': (_, id, name, date, aThreshold, bThreshold, cThreshold) =>
  examService.updateExam(id, name, date, aThreshold, bThreshold, cThreshold),
'db:deleteExam': (_, id) => examService.deleteExam(id),
'db:getExamById': (_, id) => examService.getExamById(id),

'db:addScores': (_, scores) => scoreService.addScores(scores),
'db:updateScore': (_, id, score, examId) => scoreService.updateScore(id, score, examId),
'db:deleteScore': (_, id) => scoreService.deleteScore(id),
'db:getScoresByExam': (_, examId) => scoreService.getScoresByExam(examId),
'db:getScoresByStudent': (_, studentId) => scoreService.getScoresByStudent(studentId),
'db:getGradeStats': (_, examId) => scoreService.getGradeStats(examId),
'db:getPreviousExamStats': (_, classId, currentExamId) => scoreService.getPreviousExamStats(classId, currentExamId),
```

---

### Task 6: 更新前端类型定义

**Files:**

- Modify: `apps/desktop/src/stores/types.ts`

```typescript
// 添加学生、考试、成绩类型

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
```

---

### Task 7: 更新前端DB接口

**Files:**

- Modify: `apps/desktop/src/stores/db.ts`

```typescript
// 添加学生、考试、成绩的API接口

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
```

---

### Task 8: 创建学生管理组件

**Files:**

- Create: `apps/desktop/src/components/StudentManagement.tsx`

主要功能：

1. 班级筛选下拉框
2. 学生列表表格（姓名、班级、操作按钮）
3. 新增学生弹窗
4. 编辑学生弹窗
5. 删除学生（带确认）
6. 批量导入学生（CSV格式，解析后调用addStudents）

关键代码：

```tsx
// 批量导入解析
const parseCSV = (content: string) => {
  const lines = content.split('\n').filter(line => line.trim());
  // 跳过第一行（表头）
  return lines
    .slice(1)
    .map(line => {
      const parts = line.split(',');
      return { name: parts[0]?.trim(), classId };
    })
    .filter(item => item.name);
};
```

---

### Task 9: 创建考试管理组件

**Files:**

- Create: `apps/desktop/src/components/ExamManagement.tsx`

主要功能：

1. 班级筛选下拉框
2. 考试列表表格（考试名、日期、ABCD分数线、操作）
3. 新增考试弹窗（包含ABCD分数线设置）
4. 编辑考试弹窗
5. 删除考试（级联删除成绩）

关键代码：

```tsx
// 分数线表单
<Form.Item name="aThreshold" label="A等分数线" rules={[{ required: true }]}>
  <InputNumber min={0} max={100} />
</Form.Item>
// ... B、C分数线类似
```

---

### Task 10: 创建成绩录入组件

**Files:**

- Create: `apps/desktop/src/components/ScoreEntry.tsx`

主要功能：

1. 班级和考试选择器
2. 学生成绩表格（姓名、成绩输入、等级显示）
3. 批量导入成绩（CSV格式：姓名,成绩，按姓名匹配学生）
4. 成绩保存
5. 录入完成后显示ABCD率对比

关键代码：

```tsx
// 根据姓名匹配学生
const matchStudentByName = (name: string) => {
  return students.find(s => s.name === name);
};

// 批量导入解析
const parseScoreCSV = (content: string) => {
  const lines = content.split('\n').filter(line => line.trim());
  return lines.slice(1).map(line => {
    const parts = line.split(',');
    return { name: parts[0]?.trim(), score: parseFloat(parts[1]) };
  });
};
```

---

### Task 11: 创建成绩分析组件

**Files:**

- Create: `apps/desktop/src/components/ScoreAnalysis.tsx`

主要功能：

1. 班级选择器
2. 班级整体分析
   - 本次ABCD率柱状图
   - 与上次考试对比
   - 进步/退步结论
3. 学生列表分析
   - 表格形式：学生姓名、各次考试分数和等级
   - 图表形式：echarts折线图展示单个学生成绩趋势
4. 查看学生历史成绩弹窗

关键代码：

```tsx
// 进步/退步判断
const getProgressStatus = (current: GradeStats, previous: GradeStats | null) => {
  if (!previous) return { status: 'first', message: '首次考试' };
  const currentRate = current.aRate + current.dRate;
  const previousRate = previous.aRate + previous.dRate;
  if (currentRate > previousRate) {
    return { status: 'up', message: `进步 ${(currentRate - previousRate).toFixed(1)}%` };
  }
  return { status: 'down', message: `退步 ${(previousRate - currentRate).toFixed(1)}%` };
};
```

---

### Task 12: 更新ScoreManagement组件（整合班级选择）

**Files:**

- Create: `apps/desktop/src/components/ScoreManagement.tsx`

主容器组件：

1. 班级选择器（Select下拉）
2. 选择班级后显示子Tab（学生管理、考试管理、成绩录入、成绩分析）
3. 将选择的班级ID传递给子组件

```tsx
<Select
  placeholder="请选择班级"
  value={selectedClassId}
  onChange={setSelectedClassId}
  options={classes.map(c => ({ label: c.name, value: c.id }))}
/>;

{
  selectedClassId && (
    <Tabs
      items={[
        {
          key: 'students',
          label: '学生管理',
          children: <StudentManagement classId={selectedClassId} />,
        },
        { key: 'exams', label: '考试管理', children: <ExamManagement classId={selectedClassId} /> },
        { key: 'entry', label: '成绩录入', children: <ScoreEntry classId={selectedClassId} /> },
        {
          key: 'analysis',
          label: '成绩分析',
          children: <ScoreAnalysis classId={selectedClassId} />,
        },
      ]}
    />
  );
}
```

### Task 13: 创建学生管理组件

**Files:**

- Create: `apps/desktop/src/components/StudentManagement.tsx`

接收 classId 属性，显示当前班级学生列表：

1. 学生列表表格（姓名、操作按钮）
2. 新增学生弹窗
3. 编辑学生弹窗
4. 删除学生（带确认）
5. 批量导入学生（CSV格式，解析后调用addStudents）

### Task 14: 创建考试管理组件

**Files:**

- Create: `apps/desktop/src/components/ExamManagement.tsx`

接收 classId 属性，显示当前班级考试列表：

1. 考试列表表格（考试名、日期、ABCD分数线、操作）
2. 新增考试弹窗（包含ABCD分数线设置）
3. 编辑考试弹窗
4. 删除考试（级联删除成绩）

### Task 15: 创建成绩录入组件

**Files:**

- Create: `apps/desktop/src/components/ScoreEntry.tsx`

接收 classId 属性：

1. 考试选择器（从当前班级考试列表选择）
2. 学生成绩表格（姓名、成绩输入、等级显示）
3. 批量导入成绩（CSV格式：姓名,成绩，按姓名匹配学生）
4. 成绩保存
5. 录入完成后显示ABCD率对比

### Task 16: 创建成绩分析组件

**Files:**

- Create: `apps/desktop/src/components/ScoreAnalysis.tsx`

接收 classId 属性：

1. 班级整体分析
   - 本次ABCD率柱状图
   - 与上次考试对比
   - 进步/退步结论
2. 学生列表分析
   - 表格形式：学生姓名、各次考试分数和等级
   - 图表形式：echarts折线图展示单个学生成绩趋势
3. 查看学生历史成绩弹窗

### Task 17: 更新App.tsx

**Files:**

- Modify: `apps/desktop/src/App.tsx`

在Tabs中添加新的"成绩管理"Tab页。

```tsx
{
  key: 'score',
  label: '成绩管理',
  children: <ScoreManagement classes={classes} />,
},
```

---

## 实现顺序

1. Task 1: 更新数据库初始化
2. Task 2: 添加学生服务
3. Task 3: 添加考试服务
4. Task 4: 添加成绩服务
5. Task 5: 更新IPC注册
6. Task 6: 更新前端类型定义
7. Task 7: 更新前端DB接口
8. Task 12: 创建ScoreManagement组件（整合班级选择）
9. Task 13: 创建StudentManagement组件
10. Task 14: 创建ExamManagement组件
11. Task 15: 创建ScoreEntry组件
12. Task 16: 创建ScoreAnalysis组件
13. Task 17: 更新App.tsx
