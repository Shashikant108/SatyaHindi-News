import React, { useEffect, useState } from 'react';
import { twMerge } from 'tailwind-merge';
import featuredFetch from '../../../utils/featured-fetch'
import { Table, Button, Input, Space, DatePicker, Switch, Popconfirm, Drawer, Dropdown, Menu, Tooltip, } from 'antd';
import { SearchOutlined, PlusOutlined, EditOutlined, DeleteOutlined, DownOutlined, FilterOutlined, ExportOutlined, FilePdfOutlined, FileExcelOutlined, ColumnWidthOutlined, ReloadOutlined, EllipsisOutlined, } from '@ant-design/icons';
import type { ColumnsType } from 'antd/es/table';
import AddUser from './AddUser';
import EditUser from './EditUser';
// import { ApiResult } from '../../../utils/api-common';

interface ApiResult<T> {
  status: number;
  payload: T;
}

// Updated User interface
interface User {
  key: string;
  name: string;
  firstName: string;
  firstNameLng: string;
  lastName: string;
  lastNameLng: string;
  fullName: string;
  role: string;
  phone: string;
  email: string;
  location: string;
  createdOn: number;
  createdAt: string;
  lastActivity: string;
  userId: number;
  userImage: string;
  userName: string;
  userStatus: number
}


