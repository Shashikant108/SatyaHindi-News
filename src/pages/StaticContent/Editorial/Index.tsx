import { useState } from "react";
import { Table, Button, Input, Dropdown, Menu, Popconfirm, Drawer } from "antd";
import {
  SearchOutlined,
  EditOutlined,
  DeleteOutlined,
  EllipsisOutlined,
  PlusOutlined,
} from "@ant-design/icons";
import type { ColumnsType } from "antd/es/table";
import AddEditorial from './AddEditorial';
import EditEditorial from "./EditEditorial";
import React from "react";

interface Newsletter {
  key: string;
  id: number;
  name: string;
  title: string;
  scheduledFor: string;
  sentOn: string;
}

const Board = () => {
  const [drawerContent, setDrawerContent] = useState<"AddNews" | "EditNews" | "">("");
  const [editTagData, setEditTagData] = useState<Newsletter | null>(null);
  const [data, setData] = useState<Newsletter[]>([
    {
      key: "1",
      id: 1,
      name: "पेज टाइटल 1",
      title: "Page Title",
      scheduledFor: "01/01/2023",
      sentOn: "01/01/2023",
    },
    {
      key: "2",
      id: 2,
      name: "शीर्षक 2",
      title: "Title 2",
      scheduledFor: "02/01/2023",
      sentOn: "02/01/2023",
    },
  ]);
  const [open, setOpen] = useState(false);
  const [pageSize, setPageSize] = useState(50);
  const [page, setPage] = useState(1);
  const [searchText, setSearchText] = useState("");
  console.log(searchText)
  const [inputSearchText, setInputSearchText] = useState("");
  const [totalRecords, setTotalRecords] = useState(data.length);

  const handleSearch = () => {
    setSearchText(inputSearchText);
    setPage(1);
  };

  const handleKeyPress = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") handleSearch();
  };

  const handleDrawerOpen = (type: "AddNews" | "EditNews", record: Newsletter | null = null) => {
    setDrawerContent(type);
    setEditTagData(record);
    setOpen(true);
  };

  const handleDelete = (NewsId: number) => {
    setData(data.filter((item) => item.id !== NewsId));
    setTotalRecords(totalRecords - 1);
  };


  const columns: ColumnsType<Newsletter> = [
    {
      title: "S. No",
      dataIndex: "serial",
      key: "serial",
      width: "8%",
      render: (_: any, __: Newsletter, index: number) => (page - 1) * pageSize + index + 1,
    },
    {
      title: "Title",
      dataIndex: "name",
      key: "name",
      width: "60%",
      render: (text: string, record: Newsletter) => (
        <div className="flex items-center gap-4">
          <div>
          <img
            src={
              // record.userImage ||
              "https://static.vecteezy.com/system/resources/thumbnails/000/439/863/small/Basic_Ui__28186_29.jpg"
            }
            alt="User Avatar"
            className="w-9 h-9 rounded-md"
            // crossOrigin="anonymous"
          />
          </div>
          <div>
          <div className="font-medium">{text}</div>
          <div className="text-gray-500 text-sm">{record.title}</div>
          </div>
        </div>
      ),
    },
    {
      title: "Action",
      key: "action",
      width: 100,
      render: (_, record) => {
        const menu = (
          <Menu>
            {/* {canEdit && ( */}
              <Menu.Item key="edit" icon={<EditOutlined />} onClick={() => handleDrawerOpen("EditNews", record)}>
                Edit
              </Menu.Item>
            {/* )} */}
            {/* {canDelete && ( */}
              <Menu.Item key="delete">
                <Popconfirm
                  title="Are you sure you want to delete this newsletter?"
                  onConfirm={() => handleDelete(record.id)}
                  okText="YES"
                  okButtonProps={{ danger: true }}
                  cancelText="No"
                >
                  <div className="flex items-center text-red-500">
                    <DeleteOutlined className="mr-2" />
                    Delete
                  </div>
                </Popconfirm>
              </Menu.Item>
            {/* )} */}
          </Menu>
        );

        return (
          <Dropdown overlay={menu} trigger={["click"]} placement="bottomLeft">
            <Button type="text" icon={<EllipsisOutlined rotate={90} />} className="bg-gray-100 hover:bg-gray-200" />
          </Dropdown>
        );
      },
    },
  ];

  return (
    <div>
      {/* {canView ? ( */}
        <>
          <h1 className="text-lg font-bold mb-4"> Editorial Board</h1>

          <div className="bg-gray-100 p-5 rounded-md shadow-md">
            <div className="flex justify-between items-center mb-6">
              <Input
                placeholder="Search here"
                prefix={<SearchOutlined />}
                className="w-[302px]"
                value={inputSearchText}
                onChange={(e) => {
                  setInputSearchText(e.target.value);
                  if (!e.target.value) {
                    setSearchText("");
                    setPage(1);
                  }
                }}
                onKeyPress={handleKeyPress}
                allowClear
              />

              <button type="button" className="btn" onClick={() => handleDrawerOpen("AddNews")} >
              <PlusOutlined /> Add
              </button>
            </div>

            <Table
              columns={columns}
              dataSource={data}
              pagination={{
                current: page,
                pageSize: pageSize,
                total: totalRecords,
                showSizeChanger: true,
                pageSizeOptions: ["10", "20", "50", "100"],
                showTotal: (total, range) => `Showing ${range[0]}-${range[1]} of ${total} records`,
                onChange: (newPage, newSize) => {
                  setPage(newPage);
                  setPageSize(newSize!);
                },
              }}
              rowClassName={(_, index) => (index % 2 === 0 ? "bg-gray-50" : "bg-white")}
              className="border rounded-md"
            />
          </div>

          {/* Drawer Component */}
          <Drawer placement="right" width={780} onClose={() => setOpen(false)} open={open}>
            {drawerContent === "AddNews" && <AddEditorial/>}
            {drawerContent === "EditNews" && editTagData && <EditEditorial/>}
          </Drawer>
        </>
      {/* ) : (
        <Permissiondenied />
      )} */}
    </div>
  );
};

export default Board;