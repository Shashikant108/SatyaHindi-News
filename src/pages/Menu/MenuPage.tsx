import { useEffect, useState } from "react";
import {Table,Button,Input,Dropdown,Menu,Switch,Drawer,Select,Form,notification,Popconfirm,Spin,message} from "antd";
import {SearchOutlined,PlusOutlined,EditOutlined,DeleteOutlined,EllipsisOutlined,LoadingOutlined,} from "@ant-design/icons";
import type { ColumnsType } from "antd/es/table";
// import ReactQuill from "react-quill";
import featuredFetch from "../../utils/featured-fetch";
import { ApiResult } from "../../utils/api-common";
import { createQueryString, usePermissions } from "../../utils/helpers";
import { parseAsString, useQueryState } from "nuqs";
import Permissiondenied from "../notFound/Permissiondenied";
import { RiAlignItemHorizontalCenterLine } from "react-icons/ri";
// import { DragDropContext, Droppable, Draggable } from "react-beautiful-dnd";
// import { MdOutlineDragIndicator } from "react-icons/md";
import React from "react";
import MenuItem from './Menuitem'
// import AddMenu from './AddMenu';
// import EditMenu from './EditMenu';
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
  image: string;
  description: string;
}

export default function MenuPage() {
  // const [search, setSearch] = useQueryState("search", { history: "push", defaultValue: "" });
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
            parent: category.parent,
            parentLng: category.parentLng,
            lastModifiedOn: category.createdOn,
            newsItems: category.newsItems,
            status: category.status,
          })
        );
        // console.log(fetchedData, "sbhuydhnx")
        setData(fetchedData);
        setTotalRecords(response.payload.paginationInfo?.total || 0);
        // message.success(response.message)
      } else {
        message.error(response?.message);
      }
    } catch (error) {
      message.error("Error fetching categories data");
      // console.error("Error fetching categories:", error);
    } finally {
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
          response?.payload?.message || "Failed to update category status."
        );
        // Revert local state on failure
        setData((prev) =>
          prev.map((user) =>
            user.ID === menuId ? { ...user, userStatus: menuStatus } : user
          )
        );
      }
    } catch (error) {
      console.error("Error updating category status:", error);
      message.error("Failed to update category status.");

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
    console.log(category, "click edit then open ");

    // Update `formData` with existing category values
    const updatedFormData = {
      nameHindi: category.HindiName || "",
      nameEnglish: category.EnglishName || "",
      parentCategory: category.parent || null,
      description: category.description || "",
      imageURL: category.image || null,
      status: 1,
    };
    console.log(updatedFormData, " updatedFormData");

    setIsDrawerOpen(true); // Open Drawer
    form.setFieldsValue(updatedFormData);
  };

  const handleAddNewCategory = () => {
    setEditingCategory(null); 
    setDrawerTitle("Add New Category");
    form.resetFields(); 
    setIsDrawerOpen(true);
  };

  // const handleSave = async () => {
  //   try {
  //     const values = await form.validateFields();

  //     const token = localStorage.getItem("CMS_TOKEN");
  //     if (!token) {
  //       notification.error({
  //         message: "Authentication failed. Please log in again.",
  //         placement: "top",
  //       });
  //       return;
  //     }

  //     let requestData: {
  //       name: any;
  //       nameLng: any;
  //       parent: any;

  //       status?: number;
  //     } = {
  //       name: values.nameEnglish,
  //       nameLng: values.nameHindi,
  //       parent: values.parentCategory || null,
  //     };

  //     if (editingCategory) {
  //       requestData.status = values.status || 1; 
  //     }
  //     let apiUrl = "category/add";
  //     let methodType: "POST" | "PUT" = "POST";

  //     if (editingCategory) {
  //       apiUrl = `category/${editingCategory.ID}/update/details`;
  //       methodType = "PUT";
  //     }

  //     const response = await featuredFetch<ApiResult<any>>({
  //       input: apiUrl,
  //       init: {
  //         method: methodType,
  //         headers: {
  //           "Content-Type": "application/json",
  //           Authorization: `Bearer ${token}`,
  //           source: "web-admin",
  //         },
  //         body: JSON.stringify(requestData),
  //       },
  //     });

  //     if (response?.status === 1) {
  //       notification.success({
  //         message:
  //           response.message ||
  //           `Category ${editingCategory ? "updated" : "added"} successfully!`,
  //         placement: "top",
  //       });

  //       if (editingCategory) {
  //         setData((prevCategories) =>
  //           prevCategories.map((cat) =>
  //             cat.ID === editingCategory.ID ? { ...cat, ...requestData } : cat
  //           )
  //         );
  //       }

  //       fetchMenu();
  //       handleDrawerClose();
  //       form.resetFields();
  //       setEditingCategory(null);
  //     } else {
  //       notification.error({
  //         message: `Failed to ${editingCategory ? "update" : "add"} category`,
  //         description:
  //           response?.message || "Something went wrong. Please try again.",
  //         placement: "top",
  //       });
  //     }
  //   } catch (error: any) {
  //     error
  //       .map((e: string) => e.trim())
  //       .forEach((err: string) => message.error(err));
  //     console.error("Error:", error);
  //   }
  // };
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
        menuLoc: values.position || null,
        status: values.status ? 1 : 0,
      };

      let apiUrl = "/menu/add";
      // let methodType = "POST";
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

      if (response?.status === 1) {
        notification.success({
          message:
            response.message ||
            `Menu ${editingCategory ? "updated" : "added"} successfully!`,
          placement: "top",
        });

        if (editingCategory) {
          setData((prevMenus) =>
            prevMenus.map((menu) =>
              menu.ID === editingCategory.ID ? { ...menu, ...requestData } : menu
            )
          );
        }

        fetchMenu();
        handleDrawerClose();
        form.resetFields();
        setEditingCategory(null);
      } else {
        notification.error({
          message: `Failed to ${editingCategory ? "update" : "add"} menu`,
          description:
            response?.message || "Something went wrong. Please try again.",
          placement: "top",
        });
      }
    } catch (error) {
      console.error("Error:", error);
      message.error("Something went wrong. Please check your inputs.");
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
        // setData((prevData) => prevData.filter((item) => item.ID !== menuId.ID));
        message.success(response.message);
        fetchMenu();
      } else {
        message.error("Failed to delete category.");
      }
    } catch (error: any) {
      message.error(error);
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
    setDrawerTitle("Menu Items");
    setIsDrawerOpen(true);
    console.log(values);
  };

  const columns: ColumnsType<Category> = [
    {
      title: "S. No",
      dataIndex: "ID",
      key: "ID",
      width: "7%",
      render: (_: any, __: Category, index: number) => {
        return (page - 1) * pageSize + index + 1; // Adjust serial number based on current page and page size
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
      width: "30%",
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
      width: 80,
      render: (_, record) => {
        const canEdit = checkPermission(1000113, "aEdit");
        const canDelete = checkPermission(1000113, "aDelete");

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
                title="Are you sure you want to delete this category?"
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
  const getButtonLabel = () => {
    if (drawerTitle === "Add New Category") return "Add New Menu";
    if (drawerTitle === "Edit Category") return "Edit Menu";
    if (drawerTitle === "Menu Items") return "Menu Items";
    return "";
  };

  return (
    <>
      {checkPermission(1000113, "aView") ? (
        <div className="bg-gray-100">
          <h1 className="text-lg font-bold mb-4">Menus</h1>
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
              {checkPermission(1000113, "aAdd") && (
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
              rowKey="ID" // ✅ Yahan `ID` specify karein taaki unique key ka issue solve ho
              pagination={{
                current: page,
                pageSize: pageSize,
                total: totalRecords,
                showSizeChanger: true,
                pageSizeOptions: ["10", "20", "50", "100"],
                showTotal: (total, range) =>
                  `Showing ${range[0]}-${range[1]} of ${total} records`, // ✅ Add this line

                onChange: (newPage, newSize) => {
                  setData([]); // ✅ Pehle data clear kar do taaki extra rows flash na ho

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
                : "65%"
            }
            onClose={handleDrawerClose}
            open={isDrawerOpen}
            maskClosable={false}
          >
            <div>
              {/* Drawer Title and Tabs */}
              {
                <button
                  onClick={() => setDrawerTitle(drawerTitle)}
                  className="py-2 rounded-md mb-8 text-red-600 font-semibold"
                >
                  {getButtonLabel()}
                </button>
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
                    <div className="flex justify-between gap-4">

                         <Form.Item
                                  name="status"
                                  label="Status"
                                  className="font-semibold text-grey-500"
                                  valuePropName="checked"
                                >
                                  <Switch />
                                </Form.Item>
                      <Form.Item
                        label="Position"
                        name="position"
                        className="w-1/2"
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
                    </div>

                    <div className="felx justify-end">
                    <Form.Item>
                      <button
                        className="btn"
                        type="button"
                        onClick={handleSave}
                      >
                        Save
                      </button>
                    </Form.Item>
                    </div>
                    
                  </Form>
                </>
              ) : (
                <MenuItem/>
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





// import { useEffect, useState } from "react";
// import {
//   Table,
//   Button,
//   Input,
//   Dropdown,
//   Menu,
//   Switch,
//   Drawer,
//   Select,
//   Form,
//   notification,
//   Popconfirm,
//   Spin,
//   message,
//   Space,
// } from "antd";
// import {
//   SearchOutlined,
//   PlusOutlined,
//   EditOutlined,
//   DeleteOutlined,
//   EllipsisOutlined,
//   LoadingOutlined,
// } from "@ant-design/icons";
// import type { ColumnsType } from "antd/es/table";
// // import ReactQuill from "react-quill";
// import featuredFetch from "../../utils/featured-fetch";
// import { ApiResult } from "../../utils/api-common";
// import { createQueryString, usePermissions } from "../../utils/helpers";
// import { parseAsString, useQueryState } from "nuqs";
// import Permissiondenied from "../notFound/Permissiondenied";
// import { RiAlignItemHorizontalCenterLine } from "react-icons/ri";
// import { DragDropContext, Droppable, Draggable } from "react-beautiful-dnd";
// import { MdOutlineDragIndicator } from "react-icons/md";
// import React from "react";
// interface Category {
//   title: string;
//   url: string;

//   ID: number;
//   EnglishName: string;
//   HindiName: string;
//   parent: string | null;
//   parentLng: string | null;
//   lastModifiedOn: string;
//   newsItems: number;
//   status: Number;
//   image: string;
//   description: string;
// }

// export default function MenuPage() {
//   // const [search, setSearch] = useQueryState("search", { history: "push", defaultValue: "" });
//   const [page, setPage] = useQueryState("page", {
//     history: "push",
//     defaultValue: 1,
//     parse: Number,
//   });
//   const [pageSize, setPageSize] = useQueryState("pageSize", {
//     history: "push",
//     defaultValue: 50,
//     parse: Number,
//   });
//   const [searchText, setSearchText] = useQueryState(
//     "search",
//     parseAsString.withDefault("")
//   );
//   const [inputSearchText, setInputSearchText] = useState("");

//   const [data, setData] = useState<Category[]>([]);

//   const [loading, setLoading] = useState<boolean>(false);
//   const redLoaderIcon = (
//     <LoadingOutlined style={{ fontSize: 24, color: "red" }} spin />
//   );

//   const [totalRecords, setTotalRecords] = useState<number>(0);

//   const [isDrawerOpen, setIsDrawerOpen] = useState(false);
//   const [editingCategory, setEditingCategory] = useState<Category | null>(null);
//   const [drawerTitle, setDrawerTitle] = useState<string>("");
//   const [parentCategories, setParentCategories] = useState<
//     { parentID: number; parentName: string }[]
//   >([]);

//   // State for input fields
//   const [form] = Form.useForm(); // Ant Design form hook
//   const { checkPermission } = usePermissions();

//   const { Option } = Select;

//   const handleDrawerClose = () => {
//     setIsDrawerOpen(false);
//     setTimeout(() => {
//       setEditingCategory(null);
//       setDrawerTitle("");
//       form.resetFields();
//     }, 300); // Small delay to prevent UI flicker
//   };

//   const handleSubmit = (values: any) => {
//     console.log("Form Submitted:", values);
//   };

//   // Initialize inputSearchText with searchText value
//   useEffect(() => {
//     setInputSearchText(searchText);
//   }, [searchText]);

//   // Handle search
//   const handleSearch = () => {
//     setSearchText(inputSearchText);
//     setPage(1);
//   };

//   // Handle Enter key press for search
//   const handleKeyPress = (e: React.KeyboardEvent<HTMLInputElement>) => {
//     if (e.key === "Enter") {
//       handleSearch();
//     }
//   };

//   const fetchMenu = async () => {
//     try {
//       setLoading(true);
//       setData([]);

//       const query = createQueryString({
//         page,
//         recPerPage: pageSize,
//         // q: search,
//         q: searchText,
//         // orderBy: "asc",
//       });

//       const response = await featuredFetch<ApiResult<any>>({
//         input: `menu/list?${query}`,
//         init: {
//           method: "GET",
//           headers: {
//             source: "web-admin",
//             "Content-Type": "application/json",
//             Authorization: `Bearer ${localStorage.getItem("CMS_TOKEN")}`,
//           },
//         },
//       });

//       if (response && response.status === 1 && response.payload) {
//         const fetchedData: Category[] = response.payload.data.map(
//           (category: any) => ({
//             ID: category.ID,
//             EnglishName: category.text,
//             HindiName: category.textLng,
//             parent: category.parent,
//             parentLng: category.parentLng,
//             lastModifiedOn: category.createdOn,
//             newsItems: category.newsItems,
//             status: category.status,
//           })
//         );
//         // console.log(fetchedData, "sbhuydhnx")
//         setData(fetchedData);
//         setTotalRecords(response.payload.paginationInfo?.total || 0);
//         // message.success(response.message)
//       } else {
//         message.error(response?.message);
//       }
//     } catch (error) {
//       message.error("Error fetching categories data");
//       // console.error("Error fetching categories:", error);
//     } finally {
//       setLoading(false);
//     }
//   };

//   const fetchParentCategory = async () => {
//     try {
//       setLoading(true);
//       const response = await featuredFetch<ApiResult<any>>({
//         input: `category/list/basic`,
//         init: {
//           method: "GET",
//           headers: {
//             source: "web-admin",
//             "Content-Type": "application/json",
//             Authorization: `Bearer ${localStorage.getItem("CMS_TOKEN")}`,
//           },
//         },
//       });

//       // console.log(response, "pareant")

//       if (response && response.status === 1 && response.payload) {
//         const fetchedParentData = response.payload.map((category: any) => ({
//           parentID: category.ID,
//           parentName: category.name,
//         }));

//         setParentCategories(fetchedParentData);
//       } else {
//         console.error("Failed to fetch parentcategories.");
//       }
//     } catch (error) {
//       console.error("Error fetching parentcategories:", error);
//     } finally {
//       setLoading(false);
//     }
//   };

//   const PinnedToggleStatus = async (menuId: number, menuStatus: number) => {
//     try {
//       // Optimistically update UI
//       setData((prev) =>
//         prev.map((user) =>
//           user.ID === menuId
//             ? { ...user, userStatus: menuStatus === 1 ? 0 : 1 }
//             : user
//         )
//       );

//       const response = await featuredFetch<ApiResult<{ message: string }>>({
//         input: `menu/${menuId}/update/status`,
//         init: {
//           method: "PUT",
//           headers: {
//             source: "web-admin",
//             "Content-Type": "application/json",
//             Authorization: `Bearer ${localStorage.getItem("CMS_TOKEN")}`,
//           },
//           body: JSON.stringify({
//             status: menuStatus === 1 ? 0 : 1,
//           }),
//         },
//       });

//       if (response?.status === 1) {
//         message.success(response.message);
//       } else {
//         message.error(
//           response?.payload?.message || "Failed to update category status."
//         );
//         // Revert local state on failure
//         setData((prev) =>
//           prev.map((user) =>
//             user.ID === menuId ? { ...user, userStatus: menuStatus } : user
//           )
//         );
//       }
//     } catch (error) {
//       console.error("Error updating category status:", error);
//       message.error("Failed to update category status.");

//       // Revert local state on error
//       setData((prev) =>
//         prev.map((user) =>
//           user.ID === menuId ? { ...user, userStatus: menuStatus } : user
//         )
//       );
//     }
//     fetchMenu();
//   };

//   const handleEdit = (category: Category) => {
//     setEditingCategory(category);
//     setDrawerTitle("Edit Category");
//     console.log(category, "click edit then open ");

//     // Update `formData` with existing category values
//     const updatedFormData = {
//       nameHindi: category.HindiName || "",
//       nameEnglish: category.EnglishName || "",
//       parentCategory: category.parent || null,
//       description: category.description || "",
//       imageURL: category.image || null,
//       status: 1,
//     };
//     console.log(updatedFormData, " updatedFormData");

//     setIsDrawerOpen(true); // Open Drawer

//     // Fill Form Fields in Ant Design Form
//     form.setFieldsValue(updatedFormData);
//   };

//   const handleAddNewCategory = () => {
//     setEditingCategory(null); // Reset editing category
//     setDrawerTitle("Add New Category");
//     form.resetFields(); // Reset Ant Design form fields

//     setIsDrawerOpen(true); // Open drawer
//   };

//   const handleSave = async () => {
//     try {
//       const values = await form.validateFields();

//       const token = localStorage.getItem("CMS_TOKEN");
//       if (!token) {
//         notification.error({
//           message: "Authentication failed. Please log in again.",
//           placement: "top",
//         });
//         return;
//       }

//       let requestData: {
//         name: any;
//         nameLng: any;
//         parent: any;

//         status?: number;
//       } = {
//         name: values.nameEnglish,
//         nameLng: values.nameHindi,
//         parent: values.parentCategory || null,
//       };

//       if (editingCategory) {
//         requestData.status = values.status || 1; // केवल Edit के समय ही status जोड़ें
//       }

//       console.log("📤 Sending Data:", requestData);

//       let apiUrl = "category/add";
//       let methodType: "POST" | "PUT" = "POST";

//       if (editingCategory) {
//         apiUrl = `category/${editingCategory.ID}/update/details`;
//         methodType = "PUT";
//       }

//       const response = await featuredFetch<ApiResult<any>>({
//         input: apiUrl,
//         init: {
//           method: methodType,
//           headers: {
//             "Content-Type": "application/json",
//             Authorization: `Bearer ${token}`,
//             source: "web-admin",
//           },
//           body: JSON.stringify(requestData),
//         },
//       });

//       if (response?.status === 1) {
//         notification.success({
//           message:
//             response.message ||
//             `Category ${editingCategory ? "updated" : "added"} successfully!`,
//           placement: "top",
//         });

//         if (editingCategory) {
//           setData((prevCategories) =>
//             prevCategories.map((cat) =>
//               cat.ID === editingCategory.ID ? { ...cat, ...requestData } : cat
//             )
//           );
//         }

//         fetchMenu();
//         handleDrawerClose();
//         form.resetFields();
//         setEditingCategory(null);
//       } else {
//         notification.error({
//           message: `Failed to ${editingCategory ? "update" : "add"} category`,
//           description:
//             response?.message || "Something went wrong. Please try again.",
//           placement: "top",
//         });
//       }
//     } catch (error: any) {
//       error
//         .map((e: string) => e.trim())
//         .forEach((err: string) => message.error(err));
//       console.error("Error:", error);
//     }
//   };
//   const handleDelete = async (menuId: any) => {
//     try {
//       const token = localStorage.getItem("CMS_TOKEN");

//       const response = await featuredFetch<ApiResult<any>>({
//         input: `menu/${menuId.ID}/delete`, // API URL
//         init: {
//           method: "DELETE",
//           headers: {
//             "Content-Type": "application/json",
//             Authorization: `Bearer ${token}`,
//             source: "web-admin",
//           },
//         },
//       });

//       if (response && response.status === 1) {
//         setData((prevData) => prevData.filter((item) => item.ID !== menuId.ID));
//         message.success(response.message);
//       } else {
//         message.error("Failed to delete category.");
//       }
//     } catch (error: any) {
//       message.error(error);
//     }
//     fetchMenu();
//   };
//   useEffect(() => {
//     setLoading(true);
//     fetchMenu();
//   }, [page, pageSize, searchText]);

//   useEffect(() => {
//     fetchParentCategory();
//   }, [isDrawerOpen]);

//   const [items, setItems] = useState([
//     {
//       id: "1",
//       type: "Category",
//       value: "",
//       target: "Same Window",
//       priority: "1",
//       selectedValue: "",
//     },
//   ]);

//   const handleAdd = (index = items.length - 1) => {
//     const newItem = {
//       id: (items.length + 1).toString(),
//       type: "Category",
//       value: "",
//       target: "Same Window",
//       priority: (items.length + 1).toString(),
//       selectedValue: "",
//     };
//     const newItems = [...items];
//     newItems.splice(index + 1, 0, newItem);
//     setItems(newItems);
//   };

//   const handleMenuItemDelete = (id: any) => {
//     const updatedItems = items.filter((item) => item.id !== id);
//     setItems(updatedItems.length > 0 ? updatedItems : []);
//   };

//   const handleDragEnd = (result: any) => {
//     if (!result.destination) return;
//     const reorderedItems = [...items];
//     const [movedItem] = reorderedItems.splice(result.source.index, 1);
//     reorderedItems.splice(result.destination.index, 0, movedItem);
//     setItems(
//       reorderedItems.map((item, index) => ({
//         ...item,
//         priority: (index + 1).toString(),
//       }))
//     );
//   };

//   const handleMenuItems = (values: any) => {
//     setDrawerTitle("Menu Items");
//     setIsDrawerOpen(true);
//     console.log(values);
//   };

//   const columns: ColumnsType<Category> = [
//     {
//       title: "S. No",
//       dataIndex: "ID",
//       key: "ID",
//       width: "7%",
//       render: (_: any, __: Category, index: number) => {
//         return (page - 1) * pageSize + index + 1; // Adjust serial number based on current page and page size
//       },
//     },
//     {
//       title: "Menu Name",
//       dataIndex: "name",
//       key: "name",
//       width: "20%",
//       render: (_, record) => (
//         <div>
//           <div className=" font-semibold text-gray-600">{record.HindiName}</div>
//           <div className="  text-gray-600">{record.EnglishName}</div>
//         </div>
//       ),
//     },
//     // {
//     //   title: "Parent", dataIndex: "parent", key: "parent", width: "15%",
//     //   render: (_, record) => (
//     //     <div>
//     //       <div className=" font-semibold text-gray-600">{record.parentLng}</div>
//     //       <div className="  text-gray-600">{record.parent}</div>
//     //     </div>
//     //   ),
//     // },

//     {
//       title: "Last Modified On",
//       dataIndex: "lastModifiedOn",
//       key: "lastModifiedOn",
//       width: "30%",
//       align: "center",
//     },
//     // { title: "News Items", dataIndex: "newsItems", key: "newsItems", width: 100, align: "center", render: (newsItems) => <span>{newsItems} </span> },

//     {
//       title: <span className="font-semibold text-grey-500">Status</span>,
//       dataIndex: "status",
//       key: "status",
//       width: "20%",
//       render: (value: number, record) => (
//         <Popconfirm
//           title={`Are you sure you want to ${
//             value === 1 ? "deactivate" : "activate"
//           } this menu?`}
//           okText="Yes"
//           cancelText="No"
//           onConfirm={() => PinnedToggleStatus(record.ID, value)}
//           okButtonProps={{ danger: true }}
//         >
//           <Switch checked={value === 1} />
//         </Popconfirm>
//       ),
//     },

//     {
//       title: "Action",
//       key: "action",
//       width: 80,
//       render: (_, record) => {
//         const canEdit = checkPermission(1000113, "aEdit");
//         const canDelete = checkPermission(1000113, "aDelete");

//         const menu = (
//           <Menu>
//             {canEdit && (
//               <>
//                 <Menu.Item
//                   key="edit"
//                   icon={<EditOutlined />}
//                   onClick={() => handleEdit(record)}
//                 >
//                   Edit
//                 </Menu.Item>
//                 <Menu.Item
//                   key="seo"
//                   icon={<RiAlignItemHorizontalCenterLine />}
//                   onClick={() => handleMenuItems(record)}
//                 >
//                   Menu Items
//                 </Menu.Item>
//               </>
//             )}
//             {canDelete && (
//               <Popconfirm
//                 title="Are you sure you want to delete this category?"
//                 onConfirm={() => handleDelete(record)} // Corrected parameter
//                 okText="Yes"
//                 cancelText="No"
//                 okButtonProps={{ danger: true }}
//               >
//                 <button className=" w-full flex gap-2 text-[#dc2626]  hover:border-[#dc2626] hover:border pl-3 p-1 rounded-[4px] mt-1">
//                   <DeleteOutlined /> Delete
//                 </button>
//               </Popconfirm>
//             )}
//           </Menu>
//         );

//         return (
//           <Dropdown overlay={menu} trigger={["click"]} placement="bottomRight">
//             <Button
//               type="text"
//               className="bg-gray-200 "
//               icon={<EllipsisOutlined rotate={90} />}
//             />
//           </Dropdown>
//         );
//       },
//     },
//   ];
//   const getButtonLabel = () => {
//     if (drawerTitle === "Add New Category") return "Add New Menu";
//     if (drawerTitle === "Edit Category") return "Edit Menu";
//     if (drawerTitle === "Menu Items") return "Menu Items";
//     return "";
//   };

//   return (
//     <>
//       {checkPermission(1000113, "aView") ? (
//         <div className="bg-gray-100">
//           <h1 className="text-lg font-bold mb-4">Menus</h1>
//           <div className="bg-white p-5 rounded-md shadow-md">
//             <div className="flex justify-between items-center mb-4">
//               <Input
//                 placeholder="Search here"
//                 className="w-full lg:w-1/4 rounded-md"
//                 prefix={<SearchOutlined />}
//                 value={inputSearchText}
//                 onChange={(e) => {
//                   setInputSearchText(e.target.value);
//                   if (e.target.value === "") {
//                     setSearchText("");
//                     setPage(1);
//                   }
//                 }}
//                 onKeyPress={handleKeyPress}
//                 onPressEnter={handleSearch}
//                 allowClear
//               />
//               {checkPermission(1000113, "aAdd") && (
//                 <button className="btn" onClick={() => handleAddNewCategory()}>
//                   <PlusOutlined />
//                   Add
//                 </button>
//               )}
//             </div>

//             <Table
//               className="border rounded-md"
//               columns={columns}
//               dataSource={data}
//               loading={{
//                 spinning: loading,
//                 indicator: <Spin indicator={redLoaderIcon} />,
//               }}
//               rowKey="ID" // ✅ Yahan `ID` specify karein taaki unique key ka issue solve ho
//               pagination={{
//                 current: page,
//                 pageSize: pageSize,
//                 total: totalRecords,
//                 showSizeChanger: true,
//                 pageSizeOptions: ["10", "20", "50", "100"],
//                 showTotal: (total, range) =>
//                   `Showing ${range[0]}-${range[1]} of ${total} records`, // ✅ Add this line

//                 onChange: (newPage, newSize) => {
//                   setData([]); // ✅ Pehle data clear kar do taaki extra rows flash na ho

//                   setPage(newPage);
//                   setPageSize(newSize);
//                 },
//               }}
//               rowClassName={(_, index) =>
//                 index % 2 !== 0 ? "bg-gray-100" : "bg-white"
//               }
//               bordered={false}
//             />
//           </div>

//           {/* Drawer */}
//           <Drawer
//             placement="right"
//             width={
//               drawerTitle === "Edit Category" ||
//               drawerTitle === "Add New Category"
//                 ? "50%"
//                 : "65%"
//             }
//             onClose={handleDrawerClose}
//             open={isDrawerOpen}
//             maskClosable={false}
//           >
//             <div>
//               {/* Drawer Title and Tabs */}
//               {
//                 <button
//                   onClick={() => setDrawerTitle(drawerTitle)}
//                   className="py-2 rounded-md mb-8 text-red-600 font-semibold"
//                 >
//                   {getButtonLabel()}
//                 </button>
//               }

//               {/* Conditional Rendering Based on Active Section */}
//               {drawerTitle === "Edit Category" ||
//               drawerTitle === "Add New Category" ? (
//                 <>
//                   <Form form={form} layout="vertical" onFinish={handleSubmit}>
//                     <div className="flex gap-4">
//                       {/* Name (Hindi) */}
//                       <Form.Item
//                         label="Name (In Hindi)"
//                         name="nameHindi"
//                         rules={[
//                           {
//                             required: true,
//                             message: "Please enter category name in Hindi",
//                           },
//                         ]}
//                         className="w-1/2"
//                       >
//                         <Input placeholder="Enter here" />
//                       </Form.Item>

//                       {/* Name (English) */}
//                       <Form.Item
//                         label="Name (In English)"
//                         name="nameEnglish"
//                         rules={[
//                           {
//                             required: true,
//                             message: "Please enter category name in English",
//                           },
//                         ]}
//                         className="w-1/2"
//                       >
//                         <Input placeholder="Enter here" />
//                       </Form.Item>
//                     </div>

//                     <div className="flex justify-between gap-4">
//                       <Form.Item
//                         label="Parent Category"
//                         name="parentCategory"
//                         className="w-1/2"
//                       >
//                         <Select placeholder="Select Parent Category">
//                           {parentCategories.map((category) => (
//                             <Select.Option
//                               key={category.parentID}
//                               value={category.parentID}
//                             >
//                               {category.parentName}
//                             </Select.Option>
//                           ))}
//                         </Select>
//                       </Form.Item>

//                       {/* Upload Category Image */}
//                     </div>

//                     {/* Submit Button */}
//                     <Form.Item>
//                       <button
//                         className="btn"
//                         type="button"
//                         onClick={handleSave}
//                       >
//                         Save
//                       </button>
//                     </Form.Item>
//                   </Form>
//                 </>
//               ) : (
//                 <Form
//                   form={form}
//                   layout="vertical"
//                   onFinish={handleSubmit}
//                   initialValues={{
//                     standout: "No",
//                   }}
//                 >
//                   {/* Page URL */}

//                   <div className="grid grid-cols-2 gap-4">
//                     <Form.Item label="Name (In Hindi)" name="url">
//                       <Input placeholder="Enter Name" disabled />
//                     </Form.Item>

//                     <Form.Item label="Name (In English)" name="metaTitle">
//                       <Input placeholder="Enter Name" disabled />
//                     </Form.Item>
//                   </div>

//                   <p className="text-gray-600 font-semibold text-sm mb-5">
//                     You can add items a menu by choosing a category or page.
//                   </p>

//                   <DragDropContext onDragEnd={handleDragEnd}>
//                     <Droppable droppableId="droppable">
//                       {(provided) => (
//                         <div
//                           {...provided.droppableProps}
//                           ref={provided.innerRef}
//                         >
//                           {items.map((item, index) => (
//                             <Draggable
//                               key={item.id}
//                               draggableId={item.id}
//                               index={index}
//                             >
//                               {(provided) => (
//                                 <Space
//                                   ref={provided.innerRef}
//                                   {...provided.draggableProps}
//                                   className="flex mb-4 items-center"
//                                 >
//                                   <span
//                                     {...provided.dragHandleProps}
//                                     className="cursor-grab text-gray-500"
//                                   >
//                                     <MdOutlineDragIndicator size={20} />
//                                   </span>
//                                   <Select
//                                     defaultValue={item.type}
//                                     placeholder="Link to"
//                                     className="w-44"
//                                     onChange={(value) => {
//                                       const newItems = [...items];
//                                       newItems[index].type = value;
//                                       newItems[index].value = "";
//                                       setItems(newItems);
//                                     }}
//                                   >
//                                     <Option value="Category">Category</Option>
//                                     <Option value="Page">Page</Option>
//                                     <Option value="Link">Link</Option>
//                                   </Select>
//                                   {item.type === "Link" ? (
//                                     <>
//                                       <Input
//                                         placeholder="Title"
//                                         className="w-44"
//                                         // value={item.title}
//                                         onChange={() => {
//                                           const newItems = [...items];
//                                           // newItems[index].title = e.target.value;
//                                           setItems(newItems);
//                                         }}
//                                       />
//                                       <Input
//                                         placeholder="URL"
//                                         className="w-44"
//                                         // value={item.url}
//                                         onChange={() => {
//                                           const newItems = [...items];
//                                           // newItems[index].url = e.target.value;
//                                           setItems(newItems);
//                                         }}
//                                       />
//                                     </>
//                                   ) : (
//                                     <>
//                                       <Select
//                                         placeholder="Choose one"
//                                         className="w-44"
//                                         value={item.value}
//                                         onChange={(value) => {
//                                           const newItems = [...items];
//                                           newItems[index].value = value;
//                                           newItems[index].selectedValue = value;
//                                           setItems(newItems);
//                                         }}
//                                       >
//                                         <Option value="Page1">Page 1</Option>
//                                         <Option value="Page2">Page 2</Option>
//                                       </Select>
//                                       {/* <Input type='text' className="w-40" value={item.selectedValue} /> */}
//                                       <Input
//                                         className="w-44"
//                                         value={item.selectedValue}
//                                         onChange={(e) => {
//                                           const newItems = [...items];
//                                           newItems[index].selectedValue =
//                                             e.target.value;
//                                           setItems(newItems);
//                                         }}
//                                         placeholder="Enter manually"
//                                       />
//                                     </>
//                                   )}
//                                   <Select
//                                     defaultValue={item.target}
//                                     className="w-44"
//                                   >
//                                     <Option value="Same Window">
//                                       Same Window
//                                     </Option>
//                                     <Option value="New Window">
//                                       New Window
//                                     </Option>
//                                   </Select>
//                                   {/* <Input value={item.priority} className="w-12"  /> */}
//                                   <div className="flex gap-3 ml-5">
//                                     <button
//                                       className="bg-red-500 hover:bg-red-600 text-white py-1 px-2 rounded-md"
//                                       onClick={() => handleAdd(index)}
//                                     >
//                                       <PlusOutlined />
//                                     </button>
//                                     <button
//                                       className="border border-dashed border-red-500 text-red-500 hover:text-red-600 hover:border-red-600 py-1 px-2 rounded-md"
//                                       onClick={() =>
//                                         handleMenuItemDelete(item.id)
//                                       }
//                                     >
//                                       <DeleteOutlined />
//                                     </button>
//                                   </div>
//                                 </Space>
//                               )}
//                             </Draggable>
//                           ))}
//                           {provided.placeholder}
//                         </div>
//                       )}
//                     </Droppable>
//                   </DragDropContext>
//                   {items.length === 0 && (
//                     <Button
//                       type="dashed"
//                       onClick={() => handleAdd()}
//                       icon={<PlusOutlined />}
//                       block
//                     >
//                       Add New Item
//                     </Button>
//                   )}
//                 </Form>
//               )}
//             </div>
//           </Drawer>
//         </div>
//       ) : (
//         <div className="h-full flex justify-center items-center">
//           <Permissiondenied />
//         </div>
//       )}
//     </>
//   );
// }

