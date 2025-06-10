import React, { useEffect, useState } from "react";
import featuredFetch from "../../../utils/featured-fetch";
import {
  Table,
  Button,
  Input,
  Space,
  Switch,
  Popconfirm,
  Drawer,
  Dropdown,
  Menu,
  message,
} from "antd";
import {
  SearchOutlined,
  PlusOutlined,
  EditOutlined,
  DeleteOutlined,
  EllipsisOutlined,
  UsergroupAddOutlined,
  LogoutOutlined,
} from "@ant-design/icons";
import type { ColumnsType } from "antd/es/table";
import AddUser from "./AddUser";
import EditUser from "./EditUser";
import { parseAsInteger, parseAsString, useQueryState } from "nuqs";
import { createQueryString, usePermissions } from "../../../utils/helpers";
import Permissiondenied from "../../notFound/Permissiondenied";
import { UserImageWithFallback } from "../../../components/ImageWithFallback";


interface ApiResult<T> {
  status: number;
  payload: T;
}

interface User {
  key: string;
  name: string;
  firstName: string;
  firstNameLng: string;
  lastName: string;
  lastNameLng: string;
  fullName: string;
  role: string;
  phone: string;
  email: string;
  location: string;
  createdOn: number;
  createdAt: string;
  lastActivity: string;
  userId: number;
  userImage: string;
  userName: string;
  userStatus: number;
  loginStatus: string;
  roles: [];
}

