import React, { useState } from "react";
import { Table, Button, Input, Dropdown, Menu, Space } from "antd";
import { SearchOutlined, PlusOutlined, EditOutlined, DeleteOutlined, EllipsisOutlined } from "@ant-design/icons";
import type { ColumnsType } from "antd/es/table";
import { Link } from "react-router-dom";

interface Category {
  key: string;
  name: string;
  parent: string;
  lastModifiedOn: string;
  newsItem: string;
  status: string;
}

export default function ViewCategory() {
  const [searchTerm, setSearchTerm] = useState<string>("");
  const [data, setData] = useState<Category[]>([
    {
      key: "1",
      name: "Health",
      parent: "Lifestyle",
      lastModifiedOn: "2025-01-10",
      newsItem: "20",
      status: "Active",
    },
    {
      key: "2",
      name: "Politics",
      parent: "Current Affairs",
      lastModifiedOn: "2025-01-15",
      newsItem: "35",
      status: "Inactive",
    },
  ]);

  const handleDelete = (key: string) => {
    setData(data.filter((item) => item.key !== key));
  };

  const handleEdit = (name: string) => {
    alert(`Editing: ${name}`);
  };

  const columns: ColumnsType<Category> = [
    {
      title: "#",
      dataIndex: "key",
      key: "key",
      width: 50,
    },
    {
      title: "Name",
      dataIndex: "name",
      key: "name",
      width: 200,
    },
    {
      title: "Parent",
      dataIndex: "parent",
      key: "parent",
      width: 200,
    },
    {
      title: "Last Modified On",
      dataIndex: "lastModifiedOn",
      key: "lastModifiedOn",
      width: 150,
    },
    {
      title: "News Item",
      dataIndex: "newsItem",
      key: "newsItem",
      width: 100,
      render: (newsItem) => <span>{newsItem} Items</span>,
    },
    {
      title: "Status",
      dataIndex: "status",
      key: "status",
      width: 100,
      render: (status) => (
        <span
          className={`px-2 py-[3px] rounded ${
            status === "Active"
              ? "bg-green-500  text-white"
              : "bg-red-600 text-white"
          }`}
        >
          {status}
        </span>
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
              onClick={() => handleEdit(record.name)}
            >
              Edit
            </Menu.Item>
            <Menu.Item
              key="delete"
              icon={<DeleteOutlined />}
              danger
              onClick={() => handleDelete(record.key)}
            >
              Delete
            </Menu.Item>
          </Menu>
        );

        return (
          <Dropdown overlay={menu} trigger={["click"]} placement="bottomLeft">
            <Button
              type="text"
              icon={<EllipsisOutlined rotate={90} />}
              className="bg-gray-100 hover:bg-gray-200 "
            />
          </Dropdown>
        );
      },
    },
  ];

  return (
    <div className="bg-gray-100 ">
      <h1 className="text-lg font-bold mb-4">Categories</h1>
      <div className="bg-white p-5 rounded-md shadow-md">
        {/* Search and Add Button */}
        <div className="flex justify-between items-center mb-4">
          <Input
            placeholder="Search Categories"
            className="w-full lg:w-1/4 rounded-md"
            prefix={<SearchOutlined />}
            onChange={(e) => setSearchTerm(e.target.value.toLowerCase())}
          />
          <Link to="/articles&news/add-new-post">
            <Button
              type="primary"
              icon={<PlusOutlined />}
              className="bg-red-600 hover:bg-red-700 text-white rounded-md"
            >
              Add New Category
            </Button>
          </Link>
        </div>

        {/* Table */}
        <Table
          className="border rounded-md"
          columns={columns}
          dataSource={data.filter((item) =>
            item.name.toLowerCase().includes(searchTerm)
          )}
          pagination={{ pageSize: 2 }}
        />
      </div>
    </div>
  );
}
