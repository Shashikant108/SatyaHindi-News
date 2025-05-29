import React, { useEffect, useState } from "react";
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
  Tooltip,
  Checkbox,
  message,
} from "antd";
import {
  SearchOutlined,
  PlusOutlined,
  EditOutlined,
  DeleteOutlined,
  EllipsisOutlined,
  // TagOutlined,
  BlockOutlined,
  DownOutlined,
} from "@ant-design/icons";
import type { ColumnsType } from "antd/es/table";
import AddPage from "./AddContant";
import EditPage from "./EditContant";
import ManageSeo from "./ManageSeo";
import PageBlocks from "./PageBlock/PageBlocks";
import featuredFetch from "../../utils/featured-fetch";
import { ApiResult } from "../../utils/api-common";
import { parseAsInteger, parseAsString, useQueryState } from "nuqs";
import { MdOutlinePages } from "react-icons/md";
import { createQueryString, usePermissions } from "../../utils/helpers";
import Permissiondenied from "../notFound/Permissiondenied";
// import { Checkbox } from "antd";

interface Page {
  key: number;
  pages: string;
  pageslug: string;
  status: "Active" | "Inactive";
  pageNameHindi: string;
  pageNameEnglish: string;
  modified: string;
}

const Page: React.FC = () => {
  const [checkedRow, setCheckedRow] = useState<number | null>(null);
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
  const { checkPermission } = usePermissions();

  // Define separate state variables for start and end dates
  // const [startDate, setStartDate] = useQueryState('from', parseAsString.withDefault(''));
  // const [endDate, setEndDate] = useQueryState('to', parseAsString.withDefault(''));
  const [open, setOpen] = useState(false);
  const [drawerContent, setDrawerContent] = useState<string>("");
  const [editTagData, setEditTagData] = useState<Page | null>(null);
  const [rolesList, setRoleslist] = useState<Page[]>([]);
  const [openPageBlocks, setOpenPageBlocks] = useState(false);
  const [selectedRecord, setSelectedRecord] = useState<Page | null>(null);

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
    fetchPages();
  }, [page, pageSize, searchText]);

  const fetchPages = async () => {
    const query = createQueryString({
      page,
      recPerPage: pageSize,
      searchKey: searchText,
    });
    try {
      const response = await featuredFetch<ApiResult<{
        paginationInfo: any;
        data: Page[];
      }> | null>({
        input: `page/list?${query}`,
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
        const fetchedData: any = response.payload.data.map((item: any) => ({
          key: item.uniqueId,
          pages: item.pageName,
          pageslug: item.pageSlug,
          // status: item.status === 1 ? 'Active' : 'Inactive',
          homepage: item.isFrontPage,
          status: item.status,
          visibility: item.status === 1 ? "Visible" : "Hidden",
          pageNameHindi: item.pageNameLng,
          pageNameEnglish: item.pageName,
          description: item.description,
          redirectURL: item.redirectURL,
          modified: item.lastUpdated,
          // ? new Date(item.updatedOn * 1000).toLocaleDateString()
          // : new Date(item.createdOn * 1000).toLocaleDateString(),
          // modified: formatDate(item.updatedOn || item.createdOn),
        }));
        setRoleslist(fetchedData);
        setTotalRecords(response.payload.paginationInfo?.total);
        const homePageIndex = fetchedData.findIndex(
          (item: any) => item.homepage === 1
        );
        setCheckedRow(homePageIndex !== -1 ? homePageIndex : null);
      } else {
        message.error(response.error);
      }
    }
    catch (error: any) {
      error
        ?.split(",")
        .map((e: string) => e.trim())
        .forEach((err: string) => message.error(err, 2));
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

  const handleDelete = async (userId: number) => {
    try {
      const response = await featuredFetch<ApiResult<{ message: string }>>({
        input: `page/delete/${userId}`,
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
        fetchPages();
      } else {
        message.error("Failed to delete user:", response?.payload?.message);
      }
    }
    catch (error: any) {
      error
        ?.split(",")
        .map((e: string) => e.trim())
        .forEach((err: string) => message.error(err, 2));
    }
  };

  const PinnedToggleStatus = async (pageId: number, currentStatus: number) => {
    try {
      // Optimistically update UI
      setRoleslist((prev) =>
        prev.map((user) =>
          user.key === pageId
            ? { ...user, userStatus: currentStatus === 1 ? 0 : 1 }
            : user
        )
      );

      const response = await featuredFetch<ApiResult<{ message: string }>>({
        input: `/page/status/${pageId}`,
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
        message.success("Page status updated successfully.");
        fetchPages();
      } else {
        message.error(
          response?.payload?.message || "Failed to update user status."
        );
        // Revert local state on failure
        setRoleslist((prev) =>
          prev.map((user) =>
            user.key === pageId ? { ...user, userStatus: currentStatus } : user
          )
        );
      }
    } catch (error: any) {
      message.error(error);
      setRoleslist((prev) =>
        prev.map((user) =>
          user.key === pageId ? { ...user, userStatus: currentStatus } : user
        )
      );
    }
  };

  const handleHomePageToggle = async (pageId: number, index: number) => {
    const newCheckedRow = checkedRow === index ? null : index;

    try {
      const response = await featuredFetch<ApiResult<{ message: string }>>({
        input: `/page/home`,
        init: {
          method: "PUT",
          headers: {
            source: "web-admin",
            "Content-Type": "application/json",
            Authorization: `Bearer ${localStorage.getItem("CMS_TOKEN")}`,
          },
          body: JSON.stringify({
            pageId,
            isHomePage: newCheckedRow !== null ? 1 : 0,
          }),
        },
      });

      if (response?.status === 1) {
        setCheckedRow(newCheckedRow);
        fetchPages();
        message.success("HomePage status updated successfully.");
      } else {
        message.error(response?.payload?.message);
      }
    }
    catch (error: any) {
      error
        ?.split(",")
        .map((e: string) => e.trim())
        .forEach((err: string) => message.error(err, 2));
    }
  };

  const handleDrawerOpen = (
    content: "AddPage" | "EditPage" | "ManageSeo" | "PageBlocks",
    record?: Page
  ) => {
    setDrawerContent(content);
    setEditTagData(record || null);
    setOpen(true);
  };

  const handlePageBlocksOpen = (record: Page) => {
    setEditTagData(record);
    setSelectedRecord(record);
    setOpenPageBlocks(true);
  };

  const columns: ColumnsType<Page> = [
    {
      title: "S.No.",
      dataIndex: "key",
      key: "key",
      width: "7%",
      render: (_: any, __: any, index: number) => index + 1,
    },
    {
      title: "Page Name",
      dataIndex: "pageNameHindi",
      key: "pageNameHindi",
      render: (_: string, record: Page) => (
        <div>
          <p className="font-semibold text-gray-500">{record.pageNameHindi}</p>
          <p className="text-sm text-gray-500">{record.pageNameEnglish}</p>
        </div>
      ),
    },
    {
      title: "Last Modified On",
      dataIndex: "modified",
      key: "modified",
    },

    {
      title: "Is HomePage",
      dataIndex: "homepage",
      key: "homepage",
      render: (_: any, record: any, index: number) => (
        <Checkbox
          checked={checkedRow === index || record.homepage === 1}
          onChange={() => handleHomePageToggle(record.key, index)}
        />
      ),
    },

    {
      title: "Status",
      dataIndex: "status",
      key: "status",
      render: (value: number, record) => (
        <Popconfirm
          title={`Are you sure you want to ${value === 1 ? "deactivate" : "activate"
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
    {
      title: "Action",
      key: "action",
      render: (record) => {
        const canEdit = checkPermission("pages", "aEdit");
        const canDelete = checkPermission("pages", "aDelete");
        const menu = (
          <Menu>
            {canEdit && (
              <Menu.Item
                key="edit"
                icon={<EditOutlined />}
                onClick={() => handleDrawerOpen("EditPage", record)}
              >
                Edit
              </Menu.Item>
            )}

            {canDelete && (
              <Tooltip title="Delete">
                <Popconfirm
                  title="Are you sure you want to delete this page?"
                  onConfirm={() => handleDelete(record.key)}
                  okText="YES"
                  okButtonProps={{ danger: true }}
                  cancelText="No"
                >
                  <Button
                    type="link"
                    icon={<DeleteOutlined />}
                    style={{ color: "#FF4D4F" }}
                  >
                    Delete
                  </Button>
                </Popconfirm>
              </Tooltip>
            )}

            <Menu.Item
              key="pageblocks"
              icon={<BlockOutlined />}
              onClick={() => handlePageBlocksOpen(record)}
            >
              Page Blocks
            </Menu.Item>

            {/* {canEdit && (
              <Menu.Item
                key="seo"
                icon={<TagOutlined />}
                onClick={() => handleDrawerOpen("ManageSeo", record)}
              >
                Manage SEO
              </Menu.Item>
            )} */}
          </Menu>
        );
        return (
          <Dropdown overlay={menu} trigger={["click"]} placement="bottomLeft">
            <Button type="text" icon={<EllipsisOutlined rotate={90} />} />
          </Dropdown>
        );
      },
    },
  ];


  const handleMenuClick = (e:any) => {
    const baseURL = import.meta.env.VITE_BASE_PORTAL_URL; 
  
    if (e.key === "view") {
      window.open(`${baseURL}/`, "_blank"); 
    } else if (e.key === "preview") {
      window.open(`${baseURL}?mode=preview`, "_blank"); 
    }
  };

  const menu = (
    <Menu onClick={handleMenuClick}>
      <Menu.Item key="view">View This Page</Menu.Item>
      <Menu.Item key="preview">Preview This Page</Menu.Item>
    </Menu>
  );

  return (
    <>
      {checkPermission("pages", "aView") ? (
        <div className="bg-gray-100">
          <h1 className="text-lg font-bold mb-4 flex">
            <MdOutlinePages className="mr-1 mt-[5px] text-[17px]" />
            Pages
          </h1>
          <div className="bg-white p-5 rounded-md shadow-md">
            <div className="flex justify-between items-center mb-4 ">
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
              <Space>
                {checkPermission("pages", "aAdd") && (
                  <button
                    className="btn"
                    onClick={() => handleDrawerOpen("AddPage")}
                  >
                    <PlusOutlined /> Add
                  </button>
                )}
              </Space>
            </div>

            <Table
              columns={columns}
              dataSource={rolesList}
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
              className="border rounded-md "
            />
          </div>
          <Drawer
            title={
              drawerContent === "AddPage"
                ? "Add Page"
                : drawerContent === "ManageSeo"
                  ? "Manage SEO"
                  : "Edit Page"
            }
            width={720}
            onClose={() => setOpen(false)}
            open={open}
            bodyStyle={{ paddingBottom: 80 }}
            maskClosable={false}
          >
            {drawerContent === "AddPage" ? (
              <AddPage fetchPages={fetchPages} setOpen={setOpen} open={open} />
            ) : drawerContent === "EditPage" ? (
              <EditPage
                Editdata={editTagData}
                fetchPages={fetchPages}
                setOpen={setOpen}
              />
            ) : (
              <ManageSeo />
            )}
          </Drawer>

          {/* <Drawer className="relative"
            width="84%"
            onClose={() => setOpenPageBlocks(false)}
            open={openPageBlocks}
            maskClosable={false}
          >
            <PageBlocks
              record={selectedRecord}
              setOpenPageBlocks={setOpenPageBlocks}
              openPageBlocks={openPageBlocks}
              fetchPages={fetchPages}
            />

<div className="absolute top-4 right-4 z-50">
      <Dropdown overlay={menu} trigger={["click"]}>
        <button className="btn flex items-center gap-1">
          Action <DownOutlined />
        </button>
      </Dropdown>
    </div>
          </Drawer> */}


// ✅ Drawer with dropdown
          <Drawer
            className="relative"
            width="84%"
            onClose={() => setOpenPageBlocks(false)}
            open={openPageBlocks}
            maskClosable={false}
          >
            <PageBlocks
              record={selectedRecord}
              setOpenPageBlocks={setOpenPageBlocks}
              openPageBlocks={openPageBlocks}
              fetchPages={fetchPages}
            />

            <div className="absolute top-4 right-4 z-50">
              <Dropdown overlay={menu} trigger={["click"]}>
                <button className="btn flex items-center gap-1">
                  Action <DownOutlined />
                </button>
              </Dropdown>
            </div>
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

export default Page;
