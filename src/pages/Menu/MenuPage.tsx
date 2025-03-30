import { useEffect, useState } from "react";
import {Table,Button,Input,Dropdown,Menu,Switch,Drawer,Select,Form,notification,Popconfirm,Spin,message,Row,Col,} from "antd";
import {SearchOutlined,PlusOutlined,EditOutlined,DeleteOutlined,EllipsisOutlined,LoadingOutlined,} from "@ant-design/icons";
import type { ColumnsType } from "antd/es/table";
import featuredFetch from "../../utils/featured-fetch";
import { ApiResult } from "../../utils/api-common";
import { createQueryString, usePermissions } from "../../utils/helpers";
import { parseAsString, useQueryState } from "nuqs";
import Permissiondenied from "../notFound/Permissiondenied";
import { RiAlignItemHorizontalCenterLine } from "react-icons/ri";
import React from "react";
import MenuItem from "./Menuitem";
import { CgMenuGridO } from "react-icons/cg";
interface Category {
  title: string;
  url: string;
  ID: number;
  EnglishName: string;
  HindiName: string;
  parent: string | null;
  parentLng: string | null;
  lastModifiedOn: string;
  newsItems: number;
  status: Number;
  position: string;
  description: string;
}

export default function MenuPage() {
  const [page, setPage] = useQueryState("page", {
    history: "push",
    defaultValue: 1,
    parse: Number,
  });
  const [pageSize, setPageSize] = useQueryState("pageSize", {
    history: "push",
    defaultValue: 50,
    parse: Number,
  });
  const [searchText, setSearchText] = useQueryState(
    "search",
    parseAsString.withDefault("")
  );
  const [inputSearchText, setInputSearchText] = useState("");

  const [data, setData] = useState<Category[]>([]);

  const [loading, setLoading] = useState<boolean>(false);
  const redLoaderIcon = (
    <LoadingOutlined style={{ fontSize: 24, color: "red" }} spin />
  );

  const [totalRecords, setTotalRecords] = useState<number>(0);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [selectedRecord, setSelectedRecord] = useState<any>(null);
  const [editingCategory, setEditingCategory] = useState<Category | null>(null);
  const [drawerTitle, setDrawerTitle] = useState<string>("");
  const [parentCategories, setParentCategories] = useState<
    { parentID: number; parentName: string }[]
  >([]);

  // State for input fields
  const [form] = Form.useForm(); // Ant Design form hook
  const { checkPermission } = usePermissions();

  // const { Option } = Select;

  const handleDrawerClose = () => {
    setIsDrawerOpen(false);
    setTimeout(() => {
      setEditingCategory(null);
      setDrawerTitle("");
      form.resetFields();
    }, 300);
  };

  const handleSubmit = (values: any) => {
    console.log("Form Submitted:", values);
  };
  useEffect(() => {
    setInputSearchText(searchText);
  }, [searchText]);
  const handleSearch = () => {
    setSearchText(inputSearchText);
    setPage(1);
  };

  const handleKeyPress = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") {
      handleSearch();
    }
  };

  const fetchMenu = async () => {
    try {
      setLoading(true);
      setData([]);

      const query = createQueryString({
        page,
        recPerPage: pageSize,
        // q: search,
        q: searchText,
        // orderBy: "asc",
      });

      const response = await featuredFetch<ApiResult<any>>({
        input: `menu/list?${query}`,
        init: {
          method: "GET",
          headers: {
            source: "web-admin",
            "Content-Type": "application/json",
            Authorization: `Bearer ${localStorage.getItem("CMS_TOKEN")}`,
          },
        },
      });

      if (response && response.status === 1 && response.payload) {
        const fetchedData: Category[] = response.payload.data.map(
          (category: any) => ({
            ID: category.ID,
            EnglishName: category.text,
            HindiName: category.textLng,
            position: category.location,
            lastModifiedOn: category.createdOn,
            status: category.status ? 1 : 0,
          })
        );
        setData(fetchedData);
        setTotalRecords(response.payload.paginationInfo?.total || 0);
      } else {
        message.error(response?.message);
      }
    } 
   catch (error: any) {
      error
        ?.split(",")
        .map((e: string) => e.trim())
        .forEach((err: string) => message.error(err,2));
    }
    finally {
      setLoading(false);
    }
  };

  const fetchParentCategory = async () => {
    try {
      setLoading(true);
      const response = await featuredFetch<ApiResult<any>>({
        input: `menu/list/positions`,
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
        const fetchedParentData = response.payload.map((category: any) => ({
          parentID: category.key,
          parentName: category.label,
        }));
        setParentCategories(fetchedParentData);
      } else {
        console.error("Failed to fetch parentcategories.");
      }
    } catch (error) {
      console.error("Error fetching parentcategories:", error);
    } finally {
      setLoading(false);
    }
  };

  const PinnedToggleStatus = async (menuId: number, menuStatus: number) => {
    try {
      // Optimistically update UI
      setData((prev) =>
        prev.map((user) =>
          user.ID === menuId
            ? { ...user, userStatus: menuStatus === 1 ? 0 : 1 }
            : user
        )
      );

      const response = await featuredFetch<ApiResult<{ message: string }>>({
        input: `menu/${menuId}/update/status`,
        init: {
          method: "PUT",
          headers: {
            source: "web-admin",
            "Content-Type": "application/json",
            Authorization: `Bearer ${localStorage.getItem("CMS_TOKEN")}`,
          },
          body: JSON.stringify({
            status: menuStatus === 1 ? 0 : 1,
          }),
        },
      });

      if (response?.status === 1) {
        message.success(response.message);
      } else {
        message.error(
          response?.payload?.message || "Failed to update menu status.",2
        );
        // Revert local state on failure
        setData((prev) =>
          prev.map((user) =>
            user.ID === menuId ? { ...user, userStatus: menuStatus } : user
          )
        );
      }
    } 
    catch (error) {
      console.error("Error updating menu status:", error);
      message.error("Failed to update menu status.",2);

      // Revert local state on error
      setData((prev) =>
        prev.map((user) =>
          user.ID === menuId ? { ...user, userStatus: menuStatus } : user
        )
      );
    }
    fetchMenu();
  };

  const handleEdit = (category: Category) => {
    setEditingCategory(category);
    setDrawerTitle("Edit Category");

    // First open the drawer
    setIsDrawerOpen(true);

    // Then set form values after a small delay to ensure form is mounted
    setTimeout(() => {
      form.setFieldsValue({
        nameHindi: category.HindiName || "",
        nameEnglish: category.EnglishName || "",
        position: category.position || null,
        status: category.status === 1, // Convert numeric status to boolean for Switch
      });
    }, 100);
  };
  const handleAddNewCategory = () => {
    setEditingCategory(null);
    setDrawerTitle("Add New Category");
    form.resetFields();
    setIsDrawerOpen(true);
  };

  const handleSave = async () => {
    try {
      const values = await form.validateFields();
      const token = localStorage.getItem("CMS_TOKEN");
      if (!token) {
        notification.error({
          message: "Authentication failed. Please log in again.",
          placement: "top",
        });
        return;
      }

      let requestData = {
        menuText: values.nameEnglish,
        menuTextLng: values.nameHindi,
        status: values.status ? 1 : 0,
        menuLoc: values.position || null,
      };
      console.log("requestData", requestData);
      let apiUrl = "/menu/add";
      let methodType: "POST" | "PUT" = "POST";
      if (editingCategory) {
        apiUrl = `/menu/${editingCategory.ID}/update`;
        methodType = "PUT";
      }

      const response = await featuredFetch<ApiResult>({
        input: apiUrl,
        init: {
          method: methodType,
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
            source: "web-admin",
          },
          body: JSON.stringify(requestData),
        },
      });

      if (response && response.status === 1) {
        notification.success({
          message:
            response.message ||
            `Menu ${editingCategory ? "updated" : "added"} successfully!`,
          placement: "top",
        });

        if (editingCategory) {
          setData((prevMenus) =>
            prevMenus.map((menu) =>
              menu.ID === editingCategory.ID
                ? { ...menu, ...requestData }
                : menu
            )
          );
        }

        fetchMenu();
        handleDrawerClose();
        form.resetFields();
        setEditingCategory(null);
      } else {
        message.error(response?.message, 2);
      }
    } 

    catch (error:any) {
      error
      .map((e: string) => e.trim())
      .forEach((err: string) => message.error(err));
            }
  };

  const handleDelete = async (menuId: any) => {
    try {
      const token = localStorage.getItem("CMS_TOKEN");
      const response = await featuredFetch<ApiResult<any>>({
        input: `menu/${menuId.ID}/delete`,
        init: {
          method: "DELETE",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
            source: "web-admin",
          },
        },
      });

      if (response && response.status === 1) {
        message.success(response.message);
        fetchMenu();
      } else {
        message.error(response.error);
      }
    } 
   catch (error: any) {
      error
        ?.split(",")
        .map((e: string) => e.trim())
        .forEach((err: string) => message.error(err,2));
    }
    fetchMenu();
  };
  useEffect(() => {
    setLoading(true);
    fetchMenu();
  }, [page, pageSize, searchText]);

  useEffect(() => {
    fetchParentCategory();
  }, [isDrawerOpen]);

  const handleMenuItems = (values: any) => {
    setSelectedRecord(values);
    setDrawerTitle("Menu Items");
    setIsDrawerOpen(true);

    console.log(values, "gg");
  };

  const columns: ColumnsType<Category> = [
    {
      title: "S. No",
      dataIndex: "ID",
      key: "ID",
      width: "7%",
      render: (_: any, __: Category, index: number) => {
        return (page - 1) * pageSize + index + 1;
      },
    },
    {
      title: "Menu Name",
      dataIndex: "name",
      key: "name",
      width: "20%",
      render: (_, record) => (
        <div>
          <div className=" font-semibold text-gray-600">{record.HindiName}</div>
          <div className="  text-gray-600">{record.EnglishName}</div>
        </div>
      ),
    },
    {
      title: "Last Modified On",
      dataIndex: "lastModifiedOn",
      key: "lastModifiedOn",
      width: "40%",
      align: "center",
    },

    {
      title: <span className="font-semibold text-grey-500">Status</span>,
      dataIndex: "status",
      key: "status",
      width: "20%",
      render: (value: number, record) => (
        <Popconfirm
          title={`Are you sure you want to ${
            value === 1 ? "deactivate" : "activate"
          } this menu?`}
          okText="Yes"
          cancelText="No"
          onConfirm={() => PinnedToggleStatus(record.ID, value)}
          okButtonProps={{ danger: true }}
        >
          <Switch checked={value === 1} />
        </Popconfirm>
      ),
    },

    {
      title: "Action",
      key: "action",
      width: "20%",
      render: (_, record) => {
        const canEdit = checkPermission("menu", "aEdit");
        const canDelete = checkPermission("menu", "aDelete");

        const menu = (
          <Menu>
            {canEdit && (
              <>
                <Menu.Item
                  key="edit"
                  icon={<EditOutlined />}
                  onClick={() => handleEdit(record)}
                >
                  Edit
                </Menu.Item>
                <Menu.Item
                  key="seo"
                  icon={<RiAlignItemHorizontalCenterLine />}
                  onClick={() => handleMenuItems(record)}
                >
                  Menu Items
                </Menu.Item>
              </>
            )}
            {canDelete && (
              <Popconfirm
                title="Are you sure you want to delete this menu?"
                onConfirm={() => handleDelete(record)} // Corrected parameter
                okText="Yes"
                cancelText="No"
                okButtonProps={{ danger: true }}
              >
                <button className=" w-full flex gap-2 text-[#dc2626]  hover:border-[#dc2626] hover:border pl-3 p-1 rounded-[4px] mt-1">
                  <DeleteOutlined /> Delete
                </button>
              </Popconfirm>
            )}
          </Menu>
        );

        return (
          <Dropdown overlay={menu} trigger={["click"]} placement="bottomRight">
            <Button
              type="text"
              className="bg-gray-200 "
              icon={<EllipsisOutlined rotate={90} />}
            />
          </Dropdown>
        );
      },
    },
  ];

  return (
    <>
      {checkPermission("menu", "aView") ? (
        <div className="bg-gray-100">
          <h1 className="text-lg font-bold mb-4 flex">
            {" "}
            <CgMenuGridO className="mt-[6px] mr-1 text-[17px]" />
            Menu
          </h1>
          <div className="bg-white p-5 rounded-md shadow-md">
            <div className="flex justify-between items-center mb-4">
              <Input
                placeholder="Search here"
                className="w-full lg:w-1/4 rounded-md"
                prefix={<SearchOutlined />}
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
              {checkPermission("menu", "aAdd") && (
                <button className="btn" onClick={() => handleAddNewCategory()}>
                  <PlusOutlined />
                  Add
                </button>
              )}
            </div>

            <Table
              className="border rounded-md"
              columns={columns}
              dataSource={data}
              loading={{
                spinning: loading,
                indicator: <Spin indicator={redLoaderIcon} />,
              }}
              rowKey="ID" 
              pagination={{
                current: page,
                pageSize: pageSize,
                total: totalRecords,
                showSizeChanger: true,
                pageSizeOptions: ["10", "20", "50", "100"],
                showTotal: (total, range) =>
                  `Showing ${range[0]}-${range[1]} of ${total} records`,

                onChange: (newPage, newSize) => {
                  setData([]);

                  setPage(newPage);
                  setPageSize(newSize);
                },
              }}
              rowClassName={(_, index) =>
                index % 2 !== 0 ? "bg-gray-100" : "bg-white"
              }
              bordered={false}
            />
          </div>

          {/* Drawer */}
          <Drawer
            placement="right"
            width={
              drawerTitle === "Edit Category" ||
              drawerTitle === "Add New Category"
                ? "50%"
                : "72%"
            }
            onClose={handleDrawerClose}
            open={isDrawerOpen}
            maskClosable={false}
          >
            <div>
              {/* Drawer Title and Tabs */}
              {
                // <button
                //   onClick={() => setDrawerTitle(drawerTitle)}
                //   className="py-2 rounded-md mb-8 text-red-600 font-semibold"
                // >
                //   {getButtonLabel()}
                // </button>
              }
              {drawerTitle === "Edit Category" ||
              drawerTitle === "Add New Category" ? (
                <>
                  <Form form={form} layout="vertical" onFinish={handleSubmit}>
                    <div className="flex gap-4">
                      <Form.Item
                        label="Menu Name (In Hindi)"
                        name="nameHindi"
                        rules={[
                          {
                            required: true,
                            message: "Please enter category name in Hindi",
                          },
                        ]}
                        className="w-1/2"
                      >
                        <Input placeholder="Enter here" />
                      </Form.Item>
                      <Form.Item
                        label="Menu Name (In English)"
                        name="nameEnglish"
                        rules={[
                          {
                            required: true,
                            message: "Please enter category name in English",
                          },
                        ]}
                        className="w-1/2"
                      >
                        <Input placeholder="Enter here" />
                      </Form.Item>
                    </div>

                    <Row gutter={16}>
                      <Col span={12}>
                        <Form.Item
                          label="Position"
                          name="position"
                          className="full"
                        >
                          <Select placeholder="Select Position">
                            {parentCategories.map((position) => (
                              <Select.Option
                                key={position.parentID}
                                value={position.parentID}
                              >
                                {position.parentName}
                              </Select.Option>
                            ))}
                          </Select>
                        </Form.Item>
                      </Col>
                      <Col span={12}>
                        <Form.Item
                          name="status"
                          label="Status"
                          className="font-semibold text-grey-500"
                          valuePropName="checked"
                        >
                          <Switch />
                        </Form.Item>
                      </Col>
                    </Row>

                    <div className="flex justify-end gap-2 mt-4">
                      <button
                        className="hover:bg-red-600 text-white px-4 py-2 btn rounded-md"
                        onClick={handleSave}
                      >
                        Save
                      </button>
                    </div>
                  </Form>
                </>
              ) : (
                <MenuItem
                  record={selectedRecord}
                  setIsDrawerOpen={setIsDrawerOpen}
                  fetchMenu={fetchMenu}
                />
              )}
            </div>
          </Drawer>
        </div>
      ) : (
        <div className="h-full flex justify-center items-center">
          <Permissiondenied />
        </div>
      )}
    </>
  );
}
