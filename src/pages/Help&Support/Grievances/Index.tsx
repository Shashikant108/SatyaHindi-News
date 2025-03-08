import React, { useState } from "react";
import { Table, Input, Space, Menu, Dropdown, Button, Drawer } from "antd";
import type { ColumnsType } from "antd/es/table";
import { SearchOutlined, ProfileOutlined, EllipsisOutlined } from "@ant-design/icons";
import { MdReportProblem } from "react-icons/md";
import Details from "./Details";

interface User {
  key: string;
  firstnamelng: string;
  lastnameLng: string;
  firstname: string;
  lastname: string;
  phone: string;
  userName: string;
  pincode: string;
  state: string;
  createdOn: string;
}

const Index: React.FC = () => {
  const [inputSearchText, setInputSearchText] = useState("");
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
//   const [datalist, setDatalist] = useState<User[]>([

const list=[
    {
      key: "1",
      firstnamelng: " जॉन ",
      lastnameLng: "डो",
      firstname: "John",
      lastname: "Doe",
      phone: "1234567890",
      userName: "johndoe@example.com",
      pincode: "841257",
      state: "Patna",
      createdOn: "2024-03-08",
    },
    {
      key: "2",
      firstnamelng: "अमित",
      lastnameLng: "कुमार",
      firstname: "Amit",
      lastname: "Kumar",
      phone: "9876543210",
      userName: "janesmith@example.com",
      pincode: "208752",
      state: "Delhi",
      createdOn: "2024-03-08",
    },
  ];

  const [drawerVisible, setDrawerVisible] = useState(false);
  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  console.log("selectedUser",selectedUser)

  const totalRecords = list.length;

  const handleSearch = () => {
    console.log("Searching for:", inputSearchText);
  };

  const handleDrawerOpen = (record: User) => {
    setSelectedUser(record);
    setDrawerVisible(true);
  };

  const handleDrawerClose = () => {
    setDrawerVisible(false);
    setSelectedUser(null);
  };

  const columns: ColumnsType<User> = [
    {
      title: "S. No",
      dataIndex: "serial",
      key: "serial",
      width: "7%",
      render: (_: any, __: User, index: number) => {
        return (page - 1) * pageSize + index + 1;
      },
    },
    {
      title: <span> Name</span>,
      key: "name",
      width: "300px",
      render: (_: any, record: User) => (
        <div className="flex flex-col">
          <span className="text-gray-500 font-semibold">
            {record.firstnamelng} {record.lastnameLng}
          </span>
          <span className="text-gray-500">{record.firstname} {record.lastname}</span>
        </div>
      ),
    },
    {
      title: <span>Phone</span>,
      dataIndex: "phone",
      key: "phone",
      width: "180px",
    },
    {
      title: <span>Email</span>,
      dataIndex: "userName",
      key: "userName",
      width: "230px",
    },
    {
      title: <span>Pin Code</span>,
      dataIndex: "pincode",
      key: "pincode",
    },
    {
      title: <span>State</span>,
      dataIndex: "state",
      key: "state",
    },
    {
      title: "Action",
      key: "action",
      width: 100,
      render: (_, record) => {
        // return(
        //     <button key="details" icon={<ProfileOutlined />} onClick={() => handleDrawerOpen(record)}> Details</button>
        //   );
        const menu = (
          <Menu>
            <Menu.Item key="details" icon={<ProfileOutlined />} onClick={() => handleDrawerOpen(record)}>
              Details
            </Menu.Item>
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
    <div className="bg-gray-100">
      <h1 className="text-lg font-bold mb-4 flex items-center">
        <MdReportProblem className="mr-1 text-[15px]" />Grievances
      </h1>
      <div className="bg-white p-5 rounded-md shadow-md">
        <div className="flex justify-between items-center mb-4">
          <Space>
            <Input
              placeholder="Search here"
              prefix={<SearchOutlined />}
              className="w-[300px] border-gray-300"
              value={inputSearchText}
              onChange={(e) => setInputSearchText(e.target.value)}
              onPressEnter={handleSearch}
              allowClear
            />
          </Space>
        </div>
        <Table
          columns={columns}
          dataSource={list}
          className="border rounded-md"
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
          rowClassName={(_, index) => (index % 2 !== 0 ? "bg-gray-100" : "bg-white")}
          bordered={false}
        />
      </div>

      <Drawer
        // title="User Details"
        placement="right"
        width={720}
        onClose={handleDrawerClose}
        open={drawerVisible}
      >
        {selectedUser ? <Details /> : <p>No details available</p>}
      </Drawer>
    </div>
  );
};

export default Index;
