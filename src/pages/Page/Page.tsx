import React, { useEffect, useState } from 'react';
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
import AddPage from './AddContant';
import EditPage from './EditContant';
import ManageSeo from './ManageSeo'; // Import ManageSeo component
import featuredFetch from '../../utils/featured-fetch';
import { ApiResult } from '../../utils/api-common';

interface Page {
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
  const [drawerContent, setDrawerContent] = useState<string>('');
  const [editTagData, setEditTagData] = useState<Page | null>(null);
  console.log("editTagData", editTagData)
  const [rolesList, setRoleslist] = useState<Page[]>([]); // State for roles data

  useEffect(() => {
    fetchPages();
  }, []);

  const fetchPages = async () => {
    try {
      const token = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VySUQiOjEwMDAwMDAsImlhdCI6MTczODMyMTg0MSwiZXhwIjoxNzQwOTEzODQxfQ.RC40J6g6zg0KEDWWcTYrwVoickip7T2n4zNJgbFNizY';

      const response = await featuredFetch<ApiResult<Page[]> | null>({
        input: 'page/list',
        init: {
          method: 'GET',
          headers: {
            source: 'web-admin',
            'Content-Type': 'application/json',
            Authorization: token ? `Bearer ${token}` : '',
          },
        },
      });

      if (response && response.status === 1) {
        const fetchedData:any = response.payload.map((item: any) => ({
          key: item.uniqueId,
          pages: item.pageName,
          pageslug: item.pageSlug,
          status: item.status === 1 ? 'Active' : 'Inactive',
          visibility: item.status=== 1 ? 'Visible': 'Hidden',
          pageNameHindi: item.pageNameLng,
          pageNameEnglish: item.pageName,
          description: item.description,
          redirectURL: item.redirectURL,
          modified: new Date(item.updatedOn * 1000).toLocaleDateString(),
        }));
        setRoleslist(fetchedData);
      } else {
        console.error('Failed to fetch pages or invalid status');
      }
    } catch (error) {
      console.error('Error fetching pages:', error);
    }
  };

  const handleDelete = async (userId: number) => {
    try {
      const token = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VySUQiOjEwMDAwMDAsImlhdCI6MTczODI0MzQ5OSwiZXhwIjoxNzQwODM1NDk5fQ.UIw_k_CoxNShKrUXIzdZH_EbcgqiK-Z1wmwqS2JtvjI';

      const response = await featuredFetch<ApiResult<{ message: string }>>({
        input: `page/delete/${userId}`,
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

  const handleDrawerOpen = (content: 'AddPage' | 'EditPage' | 'ManageSeo', record?: Page) => {
    setDrawerContent(content);
    setEditTagData(record || null);
    setOpen(true);
  };

  const columns: ColumnsType<Page> = [
    {
      title: 'S.No.',
      dataIndex: 'key',
      key: 'key',
      render: (_: any, __: any, index: number) => index + 1,
    },
    {
      title: 'Page Name',
      dataIndex: 'pageNameHindi',
      key: 'pageNameHindi',
      render: (_: string, record: Page) => (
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
          <Switch checked={value === 'Active'} className="custom-switch" />
        </Popconfirm>
      ),
    },
    {
      title: 'Action',
      key: 'action',
      render: ( record) => {
        const menu = (
          <Menu>
            <Menu.Item
              key="edit"
              icon={<EditOutlined />}
              onClick={() => handleDrawerOpen('EditPage', record)}
            >
              Edit
            </Menu.Item>
            <Tooltip title="Delete">
              <Popconfirm
                title="Are you sure you want to delete this page?"
                onConfirm={() => handleDelete(record.key)}
                okText="Yes"
                cancelText="No"
              >
                <Button type="link" icon={<DeleteOutlined />} style={{ color: '#FF4D4F' }}>
                  Delete
                </Button>
              </Popconfirm>
            </Tooltip>
            <Menu.Item key="seo" icon={<TagOutlined />} onClick={() => handleDrawerOpen('ManageSeo', record)}>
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


  return (
    <div className="bg-#F9F9FC">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-lg font-bold">
          Page{' '}
          <span className="bg-purple-200 text-purple-600 px-2 py-1 rounded-full text-sm">
            {rolesList.length}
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
              onClick={() => handleDrawerOpen('AddPage')}
            >
              <PlusOutlined /> Add Page
            </button>
          </Space>
        </div>

        <Divider className="my-0" />

        <Table columns={columns} dataSource={rolesList} pagination={{ pageSize: 5 }} className="px-4" />

        <Drawer
          title={drawerContent === 'AddPage' ? 'Add Page' : drawerContent === 'ManageSeo' ? 'Manage SEO' : 'Edit Page'}
          width={720}
          onClose={() => setOpen(false)}
          open={open}
          bodyStyle={{ paddingBottom: 80 }}
          maskClosable={false}
        >
          {drawerContent === 'AddPage' ? (
            <AddPage />
          ) : drawerContent === 'EditPage' ? (
            <EditPage Editdata={editTagData}/>
          ) : (
            <ManageSeo />
          )}
        </Drawer>
      </div>
    </div>
  );
};

export default Page;
