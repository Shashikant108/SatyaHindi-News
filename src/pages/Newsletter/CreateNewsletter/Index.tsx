import  { useState, useEffect } from 'react';
import { Table, Button, Input, Dropdown, Menu, Popconfirm, Drawer } from 'antd';
import { SearchOutlined, EyeOutlined, EditOutlined, DeleteOutlined, EllipsisOutlined } from '@ant-design/icons';
import type { ColumnsType } from 'antd/es/table';
import AddNews from './AddNews';
import EditNews from './EditNews';
import ViewsNews from './ViewsNews';
import featuredFetch from '../../../utils/featured-fetch';
import { ApiResult } from '../../../utils/api-common';
import { useQueryState } from 'nuqs';

interface Newsletter {
  key: string;
  id: number;
  name: string;
  title: string;
  scheduledFor: string;
  sentOn: string;
}


const Index = () => {
  const [drawerContent, setDrawerContent] = useState('');
  const [editTagData, setEditTagData] = useState<Newsletter | null>(null);
  const [data, setData] = useState<Newsletter[]>([]);
  const [loading, setLoading] = useState(false);
  const [open, setOpen]=useState(false)
  const [searchText, setSearchText] = useQueryState("search", {
    history: "push",
    defaultValue: "",
  });
  const [page, setPage] = useQueryState("page", {
    history: "push",
    defaultValue: 1,
    parse: Number,
  });
  const [pageSize, setPageSize] = useQueryState("pageSize", {
    history: "push",
    defaultValue: 50,
    parse: Number,
  });
  const [totalRecords, setTotalRecords] = useState<number>(0);

  useEffect(() => {
    fetchNewsletters();
  }, [page,searchText ]);

  const fetchNewsletters = async () => {
    setLoading(true);
    try {
      const response = await featuredFetch<ApiResult<{ paginationInfo: any; data: Newsletter[] }> | null>({
        input: `newsletter/list?page=${page}&searchKey=${searchText}`,
        init: {
          method: 'GET',
          headers: {
            source: 'web-admin',
            'Content-Type': 'application/json',
            Authorization: `Bearer ${localStorage.getItem('CMS_TOKEN')}`,
          },
        },
      });

      if (response?.status === 1 && response.payload?.data) {
        const formattedData = response.payload.data.map((item: any, index: number) => ({
          key: String(index),
          id: item.uniqueId,
          name: item.newsletterName,
          title: item.subjectLine,
          scheduledFor: new Date(item.scheduledFor * 1000).toLocaleString(),
          sentOn: new Date(item.sentOn * 1000).toLocaleString(),
          newsletterData: {
            titles: item.newsletterData?.titles || [],
            storyids: item.newsletterData?.storyids || [],
          },
  
        }));
        setData(formattedData);
        setTotalRecords(response.payload.paginationInfo?.total || 0);
      }
    } catch (error) {
      console.error('Error fetching newsletters:', error);
    }
    setLoading(false);
  };

  const handleDrawerOpen = (type: 'AddNews' | 'EditNews' | 'ViewsNews', record: Newsletter | null = null) => {
    setDrawerContent(type);
    setEditTagData(record || null);
    setOpen(true)
  };



//   const handleDelete = (id: number) => {
//     console.log('Deleting item with id:', id);
    
//   };
const handleDelete = async (NewsId: number) => {
    try {
      const response = await featuredFetch<ApiResult<{ message: string }>>({
        input: `newsletter/delete/${NewsId}`,
        init: {
          method: "DELETE",
          headers: {
            source: "web-admin",
            "Content-Type": "application/json",
            Authorization: `Bearer ${localStorage.getItem("CMS_TOKEN")}`,
          },
        },
      });

      if (response?.status === 1) {
        fetchNewsletters();
      } else {
        console.error("Failed to delete News:", response?.payload?.message);
      }
    } catch (error) {
      console.error("Error deleting News:", error);
    }
  };

  const columns: ColumnsType<Newsletter> = [
    // {
    //     title: "S.No.",
    //     dataIndex: "key",
    //     key: "key",
    //     render: (_: any, __: any, index: number) => index + 1,
    //   },
    {
        title: "S. No",
        dataIndex: "serial",
        key: "serial",
        width: '6%',
        render: (_: any, __: Newsletter, index: number) => {
            return (page - 1) * pageSize + index + 1; 
        }},
    {
      title: 'Name',
      dataIndex: 'name',
      key: 'name',
      width: '50%',
      render: (text: string, record: Newsletter) => (
        <div>
          <div className="font-medium">{text}</div>
          <div className="text-gray-500 text-sm">{record.title}</div>
        </div>
      ),
    },
    {
      title: 'Scheduled For',
      dataIndex: 'scheduledFor',
      key: 'scheduledFor',
      width: '20%',
    },
    {
      title: 'Sent On',
      dataIndex: 'sentOn',
      key: 'sentOn',
      width: '20%',
    },
    {
      title: 'Action',
      key: 'action',
      width: 100,
      render: (_, record) => {
        const menu = (
          <Menu>
            <Menu.Item key="view" icon={<EyeOutlined />} onClick={() => handleDrawerOpen('ViewsNews', record)}>
              View
            </Menu.Item>
            <Menu.Item key="edit" icon={<EditOutlined />} onClick={() => handleDrawerOpen('EditNews', record)}>
              Edit
            </Menu.Item>
            <Menu.Item key="delete">
              <Popconfirm title="Are you sure you want to delete this newsletter?" onConfirm={() => handleDelete(record.id)} okText="Yes" cancelText="No">
                <div className="flex items-center text-red-500">
                  <DeleteOutlined className="mr-2" />
                  Delete
                </div>
              </Popconfirm>
            </Menu.Item>
          </Menu>
        );

        return (
          <Dropdown overlay={menu} trigger={['click']} placement="bottomLeft">
            <Button type="text" icon={<EllipsisOutlined rotate={90} />} className="bg-gray-100 hover:bg-gray-200" />
          </Dropdown>
        );
      },
    },
  ];

  return (
    <div>
      <h1 className="text-lg font-bold mb-4">Newsletter</h1>

      <div className="p-5 bg-white rounded-lg shadow-sm">
        <div className="flex justify-between items-center mb-6">
          <Input placeholder="Search" prefix={<SearchOutlined className="text-gray-400" />} className="w-64" onChange={(e)=>setSearchText(e.target.value)}/>
          
          <button className="btn" onClick={() => handleDrawerOpen('AddNews')}>
            Add Newsletter
          </button>
        </div>
        <Table
          columns={columns}
          dataSource={data}
          loading={loading}
          pagination={{
            current: page,
            pageSize: pageSize,
            total: totalRecords,
            showSizeChanger: true,
            pageSizeOptions: ["10", "20", "50", "100"],
            showTotal: (total, range) => `Showing ${range[0]}-${range[1]} of ${total} records`,

            onChange: (newPage, newSize) => {
              setPage(newPage);
              setPageSize(newSize);
            },
          }}
          rowClassName={(_, index) => (index % 2 === 0 ? 'bg-gray-50' : 'bg-white')}
        />
      </div>

      {/* Drawer Component */}
      <Drawer placement="right" width={720}  onClose={() => setOpen(false)}
          open={open}>
        {drawerContent === 'AddNews' && <AddNews Index={fetchNewsletters} setOpen={setOpen} />}
        {drawerContent === 'EditNews' && <EditNews Index={fetchNewsletters} setOpen={setOpen} editData={editTagData}/>}
        {drawerContent === 'ViewsNews' && <ViewsNews />}
      </Drawer>
    </div>
  );
};

export default Index;
