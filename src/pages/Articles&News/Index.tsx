import { useState } from "react";
import {
  Table,
  Button,
  Input,
  Space,
  DatePicker,
  Select,
  Dropdown,
  Menu,
} from "antd";
import {
  SearchOutlined,
  PlusOutlined,
  EllipsisOutlined,
  EditOutlined,
  DeleteOutlined,
} from "@ant-design/icons";
import type { ColumnsType } from "antd/es/table";
import { Link } from "react-router-dom";
import { SiNginxproxymanager } from "react-icons/si";


interface Article {
  key: string;
  title: string;
  category: string;
  author: string;
  status: string;
}

export default function ArticlesAndNews() {
  const [searchTerm, setSearchTerm] = useState<string>("");
  const [data, setData] = useState<Article[]>([
    {
      key: "1",
      title: "Will there be a lockdown in Maharashtra?",
      category: "Health",
      author: "Somdatt Sharma",
      status: "Published",
    },
    {
      key: "2",
      title: "BJP doesn't want to upset Brahmins in Uttar Pradesh BJP doesn't want to upset Brahmins in Uttar PradeshBJP doesn't want to upset Brahmins in Uttar Pradesh",
      category: "Politics",
      author: "Yusuf Kirmani",
      status: "Draft",
    },
  ]);

  
  const handleDelete = (key: string) => {
    setData(data.filter((item) => item.key !== key));
  };

  // const handleEdit = (title: string) => {
  //   alert(`Editing: ${title}`);
  // };

  const columns: ColumnsType<Article> = [
    {
      title: "#",
      dataIndex: "key",
      key: "key",
      width: 50,
    },
    {
      title: "Title",
      dataIndex: "title",
      key: "title",
      width: 300,
      render: (text, record) => (
        <div className="flex flex-col">
          <strong>{text}</strong>
          <span className="text-gray-500">
            Category: {record.category} | Author: {record.author}
          </span>
        </div>
      ),
    },
    { 
      title: "Status",
      dataIndex: "status",
      key: "status",
      width: 150,
      render: (status) => (
        <span
          className={`px-3 py-1 rounded ${status === "Published"
            ? "bg-blue-100 text-blue-600"
            : "bg-gray-100 text-gray-600"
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
            >
              <Link to={"/editorial/articles-news/edit-post"}>
                Edit
              </Link>
            </Menu.Item>
            <Menu.Item key="seo" icon={<SiNginxproxymanager />} >
            <Link to={"/editorial/articles-news/seo"}>

              Manage SEO
            </Link>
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
          <Dropdown overlay={menu} trigger={['click']} placement="bottomLeft">
            <Button
              type="text"
              icon={<EllipsisOutlined rotate={90} />} // Vertical three dots
              className="bg-gray-100 hover:bg-gray-200"
            />
          </Dropdown>
        );
      },
    },
  ];

  const categories = ["Health", "Politics"];
  const authors = ["Somdatt Sharma", "Yusuf Kirmani"];
  const statuses = ["Published", "Draft"];

  return (
    <div className="bg-gray-100 ">
      <h1 className="text-lg font-bold mb-4">News & Articles</h1>

      <div className="bg-white p-5 rounded-md shadow-md">
        {/* Search and Add Button */}
        <div className="flex justify-between items-center mb-4">
          <Input
            placeholder="Search here"
            className="w-full lg:w-1/4 rounded-md   "
            prefix={<SearchOutlined />}
            onChange={(e) => setSearchTerm(e.target.value.toLowerCase())}
            allowClear
          />


          <Link to={"/editorial/articles-news/add-new-post"}>
            <button className="btn ">
              <PlusOutlined /> Add
            </button>
          </Link>

        </div>

        {/* Filters */}
        <div className="flex justify-between items-center mb-4">
          <Space>
            <Select
              placeholder="All Categories"
              style={{ width: 200 }}
              allowClear
              className=""
            >
              {categories.map((category) => (
                <Select.Option key={category} value={category.toLowerCase()}>
                  {category}
                </Select.Option>
              ))}
            </Select>
            <Select
              placeholder="Choose Author"
              style={{ width: 200 }}
              allowClear
            >
              {authors.map((author) => (
                <Select.Option key={author} value={author.toLowerCase()}>
                  {author}
                </Select.Option>
              ))}
            </Select>
            <Select
              placeholder="All Status"
              style={{ width: 200 }}
              allowClear
            >
              {statuses.map((status) => (
                <Select.Option key={status} value={status.toLowerCase()}>
                  {status}
                </Select.Option>
              ))}
            </Select>
          </Space>
          <Space>
            <DatePicker.RangePicker className="hover:border-red-600" />
          </Space>
        </div>

        {/* Table */}
        <Table
          className="border rounded-md"
          columns={columns}
          dataSource={data.filter((item) =>
            item.title.toLowerCase().includes(searchTerm)
          )}
          pagination={{ pageSize: 1 }}
          scroll={{ x: true }} // Enables horizontal scrolling if content overflows
        />
      </div>
    </div>
  );
}
