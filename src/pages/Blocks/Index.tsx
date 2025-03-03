import React, { useState, useEffect } from "react";
import {
  Table,
  Input,
  Drawer,
  Popconfirm,
  Switch,
  message,
  Button,
  Menu,
  Dropdown,
} from "antd";
import {
  SearchOutlined,
  EditOutlined,
  DeleteOutlined,
  PlusOutlined,
  MoreOutlined,
} from "@ant-design/icons";
import AddBlock from "./AddBlock";
import EditBlock from "./EditBlock";
import featuredFetch from "../../utils/featured-fetch";
import { ApiResult } from "../../utils/api-common";
import { parseAsInteger, parseAsString, useQueryState } from "nuqs";
import { createQueryString } from "../../utils/helpers";
import Permissiondenied from "../notFound/Permissiondenied";
import { SiCodeblocks } from "react-icons/si";
import { ColumnsType } from "antd/es/table";

interface BlockData {
  key: number;
  blockNameHindi: string;
  blockNameEnglish: string;
  lastModified: string;
  status: string;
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
  const [totalRecords, setTotalRecords] = useState(0);
  const [data, setData] = useState<BlockData[]>([]);

  const [drawerContent, setDrawerContent] = useState<
    "AddBlock" | "EditBlock" | ""
  >("");
  const [selectedBlock, setSelectedBlock] = useState<BlockData | null>(null);
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState<boolean>(false);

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
    fetchBlocks();
  }, [page, searchText, pageSize]);

  const fetchBlocks = async () => {
    setLoading(true);

    const query = createQueryString({
      page: page,
      recPerPage: pageSize,
      searchKey: searchText,
      // orderBy: "asc",
    });
    try {
      const response = await featuredFetch<ApiResult<{
        paginationInfo: any;
        data: BlockData[];
      }> | null>({
        input: `block/list?${query}`,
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
        const formattedData = response.payload.data.map((block: any) => ({
          key: block.uniqueId,
          blockNameHindi: block.blockName,
          blockNameEnglish: block.blockNameLng,
          lastModified: block.lastUpdated,
          // lastModified: new Date(block.updatedOn * 1000).toLocaleDateString(),
          // lastModified: formatDate(block.updatedOn || block.createdOn),
          // lastModified: block.updatedOn 
          // ? new Date(block.updatedOn * 1000).toLocaleDateString("en-IN", { timeZone: "Asia/Kolkata" })
          // : new Date(block.createdOn * 1000).toLocaleDateString("en-IN", { timeZone: "Asia/Kolkata" }),
        
          status: block.status,
          codeText: block.codeText,
          contentCount: block.contentCount,
          description: block.description,
          displayLogic: block.displayLogic,
          isForSideBar: block.isForSideBar,
          isPaged: block.isPaged,
          linkURL: block.linkURL,
          templateId: block.templateId,
          uniqueId: block.uniqueId,
          visibility: block.visibility,
          // updatedOn: block.updatedOn,
         
          categories: block.categories,
          storyType: block.storyType,
        }));

        setData(formattedData);
        setTotalRecords(response.payload.paginationInfo?.total);
      } else {
        message.error("Failed to fetch data.");
      }
    } catch (error) {
      console.error("Error fetching blocks:", error);
      message.error("An error occurred while fetching data.");
    } finally {
      setLoading(false);
    }
  };

  // const formatDate = (timestamp: number | null): string => {
  //   if (!timestamp) return "N/A";
  //   const date = new Date(timestamp * 1000);
  //   const day = String(date.getDate()).padStart(2, "0");
  //   const month = String(date.getMonth() + 1).padStart(2, "0"); // Month starts from 0
  //   const year = date.getFullYear();
  //   return `${day}/${month}/${year}`;
  // };

  const handleDrawerOpen = (
    content: "AddBlock" | "EditBlock",
    record?: BlockData
  ) => {
    setDrawerContent(content);
    setSelectedBlock(record || null);
    setOpen(true);
  };

  const handleDelete = async (blockId: number) => {
    try {
      const response = await featuredFetch<ApiResult<{ message: string }>>({
        input: `block/delete/${blockId}`,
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
        fetchBlocks();
      } else {
        console.error("Failed to delete user:", response?.payload?.message);
      }
    } catch (error) {
      console.error("Error deleting user:", error);
    }
  };

  const PinnedToggleStatus = async (pageId: number, currentStatus: number) => {
    try {
      // Optimistically update UI
      setData((prev) =>
        prev.map((user) =>
          user.key === pageId
            ? { ...user, userStatus: currentStatus === 1 ? 0 : 1 }
            : user
        )
      );

      const response = await featuredFetch<ApiResult<{ message: string }>>({
        input: `/block/status/${pageId}`,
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

      console.log("API Response:", response);

      if (response?.status === 1) {
        message.success("Block status updated successfully.");
        fetchBlocks();
      } else {
        message.error(
          response?.payload?.message || "Failed to update user status."
        );
        // Revert local state on failure
        setData((prev) =>
          prev.map((user) =>
            user.key === pageId ? { ...user, userStatus: currentStatus } : user
          )
        );
      }
    } catch (error) {
      console.error("Error updating user status:", error);
      message.error("Failed to update user status.");
      // Revert local state on error
      setData((prev) =>
        prev.map((user) =>
          user.key === pageId ? { ...user, userStatus: currentStatus } : user
        )
      );
    }
  };

    // Action Permission 
    const canEdit = checkPermission(1000042, "aEdit");
    const canDelete = checkPermission(1000042, "aDelete");
    const hasPermission = canEdit || canDelete;

  const columns: ColumnsType<any> = [
    {
      title: "S.No.",
      dataIndex: "key",
      key: "key",
      width: "7%",
      render: (_: any, __: any, index: number) => index + 1,
    },
    {
      title: "Block Name",
      dataIndex: "blockNameHindi",
      key: "blockNameHindi",
      render: (_text: string, record: BlockData) => (
        <div>
          <div className="font-semibold text-gray-500">
            {record.blockNameHindi}
          </div>
          <div className="text-sm text-gray-500">{record.blockNameEnglish}</div>
        </div>
      ),
    },
    { title: "Last Modified", dataIndex: "lastModified", key: "lastModified" },
    // {
    //   title: "Status",
    //   dataIndex: "status",
    //   key: "status",
    //   render: (value: string) => (
    //     <Popconfirm
    //       title={`Are you sure you want to ${
    //         value === "Active" ? "deactivate" : "activate"
    //       } this block?`}
    //       okText="Yes"
    //       cancelText="No"
    //     >
    //       <Switch checked={value === "Active"} className="custom-switch" />
    //     </Popconfirm>
    //     // <Switch checked={value === "Active"} className="custom-switch" />
    //   ),
    // },
    {
      title: "Status",
      dataIndex: "status",
      key: "status",
      render: (value: number, record: any) => (
        <Popconfirm
          title={`Are you sure you want to ${
            value === 1 ? "deactivate" : "activate"
          } this user?`}
          okText="YES"
          okButtonProps={{ danger: true }}
          cancelText="No"
          onConfirm={() => PinnedToggleStatus(record.key, value)}
        >
          <Switch checked={value === 1} />
        </Popconfirm>
      ),
    },

   
  ];

  if(hasPermission){
    columns.push(
      {
        title: "Action",
        key: "action",
        render: (_: any, record: BlockData) => {
         
          const menu = (
            <Menu>
              {canEdit && (
                <Menu.Item
                  key="edit"
                  onClick={() => handleDrawerOpen("EditBlock", record)}
                >
                  <EditOutlined className="text-blue-600" /> Edit
                </Menu.Item>
              )}
              {canDelete && (
                <Menu.Item key="delete">
                  <Popconfirm
                    title="Are you sure you want to delete this role?"
                    onConfirm={() => handleDelete(record.key)}
                    okText="YES"
                    okButtonProps={{ danger: true }}
                    cancelText="No"
                  >
                    <DeleteOutlined className="text-red-500" /> Delete
                  </Popconfirm>
                </Menu.Item>
              )}
            </Menu>
          );
  
          return (
            <Dropdown overlay={menu} trigger={["click"]}>
              <Button type="text">
                <MoreOutlined className="text-xl text-gray-600 hover:text-black cursor-pointer" />
              </Button>
            </Dropdown>
          );
        },
      }
    )
  }

  return (
    <div>
      {checkPermission(1000042, "aView") ? (
        <>
          <h1 className="text-lg font-bold mb-4 flex"><SiCodeblocks className="mr-1 mt-[6px] text-[14px]"/>Blocks</h1>

          <div className="p-5 bg-white rounded-lg shadow-sm">
            <div className="flex space-x-3 justify-between mb-4">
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
              {checkPermission(1000042, "aAdd") && (
                <button
                  className="btn"
                  onClick={() => handleDrawerOpen("AddBlock")}
                >
                  <PlusOutlined /> Add
                </button>
              )}
            </div>

            <Table
              columns={columns}
              dataSource={data}
              loading={loading}
              className="border rounded-md"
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

            <Drawer
              width="80%"
              onClose={() => setOpen(false)}
              open={open}
              maskClosable={false}
            >
              {drawerContent === "AddBlock" ? (
                <AddBlock setOpen={setOpen} Index={fetchBlocks} open={open}/>
              ) : (
                <EditBlock
                  Editdata={selectedBlock}
                  Index={fetchBlocks}
                  setOpen={setOpen}
                />
              )}
            </Drawer>
          </div>
        </>
      ) : (
        // <p>You do not have permission to view this page.</p>
        <Permissiondenied />
      )}
    </div>
  );
};

export default Index;
