import { useState, useEffect, useCallback } from 'react';
import { Row, Col, Button, Modal, Form, Input, DatePicker, Popconfirm, message, Empty } from 'antd';
import { PlusOutlined, EditOutlined, DeleteOutlined } from '@ant-design/icons';
import * as db from '../../stores/db';
import type { Class } from '../../stores/types';
import { ClassCard } from './ClassCard';
import dayjs from 'dayjs';
import styles from './Home.module.css';

interface ClassFormValues {
  name: string;
  startDate?: dayjs.Dayjs;
  endDate?: dayjs.Dayjs;
}

export function Home() {
  const [classes, setClasses] = useState<Class[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingClass, setEditingClass] = useState<Class | null>(null);
  const [form] = Form.useForm<ClassFormValues>();

  const fetchClasses = useCallback(async () => {
    setLoading(true);
    try {
      const data = await db.getClasses();
      setClasses(data);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchClasses();
  }, [fetchClasses]);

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
    fetchClasses();
  };

  const handleDelete = async (id: number, e: React.MouseEvent) => {
    e.stopPropagation();
    await db.deleteTutoringRecordsByClassId(id);
    await db.deleteClass(id);
    message.success('班级已删除');
    fetchClasses();
  };

  return (
    <div className={styles.container}>
      <div className={styles.toolbar}>
        <h3>班级管理</h3>
        <Button type="primary" icon={<PlusOutlined />} onClick={() => handleOpenModal()}>
          添加班级
        </Button>
      </div>

      {classes.length === 0 && !loading ? (
        <Empty description="暂无班级，点击上方按钮添加" />
      ) : (
        <Row gutter={[16, 16]}>
          {classes.map(cls => (
            <Col key={cls.id} xs={24} sm={12} md={8} lg={6}>
              <div className={styles.cardWrapper}>
                <ClassCard cls={cls} />
                <div className={styles.actions}>
                  <Button
                    type="text"
                    size="small"
                    icon={<EditOutlined />}
                    onClick={e => {
                      e.stopPropagation();
                      handleOpenModal(cls);
                    }}
                  />
                  <Popconfirm
                    title="确定删除该班级？相关的辅导记录也会被删除"
                    onConfirm={e => handleDelete(cls.id, e as unknown as React.MouseEvent)}
                    okText="确定"
                    cancelText="取消"
                  >
                    <Button
                      type="text"
                      size="small"
                      danger
                      icon={<DeleteOutlined />}
                      onClick={e => e.stopPropagation()}
                    />
                  </Popconfirm>
                </div>
              </div>
            </Col>
          ))}
        </Row>
      )}

      <Modal
        title={editingClass ? '编辑班级' : '添加班级'}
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
    </div>
  );
}
