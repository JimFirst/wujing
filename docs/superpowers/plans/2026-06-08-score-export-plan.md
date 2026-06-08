# 学生成绩明细 Excel 导出功能实现计划

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 在成绩分析页面添加 Excel 导出功能，导出当前考试的全部学生成绩明细

**Architecture:** 在 ScoreAnalysis 组件中添加导出按钮，使用 xlsx 库生成 Excel 文件并触发浏览器下载

**Tech Stack:** xlsx (npm), React, TypeScript

---

## 文件结构

- **Modify:** `apps/desktop/package.json` - 添加 xlsx 依赖
- **Modify:** `apps/desktop/src/pages/score/ScoreAnalysis.tsx` - 添加导出按钮和导出函数

---

## 任务清单

### Task 1: 安装 xlsx 依赖

**Files:**
- Modify: `apps/desktop/package.json`

- [ ] **Step 1: 添加 xlsx 依赖到 package.json**

在 dependencies 中添加：

```json
"xlsx": "^0.18.5"
```

- [ ] **Step 2: 安装依赖**

```bash
cd d:\test\wujing\apps\desktop && npm install
```

---

### Task 2: 实现 Excel 导出功能

**Files:**
- Modify: `apps/desktop/src/pages/score/ScoreAnalysis.tsx`

- [ ] **Step 1: 导入 xlsx 和 DownloadOutlined 图标**

在文件顶部添加导入：

```tsx
import { DownloadOutlined } from '@ant-design/icons';
import * as XLSX from 'xlsx';
```

- [ ] **Step 2: 添加导出函数**

在组件内添加导出函数：

```tsx
const handleExportExcel = () => {
  const currentExam = exams.find(e => e.id === selectedExamId);
  if (!currentExam) return;

  const data = filteredStudents.map(student => {
    const score = examScores.get(student.id);
    const prev = previousScores.get(student.id);
    let rankChange = '-';
    if (score && prev && prev.rank > 0) {
      const change = prev.rank - score.rank;
      rankChange = change > 0 ? `+${change}` : change.toString();
    }
    return {
      '名次': score?.rank ?? '-',
      '姓名': student.name,
      '本次成绩': score?.score ?? '-',
      '考试等级': score?.grade ?? '-',
      '上次成绩': prev?.score ?? '-',
      '上次排名': prev && prev.rank > 0 ? prev.rank : '-',
      '排名变化': rankChange,
    };
  });

  const ws = XLSX.utils.json_to_sheet(data);
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, '成绩明细');
  const fileName = `${currentExam.name}_成绩明细.xlsx`;
  XLSX.writeFile(wb, fileName);
};
```

- [ ] **Step 3: 在卡片标题栏添加导出按钮**

找到 Card 组件：

```tsx
<Card 
  title="学生成绩明细"
  extra={
    <Button 
      icon={<DownloadOutlined />} 
      onClick={handleExportExcel}
    >
      导出 Excel
    </Button>
  }
>
```

- [ ] **Step 4: 验证功能**

运行 `npm run dev`，选择考试，点击"导出 Excel"按钮，检查下载的 Excel 文件内容是否正确

---

## 验收标准

1. 点击"导出 Excel"按钮能成功下载 Excel 文件
2. Excel 文件包含所有学生的成绩明细（名次、姓名、本次成绩、考试等级、上次成绩、上次排名、排名变化）
3. 列标题清晰，数据准确
4. 文件名格式正确（考试名称_成绩明细.xlsx）