import { useState } from 'react';
import { Table, Button, Modal, Form, Input, DatePicker, Popconfirm, message } from 'antd';
import { PlusOutlined, EditOutlined, DeleteOutlined } from '@ant-design/icons';
import * as db from '../stores/db';
import type { Class } from '../stores/types';
import dayjs from 'dayjs';

interface ClassFormValues {
  name: string;
  startDate?: dayjs.Dayjs;
  endDate?: dayjs.Dayjs;
}

interface Props {
  classes: Class[];
  onRefreshClasses: () => void;
  onAfterDeleteClass: () => void;
}

export function ClassManagement({ classes, onRefreshClasses, onAfterDeleteClass }: Props) {
  const [loading, setLoading] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingClass, setEditingClass] = useState<Class | null>(null);
  const [form] = Form.useForm<ClassFormValues>();

  const handleOpenModal = (cls?: Class) => {
    if (cls) {
      setEditingClass(cls);
      form.setFieldsValue({
        name: cls.name,
        startDate: cls.startDate ? dayjs(cls.startDate) : undefined,
        endDate: cls.endDate ? dayjs(cls.endDate) : undefined,
      });
    } else {
      setEditingClass(null);
      form.resetFields();
    }
    setModalOpen(true);
  };

  const handleSubmit = async () => {
    const values = await form.validateFields();
    const startDate = values.startDate?.format('YYYY-MM-DD');
    const endDate = values.endDate?.format('YYYY-MM-DD');

    if (editingClass) {
      await db.updateClass(editingClass.id, values.name, startDate, endDate);
      message.success('班级已更新');
    } else {
      await db.addClass(values.name, startDate, endDate);
      message.success('班级已添加');
    }
    setModalOpen(false);
    onRefreshClasses();
  };

  const handleDelete = async (id: number) => {
    await db.deleteTutoringRecordsByClassId(id);
    await db.deleteClass(id);
    message.success('班级已删除');
    onRefreshClasses();
    onAfterDeleteClass();
  };

  const columns = [
    {
      title: '班级名称',
      dataIndex: 'name',
      key: 'name',
    },
    {
      title: '开始日期',
      dataIndex: 'startDate',
      key: 'startDate',
      render: (date: string | null) => date || '-',
    },
    {
      title: '结束日期',
      dataIndex: 'endDate',
      key: 'endDate',
      render: (date: string | null) => date || '-',
    },
    {
      title: '操作',
      key: 'action',
      width: 120,
      render: (_: any, record: Class) => (
        <>
          <Button type="text" icon={<EditOutlined />} onClick={() => handleOpenModal(record)} />
          <Popconfirm
            title="确定删除该班级？相关的辅导记录也会被删除"
            onConfirm={() => handleDelete(record.id)}
            okText="确定"
            cancelText="取消"
          >
            <Button type="text" danger icon={<DeleteOutlined />} />
          </Popconfirm>
        </>
      ),
    },
  ];

  return (
    <>
      <div style={{ marginBottom: 16 }}>
        <Button type="primary" icon={<PlusOutlined />} onClick={() => handleOpenModal()}>
          新增班级
        </Button>
      </div>

      <Table
        columns={columns}
        dataSource={classes}
        rowKey="id"
        loading={loading}
        pagination={false}
      />

      <Modal
        title={editingClass ? '编辑班级' : '新增班级'}
        open={modalOpen}
        onOk={handleSubmit}
        onCancel={() => setModalOpen(false)}
        okText="确定"
        cancelText="取消"
      >
        <Form form={form} layout="vertical" style={{ marginTop: 16 }}>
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
      </Modal>
    </>
  );
}
