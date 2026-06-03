import { ConfigProvider } from 'antd';
import zhCN from 'antd/locale/zh_CN';
import { Card, Button, Space } from 'antd';
import { useCounterStore } from './stores/counterStore';

function App() {
  const { count, increment, decrement } = useCounterStore();

  return (
    <ConfigProvider locale={zhCN}>
      <div style={{ padding: 24 }}>
        <Card title="Desktop App">
          <h2>桌面应用</h2>
          <p>这是一个基于 Electron + React + Ant Design 的最小示例。</p>
        </Card>
        <Card title="Counter" style={{ marginTop: 16 }}>
          <p style={{ fontSize: 18 }}>Count: {count}</p>
          <Space>
            <Button type="primary" onClick={increment}>+1</Button>
            <Button danger onClick={decrement}>-1</Button>
          </Space>
        </Card>
      </div>
    </ConfigProvider>
  );
}

export default App;