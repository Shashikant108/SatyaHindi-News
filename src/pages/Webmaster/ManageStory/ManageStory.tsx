
import { useState, useEffect } from "react";
import { Table, Input, Spin, message, Switch, Drawer } from "antd";
import { SearchOutlined, LoadingOutlined } from "@ant-design/icons";
import type { ColumnsType } from "antd/es/table";

import { useQueryState } from "nuqs";
import { createQueryString, usePermissions } from "../../../utils/helpers";
import featuredFetch from "../../../utils/featured-fetch";
import { ApiResult } from "../../../utils/api-common";
import Permissiondenied from "../../notFound/Permissiondenied";
import { MdManageHistory, MdOutlineManageAccounts } from "react-icons/md";

import PageStory from "./PageStory/PageStory";
import Page from "../../Page/Page";

// Type definition for Tag  
interface ManageStory {
  ID: number;
  name: string;
  nameLng: string;
  status: Number;
}

export default function ManageStory() {

  const [search, setSearch] = useQueryState("search", { history: "push", defaultValue: "" });
  const [page, setPage] = useQueryState("page", { history: "push", defaultValue: 1, parse: Number });
  const [pageSize, setPageSize] = useQueryState("pageSize", { history: "push", defaultValue: 50, parse: Number });
  const [data, setData] = useState<ManageStory[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const redLoaderIcon = <LoadingOutlined style={{ fontSize: 24, color: "red" }} spin />;
  const [totalRecords, setTotalRecords] = useState<number>(0);
  const [openPageBlocks, setOpenPageBlocks] = useState(false);
  const [selectedRecord, setSelectedRecord] = useState<Page | null>(null);
  const { checkPermission } = usePermissions();
  const [query, setQuery] = useState("");
  const handleSearch = () => {
    setSearch(query);
  };

  const handleClear = () => {
    setQuery("");
    setSearch("");
  };

  const handlePageBlocksOpen = (record: Page) => {
    setSelectedRecord(record);
    setOpenPageBlocks(true);
  };


  const fetchManageStory = async () => {
    try {
      const token = localStorage.getItem("CMS_TOKEN");

      if (!token) {
        message.error("Authentication failed. Please log in again.");
        return;
      }

      const query = createQueryString({
        page,
        recPerPage: pageSize,
        searchKey: search,
      });

      setLoading(true);
      setData([]); 


      const response = await featuredFetch<ApiResult<any>>({
        input: `/page-block/page?${query}`,
        init: {
          method: "GET",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
            source: "web-admin",
          },
        },
      });

      if (response && response.status === 1) {
        const fetchedData: any = response.payload.data.map((manageStory: any) => ({
          pageId: manageStory.uniqueId,
          name: manageStory.pageName,
          nameLng: manageStory.pageNameLng,
          status: manageStory.status,
          modified: manageStory.lastUpdated
        }));
    
        setData(fetchedData);
        setTotalRecords(response.payload.paginationInfo.total); 

      } else {
        message.error(response?.message)
        setData([]); 
      }

    } catch (error: any) {
      message.error(error)
    } finally {
      setLoading(false);
    }
  };


  useEffect(() => {
    fetchManageStory()
  }, [page, pageSize, search]);

  const columns: ColumnsType<ManageStory> = [
    {

      title: "S. No",
      dataIndex: "ID",
      key: "ID",
      width: "7%",
      render: (_: any, __: ManageStory, index: number) => {
        return (page - 1) * pageSize + index + 1; 
      }
    },

    {
      title: "Name",
      dataIndex: "name",
      key: "name",
      width: "30%",
      render: (_, record) => (
        <div>
          <div className=" font-semibold text-gray-600">{record.nameLng}</div>
          <div className="  text-gray-600">{record.name}</div>
        </div>
      ),
    },
    {
      title: "Last Modified On",
      dataIndex: "modified",
      key: "modified",
      width: "20%",

    },

    {
      title: "Status",
      dataIndex: "status",
      key: "status",
      width: "10%",
      render: (value: number) => <Switch checked={value === 1} disabled />,
    },

    {
      title: "Action",
      key: "action",
      width: "10%",
      align: "center",
      render: (_, record:any) => (
        <div className="flex justify-center">
          <MdOutlineManageAccounts
            size={20}
            className="text-gray-600 hover:text-red-500 cursor-pointer"
            onClick={() => handlePageBlocksOpen(record)}
          />
        </div>
      ),
    },

    
  ];

  return (
    <>
      {checkPermission("manage-stories ", "aView") ? (
        <div className="bg-gray-100">
          <h1 className="text-lg font-bold mb-4 flex items-center gap-2"> <MdManageHistory />
            Manage Stories</h1>
          <div className="bg-white p-5 rounded-md shadow-md">
            <div className="flex justify-between items-center mb-4">


              <Input
                placeholder="Search here"
                className="w-full lg:w-1/4 rounded-md"
                prefix={<SearchOutlined />}
                value={query}
                onChange={(e) => setQuery(e.target.value.toLowerCase())}
                onPressEnter={handleSearch}
                onClear={handleClear}
                allowClear
              />
            </div>

            {/* Table */}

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
                showTotal: (total, range) => `Showing ${range[0]}-${range[1]} of ${total} records`, 

                onChange: (newPage, newSize) => {
                  setData([]); 

                  setPage(newPage);
                  setPageSize(newSize);
                },
              }}
              rowClassName={(_, index) => (index % 2 !== 0 ? "bg-gray-100" : "bg-white")}
              bordered={false}
            />

          </div>   
<Drawer width="84%" onClose={() => setOpenPageBlocks(false)} open={openPageBlocks}>
  <PageStory record={selectedRecord} setOpenPageBlocks = {setOpenPageBlocks} fetchManageStory= {fetchManageStory} openPageBlocks={openPageBlocks}/>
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
