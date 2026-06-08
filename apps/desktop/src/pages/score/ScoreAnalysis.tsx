import { useState, useEffect, useCallback, useRef } from 'react';
import { useOutletContext, useSearchParams, useNavigate } from 'react-router-dom';
import { Select, Table, Empty, Card, Row, Col, Button, Input, Tag } from 'antd';
import {
  ArrowLeftOutlined,
  ArrowUpOutlined,
  ArrowDownOutlined,
  DownloadOutlined,
} from '@ant-design/icons';
import * as db from '../../stores/db';
import * as XLSX from 'xlsx';
import type { Student, Exam, Score, GradeStats } from '../../stores/types';
import { GradeChart } from './components/GradeChart';
import { StudentHistoryModal, type StudentHistoryModalRef } from './components/StudentHistoryModal';
import { GradeStatsCard } from './components/GradeStatsCard';
import { ProgressStatus } from './components/ProgressStatus';
import styles from './ScoreAnalysis.module.css';

interface OutletContext {
  classId: number;
}

interface PreviousScore {
  score: number;
  rank: number;
  examDate: string;
}

export function ScoreAnalysisPage() {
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
  const [currentStats, setCurrentStats] = useState<GradeStats | null>(null);
  const [previousStats, setPreviousStats] = useState<GradeStats | null>(null);
  const [searchText, setSearchText] = useState('');
  const [examScores, setExamScores] = useState<Map<number, Score>>(new Map());
  const [previousScores, setPreviousScores] = useState<Map<number, PreviousScore>>(new Map());
  const studentHistoryModalRef = useRef<StudentHistoryModalRef>(null);

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const [studentList, examList] = await Promise.all([
        db.getStudents(classId),
        db.getExams(classId),
      ]);
      setStudents(studentList);
      setExams(examList);

      if (!selectedExamId && examList.length > 0) {
        setSelectedExamId(examList[0].id);
      }
    } finally {
      setLoading(false);
    }
  }, [classId, selectedExamId]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  useEffect(() => {
    if (selectedExamId) {
      const loadStats = async () => {
        const [current, previous, scores] = await Promise.all([
          db.getGradeStats(selectedExamId),
          db.getPreviousExamStats(classId, selectedExamId),
          db.getScoresByExam(selectedExamId),
        ]);
        setCurrentStats(current);
        setPreviousStats(previous);
        const scoreMap = new Map<number, Score>();
        scores.forEach(s => scoreMap.set(s.studentId, s));
        setExamScores(scoreMap);

        // 加载每个学生的上次成绩
        const currentExam = exams.find(e => e.id === selectedExamId);
        if (currentExam) {
          const previousExam = exams
            .filter(e => e.date < currentExam.date)
            .sort((a, b) => b.date.localeCompare(a.date))[0];

          if (previousExam) {
            const previousExamScores = await db.getScoresByExam(previousExam.id);
            const prevScoreMap = new Map<number, PreviousScore>();
            previousExamScores.forEach(s => {
              prevScoreMap.set(s.studentId, {
                score: s.score,
                rank: s.rank || 0,
                examDate: previousExam.date,
              });
            });
            setPreviousScores(prevScoreMap);
          } else {
            setPreviousScores(new Map());
          }
        }
      };
      loadStats();
    } else {
      setCurrentStats(null);
      setPreviousStats(null);
      setExamScores(new Map());
      setPreviousScores(new Map());
    }
  }, [selectedExamId, classId, exams]);

  const handleViewStudent = async (student: Student) => {
    const scores = await db.getScoresByStudent(student.id);
    studentHistoryModalRef.current?.open(student, scores);
  };

  const handleExportExcel = () => {
    const currentExam = exams.find(e => e.id === selectedExamId);
    if (!currentExam) return;

    // 按本次考试排名排序
    const sortedStudents = [...filteredStudents].sort((a, b) => {
      const scoreA = examScores.get(a.id);
      const scoreB = examScores.get(b.id);
      return (scoreA?.rank ?? 999) - (scoreB?.rank ?? 999);
    });

    const data = sortedStudents.map(student => {
      const score = examScores.get(student.id);
      const prev = previousScores.get(student.id);
      let rankChange = '-';
      if (score && score.rank !== undefined && prev && prev.rank > 0) {
        const change = prev.rank - score.rank;
        rankChange = change > 0 ? `+${change}` : change.toString();
      }
      return {
        名次: score?.rank ?? '-',
        姓名: student.name,
        本次成绩: score?.score ?? '-',
        考试等级: score?.grade ?? '-',
        上次成绩: prev?.score ?? '-',
        上次排名: prev && prev.rank > 0 ? prev.rank : '-',
        排名变化: rankChange,
      };
    });

    const ws = XLSX.utils.json_to_sheet(data);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, '成绩明细');
    const fileName = `${currentExam.name}_成绩明细.xlsx`;
    XLSX.writeFile(wb, fileName);
  };

  const getProgressDiff = () => {
    if (!currentStats || !previousStats) return 0;
    // 优良率(A等+B等)的变化，更能反映整体学习进步情况
    const currentRate = currentStats.aRate + currentStats.bRate;
    const previousRate = previousStats.aRate + previousStats.bRate;
    return currentRate - previousRate;
  };

  const filteredStudents = students.filter(s => s.name.includes(searchText));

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
          style={{ width: 300, marginLeft: 8 }}
          options={exams.map(e => ({
            label: `${e.name} (${e.date})`,
            value: e.id,
          }))}
        />
      </div>

      {currentStats && (
        <>
          <Row gutter={16} style={{ marginBottom: 24 }}>
            <Col span={6}>
              <GradeStatsCard
                label="A等率"
                rate={currentStats.aRate}
                count={currentStats.aCount}
                color="#52c41a"
              />
            </Col>
            <Col span={6}>
              <GradeStatsCard
                label="B等率"
                rate={currentStats.bRate}
                count={currentStats.bCount}
                color="#1890ff"
              />
            </Col>
            <Col span={6}>
              <GradeStatsCard
                label="C等率"
                rate={currentStats.cRate}
                count={currentStats.cCount}
                color="#faad14"
              />
            </Col>
            <Col span={6}>
              <GradeStatsCard
                label="D等率"
                rate={currentStats.dRate}
                count={currentStats.dCount}
                color="#f5222d"
              />
            </Col>
          </Row>

          {previousStats && <ProgressStatus diff={getProgressDiff()} />}

          <Card size="small" style={{ marginBottom: 16 }}>
            <GradeChart currentStats={currentStats} previousStats={previousStats} />
          </Card>
        </>
      )}

      <Card
        title="学生成绩明细"
        extra={
          <Button icon={<DownloadOutlined />} onClick={handleExportExcel}>
            导出 Excel
          </Button>
        }
      >
        <Input
          placeholder="搜索学生姓名"
          value={searchText}
          onChange={e => setSearchText(e.target.value)}
          style={{ marginBottom: 16, width: 200 }}
          allowClear
        />
        <Table
          columns={[
            {
              title: '名次',
              key: 'rank',
              width: 80,
              sorter: (a: Student, b: Student) => {
                const scoreA = examScores.get(a.id);
                const scoreB = examScores.get(b.id);
                return (scoreA?.rank ?? 999) - (scoreB?.rank ?? 999);
              },
              sortOrder: 'ascend' as const,
              render: (_: any, record: Student) => {
                const score = examScores.get(record.id);
                return score?.rank ?? '-';
              },
            },
            { title: '姓名', dataIndex: 'name', key: 'name' },
            {
              title: '本次成绩',
              key: 'score',
              render: (_: any, record: Student) => {
                const score = examScores.get(record.id);
                return score ? score.score : '-';
              },
            },
            {
              title: '考试等级',
              key: 'grade',
              render: (_: any, record: Student) => {
                const score = examScores.get(record.id);
                return score ? score.grade : '-';
              },
            },
            {
              title: '上次成绩',
              key: 'prevScore',
              render: (_: any, record: Student) => {
                const prev = previousScores.get(record.id);
                return prev ? prev.score : '-';
              },
            },
            {
              title: '上次排名',
              key: 'prevRank',
              render: (_: any, record: Student) => {
                const prev = previousScores.get(record.id);
                return prev && prev.rank > 0 ? prev.rank : '-';
              },
            },
            {
              title: '排名变化',
              key: 'rankChange',
              width: 100,
              render: (_: any, record: Student) => {
                const score = examScores.get(record.id);
                const prev = previousScores.get(record.id);
                if (!score || score.rank === undefined || !prev || prev.rank === 0) return '-';
                const change = prev.rank - score.rank;
                if (change > 0) {
                  return (
                    <Tag color="green">
                      <ArrowUpOutlined /> +{change}
                    </Tag>
                  );
                } else if (change < 0) {
                  return (
                    <Tag color="red">
                      <ArrowDownOutlined /> {change}
                    </Tag>
                  );
                }
                return '-';
              },
            },
            {
              title: '操作',
              key: 'action',
              render: (_: any, record: Student) => (
                <Button type="link" onClick={() => handleViewStudent(record)}>
                  查看历次成绩
                </Button>
              ),
            },
          ]}
          dataSource={filteredStudents}
          rowKey="id"
          loading={loading}
          pagination={{
            pageSize: 20,
            total: filteredStudents.length,
            showSizeChanger: true,
            pageSizeOptions: ['10', '20', '50', '100'],
          }}
          size="small"
        />
      </Card>

      <StudentHistoryModal ref={studentHistoryModalRef} exams={exams} />
    </div>
  );
}
