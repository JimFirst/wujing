import { Card, Progress } from 'antd';

interface GradeStatsCardProps {
  label: string;
  rate: number;
  count: number;
  color: string;
}

export function GradeStatsCard({ label, rate, count, color }: GradeStatsCardProps) {
  return (
    <Card size="small">
      <div style={{ textAlign: 'center' }}>
        <div style={{ marginBottom: 8 }}>{label}</div>
        <Progress percent={parseFloat(rate.toFixed(1))} size="small" strokeColor={color} />
        <div style={{ color, marginTop: 4 }}>{count}人</div>
      </div>
    </Card>
  );
}