
import { useEffect, useState } from "react";
import { Table, Button, Input, Dropdown, Menu, Drawer, Spin, Popconfirm } from "antd";
import { SearchOutlined, PlusOutlined, EditOutlined, DeleteOutlined, EllipsisOutlined, LoadingOutlined } from "@ant-design/icons";
import type { ColumnsType } from "antd/es/table";
import featuredFetch from "../../utils/featured-fetch";
import { ApiResult } from "../../utils/api-common";
import { createQueryString } from "../../utils/helpers";
import EditElection from "./EditElection";
import AddElection from "./AddElection";
import { FaUserEdit } from "react-icons/fa";
import { FaUsersGear } from "react-icons/fa6";
import { useQueryState } from "nuqs";
import { Link } from "react-router-dom";

interface Election {
  ID: number;
  Title: string;
  TitleLng: string;
  ElectionType: string;
  StateName: string;
  StateNameLng: string;
  lastModifiedOn: string;
  status: string;
}

export default function Election() {
  const [search, setSearch] = useQueryState("search", { history: "push", defaultValue: "" });
  const [page, setPage] = useQueryState("page", { history: "push", defaultValue: 1, parse: Number });
  const [pageSize, setPageSize] = useQueryState("pageSize", { history: "push", defaultValue: 50, parse: Number });

  const [data, setData] = useState<Election[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [totalRecords, setTotalRecords] = useState<number>(0);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [drawerContent, setDrawerContent] = useState<JSX.Element | null>(null);

  const fetchElections = async () => {
    setLoading(true);
    try {
      const query = createQueryString({ page, recPerPage: pageSize, q: search });
      const response = await featuredFetch<ApiResult<{ data: Election[]; paginationInfo: { total: number } }>>({
        input: `election/list?${query}`,
        init: {
          method: "GET",
          headers: {
            source: "web-admin",
            "Content-Type": "application/json",
            Authorization: `Bearer ${localStorage.getItem("CMS_TOKEN")}`,
          },
        },
      });

      if (response && response.status === 1 && response.payload.data) {
        setData(
          response.payload.data.map((e: any) => ({
            ID: e.ID,
            TitleLng: e.titleLng,
            Title: e.title,
            StateName: e.state.name,
            StateNameLng: e.state.nameLng,
            ElectionType: e.electionType,
            lastModifiedOn: e.timestamps.updatedOn,
            status: e.status,
          }))
        );
        setTotalRecords(response.payload.paginationInfo.total); // ✅ Correct total count
      }
    } catch (error) {
      console.error("Error fetching elections:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchElections();
  }, [page, search, pageSize]);

  const openDrawer = (_title: string, content: JSX.Element) => {
    setDrawerContent(content);
    setIsDrawerOpen(true);
  };

  const columns: ColumnsType<Election> = [
    { title: "#", dataIndex: "ID", key: "ID", width: 50 },
    {
      title: "Title",
      dataIndex: "title",
      key: "title",
      width: 200,
      render: (_, record) => {
        // ✅ Sirf available values ko filter karke join karein
        const details = [record.StateName, record.StateNameLng, record.ElectionType]
          .filter(Boolean) // ❌ Null/undefined/empty string hata dega
          .join(" | "); // ✅ Sirf available values ke beech "|" lagayega

        return (
          <div>
            <div className="font-semibold text-gray-600">{record.TitleLng}</div>
            <div className="text-gray-600">{record.Title}</div>
            {details && <div className="text-gray-600">{details}</div>} {/* ✅ Agar details hoga tabhi dikhega */}
          </div>
        );
      },
    },

    { title: "Last Modified On", dataIndex: "lastModifiedOn", key: "lastModifiedOn", width: 50 },
    {
      title: "Status",
      dataIndex: "status",
      key: "status",
      width: 100,
      align: "center",
    },
    {
      title: "Action",
      key: "action",
      align: "center",
      width: 100,
      render: (_, record) => (
        <Dropdown
          overlay={
            <Menu>
              <Menu.Item key="edit" icon={<EditOutlined />} onClick={() => openDrawer("Edit Election", <EditElection electionData={record} onClose={() => setIsDrawerOpen(false)} />)}>
                Edit
              </Menu.Item>

              <Menu.Item key="update-party" icon={<FaUsersGear />}>
                <Link to={`/webmaster/election/update-party`} state={{ partyData: record }}>Update Party</Link>
              </Menu.Item>

              <Menu.Item key="candidate" icon={<FaUserEdit />}>
                <Link to={`/webmaster/election/update-candidate`} state={{ candidateData: record }}>Update Candidate</Link>
              </Menu.Item>
              <Popconfirm title="Are you sure you want to delete this election?" okText="Yes" cancelText="No">
                <Button type="link" icon={<DeleteOutlined />} style={{ color: "#FF4D4F" }}>
                  Delete
                </Button>
              </Popconfirm>
            </Menu>
          }
          trigger={["click"]}
        >
          <Button type="text" className="bg-gray-200" icon={<EllipsisOutlined rotate={90} />} />
        </Dropdown>
      ),
    },
  ];

  return (
    <div className="bg-gray-100">
      <h1 className="text-lg font-bold mb-4">Election</h1>

      <div className="bg-white p-5 rounded-md shadow-md">
        <div className="flex justify-between items-center mb-4">
          <Input
            placeholder="Search here"
            className="w-full lg:w-1/4 rounded-md"
            prefix={<SearchOutlined />}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            allowClear
          />
          <button className="btn" onClick={() => openDrawer("Add Election", <AddElection />)}>
            <PlusOutlined /> Add
          </button>
        </div>

        <Table
          className="border rounded-md"
          columns={columns}
          dataSource={data}
          loading={{
            spinning: loading,
            indicator: <Spin indicator={<LoadingOutlined style={{ fontSize: 24, color: "red" }} spin />} />,
          }}
          rowKey="ID"
          pagination={{
            current: page,
            pageSize: pageSize,
            total: totalRecords, // ✅ Fix: Use correct total count
            showSizeChanger: true,
            pageSizeOptions: ["10", "20", "50", "100"],
            showTotal: (total, range) => `Showing ${range[0]}-${range[1]} of ${total} records`, // ✅ Display correct count
            onChange: (newPage, newSize) => {
              setPage(newPage);
              setPageSize(newSize || 50);
            },
          }}
          rowClassName={(_, index) => (index % 2 !== 0 ? "bg-gray-100" : "bg-white")}
        />


        <Drawer placement="right" width="50%" maskClosable={false} onClose={() => setIsDrawerOpen(false)} open={isDrawerOpen}>
          {drawerContent}
        </Drawer>
      </div>
    </div>
  );
}
