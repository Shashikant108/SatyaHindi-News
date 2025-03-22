
// import { Input, message, Spin, Table, Tag } from "antd";
// import { useState, useEffect } from "react";
// import { LoadingOutlined, SearchOutlined } from "@ant-design/icons";
// import { useQueryState } from "nuqs"; 
// import { createQueryString } from "../../utils/helpers";
// import featuredFetch from "../../utils/featured-fetch";
// import { ColumnsType } from "antd/es/table";

// interface UserAccess {
//     ID: string;
//     serial: number;
//     email: string;
//     action: string;
//     remarks: string;
//     activity: string;
//     owner: string;
// }

// export default function UserAccess() {
//     const [loading, setLoading] = useState<boolean>(false);
//     const redLoaderIcon = <LoadingOutlined style={{ fontSize: 24, color: "red" }} spin />;
//     const [totalRecords, setTotalRecords] = useState<number>(0);

//     const [search, setSearch] = useQueryState("search", { history: "push", defaultValue: "" });
//     const [page, setPage] = useQueryState("page", { history: "push", defaultValue: 1, parse: Number });
//     const [pageSize, setPageSize] = useQueryState("pageSize", { history: "push", defaultValue: 50, parse: Number });

//     const [data, setData] = useState<UserAccess[]>([]);
//     const [triggerFetch, setTriggerFetch] = useState(0); // 🔥 Force useEffect re-run

//     // ✅ Fetch User Logs Function
//     const fetchUserLogs = async (currentPage = page, currentPageSize = pageSize, currentSearch = search) => {
//         console.log("⚡ fetchUserLogs() CALLED with:", { currentPage, currentPageSize, currentSearch });

//         try {
//             console.log("🛠 Fetching Data:", { currentSearch, currentPage, currentPageSize });

//             const token = localStorage.getItem("CMS_TOKEN");
//             if (!token) {
//                 message.error({ message: "Authentication failed. Please log in again.", placement: "top" });
//                 return;
//             }

//             const query = createQueryString({ page: currentPage, perPage: currentPageSize, q: currentSearch, orderBy: "asc" });

//             setLoading(true);
//             const response = await featuredFetch<any>({
//                 input: `user/logs?${query}`,
//                 init: {
//                     method: "GET",
//                     headers: {
//                         "Content-Type": "application/json",
//                         Authorization: `Bearer ${token}`,
//                         source: "web-admin",
//                     },
//                 },
//             });

//             console.log("📡 API Response:", response);

//             if (response?.status === 1 && response.payload?.data?.length > 0) {
//                 setData(response.payload.data.map((log: any, index: number) => ({
//                     ID: log.ID.toString(),
//                     serial: index + 1 + (currentPage - 1) * currentPageSize,
//                     owner: <span className="text-nowrap">{log.firstName} {log.lastName}</span>,
//                     email: log.email,
//                     action: log.action,
//                     remarks: log.remarks || null,
//                     activity: log.createdOn
//                 })));

//                 setTotalRecords(response.payload.paginationInfo.total || 0);
//             } else {
//                 setData([]);
//                 message.warning({ message: "No user logs found", placement: "top" });
//             }
//         } catch (error) {
//             console.error("🚨 Error fetching logs:", error);
//             setData([]);
//         } finally {
//             setLoading(false);
//         }
//     };

//     useEffect(() => {
//         fetchUserLogs();
//     }, [search, page, pageSize, triggerFetch]); // ✅ Ensuring state updates trigger fetch

//     const getActionTag = (action: string) => {
//         const tagColors: Record<string, string> = {
//             "user-login": "green",
//             "user-logout": "blue",
//             "user-forgot-password": "orange",
//             "user-reset-password": "yellow",
//         };
//         return <Tag color={tagColors[action] || "gray"}>{action.replace(/user-/g, " ").toUpperCase()}</Tag>;
//     };

