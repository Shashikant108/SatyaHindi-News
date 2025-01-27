import React, { useState } from 'react';
import { Table, Button, Input, Space, DatePicker, Switch, Popconfirm, Divider, Dropdown, Menu, Drawer, Checkbox } from 'antd';
import { SearchOutlined, PlusOutlined, EditOutlined, DeleteOutlined, DownOutlined, FilterOutlined, ExportOutlined, FilePdfOutlined, FileExcelOutlined, ColumnWidthOutlined, CalendarOutlined, ReloadOutlined, StarOutlined } from '@ant-design/icons';
import type { ColumnsType } from 'antd/es/table';
import 'antd/dist/reset.css';
// import AddUser from './AddUser';
// import EditUser from './EditUser';

interface User {
  key: string;
  name: string;
  role: string;
  deteledate: string;
  requistiondate: string;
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
      status: 'Active',
    },
    {
      key: '2',
      name: 'Sharon Roy',
      role: 'Installer',
      requistiondate: '25 Sep 2023, 12:12 pm',
      deteledate: '27 Sep 2023, 07:40 am',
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
      title: <Checkbox />,
      key: 'select',
      render: () => <Checkbox />,
    },
    {
      title: ' User Name',
      dataIndex: 'name',
      key: 'name',
      render: (text, record) => (
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <p><StarOutlined /></p>
          <div>
            <img
              src={'https://randomuser.me/api/portraits/men/1.jpg'}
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
        <Popconfirm
          title="Are you sure you want to delete this role?"
          // onConfirm={() => handleDeleteRole(record.id)}
          okText="Yes"
          cancelText="No"
        >
          {<DeleteOutlined style={{ color: 'red', fontSize: '22px' }} />}

        </Popconfirm>
      ),
    },
  ];

  const handleSearch = (value: string) => {
    setSearchTerm(value.toLowerCase());
  };

  const filteredData = data.filter(
    (user) =>
      user.name.toLowerCase().includes(searchTerm)
    // user.email.toLowerCase().includes(searchTerm)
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
      {/* <h1 style={{ marginBottom: '20px', fontSize: '20px' }}>Delete Account Request 230</h1> */}
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-lg font-bold">Delete Account Request <span className="bg-purple-200 text-purple-600 px-2 py-1 rounded-full text-sm">123</span></h1>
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
            <Dropdown className='h-10' overlay={menu} trigger={['click']}>
              <Button icon={<ExportOutlined />}>
                Export <DownOutlined />
              </Button>
            </Dropdown>
          </Space>
        </div>
        <Divider className="my-0" />

        <div className="flex justify-between items-center px-5 py-2">
          <Space>
            <Dropdown trigger={['click']}>
              <Button icon={<DownOutlined />} className="h-10">Sort </Button>
            </Dropdown>
            <div className="flex items-center border border-gray-300 rounded-md w-[266px] h-10">
              <CalendarOutlined className="text-blue-500 px-2" />
              <DatePicker
                className="flex-1 border-none outline-none focus:ring-0"
                suffixIcon={null}
              />
            </div>
          </Space>
          <Space className="mb-2">
            <Button className="h-10 text-blue-500" icon={<ColumnWidthOutlined />}>
              Manage Columns
            </Button>
            <Button className="h-10" icon={<FilterOutlined />}>
              Filter
            </Button>
          </Space>
        </div>
      </div>
      <Table columns={columns} dataSource={filteredData} pagination={{ pageSize: 5 }} />

    </div>
  );
};

export default DeleteRequest;
