import { useState, useEffect, useCallback } from 'react';
import { useOutletContext } from 'react-router-dom';
import {
  Table,
  Button,
  Modal,
  Form,
  DatePicker,
  Input,
  Popconfirm,
  Card,
  Row,
  Col,
  message,
  Checkbox,
} from 'antd';
import { PlusOutlined, DeleteOutlined } from '@ant-design/icons';
import * as db from '../../stores/db';
import { TUTORING_TYPES, TutoringType } from '../../stores/types';
import type { TutoringRecord } from '../../stores/types';
import dayjs from 'dayjs';
import styles from './TutoringRecords.module.css';

interface Filters {
  type?: TutoringType;
  startDate?: string;
  endDate?: string;
}

interface Summary {
  午辅导: number;
  晚辅导: number;
  晚自修: number;
}

interface OutletContext {
  classId: number;
}

export function TutoringRecords() {
  const { classId } = useOutletContext<OutletContext>();
  const [records, setRecords] = useState<TutoringRecord[]>([]);
  const [summary, setSummary] = useState<Summary>({ 午辅导: 0, 晚辅导: 0, 晚自修: 0 });
  const [loading, setLoading] = useState(false);
  const [filters, setFiltersState] = useState<Filters>({});
  const [modalOpen, setModalOpen] = useState(false);
  const [form] = Form.useForm();

  const fetchRecords = useCallback(async () => {
    setLoading(true);
    try {
      const data = await db.getTutoringRecords({ ...filters, classId });
      setRecords(data);
    } finally {
      setLoading(false);
    }
  }, [filters, classId]);

  const fetchSummary = useCallback(async () => {
    const data = await db.getSummary({ ...filters, classId });
    setSummary(data);
  }, [filters, classId]);

  useEffect(() => {
    fetchRecords();
    fetchSummary();
  }, [fetchRecords, fetchSummary]);

  const handleOpenModal = () => {
    form.resetFields();
    form.setFieldsValue({ date: dayjs(), classId });
    setModalOpen(true);
  };

  const handleSubmit = async () => {
    const values = await form.validateFields();
    const date = values.date.format('YYYY-MM-DD');
    await db.addTutoringRecords(classId, values.types, date, values.remark);
    message.success('辅导记录已添加');
    setModalOpen(false);
    fetchRecords();
    fetchSummary();
  };

  const handleDelete = async (id: number) => {
    await db.deleteTutoringRecord(id);
    message.success('记录已删除');
    fetchRecords();
    fetchSummary();
  };

  const typeOptions = TUTORING_TYPES.map(t => ({ label: t, value: t }));

  const columns = [
    {
      title: '日期',
      dataIndex: 'date',
      key: 'date',
      width: 120,
    },
    {
      title: '类型',
      dataIndex: 'type',
      key: 'type',
      width: 100,
    },
    {
      title: '备注',
      dataIndex: 'remark',
      key: 'remark',
      render: (remark: string | null) => remark || '-',
    },
    {
      title: '操作',
      key: 'action',
      width: 80,
      render: (_: any, record: TutoringRecord) => (
        <Popconfirm
          title="确定删除该记录？"
          onConfirm={() => handleDelete(record.id)}
          okText="确定"
          cancelText="取消"
        >
          <Button type="text" danger icon={<DeleteOutlined />} />
        </Popconfirm>
      ),
    },
  ];

  return (
    <div className={styles.container}>
      <Row gutter={16} style={{ marginBottom: 24 }}>
        <Col span={8}>
          <Card size="small">
            <div className={styles.stat}>
              <div className={styles.statLabel}>午辅导</div>
              <div className={styles.statValue}>{summary['午辅导']}</div>
            </div>
          </Card>
        </Col>
        <Col span={8}>
          <Card size="small">
            <div className={styles.stat}>
              <div className={styles.statLabel}>晚辅导</div>
              <div className={styles.statValue}>{summary['晚辅导']}</div>
            </div>
          </Card>
        </Col>
        <Col span={8}>
          <Card size="small">
            <div className={styles.stat}>
              <div className={styles.statLabel}>晚自修</div>
              <div className={styles.statValue}>{summary['晚自修']}</div>
            </div>
          </Card>
        </Col>
      </Row>

      <div style={{ marginBottom: 16 }}>
        <Button type="primary" icon={<PlusOutlined />} onClick={handleOpenModal}>
          添加记录
        </Button>
      </div>

      <Table
        columns={columns}
        dataSource={records}
        rowKey="id"
        loading={loading}
        pagination={{ pageSize: 10 }}
      />

      <Modal
        title="添加辅导记录"
        open={modalOpen}
        onOk={handleSubmit}
        onCancel={() => setModalOpen(false)}
        okText="确定"
        cancelText="取消"
      >
        <Form form={form} layout="vertical" style={{ marginTop: 16 }}>
          <Form.Item
            name="date"
            label="日期"
            rules={[{ required: true, message: '请选择日期' }]}
          >
            <DatePicker style={{ width: '100%' }} />
          </Form.Item>
          <Form.Item
            name="types"
            label="类型"
            rules={[{ required: true, message: '请选择类型' }]}
          >
            <Checkbox.Group options={typeOptions} />
          </Form.Item>
          <Form.Item name="remark" label="备注">
            <Input.TextArea placeholder="可选" rows={2} />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
}