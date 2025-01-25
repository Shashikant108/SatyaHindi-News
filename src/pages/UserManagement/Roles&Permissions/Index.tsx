import React, { useState } from 'react';
import { Table, Button, Modal, Form, Input, Popconfirm, Checkbox, Select, Space } from 'antd';
import { ColumnsType } from 'antd/es/table';
import { EditOutlined, DeleteOutlined, PlusOutlined, SearchOutlined, ReloadOutlined } from '@ant-design/icons';

interface Role {
  id: string;
  name: string;
  createdAt: string;
  modules: any;
  
}

const Index: React.FC = () => {
  const [roles, setRoles] = useState<Role[]>([
    { id: '1', name: 'Admin', modules: [], createdAt: '25 Sep 2023, 12:12 pm' },
    { id: '2', name: 'Company Owner', modules: [], createdAt: '27 Sep 2023, 07:40 am' },
    { id: '3', name: 'Deal Owner', modules: [], createdAt: '29 Sep 2023, 08:20 am' },
    { id: '4', name: 'Project Manager', modules: [], createdAt: '25 Sep 2023, 12:12 pm' },
    { id: '5', name: 'Client', modules: [], createdAt: '15 Oct 2023, 06:18 pm' },
    { id: '6', name: 'Lead', modules: [], createdAt: '29 Oct 2023, 03:10 pm' },
  ]);

  const [isModalVisible, setIsModalVisible] = useState(false);
  const [editingRole, setEditingRole] = useState<Role | null>(null);

  const columns: ColumnsType<Role> = [
    {
         title: <Checkbox />,
        key: 'select',
        render: () => <Checkbox />,
      },
    { title: 'Role Name', dataIndex: 'name', key: 'name' },
    {
      title: 'Modules',
      dataIndex: 'modules',
      key: 'modules',
      render: (modules: string[], record: Role) => (
        <Select
          mode="multiple"
          defaultValue={modules}
          style={{ width: '200px' }}
          onChange={(selectedModules) => handleModuleChange(record.id, selectedModules)}
        >
          {/* Replace with the actual list of available modules */}
          <Select.Option value="View">Dashboard</Select.Option>
          <Select.Option value="Edit">Module</Select.Option>
          <Select.Option value="Create">Create</Select.Option>
          <Select.Option value="Delete">Delete</Select.Option>
          <Select.Option value="Manage">Manage</Select.Option>
        </Select>
      ),
    },
    { title: 'Created at', dataIndex: 'createdAt', key: 'createdAt' },
    {
      title: 'Action',
      key: 'action',
      render: (_, record) => (
        <div>
          <Button
            type="text"
            icon={<EditOutlined />}
            onClick={() => handleEditRole(record)}
          />
          <Popconfirm
            title="Are you sure you want to delete this role?"
            onConfirm={() => handleDeleteRole(record.id)}
            okText="Yes"
            cancelText="No"
          >
            <Button type="text" icon={<DeleteOutlined />} />
          </Popconfirm>
        </div>
      ),
    },
  ];

  const handleAddNewRole = () => {
    setEditingRole(null);
    setIsModalVisible(true);
  };

  const handleEditRole = (role: Role) => {
    setEditingRole(role);
    setIsModalVisible(true);
  };

  const handleDeleteRole = (id: string) => {
    setRoles(roles.filter((role) => role.id !== id));
  };

  const handleCancel = () => {
    setEditingRole(null);
    setIsModalVisible(false);
  };
  const handleModuleChange = (id: string, selectedModules: string[]) => {
    setRoles(roles.map(role => 
      role.id === id ? { ...role, modules: selectedModules } : role
    ));
  };

  const handleSubmit = (values: { name: string }) => {
    if (editingRole) {
      setRoles(
        roles.map((role) =>
          role.id === editingRole.id
            ? { ...role, name: values.name }
            : role
        )
      );
    } else {
      // setRoles([
      //   ...roles,
      //   { id: `new-role-${roles.length + 1}`, name: values.name, createdAt: new Date().toLocaleString() },
      // ]);
    }
    setEditingRole(null);
    setIsModalVisible(false);
  };

  return (
    <div>
            <div className="flex justify-between items-center mb-6">
  <h1 className="text-lg font-bold">Roles <span className="bg-purple-200 text-purple-600 px-2 py-1 rounded-full text-sm">123</span></h1>
  <div className="flex items-center gap-2">
    {/* Refresh Button */}
    <button className="p-2 bg-white rounded hover:bg-gray-200">
  <ReloadOutlined />
</button>

    {/* Collapse Button */}
    <button className="p-2 bg-white rounded hover:bg-gray-200">
      <span role="img" aria-label="collapse" className="anticon">
        <svg
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 24 24"
          fill="none"
          className="w-4 h-4 text-gray-600"
        >
          <path
            d="M12 8l6 6H6z"
            fill="currentColor"
          />
        </svg>
      </span>
    </button>
  </div>
</div>
        <div className="bg-white rounded-md">
      {/* <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: '16px' }}>
        <Button type="primary" onClick={handleAddNewRole}>
          Add New Role
        </Button>
      </div> */}

      <div className="flex justify-between items-center p-5">
          {/* Search */}
          <Space>
            <Input
              placeholder="Search User"
              prefix={<SearchOutlined />}
              className="w-[350px] h-10"
              // onChange={(e) => handleSearch(e.target.value)}
            />
          </Space>

          {/* Actions */}
          <Space>
            <Button
              className="h-10 bg-red-700 text-white"
              icon={<PlusOutlined />}
              onClick={handleAddNewRole}
            >
             Add New Role
            </Button>
          </Space>
        </div>

      <Table columns={columns} dataSource={roles} rowKey="id" />

    <Modal
  title={editingRole ? 'Edit Role' : 'Add New Role'}
  visible={isModalVisible}
  onCancel={handleCancel}
  footer={null}
>
  <Form
    onFinish={handleSubmit}
    initialValues={{
      name: editingRole?.name || '',
      modules: editingRole?.modules || [], 
    }}
  >
    <Form.Item
      name="name"
      label="Role Name"
      rules={[{ required: true, message: 'Please input a role name!' }]}
    >
      <Input />
    </Form.Item>
    <Form.Item
      name="modules"
      label="Modules"
      rules={[{ required: true, message: 'Please select at least one module!' }]}
    >
      <Select
        mode="multiple"
        placeholder="Select modules"
        allowClear
      >
        {/* Replace with your actual module list */}
        <Select.Option value="Dashboard">Dashboard</Select.Option>
        <Select.Option value="Users">Users</Select.Option>
        <Select.Option value="Reports">Reports</Select.Option>
        <Select.Option value="Projects">Projects</Select.Option>
        <Select.Option value="Notifications">Notifications</Select.Option>
        <Select.Option value="Deals">Deals</Select.Option>
      </Select>
    </Form.Item>
    <Form.Item style={{ textAlign: 'right' }}>
      <Button type="primary" htmlType="submit">
        Save
      </Button>
    </Form.Item>
  </Form>
</Modal>

</div>
    </div>
  );
};

export default Index;