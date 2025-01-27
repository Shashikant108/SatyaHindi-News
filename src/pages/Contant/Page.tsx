import React, { useState } from 'react';
import {
  Table,
  Button,
  Input,
  Space,
  Switch,
  Popconfirm,
  Drawer,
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
  ReloadOutlined,
  EllipsisOutlined,
  TagOutlined,
} from '@ant-design/icons';
import type { ColumnsType } from 'antd/es/table';
import AddUser from './AddContant';
import EditUser from './EditContant';
import ManageSeo from './ManageSeo'; // Import ManageSeo component

interface User {
  key: string;
  pages: string;
  pageslug: string;
  status: 'Active' | 'Inactive';
  pageNameHindi: string;
  pageNameEnglish: string;
  modified: string;
}

const Page: React.FC = () => {
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [open, setOpen] = useState(false);
  const [drawerContent, setDrawerContent] = useState('');
  const [editTagData, setEditTagData] = useState<User | null>(null);

  const handleDrawerOpen = (content: 'AddUser' | 'EditUser' | 'ManageSeo', record?: User) => {
    setDrawerContent(content);
    setEditTagData(record || null);
    setOpen(true);
  };

  const [data, setData] = useState<User[]>([
    {
      key: '1',
      pages: 'Home',
      pageslug: 'home',
      status: 'Active',
      pageNameHindi: 'होम पेज',
      pageNameEnglish: 'Home',
      modified: '18 Jan, 2025',
    },
    {
      key: '2',
      pages: 'About',
      pageslug: 'about',
      status: 'Inactive',
      pageNameHindi: 'परिचय',
      pageNameEnglish: 'About',
      modified: '15 Jan, 2025',
    },
    {
      key: '3',
      pages: 'Services',
      pageslug: 'services',
      status: 'Active',
      pageNameHindi: 'सेवाएं',
      pageNameEnglish: 'Services',
      modified: '10 Jan, 2025',
    },
    {
      key: '4',
      pages: 'Contact',
      pageslug: 'contact',
      status: 'Inactive',
      pageNameHindi: 'संपर्क करें',
      pageNameEnglish: 'Contact',
      modified: '05 Jan, 2025',
    },
    {
      key: '5',
      pages: 'Blog',
      pageslug: 'blog',
      status: 'Active',
      pageNameHindi: 'ब्लॉग',
      pageNameEnglish: 'Blog',
      modified: '01 Jan, 2025',
    },
    {
      key: '6',
      pages: 'Portfolio',
      pageslug: 'portfolio',
      status: 'Active',
      pageNameHindi: 'पोर्टफोलियो',
      pageNameEnglish: 'Portfolio',
      modified: '25 Dec, 2024',
    },
    {
      key: '7',
      pages: 'FAQ',
      pageslug: 'faq',
      status: 'Inactive',
      pageNameHindi: 'सामान्य प्रश्न',
      pageNameEnglish: 'FAQ',
      modified: '20 Dec, 2024',
    },
  ]);

  const columns: ColumnsType<User> = [
    {
      title: '#',
      dataIndex: 'key',
      key: 'key',
      width: 50,
    },
    {
      title: 'Page Name',
      dataIndex: 'pageNameHindi',
      key: 'pageNameHindi',
      render: (_: string, record: User) => (
        <div>
          <p className="font-medium text-gray-900">{record.pageNameHindi}</p>
          <p className="text-gray-500 text-sm">{record.pageNameEnglish}</p>
        </div>
      ),
    },
    {
      title: 'Last Modified On',
      dataIndex: 'modified',
      key: 'modified',
    },
    {
      title: 'Status',
      dataIndex: 'status',
      key: 'status',
      render: (value: string) => (
        <Popconfirm
          title={`Are you sure you want to ${value === 'Active' ? 'deactivate' : 'activate'} this page?`}
          okText="Yes"
          cancelText="No"
        >
          <Switch
            checked={value === 'Active'}
            className="custom-switch"  // Custom class for styling
          />
        </Popconfirm>
      ),
    },
    {
      title: 'Action',
      key: 'action',
      render: (_, record) => {
        const menu = (
          <Menu>
            <Menu.Item
              key="edit"
              icon={<EditOutlined />}
              onClick={() => handleDrawerOpen('EditUser', record)}
            >
              Edit
            </Menu.Item>
            {/* <Menu.Item key="delete" icon={<DeleteOutlined />} danger>
              Delete
            </Menu.Item> */}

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

            <Menu.Item
              key="seo"
              icon={<TagOutlined />}
              onClick={() => handleDrawerOpen('ManageSeo', record)}
            >
              Manage SEO
            </Menu.Item>
          </Menu>
        );
        return (
          <Dropdown overlay={menu} trigger={['click']} placement="bottomLeft">
            <Button type="text" icon={<EllipsisOutlined rotate={90} />} />
          </Dropdown>
        );
      },
    },
  ];

  const handleSearch = (value: string) => {
    setSearchTerm(value.toLowerCase());
  };

  const filteredData = data.filter(
    (page) =>
      page.pageNameHindi.toLowerCase().includes(searchTerm) ||
      page.pageNameEnglish.toLowerCase().includes(searchTerm)
  );

  return (
    <div className="bg-#F9F9FC">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-lg font-bold">
          Page{' '}
          <span className="bg-purple-200 text-purple-600 px-2 py-1 rounded-full text-sm">
            123
          </span>
        </h1>
        <div className="flex items-center gap-2">
          <button className="p-2 bg-white rounded hover:bg-gray-200">
            <ReloadOutlined />
          </button>
        </div>
      </div>

      <div className="bg-white rounded-md">
        <div className="flex justify-between items-center p-5">
          <Space>
            <Input
              placeholder="Search Page"
              prefix={<SearchOutlined />}
              className="w-[350px] h-10 hover:border-red-600 font-semibold"
              onChange={(e) => handleSearch(e.target.value)}
            />
          </Space>
          <Space>
            <button
              className="h-10 btn px-4 py-2 rounded-md hover:border-red-600 font-semibold"
              onClick={() => handleDrawerOpen('AddUser')}
            >
              <PlusOutlined /> Add Page
            </button>
          </Space>
        </div>

        <Divider className="my-0" />

        <Table columns={columns} dataSource={filteredData} pagination={{ pageSize: 2 }} />

        <Drawer
          title={drawerContent === 'AddUser' ? 'Add Page' : drawerContent === 'ManageSeo' ? 'Manage SEO' : 'Edit Page'}
          width={720}
          onClose={() => setOpen(false)}
          open={open}
          bodyStyle={{ paddingBottom: 80 }}
        >
          {drawerContent === 'AddUser' ? (
            <AddUser />
          ) : drawerContent === 'EditUser' ? (
            <EditUser />
          ) : (
            <ManageSeo />
          )}
        </Drawer>
      </div>
    </div>
  );
};

export default Page;
