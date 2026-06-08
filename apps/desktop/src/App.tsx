import { HashRouter, Routes, Route, Navigate } from 'react-router-dom';
import { ConfigProvider } from 'antd';
import zhCN from 'antd/locale/zh_CN';
import {
  Home,
  ClassLayout,
  TutoringRecords,
  Students,
  Exams,
  ScoreEntryPage,
  ScoreAnalysisPage,
} from './pages';

function App() {
  return (
    <ConfigProvider locale={zhCN}>
      <HashRouter>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/class/:classId" element={<ClassLayout />}>
            <Route index element={<Navigate to="records" replace />} />
            <Route path="records" element={<TutoringRecords />} />
            <Route path="students" element={<Students />} />
            <Route path="exams" element={<Exams />} />
            <Route path="score-entry" element={<ScoreEntryPage />} />
            <Route path="score-analysis" element={<ScoreAnalysisPage />} />
          </Route>
        </Routes>
      </HashRouter>
    </ConfigProvider>
  );
}

export default App;