//     const columns: ColumnsType<UserAccess> = [
//         { title: "S.No", dataIndex: "serial", key: "serial", width: 50, align: "center" },
//         { title: "Owner", dataIndex: "owner", key: "owner", width: 100, align: "center" },
//         { title: "Email", dataIndex: "email", width: 150, key: "email" },
//         { title: "Action", dataIndex: "action", key: "action", align: "center", width: 50, render: getActionTag },
//         { title: "Activity", dataIndex: "activity", key: "activity", align: "center", width: 120 },
//         { title: "Remarks", dataIndex: "remarks", key: "remarks", width: 100 },
//     ];

//     return (
//         <div className="bg-gray-100">
//             <h1 className="text-lg font-bold mb-4">User Access</h1>

//             <div className="bg-white p-5 rounded-md shadow-md">
//                 {/* 🔍 Search Bar */}
//                 <div className="flex justify-between items-center mb-4">
//                     <Input
//                         placeholder="Search here"
//                         className="w-full lg:w-1/4 rounded-md"
//                         prefix={<SearchOutlined />}
//                         value={search}
//                         onChange={(e) => setSearch(e.target.value.toLowerCase())}
//                     />
//                 </div>

//                 {/* 📊 Table */}
//                 <Table
//                     className="border rounded-md"
//                     columns={columns}
//                     dataSource={data}
//                     loading={{ spinning: loading, indicator: <Spin indicator={redLoaderIcon} /> }}
//                     rowKey="ID"
//                     pagination={{
//                         current: page,
//                         pageSize: pageSize,
//                         total: totalRecords,
//                         showSizeChanger: true,
//                         pageSizeOptions: ["10", "20", "50", "100"],
//                         showTotal: (total, range) => `Showing ${range[0]}-${range[1]} of ${total} records`,
//                         onChange: (newPage, newSize) => {
//                             console.log("🔄 Pagination Change Triggered:", { newPage, newSize });

//                             setPage(newPage);
//                             setPageSize(newSize);

//                             setTimeout(() => {
//                                 console.log("📌 Updated State => Page:", page, "PageSize:", pageSize);
//                             }, 50);

//                             setTriggerFetch((prev) => prev + 1); // ✅ Ensure API call happens
//                         },
//                     }}
//                     rowClassName={(_, index) => (index % 2 !== 0 ? "bg-gray-100" : "bg-white")}
//                     bordered={false}
//                 />
//             </div>
//         </div>
//     );
// }





import { Input, message, Spin, Table } from "antd";
import { useState, useEffect } from "react";
import { LoadingOutlined, SearchOutlined } from "@ant-design/icons";
import { useQueryState } from "nuqs";
import { createQueryString, usePermissions } from "../../utils/helpers";
import featuredFetch from "../../utils/featured-fetch";
import { ColumnsType } from "antd/es/table";
import { FaUserLock } from "react-icons/fa";
import Permissiondenied from "../notFound/Permissiondenied";

interface UserAccess {
    ID: string;
    serial: number;
    accessedBy: string;
    action: string;
    remarks: string;
    accessTime: string;
    ipAddress: string;
    moduleName: string;
}

