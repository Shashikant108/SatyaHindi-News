import React, { useState } from "react";
import { Table, Button, Input, Dropdown, Menu, Space, Drawer, Select } from "antd";
import { SearchOutlined, PlusOutlined, EditOutlined, DeleteOutlined, EllipsisOutlined } from "@ant-design/icons";
import type { ColumnsType } from "antd/es/table";
import ReactQuill from "react-quill";
import { SiNginxproxymanager } from "react-icons/si";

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
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState<Category | null>(null);
  const [drawerTitle, setDrawerTitle] = useState<string>("");


  // State for input fields
  const [nameHindi, setNameHindi] = useState("");
  const [nameEnglish, setNameEnglish] = useState("");
  const [parentCategory, setParentCategory] = useState("");

  const handleEdit = (category: Category) => {
    setEditingCategory(category);
    setDrawerTitle("Edit Category"); // Set title for editing
    setNameHindi(category.name); // Assuming Hindi and English are the same for simplicity
    setNameEnglish(category.name);
    setParentCategory(category.parent);
    setIsDrawerOpen(true);
  };

  const handleSEO = (category: Category) => {
    setEditingCategory(category);
    setDrawerTitle("Manage SEO"); // Set title for SEO
    setNameHindi(category.name); // Assuming Hindi and English are the same for simplicity
    setNameEnglish(category.name);
    setParentCategory(category.parent);
    setIsDrawerOpen(true);
  };
  const handleAddNewCategory = () => {
    setEditingCategory(null); // No category is being edited
    setDrawerTitle("Add New Category"); // Set title
    setNameHindi(""); // Clear Hindi name
    setNameEnglish(""); // Clear English name
    setParentCategory(""); // Clear parent category
    setIsDrawerOpen(true); // Open the drawer
  };

  const handleDrawerClose = () => {
    setIsDrawerOpen(false);
    setEditingCategory(null);
    setDrawerTitle(""); // Reset the title when closing
  };


  const handleSave = () => {
    console.log({
      nameHindi,
      nameEnglish,
      parentCategory,
    });
    // Here, you can update the category data or make an API call
    setIsDrawerOpen(false);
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
          className={`px-2 py-[3px] rounded ${status === "Active" ? "bg-green-500 text-white" : "bg-red-600 text-white"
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
            <Menu.Item key="edit" icon={<EditOutlined />} onClick={() => handleEdit(record)}>
              Edit
            </Menu.Item>
            <Menu.Item key="seo" icon={<SiNginxproxymanager />} onClick={() => handleSEO(record)}>
              Manage SEO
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
          <Dropdown overlay={menu} trigger={["click"]} placement="bottomRight" >
            <Button type="text" className="bg-gray-200 " icon={<EllipsisOutlined rotate={90} />} />
          </Dropdown>
        );
      },
    },
  ];

  return (
    <div className="bg-gray-100">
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
          <button
            className="btn rounded-md px-4 py-2 text-white "
            onClick={() => handleAddNewCategory()}
          >
            <PlusOutlined /> Add New Category
          </button>
        </div>

        {/* Table */}
        <Table
          className="border rounded-md"
          columns={columns}
          dataSource={data.filter((item) => item.name.toLowerCase().includes(searchTerm))}
          pagination={{ pageSize: 1 }}
        />
      </div>


      {/* Drawer */}
      <Drawer
        placement="right"
        width={1050}
        onClose={handleDrawerClose}
        visible={isDrawerOpen}
      >
        <div>
          {/* Drawer Title and Tabs */}


          {drawerTitle === "Add New Category" ? (
            <button
              onClick={() => setDrawerTitle("Edit Category")}
              className={` py-2 rounded-md ${drawerTitle === "Add New Category" ? "mb-8 text-red-600 font-semibold " : ""}`}
            >
              Add New Category
            </button>
          ) : (<div className="flex items-center gap-5 mb-8 font-semibold text-gray-500">
            <button
              onClick={() => setDrawerTitle("Edit Category")}
              className={` py-2 rounded-md ${drawerTitle === "Edit Category" ? "text-red-600" : ""}`}
            >
              Edit Category
            </button>

            <button
              onClick={() => setDrawerTitle("Manage SEO")}
              className={` py-2 rounded-md ${drawerTitle === "Manage SEO" ? "text-red-600" : ""}`}
            >
              Manage SEO
            </button>

          </div>
          )
          }



          {/* Conditional Rendering Based on Active Section */}
          {drawerTitle === "Edit Category" || drawerTitle === "Manage SEO" || drawerTitle === "Add New Category" ? (
            <>
              <div className="flex w-full items-center gap-4">
                <div className="w-1/3">
                  <label className="block mb-2 font-semibold text-gray-700">
                    Category Name (In Hindi)
                  </label>
                  <Input
                    value={nameHindi}
                    onChange={(e) => setNameHindi(e.target.value)}
                    placeholder="Enter category name in Hindi"
                    className="mb-4 hover:border-red-600"
                  />
                </div>
                <div className="w-1/3">
                  <label className="block mb-2 font-semibold text-gray-700">
                    Category Name (In English)
                  </label>
                  <Input
                    value={nameEnglish}
                    onChange={(e) => setNameEnglish(e.target.value)}
                    placeholder="Enter category name in English"
                    className="mb-4 hover:border-red-600"
                  />
                </div>
                <div className="w-1/3">
                  <label className="block mb-2 font-semibold text-gray-700">
                    Parent Category
                  </label>
                  <Select
                    value={parentCategory}
                    onChange={(value) => setParentCategory(value)}
                    className="w-full mb-4 hover:border-red-600"
                    placeholder="Select Parent Category"
                  >
                    <Select.Option value="Lifestyle">Lifestyle</Select.Option>
                    <Select.Option value="Current Affairs">Current Affairs</Select.Option>
                  </Select>
                </div>
              </div>

              <div className="flex justify-between items-center gap-4 h-56">
                <div className="w-1/3 border flex items-center justify-center h-full">
                  <label
                    htmlFor="category-image"
                    className="cursor-pointer text-gray-500 hover:text-gray-800"
                  >
                    + Add Category Image
                  </label>
                  <input type="file" id="category-image" className="hidden" />
                </div>
                <div className="w-3/4 h-full">
                  <ReactQuill
                    theme="snow"
                    placeholder="Enter text ..."
                    className="h-[182px]"
                  />
                </div>
              </div>

              <button
                onClick={handleSave}
                className="btn mt-10 px-4 py-2 rounded-md"
              >
                Save Category
              </button>
            </>
          ) : null}
        </div>
      </Drawer>

    </div>
  );
}
