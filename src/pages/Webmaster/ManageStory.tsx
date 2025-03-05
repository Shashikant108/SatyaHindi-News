
import { useState, useEffect } from "react";
import { Table, Input, Spin, message, Switch, Drawer } from "antd";
import { SearchOutlined, LoadingOutlined } from "@ant-design/icons";
import type { ColumnsType } from "antd/es/table";

import { useQueryState } from "nuqs";
import { createQueryString, usePermissions } from "../../utils/helpers";
import featuredFetch from "../../utils/featured-fetch";
import { ApiResult } from "../../utils/api-common";
import Permissiondenied from "../notFound/Permissiondenied";
import { MdManageHistory, MdOutlineManageAccounts } from "react-icons/md";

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
  const [openDrawer, setOpenDrawer] = useState(false);
  const [selectedStory, setSelectedStory] = useState<ManageStory | null>(null);
  // const [form] = Form.useForm();
  const { checkPermission } = usePermissions();
  const [query, setQuery] = useState("");
  const handleSearch = () => {
    setSearch(query);
  };


  const handleClear = () => {
    setQuery("");
    setSearch("");
  };
  const handleOpenDrawer = (story: ManageStory) => {
    setSelectedStory(story);
    setOpenDrawer(true);
  };

  // Function to close the drawer
  const handleCloseDrawer = () => {
    setOpenDrawer(false);
    setSelectedStory(null);
  };

  // ✅ API Fetch Function Using featuredFetch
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
        q: search,
        orderBy: "asc",
      });

      setLoading(true);
      setData([]); // ✅ Pehle data clear kar do taaki extra rows flash na ho


      const response = await featuredFetch<ApiResult<any>>({
        input: `page/active-list?${query}`,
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
        const fetchedData: any = response.payload.map((manageStory: any) => ({
          name: manageStory.pageName,
          nameLng: manageStory.pageNameLng,
          status: manageStory.status,
          modified: manageStory.lastUpdated
        }));

        setData(fetchedData);
        setTotalRecords(response.payload.paginationInfo.total); // ✅ Total records set karo

      } else {
        message.error(response?.message)
        // message.warning("No tags found");
        setData([]); // ✅ No data toh empty set karo
      }

    } catch (error: any) {
      message.error(error)
    } finally {
      setLoading(false);
    }
  };

  // Fetch tags on component mount & when searchTerm changes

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
        return (page - 1) * pageSize + index + 1; // Adjust serial number based on current page and page size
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
      render: (_, record) => (
        <div className="flex justify-center">
          <MdOutlineManageAccounts
            size={20}
            className="text-gray-600 hover:text-red-500 cursor-pointer"
            onClick={() => handleOpenDrawer(record)} // ✅ Click par drawer open hoga
          />
        </div>
      ),
    },
  ];

  return (


    <>
      {checkPermission(1000031, "aView") ? (
        <div className="bg-gray-100">
          <h1 className="text-lg font-bold mb-4 flex items-center gap-2"> <MdManageHistory />
            Manage Story</h1>
          <div className="bg-white p-5 rounded-md shadow-md">
            {/* Search Bar */}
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
              rowKey="ID" // ✅ Yahan `ID` specify karein taaki unique key ka issue solve ho
              pagination={{
                current: page,
                pageSize: pageSize,
                total: totalRecords,  // ✅ Fix: Use `paginationInfo.total`
                showSizeChanger: true,
                pageSizeOptions: ["10", "20", "50", "100"],
                showTotal: (total, range) => `Showing ${range[0]}-${range[1]} of ${total} records`,  // ✅ Add this line

                onChange: (newPage, newSize) => {
                  setData([]); // ✅ Pehle data clear kar do taaki extra rows flash na ho

                  setPage(newPage);
                  setPageSize(newSize);
                },
              }}
              rowClassName={(_, index) => (index % 2 !== 0 ? "bg-gray-100" : "bg-white")}
              bordered={false}
            />

          </div>


          <Drawer
            title="Story Details"
            placement="right"
            width={400}
            onClose={handleCloseDrawer}
            open={openDrawer}
          >
            {selectedStory ? (
              <div>
                <p>
                  <strong>Name:</strong> {selectedStory.name}
                </p>
                <p>
                  <strong>Hindi Name:</strong> {selectedStory.nameLng}
                </p>
                <p>
                  <strong>Status:</strong> {selectedStory.status === 1 ? "Active" : "Inactive"}
                </p>
                <button className="btn2" onClick={handleCloseDrawer}>
                  Close
                </button>
              </div>
            ) : (
              <p>No Story Selected</p>
            )}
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
