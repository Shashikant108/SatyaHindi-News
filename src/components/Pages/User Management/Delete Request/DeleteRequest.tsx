import React, { useState } from 'react';
import { Table, Button, Input, Space, DatePicker, Switch, Popconfirm, Divider, Dropdown, Menu, Drawer, Checkbox } from 'antd';
import { SearchOutlined, PlusOutlined, EditOutlined, DeleteOutlined, DownOutlined, FilterOutlined, ExportOutlined, FilePdfOutlined, FileExcelOutlined, ColumnWidthOutlined } from '@ant-design/icons';
import type { ColumnsType } from 'antd/es/table';
import 'antd/dist/reset.css';
// import AddUser from './AddUser';
// import EditUser from './EditUser';

interface User {
  key: string;
  name: string;
  role: string;
  phone: string;
  email: string;
  location: string;
  created: string;
  requistiondate: string;
  lastActivity: string;
  status: 'Active' | 'Inactive';
}

const DeleteRequest: React.FC = () => {
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [data, setData] = useState<User[]>([
    {
      key: '1',
      name: 'Darlee Robertson',
      role: 'Facility Manager',
      requistiondate: '25 Sep 2023, 12:12 pm',
      deteledate: '25 Sep 2023, 12:12 pm',
      lastActivity: '2 mins ago',
      status: 'Active',
    },
    {
      key: '2',
      name: 'Sharon Roy',
      role: 'Installer',
      requistiondate: '25 Sep 2023, 12:12 pm',
      deteledate: '27 Sep 2023, 07:40 am',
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
      title: 'Select',
      key: 'select',
      render: () => <Checkbox />,
    },
    {
      title: ' User Name',
      dataIndex: 'name',
      key: 'name',
      render: (text, record) => (
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
        <div>
          <img 
            src="https://via.placeholder.com/50" 
            alt="User Avatar" 
            style={{ width: '50px', height: '50px', borderRadius: '50%' }} 
          />
        </div>
        <div style={{ display: 'flex', flexDirection: 'column' }}>
          <strong>{text}</strong>
          <span>{record.role}</span>
        </div>
      </div>
      
      ),
    },
    {
      title: 'Requisition Date',
      dataIndex: 'requistiondate',
      key: 'requistiondate',
    },
    {
      title: 'Delete Request Date',
      dataIndex: 'deteledate',
      key: 'deteledate',
    },
    
    // {
    //   title: 'Status',
    //   dataIndex: 'status',
    //   key: 'status',
    //   render: (value: boolean, record: User) => (
    //     <Popconfirm
    //       title={`Are you sure you want to ${value ? 'unpublish' : 'publish'} this blog?`}
    //       okText="Yes"
    //       cancelText="No"
    //     >
    //       <Switch checked={value} />
    //     </Popconfirm>
    //   ),
    // },
    {
      title: 'Actions',
      key: 'actions',
      render: (_, record) => (
        <Space size="middle">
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
      <h1 style={{ marginBottom: '20px', fontSize: '20px' }}>Delete Account Request 230</h1>
      <div style={{ background: 'white', borderRadius: '6px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px 20px' }}>
          {/* Left Section */}
          <Space>
            <Input
              placeholder="Search Delete Account Request"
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
            {/* <Button type="primary" danger style={{ height: 40 }} icon={<PlusOutlined />} onClick={() => handleDrawerOpen('AddUser')}>
        Add User
      </Button> */}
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
{/* 
      <Drawer
        title={drawerContent === 'AddUser' ? 'Add User' : 'Edit User'}
        width={700}
        onClose={() => setOpen(false)}
        open={open}
        bodyStyle={{ paddingBottom: 80 }}
      >
        {drawerContent === 'AddUser' ? (
          <AddUser  />
        ) : (
          <EditUser  />
        )}
      </Drawer> */}
    </div>
  );
};

export default DeleteRequest;