const Index: React.FC = () => {
  const [open, setOpen] = useState(false);
  const [drawerContent, setDrawerContent] = useState("");
  const [editTagData, setEditTagData] = useState<User | null>(null);
  const [datalist, setDatalist] = useState<User[]>([]);
  const [totalRecords, setTotalRecords] = useState(0);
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
  const { checkPermission } = usePermissions();

  // Initialize inputSearchText with searchText value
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
    fetchUsers();
  }, [searchText, page, pageSize]);

  const fetchUsers = async () => {
    const query = createQueryString({
      page: page,
      recPerPage: pageSize,
      searchKey: searchText,
    });

    try {
      const response = await featuredFetch<ApiResult<{
        paginationInfo: any;
        data: User[];
      }> | null>({
        input: `user/list?${query}`,
        init: {
          method: "GET",
          headers: {
            source: "web-admin",
            "Content-Type": "application/json",
            Authorization: `Bearer ${localStorage.getItem("CMS_TOKEN")}`,
          },
        },
      });

      if (response && response.status === 1) {
        const userList: any = response.payload.data.map((user: User) => ({
          // key: user.id || '',
          userId: user.userId,
          name: `${user.firstName} ${user.lastName}` || "",
          fullName: `${user.firstNameLng} ${user.lastNameLng}` || "",
          role: user.role || "",
          phone: user.phone || "",
          email: user.email || "",
          location: user.location || "",
          createdOn: formatDate(user.createdOn),
          lastActivity: user.lastActivity || "",
          loginStatus: user.loginStatus,
          userImage: user.userImage,
          userName: user.userName || "",
          userStatus: user.userStatus,
          roleIds: user.roles ? user.roles.map((role: any) => role.roleId) : [],
          roleNames: user.roles
            ? user.roles.map((role: any) => role.roleName)
            : [],
        }));

        setDatalist(userList);
        const total = response.payload.paginationInfo?.total;
        if (total !== undefined) {
          setTotalRecords(total);
        } else {
          message.error(
            "Error: `paginationInfo.total` is missing in API response"
          );
        }
      } else {
        message.error(response.message);
      }
    } catch (error: any) {
      error
        ?.split(",")
        .map((e: string) => e.trim())
        .forEach((err: string) => message.error(err, 2));
    }
  };

  const formatDate = (timestamp: number | null): string => {
    if (!timestamp) return "N/A";
    const date = new Date(timestamp * 1000);
    const day = String(date.getDate()).padStart(2, "0");
    const month = String(date.getMonth() + 1).padStart(2, "0"); // Month starts from 0
    const year = date.getFullYear();
    return `${day}/${month}/${year}`;
  };
  const handleDelete = async (userId: number) => {
    try {
      const response = await featuredFetch<ApiResult<{ message: string }>>({
        input: `user/delete/${userId}`,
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
        fetchUsers();
      } else {
        message.error(response?.payload?.message);
      }
    } catch (error: any) {
      error
        ?.split(",")
        .map((e: string) => e.trim())
        .forEach((err: string) => message.error(err, 2));
    }
  };

  const PinnedToggleStatus = async (userId: number, currentStatus: number) => {
    try {
      // Optimistically update UI
      setDatalist((prev) =>
        prev.map((user) =>
          user.userId === userId
            ? { ...user, userStatus: currentStatus === 1 ? 0 : 1 }
            : user
        )
      );

      const response = await featuredFetch<ApiResult<{ message: string }>>({
        input: `/user/status/${userId}`,
        init: {
          method: "PUT",
          headers: {
            source: "web-admin",
            "Content-Type": "application/json",
            Authorization: `Bearer ${localStorage.getItem("CMS_TOKEN")}`,
          },
          body: JSON.stringify({
            status: currentStatus === 1 ? 0 : 1,
          }),
        },
      });

      if (response?.status === 1) {
        message.success("User status updated successfully.");
      } else {
        message.error(response?.payload?.message);
        // Revert local state on failure
        setDatalist((prev) =>
          prev.map((user) =>
            user.userId === userId
              ? { ...user, userStatus: currentStatus }
              : user
          )
        );
      }
    } catch (error: any) {
      message.error("Failed to update user status", 2);

      // Revert local state on error
      setDatalist((prev) =>
        prev.map((user) =>
          user.userId === userId ? { ...user, userStatus: currentStatus } : user
        )
      );
    }
  };

  const handleDrawerOpen = (content: "AddUser" | "EditUser", record?: User) => {
    setDrawerContent(content);
    setEditTagData(record || null);
    setOpen(true);
  };



  const handleForceLogout = async (userEmail: any) => {
    try {
      const response = await featuredFetch({
        input: "/auth/force/logout",
        init: {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            source: "web-admin",
            Authorization: `Bearer ${localStorage.getItem("CMS_TOKEN")}`,
          },
          body: JSON.stringify({
            email: userEmail,
          }),
        },
      })

      if (response && response.status === 1) {
        message.success(response?.message || "user logout successfully");
        fetchUsers();

      } else {
        message.error(response?.message || "Failed to logout");
      }
    } catch (error: any) {
      message.error(error || "Failed to logout");
    }
  };



  // Action Permission
  const canEdit = checkPermission("users", "aEdit");
  const canDelete = checkPermission("users", "aDelete");
  const hasPermission = canEdit || canDelete;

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
      title: <span className="font-semibold text-grey-500"> Name</span>,
      dataIndex: "name",
      key: "name",
      width: "20%",
      render: (text, record) => (
        <div className="flex items-center gap-4">
          <UserImageWithFallback src={record.userImage} alt={'user'} />
          <div className="flex flex-col">
            <span className="text-gray-500 font-semibold">
              {record.fullName}
            </span>
            <span className="text-gray-500">{text}</span>
          </div>
        </div>
      ),
    },
    {
      title: <span className="font-semibold text-grey-500">Phone</span>,
      dataIndex: "phone",
      key: "phone",
      width: "10%",
    },
    {
      title: <span className="font-semibold text-grey-500">Email</span>,
      dataIndex: "userName",
      key: "userName",
      width: "8%",
    },

    // {
    //   title: <span className="font-semibold text-grey-500">Created</span>,
    //   dataIndex: "createdOn",
    //   key: "createdOn",
    //   width: "10%",
    // },

    {
      title: <span className="font-semibold text-grey-500">Account Status</span>,
      dataIndex: "userStatus",
      key: "userStatus",
      width: "12%",
      align: "center",

      render: (value: number, record) => (
        <Popconfirm
          title={`Are you sure you want to ${value === 1 ? "deactivate" : "activate"
            } this user?`}
          okText="YES"
          okButtonProps={{ danger: true }}
          cancelText="No"
          onConfirm={() => PinnedToggleStatus(record.userId, value)}
        >
          <Switch checked={value === 1} />
        </Popconfirm>
      ),
    },

    {
      title: <span className="font-semibold text-grey-500">Login Status</span>,
      dataIndex: "loginStatus ",
      key: "loginStatus ",
      width: "12%",
      align: "center",
      render: (_, record) => (
        <span
          className={`px-2 py-1 rounded-full text-white text-xs font-semibold ${record.loginStatus == "Active" ? 'bg-green-500' : 'bg-red-500'
            }`}
        >
          {record.loginStatus == "Active" ? 'Active' : 'Inactive'}
        </span>
      ),
    }


  ];

  if (hasPermission) {
    columns.push(
      {
        title: "Action",
        key: "action",
        width: "10%",
        render: (_, record) => {
          const menu = (
            // <Menu>
            //   {canEdit && (
            //     <Menu.Item
            //       key="edit"
            //       icon={<EditOutlined />}
            //       onClick={() => handleDrawerOpen("EditUser", record)}
            //     >
            //       Edit
            //     </Menu.Item>
            //   )}
            //   {canDelete && (
            //     <Popconfirm
            //       title="Are you sure you want to delete this user?"
            //       onConfirm={() => handleDelete(record.userId)}
            //       okText="YES"
            //       okButtonProps={{ danger: true }}
            //       cancelText="No"
            //     >
            //       <Menu.Item
            //         key="delete"
            //         icon={<DeleteOutlined />}
            //         style={{ color: "#FF4D4F" }}
            //       >
            //         Delete
            //       </Menu.Item>
            //     </Popconfirm>
            //   )}

            //   <Popconfirm
            //     title="Are you sure you want to logout this user?"
            //     // onConfirm={() => handleForceLogout(record.email)}
            //     okText="YES"
            //     okButtonProps={{ danger: true }}
            //     cancelText="No"
            //   >
            //     <Menu.Item
            //       key="delete"
            //       icon={<LogoutOutlined />}
            //       // style={{ color: "#FF4D4F" }}
            //     >
            //       logout
            //     </Menu.Item>
            //   </Popconfirm>


            // </Menu>

            <Menu>
              {canEdit && (
                <Menu.Item
                  key="edit"
                  icon={<EditOutlined />}
                  onClick={() => handleDrawerOpen("EditUser", record)}
                >
                  Edit
                </Menu.Item>
              )}

              {canDelete && (
                <Menu.Item key="delete"  >
                  <Popconfirm
                    title="Are you sure you want to delete this user?"
                    onConfirm={() => handleDelete(record.userId)}
                    okText="YES"
                    okButtonProps={{ danger: true }}
                    cancelText="No"
                  >
                    <button
                      className="w-full flex gap-2 text-[#FF4D4F]    rounded-[4px] "
                    >
                      <DeleteOutlined /> Delete
                    </button>
                  </Popconfirm>
                </Menu.Item>
              )}

              <Menu.Item key="logout">
                <Popconfirm
                  title="Are you sure you want to logout this user?"
                  onConfirm={() => handleForceLogout(record.userName)}
                  okText="YES"
                  okButtonProps={{ danger: true }}
                  cancelText="No"
                >
                  <button
                    className="w-full flex gap-2 text-[#dc2626]    rounded-[4px] "
                  >
                    <LogoutOutlined /> Logout
                  </button>
                </Popconfirm>
              </Menu.Item>
            </Menu>

          );

          return (
            // <Tooltip title={!hasPermission ? "No permission for action" : ""}>
            <Dropdown overlay={menu} trigger={["click"]} placement="bottomLeft">
              <Button
                type="text"
                icon={<EllipsisOutlined rotate={90} />}
                className="bg-gray-100 hover:bg-gray-200"
              />
            </Dropdown>
            // </Tooltip>
          );
        },
      }
    );
  }

  // const menu = (
  //   <Menu>
  //     <Menu.Item key="pdf" icon={<FilePdfOutlined />}>
  //       Export as PDF
  //     </Menu.Item>
  //     <Menu.Item key="excel" icon={<FileExcelOutlined />}>
  //       Export as Excel
  //     </Menu.Item>
  //   </Menu>
  // );

  return (
    <>
      {checkPermission("users", "aView") ? (
        <div className="bg-gray-100">
          {/* <h1 className="text-lg font-bold mb-4"> <UsergroupAddOutlined className="mr-1 h-[5px]"/>Users</h1> */}
          <h1 className="text-lg font-bold mb-4 flex items-center">
            <UsergroupAddOutlined className="mr-1 text-[15px]" />
            Users
          </h1>

          <div className="bg-white p-5 rounded-md shadow-md">
            <div className="flex justify-between items-center mb-4">
              {/* Search */}
              <Space>
                <Input
                  placeholder="Search here"
                  prefix={<SearchOutlined />}
                  className="w-[302px]"
                  value={inputSearchText}
                  // onChange={(e) => setInputSearchText(e.target.value)}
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

              {/* Actions */}
              <Space>
                {/* <Dropdown
              className=" hover:border-red-600 font-semibold h-8"
              overlay={menu}
              trigger={["click"]}
            >
              <button className="btn2">
                <ExportOutlined /> Export <DownOutlined />
              </button>
            </Dropdown> */}
                {checkPermission("users", "aAdd") && (
                  <button
                    className="btn"
                    onClick={() => handleDrawerOpen("AddUser")}
                  //  disabled={!checkPermission(1000102, "aAdd")}
                  >
                    <PlusOutlined /> Add
                  </button>
                )}
              </Space>
            </div>

            <div className="flex justify-between items-center">
              <Space>
                {/* <DatePicker.RangePicker
              className=" hover:border-red-600 w-60 mb-3"
              value={dateRange}
              format="DD/MM/YYYY"
              // onChange={(dates) => setDateRange(dates as [dayjs.Dayjs, dayjs.Dayjs])}
              onChange={handleDateChange}
            /> */}
              </Space>
              <Space className="mb-2">
                {/* <button className="btn2" >
              {/* <ColumnWidthOutlined /> Manage Columns */}
                {/* </button> */}
                {/* <button className="btn2 ">
              <FilterOutlined />
              Filter
            </button> */}
              </Space>
            </div>

            <Table
              columns={columns}
              dataSource={datalist}
              className="border rounded-md "
              // className="px-4"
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
                index % 2 !== 0 ? "bg-gray-100" : "bg-white"
              }
            // bordered={false}
            />
          </div>
          <Drawer
            // title={drawerContent === 'AddUser' ? 'Add User' : 'Edit User'}
            width="50%"
            onClose={() => setOpen(false)}
            open={open}
            bodyStyle={{ paddingBottom: 80 }}
            maskClosable={false}
          >
            {drawerContent === "AddUser" ? (
              <AddUser setOpen={setOpen} fetchUsers={fetchUsers} open={open} />
            ) : (
              <EditUser
                Editdata={editTagData}
                setOpen={setOpen}
                fetchUsers={fetchUsers}
              />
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
