import React, { useState } from 'react';
import { Table, Button, Modal, Form, Input } from 'antd';
import { ColumnsType } from 'antd/es/table';

interface Role {
  id: string;
  name: string;
  createdAt: string;
}

const Index: React.FC = () => {
  const [roles, setRoles] = useState<Role[]>([
    { id: '1', name: 'Admin', createdAt: '25 Sep 2023, 12:12 pm' },
    { id: '2', name: 'Company Owner', createdAt: '27 Sep 2023, 07:40 am' },
    { id: '3', name: 'Deal Owner', createdAt: '29 Sep 2023, 08:20 am' },
    { id: '4', name: 'Project Manager', createdAt: '25 Sep 2023, 12:12 pm' },
    { id: '5', name: 'Client', createdAt: '15 Oct 2023, 06:18 pm' },
    { id: '6', name: 'Lead', createdAt: '29 Oct 2023, 03:10 pm' },
  ]);

  const [isModalVisible, setIsModalVisible] = useState(false);

  const columns: ColumnsType<Role> = [
    { title: 'Role Name', dataIndex: 'name', key: 'name' },
    { title: 'Created at', dataIndex: 'createdAt', key: 'createdAt' },
    {
      title: 'Action',
      key: 'action',
      render: (_, record) => (
        <Button>Edit</Button>
      ),
    },
  ];

  const handleAddNewRole = () => {
    setIsModalVisible(true);
  };

  const handleCancel = () => {
    setIsModalVisible(false);
  };

  const handleSubmit = (values: { name: string }) => {
    setRoles([
      ...roles,
      { id: `new-role-${roles.length + 1}`, name: values.name, createdAt: new Date().toLocaleString() },
    ]);
    setIsModalVisible(false);
  };

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: '16px' }}>
        <Button type="primary" onClick={handleAddNewRole}>
          Add New Roles
        </Button>
      </div>
      <Table columns={columns} dataSource={roles} rowKey="id" />
      <Modal
        title="Add New Role"
        visible={isModalVisible}
        onCancel={handleCancel}
        footer={null}
      >
        <Form onFinish={handleSubmit}>
          <Form.Item
            name="name"
            label="Role Name"
            rules={[{ required: true, message: 'Please input a role name!' }]}
          >
            <Input />
          </Form.Item>
          <Form.Item style={{ textAlign: 'right' }}>
            <Button type="primary" htmlType="submit">
              Save
            </Button>
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
};

export default Index;