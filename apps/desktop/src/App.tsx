import { ConfigProvider } from 'antd';
import zhCN from 'antd/locale/zh_CN';
import { Tabs } from 'antd';
import { useState, useEffect, useCallback, useRef } from 'react';
import { ClassManagement } from './components/ClassManagement';
import { TutoringRecordPage } from './components/TutoringRecordPage';
import * as db from './stores/db';
import type { Class } from './stores/types';

function App() {
  const [activeTab, setActiveTab] = useState('records');
  const [classes, setClasses] = useState<Class[]>([]);
  const refreshRecordsRef = useRef<() => void>(() => {});

  const fetchClasses = async () => {
    const data = await db.getClasses();
    setClasses(data);
  };

  const handleAfterDeleteClass = () => {
    refreshRecordsRef.current();
  };

  useEffect(() => {
    fetchClasses();
  }, []);

  return (
    <ConfigProvider locale={zhCN}>
      <div style={{ padding: 24 }}>
        <h1 style={{ marginBottom: 24 }}>辅导记录</h1>
        <Tabs
          activeKey={activeTab}
          onChange={setActiveTab}
          items={[
            {
              key: 'records',
              label: '辅导记录',
              children: (
                <TutoringRecordPage
                  classes={classes}
                  onRefreshClasses={fetchClasses}
                  onRefreshRecords={fn => {
                    refreshRecordsRef.current = fn;
                  }}
                />
              ),
            },
            {
              key: 'classes',
              label: '班级管理',
              children: (
                <ClassManagement
                  classes={classes}
                  onRefreshClasses={fetchClasses}
                  onAfterDeleteClass={handleAfterDeleteClass}
                />
              ),
            },
          ]}
        />
      </div>
    </ConfigProvider>
  );
}

export default App;
