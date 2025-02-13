// import { Input, notification, Spin, Table, Tag } from "antd";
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


//     const fetchUserLogs = async () => {
//         try {
//             console.log("🛠 Fetching Data with Search:", search); // ✅ Debugging

//             const token = localStorage.getItem("CMS_TOKEN");
//             if (!token) {
//                 notification.error({ message: "Authentication failed. Please log in again.", placement: "top" });
//                 return;
//             }

//             const query = createQueryString({
//                 page,
//                 perPage: pageSize,
//                 q: search,
//                 orderBy: "asc",
//             });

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
//             console.log(response, "sdjugdchbn ")

//             if (response?.status === 1 && response.payload?.data?.length > 0) {
//                 const formattedData = response.payload.data.map((log: any, index: number) => ({
//                     ID: log.ID.toString(),
//                     serial: index + 1 + (page - 1) * pageSize,
//                     owner: <span className="text-nowrap">{log.firstName} {log.lastName}</span>,
//                     email: log.email,
//                     action: log.action,
//                     remarks: log.remarks || null,
//                     activity: log.createdOn

//                 }));

//                 setData(formattedData);
//                 setTotalRecords(response.payload.paginationInfo.total || 0);
//             } else {
//                 setData([]);
//                 notification.warning({ message: "No user logs found", placement: "top" });
//             }
//         } catch (error) {
//             console.error("Error fetching user logs:", error);
//             // notification.error({ message: "Failed to fetch logs. Please try again.", placement: "top" });
//             setData([])
//         } finally {
//             setLoading(false);
//         }
//     };
//     useEffect(() => {
//         console.log("🔍 Search Triggered:", search); // ✅ Debugging
//         fetchUserLogs();
//     }, [search]);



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
//         {
//             title: "S.No",
//             dataIndex: "serial",
//             key: "serial",
//             width: 50,

//             align: "center" as const,
//         },
//         {
//             title: "Owner", // ✅ New Column Added
//             dataIndex: "owner",
//             key: "owner",
//             width: 100,

//             align: "center" as const,
//         },
//         {
//             title: "Email",
//             dataIndex: "email",
//             width: 150,

//             key: "email",
//         },
//         {
//             title: "Action",
//             dataIndex: "action",
//             key: "action",
//             align: "center" as const,
//             width: 50,
//             render: (text: string) => getActionTag(text), // ✅ Colored Tag Render


//         },

//         {
//             title: "Activity",
//             dataIndex: "activity",
//             key: "activity",
//             align: "center" as const,
//             width: 120,

//         },
//         {
//             title: "Remarks",
//             dataIndex: "remarks",
//             key: "remarks",
//             width: 100,

//         },
//     ];


//     return (

//         <div className="bg-gray-100">
//             <h1 className="text-lg font-bold mb-4">User Access</h1>

//             <div className="bg-white p-5 rounded-md shadow-md">
//                 {/* Search Bar */}
//                 <div className="flex justify-between items-center mb-4">

//                     <Input
//                         placeholder="Search here"
//                         className="w-full lg:w-1/4 rounded-md"
//                         prefix={<SearchOutlined />}
//                         value={search}
//                         onChange={(e) => setSearch(e.target.value.toLowerCase())}
//                     />

//                 </div>

//                 {/* Table */}

//                 <Table
//                     className="border rounded-md"
//                     columns={columns}
//                     dataSource={data}
//                     loading={{
//                         spinning: loading,
//                         indicator: <Spin indicator={redLoaderIcon} />,
//                     }}
//                     rowKey="ID"
//                     pagination={{
//                         current: page,
//                         pageSize: pageSize,
//                         total: totalRecords,
//                         showSizeChanger: true,
//                         pageSizeOptions: ["10", "20", "50", "100"],
//                         showTotal: (total, range) => `Showing ${range[0]}-${range[1]} of ${total} records`,

//                         onChange: (newPage, newSize) => {
//                             setPage(newPage);
//                             setPageSize(newSize);
//                         },
//                     }}
//                     rowClassName={(_, index) => (index % 2 !== 0 ? "bg-gray-100" : "bg-white")}
//                     bordered={false}
//                 />

//             </div>
//         </div>
//     )
// }


// import { Input, notification, Spin, Table, Tag } from "antd";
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


//     const fetchUserLogs = async () => {
//         try {
//             console.log("🛠 Fetching Data with Search:", search); // ✅ Debugging

//             const token = localStorage.getItem("CMS_TOKEN");
//             if (!token) {
//                 notification.error({ message: "Authentication failed. Please log in again.", placement: "top" });
//                 return;
//             }

