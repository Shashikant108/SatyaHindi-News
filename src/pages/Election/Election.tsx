
import { useEffect, useState } from "react";
import { Table, Button, Input, Dropdown, Menu, Drawer, Spin, Popconfirm, notification } from "antd";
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
// import { Link } from "react-router-dom";
import CandidateResults from "./CandidateResults";
import PartyResults from "./PartyResults";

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
  const [drawerWidth, setDrawerWidth] = useState<string | number>("50%"); // ✅ Drawer width state



  // const openDrawer = (_title: string, content: JSX.Element, width?: string | number) => {
  //   setDrawerContent(content);
  //   setIsDrawerOpen(true);
  //   setDrawerWidth(width || "50%"); // Default width 50%, but can be overridden
  // };


  const openDrawer = (title: string, content: JSX.Element) => {
    if (title === "Add Election") {
      // ✅ "Add Election" drawer without sidebar & 60% width
      setDrawerContent(content);
      setDrawerWidth("60%");
    } else {
      // ✅ Baaki (Edit, Candidate, Party) drawer with sidebar & 83% width
      setDrawerContent(
        <div className="flex h-full">
          {/* Left Sidebar for Navigation */}
          <div className="w-1/5 border-r-2 flex pr-6 pt-2 flex-col gap-2 ">
            <Button type="text" className=" font-semibold " onClick={() => openDrawer("Edit Election", <EditElection electionData={content.props.electionData} onClose={() => setIsDrawerOpen(false)} />)}>
              Edit Election
            </Button>
            <Button type="text" className=" font-semibold" onClick={() => openDrawer("Candidate Results", <CandidateResults candidateData={content.props.electionData} onClose={() => setIsDrawerOpen(false)} />)}>
              Candidate Results
            </Button>
            <Button type="text" className=" font-semibold" onClick={() => openDrawer("Party Results", <PartyResults partyData={content.props.electionData} onClose={() => setIsDrawerOpen(false)} />)}>
              Party Results
            </Button>
          </div>

          {/* Main Drawer Content */}
          <div className="w-full p-4 overflow-auto">
            {content}
          </div>
        </div>
      );
      setDrawerWidth("83%");
    }

    setIsDrawerOpen(true);
  };



  const fetchElections = async () => {
    setLoading(true);
    setData([]); // ✅ Pehle data clear kar do taaki extra rows flash na ho

    try {
      const query = createQueryString({
        page, recPerPage: pageSize, q: search, orderBy: "asc",
      });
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
                 lastModifiedOn: e.timestamps.updatedOn === 0 ? e.timestamps.createdOn : e.timestamps.updatedOn,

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



  const handleDeleteElection = async (electionId: number) => {
    // console.log("✅ Deleting election with ID:", electionId);

    try {
      const token = localStorage.getItem("CMS_TOKEN");

      // Call the Delete API
      const response = await featuredFetch<ApiResult<any>>({
        input: `election/${electionId}/delete`, // Use election's ID to delete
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
        // Successfully deleted, update the table data
        setData((prevData) => prevData.filter((item) => item.ID !== electionId));
        notification.success({
          message: "Election deleted successfully.",
          placement: "top",
        });
      } else {
        notification.error({
          message: "Failed to delete election.",
          placement: "top",
        });
      }
    } catch (error) {
      console.error("❌ Error deleting election:", error);
      notification.error({
        message: "An error occurred while deleting the election.",
        placement: "top",
      });
      fetchElections();

    }
  };




  const columns: ColumnsType<Election> = [
    {
      title: "S. No",
      dataIndex: "ID", key: "ID", width: 50,
      render: (_: any, __: Election, index: number) => {
        return (page - 1) * pageSize + index + 1; // Adjust serial number based on current page and page size
      },
    },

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
            <div className="text-gray-900 mt-2">{record.lastModifiedOn}</div>

          </div>
        );
      },
    },

    // { title: "Last Modified On", dataIndex: "lastModifiedOn", key: "lastModifiedOn", width: 50 },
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

              {/* 
              <Menu.Item key="party-results" icon={<FaUsersGear />}>
                <Link to={`/webmaster/election/party-results`} state={{ partyData: record }}>Party</Link>
              </Menu.Item> */}


              <Menu.Item key="edit" icon={<EditOutlined />} onClick={() => openDrawer("Edit Election", <EditElection electionData={record} onClose={() => setIsDrawerOpen(false)} />)}>
                Edit
              </Menu.Item>


              <Menu.Item
                key="candidate-results"
                icon={<FaUserEdit />}
                onClick={() =>
                  openDrawer("Candidate Results", <CandidateResults candidateData={record} onClose={() => setIsDrawerOpen(false)} />, )
                }
              >
                Candidate
              </Menu.Item>
              <Menu.Item
                key="party-results"
                icon={<FaUsersGear />}
                onClick={() =>
                  openDrawer("Party Results", <PartyResults partyData={record} onClose={() => setIsDrawerOpen(false)} />)
                }
              >
                Party
              </Menu.Item>





              {/* <Menu.Item key="edit" icon={<EditOutlined />} onClick={() => openDrawer("Edit Election", record, "edit")}>
                Edit
              </Menu.Item>

              <Menu.Item key="candidate-results" icon={<FaUserEdit />} onClick={() => openDrawer("Candidate Results", record, "candidate")}>
                Candidate
              </Menu.Item>

              <Menu.Item key="party-results" icon={<FaUsersGear />} onClick={() => openDrawer("Party Results", record, "party")}>
                Party
              </Menu.Item> */}


              <Popconfirm
                title="Are you sure you want to delete this election?"
                okText="Yes"
                cancelText="No"
                onConfirm={() => handleDeleteElection(record.ID)}
                okButtonProps={{ danger: true }}

              >
                <button className=" w-full flex gap-2 text-[#dc2626]  hover:border-[#dc2626] hover:border pl-3 p-1 rounded-[4px] mt-1" >
                  <DeleteOutlined />   Delete
                </button>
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
            <button className="btn" onClick={() => openDrawer("Add Election", <AddElection setIsDrawerOpen={setIsDrawerOpen} fetchElections={fetchElections} />)}>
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
              setData([]); // ✅ Pehle data clear kar do taaki extra rows flash na ho

              setPage(newPage);
              setPageSize(newSize || 50);
            },
          }}
          rowClassName={(_, index) => (index % 2 !== 0 ? "bg-gray-100" : "bg-white")}
        />


        <Drawer placement="right" width={drawerWidth}
          maskClosable={false} onClose={() => setIsDrawerOpen(false)} open={isDrawerOpen}>
          {drawerContent}
        </Drawer>
      </div>
    </div>
  );
}







