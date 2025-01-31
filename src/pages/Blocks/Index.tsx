import React, { useState } from "react";
import { Table, Input, Drawer, Popconfirm, Switch } from "antd";
import { SearchOutlined, EditOutlined, DeleteOutlined, PlusOutlined } from "@ant-design/icons";
import AddBlock from "./AddBlock";
import EditBlock from "./EditBlock";

interface BlockData {
  key: number;
  blockNameHindi: string;
  blockNameEnglish: string;
  lastModified: string;
  status: string;
}

const initialData: BlockData[] = [
  { key: 1, blockNameHindi: "भारत विभाजन की कहानी", blockNameEnglish: "Partition of India", lastModified: "15 Aug, 2021", status: "1" },
  { key: 2, blockNameHindi: "पेगासस का मुद्दा", blockNameEnglish: "Pegasus Issue", lastModified: "14 Aug, 2021", status: "0" },
  { key: 3, blockNameHindi: "टीआरपी का दुश्चक्र", blockNameEnglish: "TRP Ka Dushchakra", lastModified: "01 Nov, 2020", status: "Active" },
  { key: 4, blockNameHindi: "किसान आंदोलन", blockNameEnglish: "Farmers Protest", lastModified: "30 Jul, 2021", status: "1" },
  { key: 5, blockNameHindi: "बिहार", blockNameEnglish: "Bihar", lastModified: "08 Oct, 2020", status: "Active" },
  { key: 6, blockNameHindi: "उत्तर प्रदेश", blockNameEnglish: "Uttar Pradesh", lastModified: "08 Oct, 2020", status: "Active" },
  { key: 7, blockNameHindi: "बिहार चुनाव", blockNameEnglish: "Bihar Election", lastModified: "08 Oct, 2020", status: "Active" },
];

const Index: React.FC = () => {
  const [searchText, setSearchText] = useState<string>("");
  const [data, setData] = useState<BlockData[]>(initialData);
  const [drawerOpen, setDrawerOpen] = useState<boolean>(false);
  const [drawerContent, setDrawerContent] = useState<"AddBlock" | "EditBlock" | "">("");
  const [selectedBlock, setSelectedBlock] = useState<BlockData | null>(null);
 

  console.log("selectedBlock", selectedBlock);
  const handleDrawerOpen = (content: "AddBlock" | "EditBlock", record?: BlockData) => {
    setDrawerContent(content);
    setSelectedBlock(record || null);
    setDrawerOpen(true);
  };

  const handleDelete = (key: number) => {
    setData(data.filter((item) => item.key !== key));
  };

  const filteredData = data.filter(
    (item) =>
      item.blockNameHindi.includes(searchText) ||
      item.blockNameEnglish.toLowerCase().includes(searchText.toLowerCase())
  );

  const columns = [
    { title: "#", dataIndex: "key", key: "key" },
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
              checked={value === '1'}
              className="custom-switch"  // Custom class for styling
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
    <div className="p-5 bg-white rounded-lg shadow-md">
        <h2 className="text-xl font-semibold text-gray-700">Blocks</h2>
      {/* <div className="flex justify-between items-center mb-4"> */}
        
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
        
        {/* </div> */}
      </div>
      <Table columns={columns} dataSource={filteredData} pagination={{ pageSize: 4 }} />
      
      <Drawer title={drawerContent === "AddBlock" ? "Add Block" : "Edit Block"} width="83%" onClose={() => setDrawerOpen(false)} open={drawerOpen} maskClosable={false}>
        {drawerContent === "AddBlock" ? <AddBlock /> :  <EditBlock />}
      </Drawer>
    </div>
  );
};

export default Index;