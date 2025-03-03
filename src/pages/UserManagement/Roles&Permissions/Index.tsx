import React, { useEffect, useState } from "react";
import {
  Table,
  Button,
  Drawer,
  Input,
  Space,
  Menu,
  Dropdown,
  Popconfirm,
  Tooltip,
} from "antd";
import { ColumnsType } from "antd/es/table";
import {
  EditOutlined,
  DeleteOutlined,
  PlusOutlined,
  SearchOutlined,
  EllipsisOutlined,
  FolderViewOutlined,
} from "@ant-design/icons";
import AddRole from "./AddRole";
import EditRole from "./EditRole";
import RoleName from "./RoleName";
import featuredFetch from "../../../utils/featured-fetch";
import { parseAsInteger, parseAsString, useQueryState } from "nuqs";
import { createQueryString } from "../../../utils/helpers";
import Permissiondenied from "../../notFound/Permissiondenied";
import { RiUserSettingsLine } from "react-icons/ri";

interface Role {
  roleId: number;
  roleFullName: string;
  modules: string[];
  createdOn: number;
  // trashedOn: number;
}

interface ApiResult<T> {
  status: number;
  payload: T;
}

const Index: React.FC = () => {
  const [Roleslist, setRoleslist] = useState<Role[]>([]);
  const [drawerVisible, setDrawerVisible] = useState(false);
  console.log(drawerVisible);
  const [drawerContent, setDrawerContent] = useState<
    "AddRole" | "EditRole" | "RoleName" | null
  >(null);
  const [selectedRole, setSelectedRole] = useState<Role | null>(null);
  const [open, setOpen] = useState(false);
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
  const [totalRecords, setTotalRecords] = useState(0);

  const storedPermissions = JSON.parse(localStorage.getItem("Module") || "[]");
  const checkPermission = (
    moduleId: number,
    permissionType: "aAdd" | "aEdit" | "aDelete" | "aView"
  ): boolean => {
    const findModule = (modules: any[]): any | null => {
      for (const mod of modules) {
        if (mod.moduleId === moduleId) {
          return mod;
        }
        if (mod.children && mod.children.length > 0) {
          const foundInChildren = findModule(mod.children);
          if (foundInChildren) {
            return foundInChildren;
          }
        }
      }
      return null;
    };

    const module = findModule(storedPermissions);
    return module ? module[permissionType] === 1 : false;
  };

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
    fetchRoles();
  }, [searchText, page, pageSize]);

  const fetchRoles = async () => {
    const query = createQueryString({
      page: page,
      recPerPage: pageSize,
      searchKey: searchText,
    });
    try {
      const response = await featuredFetch<ApiResult<{
        paginationInfo: any;
        data: Role[];
      }> | null>({
        input: `role/list?${query}`,
        // input: searchTerm ? `role/list?searchKey=${searchTerm}` : `role/list`,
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
        const ListRole: any = response.payload.data.map((role: any) => ({
          roleFullName: role.roleFullName,
          roleId: role.roleId,
          // createdOn:
          //   new Date(role.createdOn * 1000).toLocaleDateString() || "-",
          createdOn: formatDate(role.createdOn),
        }));

        setRoleslist(ListRole);
        setTotalRecords(response.payload.paginationInfo.total);
      } else {
        console.error("Failed to fetch users or invalid status");
      }
    } catch (error) {
      console.error("Error fetching users:", error);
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

  const handleDelete = async (roleId: number) => {
    try {
      const response = await featuredFetch<ApiResult<{ message: string }>>({
        input: `role/delete/${roleId}`,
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
        fetchRoles();
      } else {
        console.error("Failed to delete user:", response?.payload?.message);
      }
    } catch (error) {
      console.error("Error deleting user:", error);
    }
  };

  const handleAddNewRole = () => {
    setDrawerContent("AddRole");
    setSelectedRole(null);
    setDrawerVisible(true);
    setOpen(true);
  };

  const handleEditRole = (record: Role) => {
    setDrawerContent("EditRole");
    setSelectedRole(record);
    setDrawerVisible(true);
    setOpen(true);
  };

  const handleViewRole = (record: Role) => {
    setDrawerContent("RoleName");
    setSelectedRole(record);
    setOpen(true);
  };

  const columns: ColumnsType<Role> = [
    {
      title: "S.No.",
      dataIndex: "key",
      key: "key",
      width: "7%",
      render: (_: any, __: Role, index: number) => {
        return (page - 1) * pageSize + index + 1;
      },
    },

    // { title: <span className="font-semibold text-grey-500 ">Role Name</span>, dataIndex: 'roleFullName', key: 'roleFullName' },
    {
      title: "Role Name",
      dataIndex: "roleFullName",
      key: "roleFullName",
      // width: 200,
      render: (_, record) => (
        <div>
          <div className="text-gray-600 font-semibold">
            {record.roleFullName}
          </div>
          {/* <div className="font-semibold">{record.name}</div> English Name */}
        </div>
      ),
    },
    {
      title: <span className="font-semibold text-grey-500">Created</span>,
      dataIndex: "createdOn",
      key: "createdOn",
    },
    {
      title: "Action",
      key: "action",
      width: 100,
      render: (_, record) => {
        const canEdit = checkPermission(1000103, "aEdit");
        const canDelete = checkPermission(1000103, "aDelete");
        const menu = (
          <Menu>
            {canEdit && (
              <Menu.Item
                key="edit"
                icon={<EditOutlined />}
                onClick={() => handleEditRole(record)}
              >
                Edit
              </Menu.Item>
            )}

            <Menu.Item
              key="module"
              icon={<FolderViewOutlined />}
              onClick={() => handleViewRole(record)}
            >
              View
            </Menu.Item>
            {canDelete && (
              <Tooltip title="Delete">
                <Popconfirm
                  title="Are you sure you want to delete this role?"
                  onConfirm={() => handleDelete(record.roleId)}
                  okText="YES"
                  okButtonProps={{ danger: true }}
                  cancelText="No"
                >
                  <Menu.Item
                    key="delete"
                    icon={<DeleteOutlined />}
                    style={{ color: "#FF4D4F" }}
                  >
                    Delete
                  </Menu.Item>
                </Popconfirm>
              </Tooltip>
            )}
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
      {checkPermission(1000103, "aView") ? (
        <div className="bg-gray-100">
          <h1 className="text-lg font-bold mb-4 flex"> <RiUserSettingsLine className="mr-1 mt-[6px] text-[15px]"/>Roles</h1>

          <div className="bg-white p-5 rounded-md shadow-md">
            <div className="flex justify-between items-center mb-4 ">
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

              <Space>
                {checkPermission(1000103, "aAdd") && (
                  <button
                    className="btn"
                    onClick={handleAddNewRole}
                    //  disabled={!checkPermission(1000102, "aAdd")}
                  >
                    <PlusOutlined /> Add
                  </button>
                )}
              </Space>
            </div>

            <Table
              columns={columns}
              dataSource={Roleslist}
              className="border rounded-md "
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
            />
          </div>

          <Drawer
            width={720}
            onClose={() => setOpen(false)}
            open={open}
            bodyStyle={{ paddingBottom: 80 }}
            maskClosable={false}
          >
            {drawerContent === "AddRole" ? (
              <AddRole
                // onSubmit={() => {}}
                setOpen={setOpen}
                fetchRoles={fetchRoles}
                open={open}
              />
            ) : drawerContent === "EditRole" ? (
              <EditRole
                onSubmit={() => {}}
                editData={selectedRole}
                setOpen={setOpen}
                fetchRoles={fetchRoles}
              />
            ) : drawerContent === "RoleName" && selectedRole ? (
              <RoleName
                roleid={selectedRole.roleId}
                rolename={selectedRole.roleFullName}
              />
            ) : null}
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
