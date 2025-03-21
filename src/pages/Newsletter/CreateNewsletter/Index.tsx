import { useState, useEffect } from "react";
import { Table, Button, Input, Dropdown, Menu, Popconfirm, Drawer } from "antd";
import {
  SearchOutlined,
  EyeOutlined,
  EditOutlined,
  DeleteOutlined,
  EllipsisOutlined,
  PlusOutlined,
} from "@ant-design/icons";
import type { ColumnsType } from "antd/es/table";
import AddNews from "./AddNews";
import EditNews from "./EditNews";
import ViewsNews from "./ViewsNews";
import featuredFetch from "../../../utils/featured-fetch";
import { ApiResult } from "../../../utils/api-common";
import { parseAsInteger, parseAsString, useQueryState } from "nuqs";
import { createQueryString } from "../../../utils/helpers";
import Permissiondenied from "../../notFound/Permissiondenied";
import React from "react";
// import { IoCreateOutline } from "react-icons/io5";
import { MdOutlineManageHistory } from "react-icons/md";
// import React from 'react';

interface Newsletter {
  key: string;
  id: number;
  name: string;
  title: string;
  scheduledFor: string;
  sentOn: string;
}

const Index = () => {
  const [drawerContent, setDrawerContent] = useState("");
  const [editTagData, setEditTagData] = useState<Newsletter | null>(null);
  const [data, setData] = useState<Newsletter[]>([]);
  const [loading, setLoading] = useState(false);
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
    fetchNewsletters();
  }, [page, searchText, pageSize]);

  const fetchNewsletters = async () => {
    setLoading(true);
    const query = createQueryString({
      page: page,
      recPerPage: pageSize,
      serchKey: searchText,
    });
    try {
      const response = await featuredFetch<ApiResult<{
        paginationInfo: any;
        data: Newsletter[];
      }> | null>({
        input: `newsletter/list?${query}`,
        init: {
          method: "GET",
          headers: {
            source: "web-admin",
            "Content-Type": "application/json",
            Authorization: `Bearer ${localStorage.getItem("CMS_TOKEN")}`,
          },
        },
      });

      if (response?.status === 1 && response.payload?.data) {
        const formattedData = response.payload.data.map(
          (item: any, index: number) => ({
            key: String(index),
            id: item.uniqueId,
            name: item.newsletterName,
            title: item.subjectLine,
            // scheduledFor: formatDate(item.scheduledFor),
            scheduledFor: new Date(item.scheduledFor * 1000).toLocaleString("en-IN",{ timeZone: "Asia/Kolkata" }
            ),
            // sentOn: new Date(item.sentOn * 1000).toLocaleString(),
            sentOn: formatDate(item.updatedOn || item.createdOn),
            newsletterData: {
              titles: item.newsletterData?.titles || [],
              storyids: item.newsletterData?.storyids || [],
            },
          })
        );
        setData(formattedData);
        setTotalRecords(response.payload.paginationInfo?.total || 0);
      }
    } catch (error) {
      console.error("Error fetching newsletters:", error);
    }
    setLoading(false);
  };

  const formatDate = (timestamp: number | null): string => {
    if (!timestamp) return "N/A";
    const date = new Date(timestamp * 1000);
    const day = String(date.getDate()).padStart(2, "0");
    const month = String(date.getMonth() + 1).padStart(2, "0"); // Month starts from 0
    const year = date.getFullYear();
    return `${day}/${month}/${year}`;
  };

  const handleDrawerOpen = (
    type: "AddNews" | "EditNews" | "ViewsNews",
    record: Newsletter | null = null
  ) => {
    setDrawerContent(type);
    setEditTagData(record || null);
    setOpen(true);
  };

  const handleDelete = async (NewsId: number) => {
    try {
      const response = await featuredFetch<ApiResult<{ message: string }>>({
        input: `newsletter/delete/${NewsId}`,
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
        fetchNewsletters();
      } else {
        console.error("Failed to delete News:", response?.payload?.message);
      }
    } catch (error) {
      console.error("Error deleting News:", error);
    }
  };
  const canEdit = checkPermission(1000073, "aEdit");
  const canDelete = checkPermission(1000073, "aDelete");
  const hasPermission = canEdit || canDelete;

  const columns: ColumnsType<Newsletter> = [
    // {
    //     title: "S.No.",
    //     dataIndex: "key",
    //     key: "key",
    //     render: (_: any, __: any, index: number) => index + 1,
    //   },
    {
      title: "S. No",
      dataIndex: "serial",
      key: "serial",
      width: "7%",
      render: (_: any, __: Newsletter, index: number) => {
        return (page - 1) * pageSize + index + 1;
      },
    },
    {
      title: "Name",
      dataIndex: "name",
      key: "name",
      width: "50%",
      render: (text: string, record: Newsletter) => (
        <div>
          <div className="font-medium">{text}</div>
          <div className="text-gray-500 text-sm">{record.title}</div>
        </div>
      ),
    },
    {
      title: "Scheduled For",
      dataIndex: "scheduledFor",
      key: "scheduledFor",
      width: "20%",
    },
    {
      title: "Sent On",
      dataIndex: "sentOn",
      key: "sentOn",
      width: "20%",
    },
  
  ];

  if(hasPermission){
   columns.push(
    {
      title: "Action",
      key: "action",
      width: 100,
      render: (_, record) => {
       
        const menu = (
          <Menu>
            {canEdit && (
              <Menu.Item
                key="edit"
                icon={<EditOutlined />}
                onClick={() => handleDrawerOpen("EditNews", record)}
              >
                Edit
              </Menu.Item>
            )}
            <Menu.Item
              key="view"
              icon={<EyeOutlined />}
              onClick={() => handleDrawerOpen("ViewsNews", record)}
            >
              View
            </Menu.Item>

            {canDelete && (
              <Menu.Item key="delete">
                <Popconfirm
                  title="Are you sure you want to delete this newsletter?"
                  onConfirm={() => handleDelete(record.id)}
                  okText="YES"
                  okButtonProps={{ danger: true }}
                  cancelText="No"
                >
                  <div className="flex items-center text-red-500">
                    <DeleteOutlined className="mr-2" />
                    Delete
                  </div>
                </Popconfirm>
              </Menu.Item>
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
    }
   )
  }

  return (
    <div>
      {checkPermission(1000073, "aView") ? (
        <>
          <h1 className="text-lg font-bold mb-4 flex"><MdOutlineManageHistory className="mr-1 mt-[6px] text-[18px]"/>Manage Newsletter</h1>

          <div className="p-5 bg-white rounded-lg shadow-sm">
            <div className="flex justify-between items-center mb-6">
              <Input
                placeholder="Search here"
                prefix={<SearchOutlined />}
                className="w-[302px]"
                value={inputSearchText}
                //  onChange={(e) => setInputSearchText(e.target.value)}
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

              <button
                className="btn"
                onClick={() => handleDrawerOpen("AddNews")}
                disabled={!checkPermission(1000073, "aAdd")}
              >
                <PlusOutlined /> Add
              </button>
            </div>

            <Table
              columns={columns}
              dataSource={data}
              loading={loading}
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
            />
          </div>

          {/* Drawer Component */}
          <Drawer
            placement="right"
            width={720}
            onClose={() => setOpen(false)}
            open={open}
          >
            {drawerContent === "AddNews" && (
              <AddNews Index={fetchNewsletters} setOpen={setOpen} open={open} />
            )}
            {drawerContent === "EditNews" && (
              <EditNews
                Index={fetchNewsletters}
                setOpen={setOpen}
                editData={editTagData}
              />
            )}
            {drawerContent === "ViewsNews" && <ViewsNews />}
          </Drawer>
        </>
      ) : (
        // <p>You do not have permission to view this page.</p>
        <Permissiondenied />
      )}
    </div>
  );
};

export default Index;
