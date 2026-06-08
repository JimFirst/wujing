import { Card, Typography, Badge } from 'antd';
import { useNavigate } from 'react-router-dom';
import { CalendarOutlined } from '@ant-design/icons';
import type { Class } from '../../stores/types';
import styles from './ClassCard.module.css';

const { Text } = Typography;

interface Props {
  cls: Class;
}

export function ClassCard({ cls }: Props) {
  const navigate = useNavigate();

  return (
    <Card
      hoverable
      className={styles.card}
      onClick={() => navigate(`/class/${cls.id}/records`)}
    >
      <div className={styles.header}>
        <Badge color="#1890ff" />
        <Text strong className={styles.name}>{cls.name}</Text>
      </div>
      <div className={styles.dates}>
        <CalendarOutlined />
        <Text type="secondary">
          {cls.startDate || '未设置'} - {cls.endDate || '未设置'}
        </Text>
      </div>
    </Card>
  );
}