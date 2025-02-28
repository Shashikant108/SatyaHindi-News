
import { useEffect, useState } from "react";
import { Table, Button, Input, Dropdown, Menu, Drawer, Spin, Popconfirm, notification, Select, message, Form } from "antd";
import { SearchOutlined, PlusOutlined, EditOutlined, DeleteOutlined, EllipsisOutlined, LoadingOutlined } from "@ant-design/icons";
import type { ColumnsType } from "antd/es/table";
import featuredFetch from "../../utils/featured-fetch";
import { ApiResult } from "../../utils/api-common";
import { createQueryString, usePermissions } from "../../utils/helpers";
import EditElection from "./EditElection";
import AddElection from "./AddElection";
import { FaUserEdit } from "react-icons/fa";
import { FaUsersGear } from "react-icons/fa6";
import { useQueryState } from "nuqs";
import CandidateResults from "./CandidateResults";
import PartyResults from "./PartyResults";
import Permissiondenied from "../notFound/Permissiondenied";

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
  const [selectedElection, setSelectedElection] = useState<Election | null>(null);
  const [status, setStatus] = useState<{ statusID: number; statusName: string; }[]>([]);
  const { checkPermission } = usePermissions();
  const [form] = Form.useForm();

  const [query, setQuery] = useState("");
  const handleSearch = () => {
    setSearch(query);
  };


  const handleClear = () => {
    setQuery("");
    setSearch("");
  };


  const handleDrawerClose = () => {
    fetchElections(); // Elections data refresh karein
    setIsDrawerOpen(false); // Drawer band karein
    localStorage.removeItem('electionID'); // Local storage se electionID hata dein
    form.resetFields(); // ✅ Drawer close hone pe form reset

  };


  const openDrawer = (title: string, content: JSX.Element, electionData?: Election) => {
    if (title === "Edit Election" && electionData) {
      setSelectedElection(electionData);  // ✅ Store selected election
    }
    if (electionData?.ID) {
      localStorage.setItem("selectedElectionId", electionData.ID.toString());
    }

    if (title === "Add Election") {
      setDrawerContent(content);
      setDrawerWidth("60%");
    } else {
      setDrawerContent(
        <div className="flex h-full">
          {/* Sidebar */}
          <div className="w-1/5 border-r-2 flex flex-col pr-6 pt-2  gap-2 justify-start  items-start ">

            {checkPermission(1000046, "aEdit") && (
              <button className=" pl-3 flex justify-start gap-4 font-semibold w-full  py-1 rounded-md bg-gray-50" onClick={() => openDrawer("Edit Election", <EditElection electionData={selectedElection} setIsDrawerOpen={setIsDrawerOpen} fetchElections={fetchElections} form={form} />, selectedElection!)}>
                <EditOutlined />   Edit Election
              </button>
            )}
            <button className=" pl-3 flex justify-start gap-4 font-semibold w-full  py-1 rounded-md bg-gray-50" onClick={() => openDrawer("Candidate Results", <CandidateResults candidateData={selectedElection} onClose={() => setIsDrawerOpen(false)} />)}>
              <FaUserEdit />  Candidate
            </button>
            <button className="flex  pl-3 justify-start gap-4 font-semibold w-full  py-1 rounded-md bg-gray-50" onClick={() => openDrawer("Party Results", <PartyResults partyData={selectedElection} onClose={() => setIsDrawerOpen(false)} />)}>
              <FaUsersGear />   Party
            </button>
          </div>

          {/* Main Content */}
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
        page, recPerPage: pageSize, q: search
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
    } catch (error: any) {
      message.error(error)

    } finally {
      setLoading(false);
    }
  };


  // const handleDrawerClose = () => {
  //   setIsDrawerOpen(false);
  //   fetchElections()
  // };

  useEffect(() => {
    fetchElections();
  }, [page, search, pageSize]);



  const handleDeleteElection = async (electionId: number) => {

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


  const fetchStatus = async () => {
    try {
      const response = await featuredFetch<ApiResult<any>>({
        input: `election/status`,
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
        const fetchStatusData = response.payload.map((status: any) => ({
          statusID: status.key,
          statusName: status.label,
        }));

        setStatus(fetchStatusData);
      } else {
        console.error("Failed to fetch status.");
      }
    } catch (error) {
      console.error("Error fetching status:", error);
    }
  };

  // useEffect(() => {
  //   fetchStatus();
  // }, []);


  const handleStatusChange = async (electionID: number, newStatus: number) => {
    try {
      await featuredFetch({
        input: `election/${electionID}/update/status`,

        init: {
          method: "PUT",
          headers: {
            source: "web-admin",
            "Content-Type": "application/json",
            Authorization: `Bearer ${localStorage.getItem("CMS_TOKEN")}`,
          },
          body: JSON.stringify({ status: newStatus }),
        },
      });

      // ✅ Update Table Data After Status Change
      fetchElections();
    } catch (error) {
      console.error("Error updating status:", error);
    }
  };
 
  const columns: ColumnsType<Election> = [
    {
      title: "S. No",
      dataIndex: "ID", key: "ID", width: "7%",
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

    // {
    //   title: "Status",
    //   dataIndex: "status",
    //   key: "status",
    //   width: 100,
    //   align: "center",
    //   render: (_, record) => (

    //     <Select
    //       value={record.status}
    //       className="w-32"
    //       onChange={(value) => handleStatusChange(record.ID, Number(value))}
    //       onDropdownVisibleChange={(open) => {
    //         if (open) {
    //           fetchStatus(); // ✅ Jab dropdown open hoga, tabhi call hoga
    //         }
    //       }}
    //     >

    //       {status.map((status) => {
    //         let color = "";
    //         switch (status.statusName.toLowerCase()) {
    //           case "live":
    //             color = "green";
    //             break;
    //           case "offline":
    //             color = "red";
    //             break;
    //           case "preview":
    //             color = "orange";
    //             break;
    //           default:
    //             color = "gray";
    //         }

    //         return (
    //           <Select.Option
    //             key={status.statusID}
    //             value={status.statusID}
    //             style={{ color }}
    //           >
    //             {status.statusName}
    //           </Select.Option>
    //         );
    //       })}
    //     </Select>
    //   ),
    // },

    {
      title: "Status",
      dataIndex: "status",
      key: "status",
      width: 100,
      align: "center",
      render: (_, record) => {

        return (
          <Select
            value={record.status}
            className={`w-32 election_status ${record.status?.toLowerCase()}`}
            onChange={(value) => {
              handleStatusChange(record.ID, Number(value))
            }}
            onDropdownVisibleChange={(open) => {
              if (open) {
                fetchStatus(); // ✅ Jab dropdown open hoga, tabhi call hoga
              }
            }}

          >
            {status.map((status) => (
              <Select.Option key={status.statusID} value={status.statusID}>

                {status.statusName}
              </Select.Option>
            ))}
          </Select>
        );
      },
    },


    {
      title: "Action",
      key: "action",
      align: "center",
      width: 100,
      render: (_, record) => {

        const canEdit = checkPermission(1000046, "aEdit");
        const canDelete = checkPermission(1000046, "aDelete");

        const menu = (
          <Menu>
            {canEdit && (

              <Menu.Item key="edit" icon={<EditOutlined />} onClick={() => {

                localStorage.setItem("electionID", record.ID.toString());  // Election ID स्टोर करें

                openDrawer("Edit Election", <EditElection electionData={record} setIsDrawerOpen={setIsDrawerOpen} fetchElections={fetchElections} form={form} />)
              }
              }
              >
                Edit
              </Menu.Item>
            )}
            <Menu.Item
              key="candidate-results"
              icon={<FaUserEdit />}

              onClick={() => {
                localStorage.setItem("electionID", record.ID.toString());  // Election ID स्टोर करें

                openDrawer("Candidate Results", <CandidateResults candidateData={record} onClose={() => setIsDrawerOpen(false)} />,)
              }
              }
            >
              Candidate
            </Menu.Item>
            <Menu.Item
              key="party-results"
              icon={<FaUsersGear />}
              onClick={() => {
                localStorage.setItem("electionID", record.ID.toString());  // Election ID स्टोर करें

                openDrawer("Party Results", <PartyResults partyData={record} onClose={() => setIsDrawerOpen(false)} />)
              }
              }
            >
              Party
            </Menu.Item>

            {canDelete && (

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
            )}
          </Menu>
        )
        return (
          <Dropdown overlay={menu} trigger={["click"]} placement="bottomRight">
            <Button type="text" className="bg-gray-200" icon={<EllipsisOutlined rotate={90} />} />
          </Dropdown>
        );
      }
    },
  ];

  return (


    <>
      {checkPermission(1000046, "aView") ? (
        <div className="bg-gray-100">
          <h1 className="text-lg font-bold mb-4">Election</h1>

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
              {checkPermission(1000046, "aAdd") && (

                <button className="btn" onClick={() => openDrawer("Add Election", <AddElection setIsDrawerOpen={setIsDrawerOpen} fetchElections={fetchElections} form={form} // ✅ Form reference pass karo
                />)}>
                  <PlusOutlined /> Add
                </button>
              )}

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
                total: totalRecords,
                showSizeChanger: true,
                pageSizeOptions: ["10", "20", "50", "100"],
                showTotal: (total, range) => `Showing ${range[0]}-${range[1]} of ${total} records`, // ✅ Display correct count
                onChange: (newPage, newSize) => {
                  setData([]);

                  setPage(newPage);
                  setPageSize(newSize || 50);
                },
              }}
              rowClassName={(_, index) => (index % 2 !== 0 ? "bg-gray-100" : "bg-white")}
            />


            <Drawer placement="right" width={drawerWidth}
              maskClosable={false} onClose={handleDrawerClose}
              open={isDrawerOpen}>
              {drawerContent}
            </Drawer>
          </div>
        </div>

      ) : (
        <div className="h-full flex justify-center items-center">
          <Permissiondenied />
        </div>
      )}
    </>
  );
}