export default function UserAccess() {
    const [loading, setLoading] = useState<boolean>(false);
    const redLoaderIcon = <LoadingOutlined style={{ fontSize: 24, color: "red" }} spin />;
    const [totalRecords, setTotalRecords] = useState<number>(0);

    const [search, setSearch] = useQueryState("search", { history: "push", defaultValue: "" });
    const [page, setPage] = useQueryState("page", { history: "push", defaultValue: 1, parse: Number });
    const [pageSize, setPageSize] = useQueryState("pageSize", { history: "push", defaultValue: 50, parse: Number });
    const { checkPermission } = usePermissions();

    const [data, setData] = useState<UserAccess[]>([]);
    const [query, setQuery] = useState("");
    const handleSearch = () => {
        setSearch(query);
    };


    const handleClear = () => {
        setQuery("");
        setSearch("");
    };
    // ✅ Fetch User Logs Function
    const fetchUserLogs = async () => {
        console.log("⚡ fetchUserLogs() CALLED with:", { page, pageSize, search });

        try {
            console.log("🛠 Fetching Data:", { search, page, pageSize });

            const token = localStorage.getItem("CMS_TOKEN");
            if (!token) {
                message.error("Authentication failed. Please log in again.");
                return;
            }

            const query = createQueryString({
                page: page,
                recPerPage: pageSize,
                q: search,
                orderBy: "desc",
            });

            setLoading(true);
            setData([]); // ✅ Pehle data clear kar do taaki extra rows flash na ho

            const response = await featuredFetch<any>({
                input: `user/logs?${query}`,
                init: {
                    method: "GET",
                    headers: {
                        "Content-Type": "application/json",
                        Authorization: `Bearer ${token}`,
                        source: "web-admin",
                    },
                },
            });

            if (response?.status === 1 && response.payload?.data?.length > 0) {
                setData(
                    response.payload.data.map((log: any, index: number) => ({
                        ID: log.ID.toString(),
                        serial: index + 1 + (page - 1) * pageSize,
                        accessedBy: log.email || "--",
                        action: log.action,
                        remarks: log.remarks || null,
                        accessTime: log.createdOn,
                        ipAddress: log.ip_address,
                        moduleName: log.module
                    }))
                );
                setTotalRecords(response.payload.paginationInfo.total || 0);
            } else {
                setData([]);
                message.warning(response.message || "No user logs found");
            }
        } catch (error: any) {
            message.error(error)
            setData([]);
        }
        finally {
            setLoading(false);

        }
    };

    useEffect(() => {
        fetchUserLogs();
    }, [page, pageSize, search]); // ✅ Ensuring API fetches data when these change

    // const getActionTag = (action: string) => {
    //     const tagColors: Record<string, string> = {
    //         "user-login": "green",
    //         "user-logout": "blue",
    //         "user-forgot-password": "orange",
    //         "user-reset-password": "yellow",
    //     };
    //     return <div className="bg-green-400" color={tagColors[action] || "gray"}>{action.replace(/user-/g, " ").toUpperCase()}</div>;
    // };   
    const getActionTag = (action: string, accessTime?: string) => {
        const tagStyles: Record<string, string> = {
            "user-login": "bg-blue-100 text-blue-700 border-blue-300",
            'user-logout': "bg-gray-100 text-gray-700 border-gray-300",
            'user-forgot-password': "bg-yellow-100 text-yellow-700 border-yellow-300",
            'send-forgot-password-email': "bg-orange-100 text-orange-700 border-orange-300",
            'View': "bg-indigo-100 text-indigo-700 border-indigo-300",
            'Update': "bg-teal-100 text-teal-700 border-teal-300",
            'Delete': "bg-red-100 text-red-700 border-red-300",
            'Add': "bg-green-100 text-green-700 border-green-300",
            'Update-Status': "bg-purple-100 text-purple-700 border-purple-300",
            'Manage-Items': "bg-cyan-100 text-cyan-700 border-cyan-300",
            'Upload': "bg-pink-100 text-pink-700 border-pink-300",

            'View-Election': 'bg-indigo-100 text-indigo-700 border-indigo-300',
            'View-Party': 'bg-indigo-100 text-indigo-700 border-indigo-300',
            'View-Candidate': 'bg-indigo-100 text-indigo-700 border-indigo-300',
            'Add-Election': 'bg-green-100 text-green-700 border-green-300',
            'Add-Party': 'bg-green-100 text-green-700 border-green-300',
            'Add-Candidate': 'bg-green-100 text-green-700 border-green-300',
            'Update-Election': 'bg-teal-100 text-teal-700 border-teal-300',
            'Update-Election-Status': 'bg-teal-100 text-teal-700 border-teal-300',
            'Update-Party': 'bg-teal-100 text-teal-700 border-teal-300',
            'Update-Party-Results': 'bg-teal-100 text-teal-700 border-teal-300',
            'Update-Candidate': 'bg-teal-100 text-teal-700 border-teal-300',
            'Update-Candidate-Results': 'bg-teal-100 text-teal-700 border-teal-300',
            'Delete-Election': 'bg-red-100 text-red-700 border-red-300',
            'Delete-Party': 'bg-red-100 text-red-700 border-red-300',
            'Delete-Candidate': 'bg-red-100 text-red-700 border-red-300'
        };

        const styles = tagStyles[action] || "bg-pink-100 text-pink-700 border-pink-300"; // Default styling
        const formattedAction = action.replace(/user-/g, "").toUpperCase();

        return (
            <span className={`p-2 text-xs text-center border rounded flex flex-col items-center font-semibold ${styles}`}>
                {formattedAction}
                {accessTime && <span className="text-gray-500 text-xs">{accessTime}</span>}
            </span>
        );
    };



    const columns: ColumnsType<UserAccess> = [
        { title: "S.No", dataIndex: "serial", key: "serial", width: "5%", align: "center" },
        // { title: "Accessed Time", dataIndex: "accessTime", key: "accessTime", align: "center", width: "20%" },
        { title: "Accessed By", dataIndex: "accessedBy", align: "center", width: "4%", key: "accessedBy" },
        { title: "View Name", dataIndex: "moduleName", key: "moduleName", width: "15%", align: "center" },

        {
            title: "Action",
            dataIndex: "action",
            key: "action",
            align: "center",
            width: "18%",
            render: (action: string, record: any) => getActionTag(action, record.accessTime),
        },

        { title: "IP Address", dataIndex: "ipAddress", width: "10%", key: "ipAddress", align: "center" },
        { title: "Remarks", dataIndex: "remarks", key: "remarks", width: "10%" },
    ];

    return (

        <>
            {checkPermission("user-access", "aView") ? (
                <div className="bg-gray-100">
                    <h1 className="text-lg font-bold mb-4 flex items-center gap-2"><FaUserLock />User Access</h1>

                    <div className="bg-white p-5 rounded-md shadow-md">
                        {/* 🔍 Search Bar */}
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

                        {/* 📊 Table */}
                        <Table
                            className="border rounded-md"
                            columns={columns}
                            dataSource={data}
                            loading={{ spinning: loading, indicator: <Spin indicator={redLoaderIcon} /> }}
                            rowKey="ID"
                            // pagination={{
                            //     current: page,
                            //     pageSize: pageSize,
                            //     total: totalRecords,
                            //     showSizeChanger: true,
                            //     pageSizeOptions: ["10", "20", "50", "100"],
                            //     showTotal: (total, range) => `Showing ${range[0]}-${range[1]} of ${total} records`,
                            //     onChange: (newPage, newSize) => {
                            //         console.log("🔄 Pagination Change Triggered:", { newPage, newSize });

                            //         setPage(newPage);
                            //         setPageSize(newSize);

                            //         setTimeout(() => {
                            //             console.log("📌 Updated State => Page:", page, "PageSize:", pageSize);
                            //         }, 50);

                            //         setTriggerFetch((prev) => prev + 1); // ✅ Ensure API call happens
                            //     },
                            // }}

                            pagination={{
                                current: page,
                                pageSize: pageSize,
                                total: totalRecords,
                                showSizeChanger: true,
                                pageSizeOptions: ["10", "20", "50", "100"],
                                showTotal: (total, range) => `Showing ${range[0]}-${range[1]} of ${total} records`,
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
                </div>
            ) : (
                <div className="h-full flex justify-center items-center">
                    <Permissiondenied />
                </div>
            )}
        </>
    );
}

