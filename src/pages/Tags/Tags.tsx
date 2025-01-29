import  { useState } from "react";
import { Table, Button, Input, Dropdown, Menu, Modal } from "antd";
import { SearchOutlined, EditOutlined, DeleteOutlined, EllipsisOutlined } from "@ant-design/icons";
import type { ColumnsType } from "antd/es/table";

interface Category {
  key: string;
  tags: string;
  count: string;
}

export default function Tags() {
  const [searchTerm, setSearchTerm] = useState<string>("");
  const [data, setData] = useState<Category[]>([
    {
      key: "1",
      tags: "Health",
      count: "20",
    },
    {
      key: "2",
      tags: "Politics",
      count: "35",
    },
  ]);
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [editingCategory, setEditingCategory] = useState<Category | null>(null);

  const handleEdit = (category: Category) => {
    setEditingCategory(category);
    setIsModalVisible(true);
  };

  const handleModalClose = () => {
    setIsModalVisible(false);
    setEditingCategory(null);
  };

  const handleSave = () => {
    console.log("Saving Category:", editingCategory);
    setIsModalVisible(false);
  };

  const columns: ColumnsType<Category> = [
    {
      title: "#",
      dataIndex: "key",
      key: "key",
      width: 50,
    },
    {
      title: "Tags",
      dataIndex: "tags",
      key: "tags",
      width: 200,
    },
    {
      title: "Count",
      dataIndex: "count",
      key: "count",
      width: 100,
      render: (newsItem) => <span>{newsItem} Items</span>,
    },
    {
      title: "Action",
      key: "action",
      width: 100,
      render: (_, record) => {
        const menu = (
          <Menu>
            <Menu.Item key="edit" icon={<EditOutlined />} onClick={() => handleEdit(record)}>
              Edit
            </Menu.Item>
            <Menu.Item
              key="delete"
              icon={<DeleteOutlined />}
              danger
              onClick={() => setData(data.filter((item) => item.key !== record.key))}
            >
              Delete
            </Menu.Item>
          </Menu>
        );

        return (
          <Dropdown overlay={menu} trigger={["click"]} placement="bottomRight">
            <Button type="text" className="bg-gray-200" icon={<EllipsisOutlined rotate={90} />} />
          </Dropdown>
        );
      },
    },
  ];

  return (
    <div className="bg-gray-100">
      <h1 className="text-lg font-bold mb-4">Tags</h1>
      <div className="bg-white p-5 rounded-md shadow-md">
        {/* Search Bar */}
        <div className="flex justify-between items-center mb-4">
          <Input
            placeholder="Search here"
            className="w-full lg:w-1/4 rounded-md"
            prefix={<SearchOutlined />}
            onChange={(e) => setSearchTerm(e.target.value.toLowerCase())}
          />
        </div>

        {/* Table */}
        <Table
          className="border rounded-md  "
          columns={columns}
          dataSource={data.filter((item) => item.tags.toLowerCase().includes(searchTerm))}
          pagination={{ pageSize: 1 }}
          rowClassName={(_, index) => (index % 2 !== 0 ? "bg-gray-100" : "bg-white")} // Alternate row colors
        />

      </div>

      {/* Modal */}
      <Modal
        title="Edit Tag"
        visible={isModalVisible}
        onCancel={handleModalClose}
        footer={null}
        maskClosable={false} // Prevent modal close on outside click
      >
        <div className="mb-4">
          <label className="block mb-2 font-semibold text-gray-700">Tag Name</label>
          <Input
            value={editingCategory?.tags || ""}
            onChange={(e) =>
              setEditingCategory((prev) => (prev ? { ...prev, name: e.target.value } : null))
            }
            placeholder="Enter tag name"
            className="hover:border-red-500"
          />
        </div>

        <div className="flex justify-end gap-4">
          <button className="btn2" onClick={handleModalClose}>
            Cancel
          </button>
          <button className="btn " onClick={handleSave}>
            Update
          </button>
        </div>
      </Modal>

    </div>
  );
}
