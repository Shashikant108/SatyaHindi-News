import { useEffect, useState } from "react";
import type { ColumnsType } from "antd/es/table";

import {
  Table,
  Space,
  Drawer,
  Button,
  Dropdown,
  Popconfirm,
  Menu,
  Input,
  message,
} from "antd";
import AddChampaign from "./AddChampaign";
import EditChampaign from "./EditChampaign";
import {
  DeleteOutlined,
  EditOutlined,
  EllipsisOutlined,
  PlusOutlined,
  SearchOutlined,
} from "@ant-design/icons";
import { parseAsInteger, parseAsString, useQueryState } from "nuqs";

import { MdCampaign } from "react-icons/md";
import featuredFetch from "../../utils/featured-fetch";
import { ApiResult } from "../../utils/api-common";
import { createQueryString, usePermissions } from "../../utils/helpers";
import Permissiondenied from "../notFound/Permissiondenied";
import React from "react";

interface Campaign {
    id: number;
  adCompany: string;
  campaignCode: string;
  cpcRate: number;
  cpmRate: number;
  lastModifiedOn: string;
}

const Index = () => {
  const [isAddDrawerOpen, setIsAddDrawerOpen] = useState(false);
  const [isEditDrawerOpen, setIsEditDrawerOpen] = useState(false);
  const [editRecord, setEditRecord] = useState<Campaign | null>(null);
  const [campaignData, setCampaignData] = useState<Campaign[]>([]);
//   const [loading, setLoading] = useState(false);
  const { checkPermission } = usePermissions();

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
    fetchdata();
  }, [searchText, page, pageSize]);

  const fetchdata = async () => {
    const query = createQueryString({
      page: page,
      recPerPage: pageSize,
      q: searchText,
    });
    try {
      const response = await featuredFetch({
        input: `/campaign/list?${query}`,
        init: {
          method: "GET",
          headers: {
            source: "web-admin",
            "Content-Type": "application/json",
            Authorization: `Bearer ${localStorage.getItem("CMS_TOKEN")}`,
          },
        },
      });
      if (response?.status === 1) {
        const fetchedData = response.payload.data.map((item: any) => ({
          key: String(item.ID),
          id: item.ID,
          name: item.adCompany,
          cpcrate: item.cpcRate,
          cpmrate: item.cpmRate,
          currency: item.currency,
        }));
        setCampaignData(fetchedData);
        setTotalRecords(
          response.payload.paginationInfo?.total || fetchedData.length
        );
      } else {
        message.error(response.message);
      }
    }
    catch (error: any) {
      error
        ?.split(",")
        .map((e: string) => e.trim())
        .forEach((err: string) => message.error(err,2));
    }
  };

  const handleDelete = async (id: number) => {
    try {
      const response = await featuredFetch<ApiResult<{ message: string }>>({
        input: `/campaign/${id}/delete`,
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
        fetchdata();
      } else {
        message.error("Failed to delete campaign", response?.payload?.message);
      }
    } 
   catch (error: any) {
      error
        ?.split(",")
        .map((e: string) => e.trim())
        .forEach((err: string) => message.error(err,2));
    }
  };

  const canEdit = checkPermission("ad-campaign ", "aEdit");
  const canDelete = checkPermission("ad-campaign ", "aDelete");
  const hasPermission = canEdit || canDelete;

  const columns: ColumnsType<Campaign> = [
    {
      title: "S.No.",
      dataIndex: "key",
      key: "key",
      width: "7%",
      render: (_: any, __: any, index: number) => index + 1,
    },
    { title: "Company Name", dataIndex: "name", key: "name"},
    { title: "CPC Rate", dataIndex: "cpcrate", key: "cpcrate", align: "center", },
    { title: "CPM Rate", dataIndex: "cpmrate", key: "cpmrate", align: "center", },
    { title: "Currency", dataIndex: "currency", key: "currency", align: "center", },
  ];

  if (hasPermission) {
    columns.push({
      title: "Action",
      key: "action",
      width: 100,
      render: (_: any, record: Campaign) => {
        const menu = (
          <Menu>
            {canEdit && (
              <Menu.Item
                key="edit"
                icon={<EditOutlined />}
                onClick={() => {
                  setEditRecord(record);
                  setIsEditDrawerOpen(true);
                }}
              >
                Edit
              </Menu.Item>
            )}
            {canDelete && (
              <Popconfirm
                title="Are you sure you want to delete this campaign?"
                onConfirm={() => handleDelete(record.id)}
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
    });
  }

  return (
    <>
      {checkPermission("ad-campaign ", "aView") ? (
        <div className="bg-gray-100">
          <h1 className="text-lg font-bold mb-4 flex">
            <MdCampaign className="mr-1 mt-[8px] text-[15px]" />
            Ad-Campaign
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
              <Space>
                {checkPermission("ad-campaign ", "aAdd") && (
                  <button
                    className="btn"
                    onClick={() => setIsAddDrawerOpen(true)}
                  >
                    <PlusOutlined /> Add
                  </button>
                )}
              </Space>
            </div>
            <Table
              columns={columns}
              dataSource={campaignData}
              className="border rounded-md"
            //   loading={loading}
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
              rowKey="ID"
            />
          </div>
          <Drawer
            width={700}
            onClose={() => setIsAddDrawerOpen(false)}
            open={isAddDrawerOpen}
            maskClosable={false}
          >
            <AddChampaign open={isAddDrawerOpen} fetchdata={fetchdata} setIsAddDrawerOpen={setIsAddDrawerOpen}/>
          </Drawer>
          <Drawer
            width={700}
            onClose={() => setIsEditDrawerOpen(false)}
            open={isEditDrawerOpen}
          >
            {editRecord && <EditChampaign editRecord={editRecord} open={isEditDrawerOpen} fetchdata={fetchdata} setIsEditDrawerOpen={setIsEditDrawerOpen}/>}
          </Drawer>
        </div>
      ) : (
        <div className="h-full flex justify-center items-center">
          <Permissiondenied />
        </div>
      )}
    </>
  );
};

export default Index;
