import { useState, useEffect } from 'react';
import { useNavigate, useParams, Outlet } from 'react-router-dom';
import { Layout, Menu, Typography, Button, Drawer, Form, Input, DatePicker, message } from 'antd';
import { ArrowLeftOutlined, EditOutlined } from '@ant-design/icons';
import * as db from '../../stores/db';
import type { Class } from '../../stores/types';
import dayjs from 'dayjs';
import styles from './ClassLayout.module.css';

const { Sider, Content } = Layout;
const { Title } = Typography;

interface ClassFormValues {
  name: string;
  startDate?: dayjs.Dayjs;
  endDate?: dayjs.Dayjs;
}

export function ClassLayout() {
  const navigate = useNavigate();
  const params = useParams();
  const classId = Number(params.classId);
  
  const [classData, setClassData] = useState<Class | null>(null);
  const [selectedKey, setSelectedKey] = useState('records');
  const [modalOpen, setModalOpen] = useState(false);
  const [form] = Form.useForm<ClassFormValues>();

  useEffect(() => {
    const loadClass = async () => {
      const classes = await db.getClasses();
      const cls = classes.find(c => c.id === classId);
      setClassData(cls || null);
    };
    loadClass();
  }, [classId]);

  const handleOpenModal = () => {
    if (classData) {
      form.setFieldsValue({
        name: classData.name,
        startDate: classData.startDate ? dayjs(classData.startDate) : undefined,
        endDate: classData.endDate ? dayjs(classData.endDate) : undefined,
      });
    }
    setModalOpen(true);
  };

  const handleSubmit = async () => {
    const values = await form.validateFields();
    const startDate = values.startDate?.format('YYYY-MM-DD');
    const endDate = values.endDate?.format('YYYY-MM-DD');
    
    await db.updateClass(classId, values.name, startDate, endDate);
    message.success('班级已更新');
    setModalOpen(false);
    
    const classes = await db.getClasses();
    const cls = classes.find(c => c.id === classId);
    setClassData(cls || null);
  };

  const menuItems = [
    { key: 'records', label: '辅导记录' },
    { key: 'students', label: '学生管理' },
    { key: 'exams', label: '考试管理' },
  ];

  return (
    <Layout className={styles.container}>
      <Sider width={200} className={styles.sider}>
        <div className={styles.header}>
          <Button 
            type="text" 
            icon={<ArrowLeftOutlined />} 
            onClick={() => navigate('/')}
            className={styles.backBtn}
          >
            返回
          </Button>
          <div className={styles.classInfo}>
            <Title level={5} style={{ margin: 0 }}>{classData?.name || '加载中...'}</Title>
            <div className={styles.classMeta}>
              <span>{classData?.startDate || '-'} 至 {classData?.endDate || '-'}</span>
              <Button type="text" size="small" icon={<EditOutlined />} onClick={handleOpenModal} />
            </div>
          </div>
        </div>
        <Menu
          mode="inline"
          selectedKeys={[selectedKey]}
          onSelect={({ key }) => {
            setSelectedKey(key);
            navigate(`/class/${classId}/${key}`);
          }}
          items={menuItems}
          className={styles.menu}
        />
      </Sider>
      <Content className={styles.content}>
        <Outlet context={{ classId }} />
      </Content>

      <Drawer
        title="编辑班级"
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        footer={
          <div style={{ textAlign: 'right' }}>
            <Button onClick={() => setModalOpen(false)}>取消</Button>
            <Button type="primary" onClick={handleSubmit} style={{ marginLeft: 8 }}>确定</Button>
          </div>
        }
      >
        <Form form={form} layout="vertical">
          <Form.Item
            name="name"
            label="班级名称"
            rules={[{ required: true, message: '请输入班级名称' }]}
          >
            <Input placeholder="如：高一(1)班" />
          </Form.Item>
          <Form.Item name="startDate" label="开始日期">
            <DatePicker style={{ width: '100%' }} />
          </Form.Item>
          <Form.Item name="endDate" label="结束日期">
            <DatePicker style={{ width: '100%' }} />
          </Form.Item>
        </Form>
      </Drawer>
    </Layout>
  );
}