import React, { useState, useEffect } from "react";
import { Table, Input, Drawer, Popconfirm, Switch, message } from "antd";
import { SearchOutlined, EditOutlined, DeleteOutlined, PlusOutlined } from "@ant-design/icons";
import AddBlock from "./AddBlock";
import EditBlock from "./EditBlock";
import featuredFetch from "../../utils/featured-fetch";
import { ApiResult } from "../../utils/api-common";

interface BlockData {
  key: number;
  blockNameHindi: string;
  blockNameEnglish: string;
  lastModified: string;
  status: string;
}

const Index: React.FC = () => {
  const [searchText, setSearchText] = useState<string>("");
  const [data, setData] = useState<BlockData[]>([]);
  const [drawerOpen, setDrawerOpen] = useState<boolean>(false);
  const [drawerContent, setDrawerContent] = useState<"AddBlock" | "EditBlock" | "">("");
  const [selectedBlock, setSelectedBlock] = useState<BlockData | null>(null);
  console.log(selectedBlock)
  const [loading, setLoading] = useState<boolean>(false);

 
  useEffect(() => {
    fetchBlocks();
  }, []);

  const fetchBlocks = async () => {
    setLoading(true);
    try {
      const response = await featuredFetch<ApiResult<{data:BlockData[]}> | null>({
        input: 'block/list',
        init: {
          method: 'GET',
          headers: {
            source: 'web-admin',
            'Content-Type': 'application/json',
            Authorization: `Bearer ${localStorage.getItem('CMS_TOKEN')}`,
          },
        },
      });
      console.log("response",response)
      if (response && response.status === 1) {
        const formattedData = response.payload.data.map((block: any) => ({
          key: block.uniqueId,
          blockNameHindi: block.blockNameLng,
          blockNameEnglish: block.blockName,
          lastModified: new Date(block.updatedOn * 1000).toLocaleDateString(),
          status: block.status === 1 ? "Active" : "Inactive",
        }));

        setData(formattedData);
      } else {
        message.error("Failed to fetch data.");
      }
    } catch (error) {
      console.error("Error fetching blocks:", error);
      message.error("An error occurred while fetching data.");
    } finally {
      setLoading(false);
    }
  };

  const handleDrawerOpen = (content: "AddBlock" | "EditBlock", record?: BlockData) => {
    setDrawerContent(content);
    setSelectedBlock(record || null);
    setDrawerOpen(true);
  };

  const handleDelete = async (blockId: number) => {
    try {
      const response = await featuredFetch<ApiResult<{ message: string }>>({
        input: `block/delete/${blockId}`,
        init: {
          method: 'DELETE',
          headers: {
            source: 'web-admin',
            'Content-Type': 'application/json',
            Authorization: `Bearer ${localStorage.getItem('CMS_TOKEN')}`,
          },
        },
      });

      if (response?.status === 1) {
        fetchBlocks();
      } else {
        console.error('Failed to delete user:', response?.payload?.message);
      }
    } catch (error) {
      console.error('Error deleting user:', error);
    }
  };

  const filteredData = data.filter(
    (item) =>
      item.blockNameHindi.includes(searchText) ||
      item.blockNameEnglish.toLowerCase().includes(searchText.toLowerCase())
  );

  const columns = [
    {
      title: 'S.No.',
      dataIndex: 'key',
      key: 'key',
      render: (_: any, __: any, index: number) => index + 1,
    },
    {
      title: "Block Name",
      dataIndex: "blockNameHindi",
      key: "blockNameHindi",
      render: (text: string, record: BlockData) => (
        <div>
          <div className="font-semibold text-gray-800">{text}</div>
          <div className="text-sm text-gray-500">{record.blockNameEnglish}</div>
        </div>
      ),
    },
    { title: "Last Modified", dataIndex: "lastModified", key: "lastModified" },
    {
      title: "Status",
      dataIndex: "status",
      key: "status",
      render: (value: string) => (
        <Popconfirm
          title={`Are you sure you want to ${value === "Active" ? "deactivate" : "activate"} this block?`}
          okText="Yes"
          cancelText="No"
        >
          <Switch
            checked={value === "Active"}
            className="custom-switch"
          />
        </Popconfirm>
      ),
    },
    {
      title: "Action",
      key: "action",
      render: (_: any, record: BlockData) => (
        <div className="flex space-x-3">
          <EditOutlined className="text-xl text-gray-600 hover:text-blue-600 cursor-pointer" onClick={() => handleDrawerOpen("EditBlock", record)} />
          <DeleteOutlined className="text-xl text-red-500 hover:text-red-700 cursor-pointer" onClick={() => handleDelete(record.key)} />
        </div>
      ),
    },
  ];

  return (
    <div>
       <h2 className="text-xl font-semibold text-gray-700 mb-5">Blocks</h2>
   
    <div className="p-5 bg-white rounded-lg shadow-sm">
     

      <div className="flex space-x-3 justify-between mb-4">
        <Input
          placeholder="Search"
          prefix={<SearchOutlined />}
          className="w-80 border-gray-300 focus:border-blue-500 focus:ring focus:ring-blue-300"
          value={searchText}
          onChange={(e) => setSearchText(e.target.value)}
        />
        <button className="btn" onClick={() => handleDrawerOpen("AddBlock")}>
          <PlusOutlined /> Add New Block
        </button>
      </div>

      <Table columns={columns} dataSource={filteredData} loading={loading} pagination={{ pageSize: 10 }} 
      rowClassName={(_, index) => (index % 2 !== 0 ? "bg-gray-100" : "bg-white")}
      />

      <Drawer  width="83%" onClose={() => setDrawerOpen(false)} open={drawerOpen} maskClosable={false}>
        {drawerContent === "AddBlock" ? <AddBlock /> : <EditBlock />}
      </Drawer>
    </div>
    </div>
  );
};

export default Index;