const Index: React.FC = () => {
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [open, setOpen] = useState(false);
  const [drawerContent, setDrawerContent] = useState('');
  const [editTagData, setEditTagData] = useState<User | null>(null);
  console.log(editTagData)
  const [datalist, setDatalist] = useState<User[]>([]);


  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    try {
      const token = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VySUQiOjEwMDAwMDAsImlhdCI6MTczODI0MzQ5OSwiZXhwIjoxNzQwODM1NDk5fQ.UIw_k_CoxNShKrUXIzdZH_EbcgqiK-Z1wmwqS2JtvjI';

      const response = await featuredFetch<ApiResult<User[]> | null>({
        input: 'user/list',
        init: {
          method: 'GET',
          headers: {
            source: 'web-admin',
            'Content-Type': 'application/json',
            Authorization: token ? `Bearer ${token}` : '',
          },
        },
      });
      console.log(response)

      if (response && response.status === 1) {
        const userList: any = response.payload.map((user) => ({
          // key: user.id || '',
          userId: user.userId,
          name: `${user.firstName} ${user.lastName}` || '',
          fullName: `${user.firstNameLng} ${user.lastNameLng}` || '',
          role: user.role || '',
          phone: user.phone || '',
          email: user.email || '',
          location: user.location || '',
          createdOn: new Date(user.createdOn * 1000).toLocaleDateString() || '-',
          // createdAt: user.createdOn || '', 
          lastActivity: user.lastActivity || '',
          userImage: user.userImage || '',
          userName: user.userName || '',
          userStatus: user.userStatus,

        }));

        setDatalist(userList);
      } else {
        console.error('Failed to fetch users or invalid status');
      }

    } catch (error) {
      console.error('Error fetching users:', error);
    }
  };

  const handleDelete = async (userId: number) => {
    try {
      const token = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VySUQiOjEwMDAwMDAsImlhdCI6MTczODI0MzQ5OSwiZXhwIjoxNzQwODM1NDk5fQ.UIw_k_CoxNShKrUXIzdZH_EbcgqiK-Z1wmwqS2JtvjI';

      const response = await featuredFetch<ApiResult<{ message: string }>>({
        input: `user/delete/${userId}`,
        init: {
          method: 'DELETE',
          headers: {
            source: 'web-admin',
            'Content-Type': 'application/json',
            Authorization: token ? `Bearer ${token}` : '',
          },
        },
      });

      if (response?.status === 1) {

      } else {
        console.error('Failed to delete user:', response?.payload?.message);
      }
    } catch (error) {
      console.error('Error deleting user:', error);
    }
  };


  const handleDrawerOpen = (content: 'AddUser' | 'EditUser', record?: User) => {
    setDrawerContent(content);
    setEditTagData(record || null);
    setOpen(true);
  };

  const columns: ColumnsType<User> = [
    {
      title: '#',
      dataIndex: 'key',
      key: 'key',
      render: (_: any, __: any, index: number) => index + 1,
    },
    // {
    //   title: <Checkbox />,
    //   key: 'select',

    //   render: () => <Checkbox />,
    // },
    {
      title: <span className='font-semibold text-grey-500'> Name</span>,
      dataIndex: 'name',
      key: 'name',
      render: (text, record) => (
        <div className="flex items-center gap-4">
          {/* <p><StarOutlined /></p> */}
          <img
            src={record.userImage || 'https://static.vecteezy.com/system/resources/thumbnails/000/439/863/small/Basic_Ui__28186_29.jpg'}
            alt="User Avatar"
            className="w-9 h-9 rounded-md"
          />
          <div className="flex flex-col">
            <span className="font-semibold">{text}</span>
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
      dataIndex: 'userName',
      key: 'userName',
    },
    // {
    //   title: <span className='font-semibold text-grey-500'>Location</span>,
    //   dataIndex: 'location',
    //   key: 'location',
    // },
    {
      title: <span className='font-semibold text-grey-500'>Created</span>,
      dataIndex: 'createdOn',
      key: 'createdOn',
    },
    // {
    //   title: <span className='font-semibold text-grey-500'>Last Activity</span>,
    //   dataIndex: 'lastActivity',
    //   key: 'lastActivity',
    // },
    {
      title: <span className='font-semibold text-grey-500'>Status</span>,
      dataIndex: 'userStatus',
      key: 'userStatus',
      render: (value: number) => (
        <Popconfirm
          title={`Are you sure you want to ${value === 1 ? 'unpublish' : 'publish'} this user?`}
          okText="Yes"
          cancelText="No"
          className={twMerge('bg-red-500', 'custom-popconfirm-class')}
        >
          <Switch
            // className={twMerge('bg-red-500', value ? 'ant-switch-checked' : '')}
            className='bg-red-600'
            checked={value === 1}
          />
        </Popconfirm>
      ),
    },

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
                onConfirm={() => handleDelete(record.userId)}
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

  // const filteredData = data.filter(
  //   (user) =>
  //     user.name.toLowerCase().includes(searchTerm) ||
  //     user.email.toLowerCase().includes(searchTerm)
  // );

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
        <div className="flex justify-between items-center p-4">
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
              <button className='btn2' >
                < ExportOutlined />  Export <DownOutlined />
              </button>
            </Dropdown>
            <button
              className="btn"

              onClick={() => handleDrawerOpen('AddUser')}
            >
              <PlusOutlined />  Add User
            </button>

          </Space>
        </div>

        {/* <Divider className="my-0" /> */}

        <div className="flex justify-between items-center px-5 py-2">
          <Space>
            <Dropdown trigger={['click']}>
              <button className="btn2"> <DownOutlined />Sort </button>
            </Dropdown>
            <DatePicker.RangePicker className='h-10 hover:border-red-600 w-56' />
          </Space>
          <Space className="mb-2">
            <button className="btn2" >
              <ColumnWidthOutlined /> Manage Columns
            </button>
            <button className="btn2 " >
              <FilterOutlined />Filter
            </button>
          </Space>
        </div>

        <Table columns={columns} dataSource={datalist} pagination={{ pageSize: 10 }} className='px-4' />

        <Drawer
          // title={drawerContent === 'AddUser' ? 'Add User' : 'Edit User'}
          width="50%"
          onClose={() => setOpen(false)}
          open={open}
          bodyStyle={{ paddingBottom: 80 }}
          maskClosable={false}
        >
          {drawerContent === 'AddUser' ? <AddUser /> : <EditUser />}
        </Drawer>
      </div>
    </div>
  );
};

export default Index;
