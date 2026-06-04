import { useEffect, useState } from 'react';
import {
  Table,
  Button,
  Modal,
  Form,
  Select,
  DatePicker,
  Input,
  Popconfirm,
  Card,
  Row,
  Col,
  message,
  Radio,
  Checkbox,
} from 'antd';
import { PlusOutlined, DeleteOutlined } from '@ant-design/icons';
import * as db from '../stores/db';
import { TUTORING_TYPES, TutoringType } from '../stores/types';
import type { TutoringRecord, Class } from '../stores/types';
import dayjs from 'dayjs';

interface Filters {
  classId?: number;
  type?: TutoringType;
  startDate?: string;
  endDate?: string;
}

interface Summary {
  午辅导: number;
  晚辅导: number;
  晚自修: number;
}

interface Props {
  classes: Class[];
  onRefreshClasses: () => void;
  onRefreshRecords: (fn: () => void) => void;
}

export function TutoringRecordPage({ classes, onRefreshClasses, onRefreshRecords }: Props) {
  const [records, setRecords] = useState<TutoringRecord[]>([]);
  const [summary, setSummary] = useState<Summary>({ 午辅导: 0, 晚辅导: 0, 晚自修: 0 });
  const [loading, setLoading] = useState(false);
  const [filters, setFiltersState] = useState<Filters>({});

  const [modalOpen, setModalOpen] = useState(false);
  const [form] = Form.useForm();

  const fetchRecords = async () => {
    setLoading(true);
    const data = await db.getTutoringRecords(filters);
    setRecords(data);
    setLoading(false);
  };

  const fetchSummary = async () => {
    const data = await db.getSummary(filters);
    setSummary(data);
  };

  useEffect(() => {
    onRefreshRecords(fetchRecords);
    fetchSummary();
  }, []);

  useEffect(() => {
    fetchRecords();
    fetchSummary();
  }, []);

  const handleOpenModal = () => {
    form.resetFields();
    const defaultClassId = classes.length > 0 ? classes[0].id : undefined;
    form.setFieldsValue({ date: dayjs(), classId: defaultClassId });
    setModalOpen(true);
  };

  const handleSubmit = async () => {
    const values = await form.validateFields();
    const date = values.date.format('YYYY-MM-DD');
    await db.addTutoringRecords(values.classId, values.types, date, values.remark);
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

  const handleFilterChange = (key: string, value: any) => {
    const newFilters = { ...filters, [key]: value || undefined };
    setFiltersState(newFilters);
    db.getTutoringRecords(newFilters).then(setRecords);
    db.getSummary(newFilters).then(setSummary);
  };

  const classOptions = classes.map(c => ({ label: c.name, value: c.id }));
  const typeOptions = TUTORING_TYPES.map(t => ({ label: t, value: t }));

  const columns = [
    {
      title: '日期',
      dataIndex: 'date',
      key: 'date',
      width: 120,
    },
    {
      title: '班级',
      dataIndex: 'classId',
      key: 'classId',
      width: 120,
      render: (classId: number) => classes.find(c => c.id === classId)?.name || '-',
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
    <>
      <Card title="汇总统计" style={{ marginBottom: 16 }}>
        <Row gutter={16}>
          <Col span={8}>
            <Card size="small">
              <div style={{ textAlign: 'center' }}>
                <div style={{ fontSize: 24, fontWeight: 'bold', color: '#1890ff' }}>
                  {summary['午辅导']}
                </div>
                <div>午辅导</div>
              </div>
            </Card>
          </Col>
          <Col span={8}>
            <Card size="small">
              <div style={{ textAlign: 'center' }}>
                <div style={{ fontSize: 24, fontWeight: 'bold', color: '#52c41a' }}>
                  {summary['晚辅导']}
                </div>
                <div>晚辅导</div>
              </div>
            </Card>
          </Col>
          <Col span={8}>
            <Card size="small">
              <div style={{ textAlign: 'center' }}>
                <div style={{ fontSize: 24, fontWeight: 'bold', color: '#faad14' }}>
                  {summary['晚自修']}
                </div>
                <div>晚自修</div>
              </div>
            </Card>
          </Col>
        </Row>
      </Card>

      <Card
        title="筛选条件"
        extra={
          <Button type="primary" icon={<PlusOutlined />} onClick={handleOpenModal}>
            新增辅导记录
          </Button>
        }
      >
        <Row gutter={16} style={{ marginBottom: 16 }}>
          <Col span={6}>
            <Select
              allowClear
              placeholder="选择班级"
              options={classOptions}
              value={filters.classId}
              onChange={v => handleFilterChange('classId', v)}
              style={{ width: '100%' }}
            />
          </Col>
          <Col span={6}>
            <Select
              allowClear
              placeholder="选择类型"
              options={typeOptions}
              value={filters.type}
              onChange={v => handleFilterChange('type', v)}
              style={{ width: '100%' }}
            />
          </Col>
          <Col span={6}>
            <DatePicker.RangePicker
              value={[
                filters.startDate ? dayjs(filters.startDate) : null,
                filters.endDate ? dayjs(filters.endDate) : null,
              ]}
              onChange={dates => {
                handleFilterChange('startDate', dates?.[0]);
                handleFilterChange('endDate', dates?.[1]);
              }}
              style={{ width: '100%' }}
            />
          </Col>
        </Row>
        <Table columns={columns} dataSource={records} rowKey="id" loading={loading} />
      </Card>

      <Modal
        title="新增辅导记录"
        open={modalOpen}
        onOk={handleSubmit}
        onCancel={() => setModalOpen(false)}
        okText="确定"
        cancelText="取消"
      >
        <Form form={form} layout="vertical" style={{ marginTop: 16 }}>
          <Form.Item
            name="classId"
            label="班级"
            rules={[{ required: true, message: '请选择班级' }]}
          >
            <Radio.Group options={classOptions} />
          </Form.Item>
          <Form.Item
            name="types"
            label="辅导类型"
            rules={[{ required: true, message: '请至少选择一个类型' }]}
          >
            <Checkbox.Group options={typeOptions} />
          </Form.Item>
          <Form.Item name="date" label="日期" rules={[{ required: true, message: '请选择日期' }]}>
            <DatePicker style={{ width: '100%' }} />
          </Form.Item>
          <Form.Item name="remark" label="备注">
            <Input.TextArea placeholder="可选" rows={3} />
          </Form.Item>
        </Form>
      </Modal>
    </>
  );
}