//             const query = createQueryString({
//                 page,
//                 perPage: pageSize,
//                 q: search,
//                 orderBy: "asc",
//             });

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
//             console.log(response, "sdjugdchbn ")

//             if (response?.status === 1 && response.payload?.data?.length > 0) {
//                 const formattedData = response.payload.data.map((log: any, index: number) => ({
//                     ID: log.ID.toString(),
//                     serial: index + 1 + (page - 1) * pageSize,
//                     owner: <span className="text-nowrap">{log.firstName} {log.lastName}</span>,
//                     email: log.email,
//                     action: log.action,
//                     remarks: log.remarks || null,
//                     activity: log.createdOn

//                 }));

//                 setData(formattedData);
//                 setTotalRecords(response.payload.paginationInfo.total || 0);
//             } else {
//                 setData([]);
//                 notification.warning({ message: "No user logs found", placement: "top" });
//             }
//         } catch (error) {
//             console.error("Error fetching user logs:", error);
//             // notification.error({ message: "Failed to fetch logs. Please try again.", placement: "top" });
//             setData([])
//         } finally {
//             setLoading(false);
//         }
//     };
//     useEffect(() => {
//         console.log("🔍 Search Triggered:", search); // ✅ Debugging
//         fetchUserLogs();
//     }, [search]);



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
//         {
//             title: "S.No",
//             dataIndex: "serial",
//             key: "serial",
//             width: 50,

//             align: "center" as const,
//         },
//         {
//             title: "Owner", // ✅ New Column Added
//             dataIndex: "owner",
//             key: "owner",
//             width: 100,

//             align: "center" as const,
//         },
//         {
//             title: "Email",
//             dataIndex: "email",
//             width: 150,

//             key: "email",
//         },
//         {
//             title: "Action",
//             dataIndex: "action",
//             key: "action",
//             align: "center" as const,
//             width: 50,
//             render: (text: string) => getActionTag(text), // ✅ Colored Tag Render


//         },

//         {
//             title: "Activity",
//             dataIndex: "activity",
//             key: "activity",
//             align: "center" as const,
//             width: 120,

//         },
//         {
//             title: "Remarks",
//             dataIndex: "remarks",
//             key: "remarks",
//             width: 100,

//         },
//     ];


//     return (

//         <div className="bg-gray-100">
//             <h1 className="text-lg font-bold mb-4">User Access</h1>

//             <div className="bg-white p-5 rounded-md shadow-md">
//                 {/* Search Bar */}
//                 <div className="flex justify-between items-center mb-4">

//                     <Input
//                         placeholder="Search here"
//                         className="w-full lg:w-1/4 rounded-md"
//                         prefix={<SearchOutlined />}
//                         value={search}
//                         onChange={(e) => setSearch(e.target.value.toLowerCase())}
//                     />

//                 </div>

//                 {/* Table */}

//                 <Table
//                     className="border rounded-md"
//                     columns={columns}
//                     dataSource={data}
//                     loading={{
//                         spinning: loading,
//                         indicator: <Spin indicator={redLoaderIcon} />,
//                     }}
//                     rowKey="ID"
//                     pagination={{
//                         current: page,
//                         pageSize: pageSize,
//                         total: totalRecords,
//                         showSizeChanger: true,
//                         pageSizeOptions: ["10", "20", "50", "100"],
//                         showTotal: (total, range) => `Showing ${range[0]}-${range[1]} of ${total} records`,

//                         onChange: (newPage, newSize) => {
//                             setPage(newPage);
//                             setPageSize(newSize);
//                         },
//                     }}
//                     rowClassName={(_, index) => (index % 2 !== 0 ? "bg-gray-100" : "bg-white")}
//                     bordered={false}
//                 />

//             </div>
//         </div>
//     )
// }

import { Input, notification, Spin, Table, Tag } from "antd";
import { useState, useEffect } from "react";
import { LoadingOutlined, SearchOutlined } from "@ant-design/icons";
import { useQueryState } from "nuqs"; 
import { createQueryString } from "../../utils/helpers";
import featuredFetch from "../../utils/featured-fetch";
import { ColumnsType } from "antd/es/table";

interface UserAccess {
    ID: string;
    serial: number;
    email: string;
    action: string;
    remarks: string;
    activity: string;
    owner: string;
}

