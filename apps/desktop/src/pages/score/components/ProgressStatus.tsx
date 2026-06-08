import { Card, Progress } from 'antd';

interface ProgressStatusProps {
  diff: number;
}

export function ProgressStatus({ diff }: ProgressStatusProps) {
  let status: 'success' | 'exception' | 'normal' = 'normal';
  let message = '整体持平';

  if (diff > 0) {
    status = 'success';
    message = `整体进步 ${diff.toFixed(1)}%`;
  } else if (diff < 0) {
    status = 'exception';
    message = `整体退步 ${Math.abs(diff).toFixed(1)}%`;
  }

  return (
    <Card size="small">
      <Progress
        percent={Math.abs(diff)}
        format={() => message}
        status={status}
        size="small"
      />
    </Card>
  );
}