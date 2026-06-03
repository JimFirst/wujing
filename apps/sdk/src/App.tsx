import { useState, useEffect } from 'react';
import { Card, Button, Space, Divider, message } from 'antd';
import './widget/bootstrap';
import { Widget } from './widget';

export default function App() {
  const [sdkInitialized, setSdkInitialized] = useState(false);

  useEffect(() => {
    if (window.WuJingSDK) {
      setSdkInitialized(true);
    }
  }, []);

  const handleInitSDK = () => {
    if (window.WuJingSDK) {
      window.WuJingSDK.init({
        position: 'bottom-left',
      });
      message.success('SDK 已初始化');
    }
  };

  const handleDestroySDK = () => {
    if (window.WuJingSDK) {
      window.WuJingSDK.destroy();
      message.info('SDK 已销毁');
    }
  };

  return (
    <div style={{ padding: 24, maxWidth: 800, margin: '0 auto' }}>
      <Card title="WuJing SDK Demo">
        <h2>SDK 演示页面</h2>
        <p>这是一个 SDK 演示页面，展示如何在其他 Web 应用中嵌入 WuJing SDK。</p>

        <Divider />

        <h3>SDK 状态</h3>
        <p>状态: {sdkInitialized ? '✅ 已加载' : '❌ 未加载'}</p>

        <Divider />

        <h3>SDK 控制</h3>
        <Space>
          <Button type="primary" onClick={handleInitSDK}>
            初始化 SDK
          </Button>
          <Button danger onClick={handleDestroySDK}>
            销毁 SDK
          </Button>
        </Space>

        <Divider />
        <Widget />
      </Card>
    </div>
  );
}