export default function UserAccess() {
    const [loading, setLoading] = useState<boolean>(false);
    const redLoaderIcon = <LoadingOutlined style={{ fontSize: 24, color: "red" }} spin />;
    const [totalRecords, setTotalRecords] = useState<number>(0);

    const [search, setSearch] = useQueryState("search", { history: "push", defaultValue: "" });
    const [page, setPage] = useQueryState("page", { history: "push", defaultValue: 1, parse: Number });
    const [pageSize, setPageSize] = useQueryState("pageSize", { history: "push", defaultValue: 50, parse: Number });

    const [data, setData] = useState<UserAccess[]>([]);
    const [triggerFetch, setTriggerFetch] = useState(0); // 🔥 Force useEffect re-run

    // ✅ Fetch User Logs Function
    const fetchUserLogs = async (currentPage = page, currentPageSize = pageSize, currentSearch = search) => {
        console.log("⚡ fetchUserLogs() CALLED with:", { currentPage, currentPageSize, currentSearch });

        try {
            console.log("🛠 Fetching Data:", { currentSearch, currentPage, currentPageSize });

            const token = localStorage.getItem("CMS_TOKEN");
            if (!token) {
                notification.error({ message: "Authentication failed. Please log in again.", placement: "top" });
                return;
            }

            const query = createQueryString({ page: currentPage, perPage: currentPageSize, q: currentSearch, orderBy: "asc" });

            setLoading(true);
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

            console.log("📡 API Response:", response);

            if (response?.status === 1 && response.payload?.data?.length > 0) {
                setData(response.payload.data.map((log: any, index: number) => ({
                    ID: log.ID.toString(),
                    serial: index + 1 + (currentPage - 1) * currentPageSize,
                    owner: <span className="text-nowrap">{log.firstName} {log.lastName}</span>,
                    email: log.email,
                    action: log.action,
                    remarks: log.remarks || null,
                    activity: log.createdOn
                })));

                setTotalRecords(response.payload.paginationInfo.total || 0);
            } else {
                setData([]);
                notification.warning({ message: "No user logs found", placement: "top" });
            }
        } catch (error) {
            console.error("🚨 Error fetching logs:", error);
            setData([]);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchUserLogs();
    }, [search, page, pageSize, triggerFetch]); // ✅ Ensuring state updates trigger fetch

    const getActionTag = (action: string) => {
        const tagColors: Record<string, string> = {
            "user-login": "green",
            "user-logout": "blue",
            "user-forgot-password": "orange",
            "user-reset-password": "yellow",
        };
        return <Tag color={tagColors[action] || "gray"}>{action.replace(/user-/g, " ").toUpperCase()}</Tag>;
    };

    const columns: ColumnsType<UserAccess> = [
        { title: "S.No", dataIndex: "serial", key: "serial", width: 50, align: "center" },
        { title: "Owner", dataIndex: "owner", key: "owner", width: 100, align: "center" },
        { title: "Email", dataIndex: "email", width: 150, key: "email" },
        { title: "Action", dataIndex: "action", key: "action", align: "center", width: 50, render: getActionTag },
        { title: "Activity", dataIndex: "activity", key: "activity", align: "center", width: 120 },
        { title: "Remarks", dataIndex: "remarks", key: "remarks", width: 100 },
    ];

    return (
        <div className="bg-gray-100">
            <h1 className="text-lg font-bold mb-4">User Access</h1>

            <div className="bg-white p-5 rounded-md shadow-md">
                {/* 🔍 Search Bar */}
                <div className="flex justify-between items-center mb-4">
                    <Input
                        placeholder="Search here"
                        className="w-full lg:w-1/4 rounded-md"
                        prefix={<SearchOutlined />}
                        value={search}
                        onChange={(e) => setSearch(e.target.value.toLowerCase())}
                    />
                </div>

                {/* 📊 Table */}
                <Table
                    className="border rounded-md"
                    columns={columns}
                    dataSource={data}
                    loading={{ spinning: loading, indicator: <Spin indicator={redLoaderIcon} /> }}
                    rowKey="ID"
                    pagination={{
                        current: page,
                        pageSize: pageSize,
                        total: totalRecords,
                        showSizeChanger: true,
                        pageSizeOptions: ["10", "20", "50", "100"],
                        showTotal: (total, range) => `Showing ${range[0]}-${range[1]} of ${total} records`,
                        onChange: (newPage, newSize) => {
                            console.log("🔄 Pagination Change Triggered:", { newPage, newSize });

                            setPage(newPage);
                            setPageSize(newSize);

                            setTimeout(() => {
                                console.log("📌 Updated State => Page:", page, "PageSize:", pageSize);
                            }, 50);

                            setTriggerFetch((prev) => prev + 1); // ✅ Ensure API call happens
                        },
                    }}
                    rowClassName={(_, index) => (index % 2 !== 0 ? "bg-gray-100" : "bg-white")}
                    bordered={false}
                />
            </div>
        </div>
    );
}

