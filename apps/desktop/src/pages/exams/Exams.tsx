import { useState, useEffect, useCallback } from 'react';
import { useOutletContext, useNavigate } from 'react-router-dom';
import {
  Table,
  Button,
  Modal,
  Form,
  Input,
  DatePicker,
  InputNumber,
  Popconfirm,
  message,
  Empty,
  Space,
} from 'antd';
import {
  PlusOutlined,
  EditOutlined,
  DeleteOutlined,
  FileTextFilled,
  BarChartOutlined,
} from '@ant-design/icons';
import dayjs from 'dayjs';
import * as db from '../../stores/db';
import type { Exam } from '../../stores/types';
import styles from './Exams.module.css';

interface OutletContext {
  classId: number;
}

interface ExamFormValues {
  name: string;
  date: dayjs.Dayjs;
  aThreshold: number;
  bThreshold: number;
  cThreshold: number;
}

export function Exams() {
  const { classId } = useOutletContext<OutletContext>();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [exams, setExams] = useState<Exam[]>([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingExam, setEditingExam] = useState<Exam | null>(null);
  const [form] = Form.useForm<ExamFormValues>();

  const fetchExams = useCallback(async () => {
    setLoading(true);
    try {
      const data = await db.getExams(classId);
      setExams(data);
    } finally {
      setLoading(false);
    }
  }, [classId]);

  useEffect(() => {
    fetchExams();
  }, [fetchExams]);

  const handleOpenModal = (exam?: Exam) => {
    if (exam) {
      setEditingExam(exam);
      form.setFieldsValue({
        name: exam.name,
        date: dayjs(exam.date),
        aThreshold: exam.aThreshold,
        bThreshold: exam.bThreshold,
        cThreshold: exam.cThreshold,
      });
    } else {
      setEditingExam(null);
      form.setFieldsValue({
        date: dayjs(),
        aThreshold: 90,
        bThreshold: 80,
        cThreshold: 70,
      });
    }
    setModalOpen(true);
  };

  const handleSubmit = async () => {
    const values = await form.validateFields();
    const date = values.date.format('YYYY-MM-DD');

    if (editingExam) {
      await db.updateExam(
        editingExam.id,
        values.name,
        date,
        values.aThreshold,
        values.bThreshold,
        values.cThreshold
      );
      message.success('考试已更新');
    } else {
      await db.addExam(
        values.name,
        classId,
        date,
        values.aThreshold,
        values.bThreshold,
        values.cThreshold
      );
      message.success('考试已添加');
    }
    setModalOpen(false);
    fetchExams();
  };

  const handleDelete = async (id: number) => {
    await db.deleteExam(id);
    message.success('考试已删除');
    fetchExams();
  };

  const columns = [
    {
      title: '考试名称',
      dataIndex: 'name',
      key: 'name',
    },
    {
      title: '考试日期',
      dataIndex: 'date',
      key: 'date',
    },
    {
      title: 'A等线',
      dataIndex: 'aThreshold',
      key: 'aThreshold',
    },
    {
      title: 'B等线',
      dataIndex: 'bThreshold',
      key: 'bThreshold',
    },
    {
      title: 'C等线',
      dataIndex: 'cThreshold',
      key: 'cThreshold',
    },
    {
      title: '操作',
      key: 'action',
      width: 280,
      render: (_: any, record: Exam) => (
        <Space size="small">
          <Button
            type="text"
            size="small"
            icon={<EditOutlined />}
            onClick={() => handleOpenModal(record)}
          >
            编辑
          </Button>
          <Popconfirm
            title="确定删除该考试？相关成绩也会被删除"
            onConfirm={() => handleDelete(record.id)}
            okText="确定"
            cancelText="取消"
          >
            <Button type="text" size="small" danger icon={<DeleteOutlined />}>
              删除
            </Button>
          </Popconfirm>
          <Button
            type="text"
            size="small"
            icon={<FileTextFilled />}
            onClick={() => navigate(`/class/${classId}/score-entry?examId=${record.id}`)}
          >
            成绩录入
          </Button>
          <Button
            type="text"
            size="small"
            icon={<BarChartOutlined />}
            onClick={() => navigate(`/class/${classId}/score-analysis?examId=${record.id}`)}
          >
            成绩分析
          </Button>
        </Space>
      ),
    },
  ];

  return (
    <div className={styles.container}>
      <div style={{ marginBottom: 16 }}>
        <Button type="primary" icon={<PlusOutlined />} onClick={() => handleOpenModal()}>
          新增考试
        </Button>
      </div>

      {exams.length === 0 ? (
        <Empty description="暂无考试，请添加" />
      ) : (
        <Table
          columns={columns}
          dataSource={exams}
          rowKey="id"
          loading={loading}
          pagination={false}
        />
      )}

      <Modal
        title={editingExam ? '编辑考试' : '新增考试'}
        open={modalOpen}
        onOk={handleSubmit}
        onCancel={() => setModalOpen(false)}
        okText="确定"
        cancelText="取消"
      >
        <Form form={form} layout="vertical" style={{ marginTop: 16 }}>
          <Form.Item
            name="name"
            label="考试名称"
            rules={[{ required: true, message: '请输入考试名称' }]}
          >
            <Input placeholder="如：期中考试、期末考试" />
          </Form.Item>
          <Form.Item
            name="date"
            label="考试日期"
            rules={[{ required: true, message: '请选择考试日期' }]}
          >
            <DatePicker style={{ width: '100%' }} />
          </Form.Item>
          <Form.Item
            name="aThreshold"
            label="A等分数线"
            rules={[{ required: true, message: '请输入A等分数线' }]}
          >
            <InputNumber min={0} max={150} style={{ width: '100%' }} />
          </Form.Item>
          <Form.Item
            name="bThreshold"
            label="B等分数线"
            rules={[{ required: true, message: '请输入B等分数线' }]}
          >
            <InputNumber min={0} max={150} style={{ width: '100%' }} />
          </Form.Item>
          <Form.Item
            name="cThreshold"
            label="C等分数线"
            rules={[{ required: true, message: '请输入C等分数线' }]}
          >
            <InputNumber min={0} max={150} style={{ width: '100%' }} />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
}
