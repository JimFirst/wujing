import { useEffect, useState } from 'react';
import { Card, Button } from 'antd';
import { AxiosResponse } from 'axios';
import { useCounterStore } from '../stores/counterStore';
import { request } from '../api/request';
import Welcome from '../components/Welcome';
import type { ApiResponse } from '@wujing/common';

export default function Home() {
  const { count, increment, decrement } = useCounterStore();
  const [serverStatus, setServerStatus] = useState<string>('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    setLoading(true);
    request
      .get<ApiResponse<{ status: string; timestamp: string }>>('/api/health')
      .then((res: AxiosResponse<ApiResponse<{ status: string; timestamp: string }>>) => {
        setServerStatus(res.data.data.status);
      })
      .catch(() => {
        setServerStatus('unavailable');
      })
      .finally(() => {
        setLoading(false);
      });
  }, []);

  return (
    <div style={{ padding: 24, maxWidth: 800, margin: '0 auto' }}>
      <Card title="Welcome">
        <Welcome />
      </Card>
      <Card title="Counter" style={{ marginTop: 16 }}>
        <p style={{ fontSize: 18 }}>Count: {count}</p>
        <Button type="primary" onClick={increment}>
          +1
        </Button>
        <Button danger onClick={decrement} style={{ marginLeft: 8 }}>
          -1
        </Button>
      </Card>
      <Card title="Server Status" style={{ marginTop: 16 }}>
        <p>Status: {loading ? 'checking...' : serverStatus}</p>
      </Card>
    </div>
  );
}
