import React, { useState } from 'react';
import { twMerge } from 'tailwind-merge';
import {
  Table,
  Button,
  Input,
  Space,
  DatePicker,
  Switch,
  Popconfirm,
  Drawer,
  Checkbox,
  Dropdown,
  Menu,
  Divider,
  Tooltip,
} from 'antd';
import {
  SearchOutlined,
  PlusOutlined,
  EditOutlined,
  DeleteOutlined,
  DownOutlined,
  FilterOutlined,
  ExportOutlined,
  FilePdfOutlined,
  FileExcelOutlined,
  ColumnWidthOutlined,
  CalendarOutlined,
  ReloadOutlined,
  StarOutlined,
  EllipsisOutlined,
} from '@ant-design/icons';
import type { ColumnsType } from 'antd/es/table';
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
      title: <span className='font-semibold text-grey-500'> Name</span>,
      dataIndex: 'name',
      // align:'center',
      // width: '20%',
      key: 'name',
      render: (text, record) => (
        <div className="flex items-center gap-4">
          <p><StarOutlined /></p>
          <img
            src={'https://randomuser.me/api/portraits/men/1.jpg'}
            alt="User Avatar"
            className="w-10 h-10 rounded-md"
          />
          <div className="flex flex-col">
            <strong>{text}</strong>
            <span className="text-gray-500">{record.role}</span>
          </div>
        </div>
      ),
    },
    {
      title: <span className='font-semibold text-grey-500'>Phone</span>,
      dataIndex: 'phone',
      key: 'phone',
    },
    {
      title: <span className='font-semibold text-grey-500'>Email</span>,
      dataIndex: 'email',
      key: 'email',
    },
    {
      title: <span className='font-semibold text-grey-500'>Location</span>,
      dataIndex: 'location',
      key: 'location',
    },
    {
      title: <span className='font-semibold text-grey-500'>Created</span>,
      dataIndex: 'created',
      key: 'created',
    },
    {
      title: <span className='font-semibold text-grey-500'>Last Activity</span>,
      dataIndex: 'lastActivity',
      key: 'lastActivity',
    },
    {
      title: <span className='font-semibold text-grey-500'>Status</span>,
      dataIndex: 'status',
      key: 'status',
      render: (value: boolean) => (
        <Popconfirm
          title={`Are you sure you want to ${value ? 'unpublish' : 'publish'} this user?`}
          okText="Yes"
          cancelText="No"
          className={twMerge('bg-red-500', 'custom-popconfirm-class')}
        >
          <Switch
            // className={twMerge('bg-red-500', value ? 'ant-switch-checked' : '')}
            className='bg-red-600'
            checked={value}
          />
        </Popconfirm>
      ),
    },
    //     {
    //       title: <span className='font-semibold text-grey-500'>Action</span>,
    //       key: 'actions',
    //       render: (_, record) => (
    //         <div>
    //   <Button
    //     type="link"
    //     icon={<EditOutlined style={{ color: 'blue', fontSize: '22px' }} />} // Medium size
    //     onClick={() => handleDrawerOpen('EditUser', record)}
    //   />
    //   <Popconfirm
    //     title="Are you sure you want to delete this role?"
    //     // onConfirm={() => handleDeleteRole(record.id)}
    //     okText="Yes"
    //     cancelText="No"
    //   >
    //     <Button
    //       type="text"
    //       icon={<DeleteOutlined style={{ color: 'red', fontSize: '22px' }} />} // Medium size
    //     />
    //   </Popconfirm>
    // </div>

    //       ),
    //     }
    {
      title: "Action",
      key: "action",
      width: 100,
      render: (_, record) => {
        const menu = (
          <Menu>
            <Menu.Item
              key="edit"
              icon={<EditOutlined />}
              // onClick={() => handleEdit(record.title)}
              onClick={() => handleDrawerOpen('EditUser', record)}
            >
              Edit
            </Menu.Item>
            <Tooltip title="Delete">
              <Popconfirm
                title="Are you sure you want to delete this role?"
                // onConfirm={() => handleDelete(record.id)}
                okText="Yes"
                cancelText="No"
              >
                <Button
                  type="link"
                  icon={<DeleteOutlined />}
                  style={{ color: '#FF4D4F' }}
                >
                  Delete
                </Button>
              </Popconfirm>
            </Tooltip>
          </Menu>
        );

        return (
          <Dropdown overlay={menu} trigger={['click']} placement="bottomLeft">
            <Button
              type="text"
              icon={<EllipsisOutlined rotate={90} />}
              className="bg-gray-100 hover:bg-gray-200"
            />
          </Dropdown>
        );
      },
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
    <div className="bg-#F9F9FC">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-lg font-bold">User <span className="bg-purple-200 text-purple-600 px-2 py-1 rounded-full text-sm">123</span></h1>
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
        <div className="flex justify-between items-center p-5">
          {/* Search */}
          <Space>
            <Input
              placeholder="Search User"
              prefix={<SearchOutlined />}
              className="w-[350px] h-10 hover:border-red-600 font-semibold"
              onChange={(e) => handleSearch(e.target.value)}
            />
          </Space>

          {/* Actions */}
          <Space>
            <Dropdown className='h-10 hover:border-red-600 font-semibold' overlay={menu} trigger={['click']}>
              <Button icon={<ExportOutlined />}>
                Export <DownOutlined />
              </Button>
            </Dropdown>
            <button
              className="h-10 btn px-4 py-2 rounded-md  hover:border-red-600 font-semibold"

              onClick={() => handleDrawerOpen('AddUser')}
            >
              <PlusOutlined />  Add User
            </button>

          </Space>
        </div>

        <Divider className="my-0" />

        <div className="flex justify-between items-center px-5 py-2">
          <Space>
            <Dropdown trigger={['click']}>
              <Button icon={<DownOutlined />} className="h-10 hover:border-red-600 font-semibold">Sort </Button>
            </Dropdown>
            {/* <div className="flex items-center border border-gray-300 rounded-md w-[266px] h-10  hover:border-red-600">
              <CalendarOutlined className="text-blue-500 px-2" />
              <DatePicker
                className="flex-1 border-none outline-none focus:ring-0"
                suffixIcon={null}
              />
            </div> */}
            <DatePicker.RangePicker className='h-10 hover:border-red-600 w-56'/>
          </Space>
          <Space className="mb-2">
            <Button className="h-10 text-blue-500  hover:border-red-600 font-semibold" icon={<ColumnWidthOutlined />}>
              Manage Columns
            </Button>
            <Button className="h-10 font-semibold" icon={<FilterOutlined />}>
              Filter
            </Button>
          </Space>
        </div>

        <Table columns={columns} dataSource={filteredData} pagination={{ pageSize: 5 }} />

        <Drawer
          title={drawerContent === 'AddUser' ? 'Add User' : 'Edit User'}
          width={700}
          onClose={() => setOpen(false)}
          open={open}
          bodyStyle={{ paddingBottom: 80 }}
        >
          {drawerContent === 'AddUser' ? <AddUser /> : <EditUser />}
        </Drawer>
      </div>
    </div>
  );
};

export default Index;
