import { forwardRef, useImperativeHandle, useState, useMemo } from 'react';
import { Table, Modal } from 'antd';
import ReactECharts from 'echarts-for-react';
import type { Student, Score, Exam } from '../../stores/types';

interface StudentHistoryModalProps {
  exams: Exam[];
}

export interface StudentHistoryModalRef {
  open: (student: Student, scores: Score[]) => void;
}

export const StudentHistoryModal = forwardRef<StudentHistoryModalRef, StudentHistoryModalProps>(
  ({ exams }, ref) => {
    const [open, setOpen] = useState(false);
    const [student, setStudent] = useState<Student | null>(null);
    const [scores, setScores] = useState<Score[]>([]);

    useImperativeHandle(ref, () => ({
      open: (s, sc) => {
        setStudent(s);
        setScores(sc);
        setOpen(true);
      },
    }));

    const columns = useMemo(
      () => [
        {
          title: '考试',
          dataIndex: 'examId',
          key: 'examId',
          render: (examId: number) => exams.find(e => e.id === examId)?.name || '-',
        },
        {
          title: '考试时间',
          dataIndex: 'examId',
          key: 'examDate',
          render: (examId: number) => exams.find(e => e.id === examId)?.date || '-',
        },
        { title: '分数', dataIndex: 'score', key: 'score' },
        { title: '等级', dataIndex: 'grade', key: 'grade' },
        {
          title: '班级排名',
          key: 'rank',
          render: (_: any, record: Score) => (record.rank ? `#${record.rank}` : '-'),
        },
      ],
      [exams]
    );

    const chartOption = useMemo(() => {
      // 按考试日期排序（升序）
      const sortedScores = [...scores].sort((a, b) => {
        const examA = exams.find(e => e.id === a.examId);
        const examB = exams.find(e => e.id === b.examId);
        return (examA?.date || '').localeCompare(examB?.date || '');
      });

      const dates = sortedScores.map(s => exams.find(e => e.id === s.examId)?.date || '');
      const ranks = sortedScores.map(s => s.rank || 0);

      // 计算 y 轴范围（正整数跨度）
      const minRank = Math.min(...ranks);
      const maxRank = Math.max(...ranks);
      const yMin = Math.max(1, minRank - 1);
      const yMax = maxRank + 1;

      return {
        title: { text: '排名趋势', left: 'center', textStyle: { fontSize: 14 } },
        tooltip: {
          trigger: 'axis',
          formatter: (params: any) => {
            const p = params[0];
            return `${p.axisValue}<br/>排名: #${p.value}`;
          },
        },
        xAxis: {
          type: 'category',
          data: dates,
          axisLabel: { rotate: 30 },
        },
        yAxis: {
          type: 'value',
          inverse: true,
          name: '排名',
          min: yMin,
          max: yMax,
        },
        series: [
          {
            name: '排名',
            type: 'line',
            data: ranks,
            itemStyle: { color: '#1890ff' },
          },
        ],
        grid: { left: 50, right: 20, top: 40, bottom: 60 },
      };
    }, [scores, exams]);

    return (
      <Modal
        title={`${student?.name || ''} 的历次成绩`}
        open={open}
        onCancel={() => setOpen(false)}
        footer={null}
        width={700}
      >
        {scores.length > 0 && (
          <ReactECharts option={chartOption} style={{ height: 200, marginBottom: 16 }} />
        )}
        <Table columns={columns} dataSource={scores} rowKey="id" pagination={false} size="small" />
      </Modal>
    );
  }
);

StudentHistoryModal.displayName = 'StudentHistoryModal';
