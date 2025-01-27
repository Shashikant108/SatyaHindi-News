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
  Dropdown,
  Menu,
  Divider,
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
  ReloadOutlined,
  EllipsisOutlined,
} from '@ant-design/icons';
import type { ColumnsType } from 'antd/es/table';
import AddUser from './AddContant';
import EditUser from './EditContant';

interface User {
  key: string;
  pages: string;
  pageslug: string;
  status: 'Active' | 'Inactive';
  pageNameHindi: string;
  pageNameEnglish: string;
  modified: string;
}

const Contant: React.FC = () => {
  const [searchTerm, setSearchTerm] = useState<string>('');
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
          <Switch checked={value === 'Active'} />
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
            <Menu.Item key="delete" icon={<DeleteOutlined />} danger>
              Delete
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
      {/* Header */}
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-lg font-bold">
          Page{' '}
          <span className="bg-purple-200 text-purple-600 px-2 py-1 rounded-full text-sm">
            123
          </span>
        </h1>
        {/* Actions */}
        <div className="flex items-center gap-2">
          <button className="p-2 bg-white rounded hover:bg-gray-200">
            <ReloadOutlined />
          </button>
        </div>
      </div>

      <div className="bg-white rounded-md">
        {/* Filters */}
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
            {/* <Dropdown overlay={menu} trigger={['click']}>
              <Button icon={<ExportOutlined />}>
                Export <DownOutlined />
              </Button>
            </Dropdown> */}
            <button
              className="h-10 btn px-4 py-2 rounded-md hover:border-red-600 font-semibold"
              onClick={() => handleDrawerOpen('AddUser')}
            >
              <PlusOutlined /> Add Page
            </button>
          </Space>
        </div>

        <Divider className="my-0" />

        {/* Table */}
        <Table
          columns={columns}
          dataSource={filteredData}
          pagination={{ pageSize: 2 }}
        />

        {/* Drawer */}
        <Drawer
          title={drawerContent === 'AddUser' ? 'Add Page' : 'Edit Page'}
          width={720}
          onClose={() => setOpen(false)}
          open={open}
          bodyStyle={{ paddingBottom: 80 }}
        >
          {drawerContent === 'AddUser' ? <AddUser /> : <EditUser data={editTagData} />}
        </Drawer>
      </div>
    </div>
  );
};

export default Contant;
