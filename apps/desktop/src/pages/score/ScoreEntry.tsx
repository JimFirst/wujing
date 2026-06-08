import { useState, useEffect, useCallback } from 'react';
import { useOutletContext, useSearchParams, useNavigate } from 'react-router-dom';
import { Select, Table, Button, InputNumber, Upload, message, Empty, Space } from 'antd';
import { UploadOutlined, SaveOutlined, ArrowLeftOutlined } from '@ant-design/icons';
import * as db from '../../stores/db';
import type { Student, Exam, GradeStats } from '../../stores/types';
import * as XLSX from 'xlsx';
import styles from './ScoreEntry.module.css';

interface OutletContext {
  classId: number;
}

interface ScoreEntry {
  studentId: number;
  studentName: string;
  score: number | null;
  grade: string | null;
  rank: number | null;
}

export function ScoreEntryPage() {
  const { classId } = useOutletContext<OutletContext>();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const initialExamId = searchParams.get('examId');

  const [loading, setLoading] = useState(false);
  const [students, setStudents] = useState<Student[]>([]);
  const [exams, setExams] = useState<Exam[]>([]);
  const [selectedExamId, setSelectedExamId] = useState<number | null>(
    initialExamId ? Number(initialExamId) : null
  );
  const [selectedExam, setSelectedExam] = useState<Exam | null>(null);
  const [scoreEntries, setScoreEntries] = useState<ScoreEntry[]>([]);
  const [saving, setSaving] = useState(false);

  const fetchStudents = useCallback(async () => {
    const data = await db.getStudents(classId);
    setStudents(data);
  }, [classId]);

  const fetchExams = useCallback(async () => {
    const data = await db.getExams(classId);
    setExams(data);
    if (!selectedExamId && data.length > 0) {
      setSelectedExamId(data[0].id);
    }
  }, [classId, selectedExamId]);

  useEffect(() => {
    fetchStudents();
    fetchExams();
  }, [fetchStudents, fetchExams]);

  useEffect(() => {
    if (selectedExamId) {
      const exam = exams.find(e => e.id === selectedExamId);
      setSelectedExam(exam || null);

      const loadScores = async () => {
        const existingScores = await db.getScoresByExam(selectedExamId);
        if (existingScores.length > 0) {
          // 使用后端返回的排名
          const scoreMap = new Map(existingScores.map(s => [s.studentId, s]));
          setScoreEntries(
            students.map(s => {
              const existing = scoreMap.get(s.id);
              return {
                studentId: s.id,
                studentName: s.name,
                score: existing ? existing.score : null,
                grade: existing ? existing.grade : null,
                rank: existing?.rank ?? null,
              };
            })
          );
        } else {
          setScoreEntries(
            students.map(s => ({
              studentId: s.id,
              studentName: s.name,
              score: null,
              grade: null,
              rank: null,
            }))
          );
        }
      };
      loadScores();
    }
  }, [selectedExamId, exams, students, classId]);

  const calculateGrade = (score: number | null): string | null => {
    if (score === null || !selectedExam) return null;
    if (score >= selectedExam.aThreshold) return 'A';
    if (score >= selectedExam.bThreshold) return 'B';
    if (score >= selectedExam.cThreshold) return 'C';
    return 'D';
  };

  const handleScoreChange = (studentId: number, value: number | null) => {
    setScoreEntries(prev =>
      prev.map(entry =>
        entry.studentId === studentId
          ? { ...entry, score: value, grade: calculateGrade(value) }
          : entry
      )
    );
  };

  const handleSave = async () => {
    if (!selectedExamId) return;

    const validEntries = scoreEntries.filter(e => e.score !== null);
    if (validEntries.length === 0) {
      message.warning('请至少录入一个学生的成绩');
      return;
    }

    setSaving(true);
    try {
      const scores = validEntries.map(e => ({
        studentId: e.studentId,
        examId: selectedExamId,
        score: e.score!,
      }));

      const existingScores = await db.getScoresByExam(selectedExamId);
      for (const score of existingScores) {
        await db.deleteScore(score.id);
      }

      await db.addScores(scores);

      // 保存后重新加载成绩，获取更新后的排名
      const updatedScores = await db.getScoresByExam(selectedExamId);
      const scoreMap = new Map(updatedScores.map(s => [s.studentId, s]));
      setScoreEntries(prev =>
        prev.map(entry => {
          const existing = scoreMap.get(entry.studentId);
          return {
            ...entry,
            rank: existing?.rank ?? null,
          };
        })
      );

      message.success('成绩保存成功');
    } finally {
      setSaving(false);
    }
  };

  const handleImport = async (file: File) => {
    const reader = new FileReader();
    reader.onload = e => {
      try {
        const data = new Uint8Array(e.target?.result as ArrayBuffer);
        const workbook = XLSX.read(data, { type: 'array' });
        const firstSheet = workbook.Sheets[workbook.SheetNames[0]];
        const jsonData = XLSX.utils.sheet_to_json(firstSheet, { header: 1 }) as (
          | string
          | number
          | undefined
        )[][];

        if (!selectedExamId) {
          message.warning('请先选择考试');
          return;
        }

        const importedEntries = jsonData.slice(1).map(row => ({
          name: String(row[0] || ''),
          score: row[1] as number | null,
        }));

        setScoreEntries(prev => {
          return prev.map(entry => {
            const imported = importedEntries.find(i => i.name === entry.studentName);
            if (imported && imported.score !== null && imported.score !== undefined) {
              return {
                ...entry,
                score: imported.score,
                grade: calculateGrade(imported.score),
              };
            }
            return entry;
          });
        });

        message.success('成绩导入成功，请在下方确认后保存');
      } catch (error) {
        message.error('文件解析失败，请检查文件格式');
      }
    };
    reader.readAsArrayBuffer(file);
    return false;
  };

  const columns = [
    {
      title: '姓名',
      dataIndex: 'studentName',
      key: 'studentName',
      width: 120,
    },
    {
      title: '分数',
      dataIndex: 'score',
      key: 'score',
      render: (_: any, record: ScoreEntry) => (
        <InputNumber
          min={0}
          max={150}
          value={record.score}
          onChange={value => handleScoreChange(record.studentId, value)}
          style={{ width: 80 }}
        />
      ),
    },
    {
      title: '等级',
      dataIndex: 'grade',
      key: 'grade',
      render: (grade: string | null) => grade || '-',
    },
    {
      title: '排名',
      dataIndex: 'rank',
      key: 'rank',
      width: 80,
      render: (rank: number | null) => (rank ? `#${rank}` : '-'),
    },
  ];

  if (exams.length === 0) {
    return <Empty description="请先在考试管理中添加考试" />;
  }

  return (
    <div className={styles.container}>
      <div className={styles.toolbar}>
        <Button icon={<ArrowLeftOutlined />} onClick={() => navigate(-1)}>
          返回
        </Button>
        <Select
          placeholder="选择考试"
          value={selectedExamId}
          onChange={setSelectedExamId}
          style={{ width: 200 }}
          options={exams.map(e => ({
            label: `${e.name} (${e.date})`,
            value: e.id,
          }))}
        />
        <Space>
          <Upload beforeUpload={handleImport} showUploadList={false} accept=".xlsx,.xls">
            <Button icon={<UploadOutlined />}>导入成绩</Button>
          </Upload>
          <Button type="primary" icon={<SaveOutlined />} onClick={handleSave} loading={saving}>
            保存成绩
          </Button>
        </Space>
      </div>

      {selectedExam && (
        <div className={styles.thresholds}>
          A等线: {selectedExam.aThreshold} | B等线: {selectedExam.bThreshold} | C等线:{' '}
          {selectedExam.cThreshold}
        </div>
      )}

      <Table
        columns={columns}
        dataSource={scoreEntries}
        rowKey="studentId"
        loading={loading}
        pagination={false}
        size="small"
      />
    </div>
  );
}
