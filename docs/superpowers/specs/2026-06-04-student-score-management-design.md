# 学生管理与成绩分析系统设计

**日期**: 2026-06-04

## 一、概述

在现有班级管理和辅导记录系统基础上，新增学生管理、成绩录入和成绩分析功能。基于ABCD等级率和分数线基准线，统计学生成绩波动情况，判断整体进步/退步。

## 二、数据模型

### 2.1 新增实体

```
Student (学生)
├── id: number (主键)
├── name: string (学生姓名)
├── classId: number (所属班级ID，外键)
├── createdAt: string (创建时间)

Exam (考试)
├── id: number (主键)
├── name: string (考试名称，如"期中考试")
├── classId: number (所属班级ID，外键)
├── date: string (考试日期，YYYY-MM-DD)
├── aThreshold: number (A等级分数线)
├── bThreshold: number (B等级分数线)
├── cThreshold: number (C等级分数线)
├── createdAt: string (创建时间)

Score (成绩)
├── id: number (主键)
├── studentId: number (学生ID，外键)
├── examId: number (考试ID，外键)
├── score: number (分数)
├── grade: string (等级，A/B/C/D)
├── createdAt: string (创建时间)
```

### 2.2 等级计算规则

根据考试设置的分数线自动计算等级：

- A: score >= aThreshold
- B: score >= bThreshold && score < aThreshold
- C: score >= cThreshold && score < bThreshold
- D: score < cThreshold

## 三、界面结构

在 App.tsx 的 Tabs 中新增"成绩管理"Tab页。进入后首先选择班级，选定后进入该班级的管理界面，包含以下子模块：

### 3.0 班级选择器
- 进入成绩管理时，显示班级下拉选择器
- 选择班级后，后续所有操作（学生管理、考试管理、成绩录入、成绩分析）都基于该班级
- 支持切换班级重新选择

### 3.1 学生管理
- 显示当前班级学生列表
- 支持新增、编辑、删除学生
- 支持批量导入（CSV/Excel格式，第一列为姓名，第一行作为表头自动忽略）
- 表格展示：姓名、操作

### 3.2 考试管理
- 显示当前班级考试列表
- 创建考试时设置ABCD基准线（分数线）
- 表格展示：考试名称、考试日期、ABCD分数线、操作

### 3.3 成绩录入
- 选择考试后，表格展示该班级所有学生
- 每行显示：学生姓名、成绩输入框、等级显示（自动计算）
- 支持批量导入成绩（CSV/Excel格式，第一列为姓名，第二列为成绩，第一行作为表头自动忽略）
- 根据姓名自动匹配学生记录，姓名不匹配时跳过或提示
- 批量保存所有学生成绩
- 录入完成后显示班级整体ABCD率 vs 上次考试的ABCD率

### 3.4 成绩分析
- **班级整体分析**
  - 显示本次考试的ABCD率分布
  - 与上次考试ABCD率对比
  - 整体进步/退步结论（ABCD率高于上次为进步）

- **学生列表分析**
  - 表格形式：按考试时间排列每个学生的成绩
  - 图表形式：折线图展示单个学生成绩变化趋势
  - 支持查看任意学生的历史成绩

## 四、核心流程

### 4.1 成绩录入流程

1. 用户选择班级和考试
2. 系统加载该班级所有学生，生成成绩录入表格
3. 用户输入每个学生的分数（支持粘贴批量数据）
4. 系统实时根据分数线计算等级并显示
5. 用户点击保存，系统存储所有成绩
6. 系统计算本次ABCD率，与上次考试对比
7. 显示班级整体进步/退步结论

### 4.2 波动分析逻辑

- **本次ABCD率**: 本次考试中A/B/C/D等级学生占比
- **上次ABCD率**: 该班级最近一次考试的ABCD率
- **进步判断**: 本次A率+D率 > 上次A率+D率 → 进步（优秀率和及格率提升）
- **退步判断**: 本次A率+D率 < 上次A率+D率 → 退步
- **波动率**: (本次A率+D率 - 上次A率+D率) / 上次A率+D率 \* 100%

## 五、技术实现

### 5.1 前端 (React + Ant Design)

- StudentManagement.tsx - 学生管理组件
- ExamManagement.tsx - 考试管理组件
- ScoreEntry.tsx - 成绩录入组件
- ScoreAnalysis.tsx - 成绩分析组件
- 更新 App.tsx 的 Tabs 配置

### 5.2 后端 (Electron IPC)

- student.service.ts - 学生CRUD
- exam.service.ts - 考试CRUD
- score.service.ts - 成绩CRUD
- 更新 db.ts 数据库初始化SQL

### 5.3 数据库 (SQLite)

```sql
CREATE TABLE student (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  classId INTEGER NOT NULL,
  createdAt TEXT DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (classId) REFERENCES class(id) ON DELETE CASCADE
);

CREATE TABLE exam (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  classId INTEGER NOT NULL,
  date TEXT NOT NULL,
  aThreshold REAL NOT NULL,
  bThreshold REAL NOT NULL,
  cThreshold REAL NOT NULL,
  createdAt TEXT DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (classId) REFERENCES class(id) ON DELETE CASCADE
);

CREATE TABLE score (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  studentId INTEGER NOT NULL,
  examId INTEGER NOT NULL,
  score REAL NOT NULL,
  grade TEXT NOT NULL,
  createdAt TEXT DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (studentId) REFERENCES student(id) ON DELETE CASCADE,
  FOREIGN KEY (examId) REFERENCES exam(id) ON DELETE CASCADE
);
```

## 六、实现计划

1. 更新数据库初始化 - 添加 student/exam/score 表
2. 后端服务 - 添加 student/exam/score 服务
3. 前端类型 - 更新 types.ts
4. 前端DB接口 - 更新 stores/db.ts
5. 学生管理组件 - StudentManagement.tsx
6. 考试管理组件 - ExamManagement.tsx
7. 成绩录入组件 - ScoreEntry.tsx
8. 成绩分析组件 - ScoreAnalysis.tsx
9. 更新 App.tsx - 添加新的Tab页
