import React, { useState } from 'react';
import { Table, Button, Input, Space, DatePicker, Switch, Popconfirm, Divider, Dropdown, Menu, Drawer } from 'antd';
import { SearchOutlined, PlusOutlined, EditOutlined, DeleteOutlined, DownOutlined, FilterOutlined, ExportOutlined, FilePdfOutlined, FileExcelOutlined, ColumnWidthOutlined } from '@ant-design/icons';
import type { ColumnsType } from 'antd/es/table';
import 'antd/dist/reset.css';
import AddUser from './AddUser';
import EditUser from './EditUser';

interface User {
  key: string;
  name: string;
  role: string;
  phone: string;
  email: string;
  location: string;
  created: string;
  lastActivity: string;
  status: 'Active' | 'Inactive';
}

const Index: React.FC = () => {
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [data, setData] = useState<User[]>([
    {
      key: '1',
      name: 'Darlee Robertson',
      role: 'Facility Manager',
      phone: '1234567890',
      email: 'robertson@example.com',
      location: 'Germany',
      created: '25 Sep 2023, 12:12 pm',
      lastActivity: '2 mins ago',
      status: 'Active',
    },
    {
      key: '2',
      name: 'Sharon Roy',
      role: 'Installer',
      phone: '+1 989757485',
      email: 'sharon@example.com',
      location: 'USA',
      created: '27 Sep 2023, 07:40 am',
      lastActivity: '5 mins ago',
      status: 'Inactive',
    },
    // Add more mock data here...
  ]);

  const [open, setOpen] = useState(false);
  const [drawerContent, setDrawerContent] = useState('');
  const [editTagData, setEditTagData] = useState<User | null>(null);

  const handleDrawerOpen = (content: 'AddUser' | 'EditUser', record?: User) => {
    setDrawerContent(content);
    setEditTagData(record || null);
    setOpen(true);
  };

  const columns: ColumnsType<User> = [
    {
      title: 'Name',
      dataIndex: 'name',
      key: 'name',
      render: (text, record) => (
        <Space direction="vertical">
          <strong>{text}</strong>
          <span>{record.role}</span>
        </Space>
      ),
    },
    {
      title: 'Phone',
      dataIndex: 'phone',
      key: 'phone',
    },
    {
      title: 'Email',
      dataIndex: 'email',
      key: 'email',
    },
    {
      title: 'Location',
      dataIndex: 'location',
      key: 'location',
    },
    {
      title: 'Created',
      dataIndex: 'created',
      key: 'created',
    },
    {
      title: 'Last Activity',
      dataIndex: 'lastActivity',
      key: 'lastActivity',
    },
    {
      title: 'Status',
      dataIndex: 'status',
      key: 'status',
      render: (value: boolean, record: User) => (
        <Popconfirm
          title={`Are you sure you want to ${value ? 'unpublish' : 'publish'} this blog?`}
          okText="Yes"
          cancelText="No"
        >
          <Switch checked={value} />
        </Popconfirm>
      ),
    },
    {
      title: 'Actions',
      key: 'actions',
      render: (_, record) => (
        <Space size="middle">
          <Button type="link" icon={<EditOutlined />} onClick={() => handleDrawerOpen('EditUser', record)}>
          </Button>
          <Button type="link" danger icon={<DeleteOutlined />}>
          </Button>
        </Space>
      ),
    },
  ];

  const handleSearch = (value: string) => {
    setSearchTerm(value.toLowerCase());
  };

  const filteredData = data.filter(
    (user) =>
      user.name.toLowerCase().includes(searchTerm) ||
      user.email.toLowerCase().includes(searchTerm)
  );

  const menu = (
    <Menu>
      <Menu.Item key="pdf" icon={<FilePdfOutlined />}>
        Export as PDF
      </Menu.Item>
      <Menu.Item key="excel" icon={<FileExcelOutlined />}>
        Export as Excel
      </Menu.Item>
    </Menu>
  );

  return (
    <div>
      <h1 style={{ marginBottom: '20px', fontSize: '20px' }}>User</h1>
      <div style={{ background: 'white', borderRadius: '6px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px 20px' }}>
          {/* Left Section */}
          <Space>
            <Input
              placeholder="Search User"
              prefix={<SearchOutlined />}
              style={{ width: 350, height: 40 }}
              onChange={(e) => handleSearch(e.target.value)}
            />
          </Space>

          {/* Right Section */}
          <Space>
            {/* Dropdown with Export Button */}
            <Dropdown overlay={menu} trigger={['click']}>
              <Button type="default" icon={<ExportOutlined />}>
                Export <DownOutlined />
              </Button>
            </Dropdown>

            {/* Add User Button */}
            <Button type="primary" danger style={{ height: 40 }} icon={<PlusOutlined />} onClick={() => handleDrawerOpen('AddUser')}>
        Add User
      </Button>
          </Space>
        </div>
        <Divider style={{ marginTop: '10px', marginBottom: '10px' }} />

        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px 20px' }}>
          <Space>
            <Dropdown trigger={['click']}>
              <Button style={{ height: 40 }}>
                Sort <DownOutlined />
              </Button>
            </Dropdown>
            <DatePicker style={{ width: 266, height: 40 }} />
          </Space>

          <Space>
            {/* Dropdown with Export Button */}
            <Button icon={<ColumnWidthOutlined />}>Manage Columns</Button>
            <Button type="primary" icon={<FilterOutlined />}>Filter</Button>
          </Space>
        </div>
      </div>
      <Table columns={columns} dataSource={filteredData} pagination={{ pageSize: 5 }} />

      <Drawer
        title={drawerContent === 'AddUser' ? 'Add User' : 'Edit User'}
        width={700}
        onClose={() => setOpen(false)}
        open={open}
        bodyStyle={{ paddingBottom: 80 }}
      >
        {drawerContent === 'AddUser' ? (
          <AddUser setOpen={setOpen} />
        ) : (
          <EditUser editdata={editTagData} setOpen={setOpen} />
        )}
      </Drawer>
    </div>
  );
};

export default Index;