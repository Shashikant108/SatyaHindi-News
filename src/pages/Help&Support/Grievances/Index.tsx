import React, { useEffect, useState } from "react";
import {
  Table,
  Input,
  Space,
  Menu,
  Dropdown,
  Button,
  Drawer,
  message,
} from "antd";
import type { ColumnsType } from "antd/es/table";
import {
  SearchOutlined,
  ProfileOutlined,
  EllipsisOutlined,
} from "@ant-design/icons";
import { MdReportProblem } from "react-icons/md";
import Details from "./Details";
import featuredFetch from "../../../utils/featured-fetch";
import { ApiResult } from "../../../utils/api-common";
import { parseAsInteger, parseAsString, useQueryState } from "nuqs";
import { createQueryString, usePermissions } from "../../../utils/helpers";
import Permissiondenied from "../../notFound/Permissiondenied";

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
  const [pageSize, setPageSize] = useQueryState(
    "pageSize",
    parseAsInteger.withDefault(50)
  );
  const [page, setPage] = useQueryState("page", parseAsInteger.withDefault(1));
  const [searchText, setSearchText] = useQueryState(
    "search",
    parseAsString.withDefault("")
  );
  const [inputSearchText, setInputSearchText] = useState("");
  const [datalist, setDataList] = useState();
  const [totalRecords, setTotalRecords] = useState<number>(0);
  const { checkPermission } = usePermissions();

  useEffect(() => {
    setInputSearchText(searchText);
  }, [searchText]);

  // Handle search
  const handleSearch = () => {
    setSearchText(inputSearchText);
    setPage(1);
  };

  // Handle Enter key press for search
  const handleKeyPress = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") {
      handleSearch();
    }
  };

  useEffect(() => {
    fetchData();
  }, [page, pageSize, searchText]);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    const query = createQueryString({
      page,
      recPerPage: pageSize,
      q: searchText,
    });
    try {
      const response: any = await featuredFetch<ApiResult<any>>({
        input: `support/grievance/list?${query}`,
        init: {
          method: "GET",
          headers: {
            source: "web-admin",
            "Content-Type": "application/json",
            Authorization: `Bearer ${localStorage.getItem("CMS_TOKEN")}`,
          },
        },
      });

      console.log("res", response);

      if (response.status === 1) {
        const data = response.payload.data.map((list:any) => ({
          id: list.ID,
          firstnamelng: list.firstName,
          lastnameLng: list.lastName,
          phone: list.phone,
          userName: list.email,
          pincode: list.pincode,
          state: list.state,
          createdOn: list.createdOn,
        }));

        setDataList(data);
        setTotalRecords(response.payload.paginationInfo?.total || 0);
      } else {
        message.error(response?.message);
      }
    } 
    catch (error: any) {
      message.error(error);
    }
  };

  const [drawerVisible, setDrawerVisible] = useState(false);
  const [selectedUser, setSelectedUser] = useState<User | null>(null);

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
      width: "270px",
      render: (_: any, record: User) => (
        <div className="flex flex-col">
          <span className="text-gray-500 font-semibold">
            {record.firstnamelng} {record.lastnameLng}
          </span>
          <span className="text-gray-500">
            {record.firstname} {record.lastname}
          </span>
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
      width: "130px",
    },
    {
      title: <span>State</span>,
      dataIndex: "state",
      key: "state",
      width: "280px",
      align: "center"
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
            <Menu.Item
              key="details"
              icon={<ProfileOutlined />}
              onClick={() => handleDrawerOpen(record)}
            >
              Details
            </Menu.Item>
          </Menu>
        );
        return (
          <Dropdown overlay={menu} trigger={["click"]} placement="bottomLeft">
            <Button
              type="text"
              icon={<EllipsisOutlined rotate={90} />}
              className="bg-gray-100 hover:bg-gray-200"
            />
          </Dropdown>
        );
      },
    },
  ];

  return (
    <>
      {checkPermission("grievances", "aView") ? (
    <div className="bg-gray-100">
      <h1 className="text-lg font-bold mb-4 flex items-center">
        <MdReportProblem className="mr-1 text-[15px]" />
        Grievances
      </h1>
      <div className="bg-white p-5 rounded-md shadow-md">
        <div className="flex justify-between items-center mb-4">
          <Space>
            <Input
              placeholder="Search here"
              prefix={<SearchOutlined />}
              className="w-[302px]"
              value={inputSearchText}
              onChange={(e) => {
                setInputSearchText(e.target.value);
                if (e.target.value === "") {
                  setSearchText("");
                  setPage(1);
                }
              }}
              onKeyPress={handleKeyPress}
              onPressEnter={handleSearch}
              allowClear
            />
          </Space>
        </div>
        <Table
          columns={columns}
          dataSource={datalist}
          pagination={{
            current: page,
            pageSize: pageSize,
            total: totalRecords,
            showSizeChanger: true,
            pageSizeOptions: ["10", "20", "50", "100"],
            showTotal: (total, range) =>
              `Showing ${range[0]}-${range[1]} of ${total} records`,

            onChange: (newPage, newSize) => {
              setPage(newPage);
              setPageSize(newSize);
            },
          }}
          rowClassName={(_, index) =>
            index % 2 === 0 ? "bg-gray-50" : "bg-white"
          }
          className="border rounded-md "
        />
      </div>

      <Drawer
        // title="User Details"
        placement="right"
        width={720}
        onClose={handleDrawerClose}
        open={drawerVisible}
      >
        {selectedUser ? (
          <Details selectedUser={selectedUser} />
        ) : (
          <p>No details available</p>
        )}
      </Drawer>
    </div>
          ) : (
            // <p>You do not have permission to view this page.</p>
            <div className="h-full flex justify-center items-center">
              <Permissiondenied />
            </div>
          )}
        </>
  );
};

export default Index;
