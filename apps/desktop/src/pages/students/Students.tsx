import { useState, useEffect, useCallback } from 'react';
import { useOutletContext } from 'react-router-dom';
import { Table, Button, Modal, Form, Input, Popconfirm, message, Upload, Empty, Space } from 'antd';
import { PlusOutlined, EditOutlined, DeleteOutlined, UploadOutlined } from '@ant-design/icons';
import * as db from '../../stores/db';
import type { Student } from '../../stores/types';
import * as XLSX from 'xlsx';
import styles from './Students.module.css';

interface OutletContext {
  classId: number;
}

export function Students() {
  const { classId } = useOutletContext<OutletContext>();
  const [loading, setLoading] = useState(false);
  const [students, setStudents] = useState<Student[]>([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingStudent, setEditingStudent] = useState<Student | null>(null);
  const [pageSize, setPageSize] = useState(20);
  const [form] = Form.useForm<{ name: string }>();

  const fetchStudents = useCallback(async () => {
    setLoading(true);
    try {
      const data = await db.getStudents(classId);
      setStudents(data);
    } finally {
      setLoading(false);
    }
  }, [classId]);

  useEffect(() => {
    fetchStudents();
  }, [fetchStudents]);

  const handleOpenModal = (student?: Student) => {
    if (student) {
      setEditingStudent(student);
      form.setFieldsValue({ name: student.name });
    } else {
      setEditingStudent(null);
      form.resetFields();
    }
    setModalOpen(true);
  };

  const handleSubmit = async () => {
    const values = await form.validateFields();
    if (editingStudent) {
      await db.updateStudent(editingStudent.id, values.name);
      message.success('学生已更新');
    } else {
      await db.addStudent(values.name, classId);
      message.success('学生已添加');
    }
    setModalOpen(false);
    fetchStudents();
  };

  const handleDelete = async (id: number) => {
    await db.deleteStudent(id);
    message.success('学生已删除');
    fetchStudents();
  };

  const handleImport = async (file: File) => {
    const reader = new FileReader();
    reader.onload = async e => {
      try {
        const data = new Uint8Array(e.target?.result as ArrayBuffer);
        const workbook = XLSX.read(data, { type: 'array' });
        const firstSheet = workbook.Sheets[workbook.SheetNames[0]];
        const jsonData = XLSX.utils.sheet_to_json(firstSheet, { header: 1 }) as (
          | string
          | number
          | undefined
        )[][];

        const newStudents = jsonData
          .slice(1)
          .map(row => {
            const name = row[0];
            return typeof name === 'string' && name.trim() ? { name: name.trim(), classId } : null;
          })
          .filter((item): item is { name: string; classId: number } => item !== null);

        if (newStudents.length === 0) {
          message.warning('导入数据为空或格式不正确');
          return;
        }

        const count = await db.addStudents(newStudents);
        message.success(`成功导入 ${count} 名学生`);
        fetchStudents();
      } catch (error) {
        message.error('文件解析失败，请检查文件格式');
      }
    };
    reader.readAsArrayBuffer(file);
    return false;
  };

  const columns = [
    {
      title: '姓名',
      dataIndex: 'name',
      key: 'name',
    },
    {
      title: '操作',
      key: 'action',
      width: 120,
      render: (_: any, record: Student) => (
        <>
          <Button type="text" icon={<EditOutlined />} onClick={() => handleOpenModal(record)} />
          <Popconfirm
            title="确定删除该学生？相关成绩也会被删除"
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
    <div className={styles.container}>
      <div style={{ marginBottom: 16 }}>
        <Space>
          <Button type="primary" icon={<PlusOutlined />} onClick={() => handleOpenModal()}>
            添加学生
          </Button>
          <Upload beforeUpload={handleImport} showUploadList={false} accept=".xlsx,.xls">
            <Button icon={<UploadOutlined />}>导入Excel</Button>
          </Upload>
        </Space>
      </div>

      {students.length === 0 ? (
        <Empty description="暂无学生，请添加或导入" />
      ) : (
        <Table
          columns={columns}
          dataSource={students}
          rowKey="id"
          loading={loading}
          size="small"
          pagination={{
            pageSize,
            total: students.length,
            showSizeChanger: true,
            pageSizeOptions: ['10', '20', '50', '100'],
            onShowSizeChange: (_, size) => setPageSize(size),
          }}
        />
      )}

      <Modal
        title={editingStudent ? '编辑学生' : '添加学生'}
        open={modalOpen}
        onOk={handleSubmit}
        onCancel={() => setModalOpen(false)}
        okText="确定"
        cancelText="取消"
      >
        <Form form={form} layout="vertical" style={{ marginTop: 16 }}>
          <Form.Item
            name="name"
            label="姓名"
            rules={[{ required: true, message: '请输入学生姓名' }]}
          >
            <Input placeholder="请输入学生姓名" />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
}
