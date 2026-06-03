import { useState } from 'react';
import { FloatButton, Card } from 'antd';
import type { SDKOptions } from './bootstrap';
import './styles/widget.css';

export interface WidgetProps extends SDKOptions {
  children?: React.ReactNode;
}

export function Widget(props: WidgetProps) {
  const [visible, setVisible] = useState(false);
  const position = props.position || 'bottom-right';

  return (
    <>
      <FloatButton
        onClick={() => {
          setVisible(!visible);
        }}
        style={{
          right: position === 'bottom-right' ? 24 : 'auto',
          left: position === 'bottom-left' ? 24 : 'auto',
          bottom: 24,
        }}
      />
      {visible && (
        <div className={`sdk-panel sdk-panel--${position}`}>
          <div className="sdk-header">
            <h3>WuJing SDK</h3>
            <button onClick={() => setVisible(false)}>×</button>
          </div>
          <div className="sdk-content">
            <Card size="small" title="SDK Info">
              <p>这是一个悬浮 SDK 示例</p>
            </Card>
          </div>
        </div>
      )}
    </>
  );
}
