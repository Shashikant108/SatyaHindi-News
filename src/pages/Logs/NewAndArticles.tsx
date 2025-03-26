



// import { Input, message, Spin, Table } from "antd";
// import { useState, useEffect } from "react";
// import { LoadingOutlined, SearchOutlined } from "@ant-design/icons";
// import { useQueryState } from "nuqs";
// import { createQueryString } from "../../utils/helpers";
// import featuredFetch from "../../utils/featured-fetch";
// import { ColumnsType } from "antd/es/table";
// import { TiNews } from "react-icons/ti";

// interface Article {
//     key: string
//     ID: Number;
//     title: string,
//     titleLng: string,
//     action: string,
//     createdOn: string,
//     createdBy: string,
//     accessedOn: string;
// }


// export default function NewAndArticles() {
//     const redLoaderIcon = <LoadingOutlined style={{ fontSize: 24, color: "red" }} spin />;
//     const [totalRecords, setTotalRecords] = useState<number>(0);

//     const [search, setSearch] = useQueryState("search", { history: "push", defaultValue: "" });
//     // const [loading, setLoading] = useState<boolean>(false);
//     // const [page, setPage] = useQueryState("page", { history: "push", defaultValue: 1, parse: Number });
//     // const [pageSize, setPageSize] = useQueryState("pageSize", { history: "push", defaultValue: 50, parse: Number });
//     // const [data, setData] = useState<Article[]>([]);

//     const [query, setQuery] = useState("");
//     const handleSearch = () => {
//         setSearch(query);
//     };


//     const [data, setData] = useState<Article[]>([]);
//     const [loading, setLoading] = useState<boolean>(false);
//     const [page, setPage] = useState<number>(1);
//     const [pageSize, setPageSize] = useState<number>(10);


//     const handleClear = () => {
//         setQuery("");
//         setSearch("");
//     };



// const fetchNewsArticlesLogs = async () => {

//     try {
//         const token = localStorage.getItem("CMS_TOKEN");
//         if (!token) {
//             message.error("Authentication failed. Please log in again.");
//             return;
//         }

//         const query = createQueryString({
//             page: page,
//             recPerPage: pageSize,
//             q: search,
//         });

//         setLoading(true);
//         setData([]);

//         const response = await featuredFetch<any>({
//             input: `article/logs?${query}`,
//             init: {
//                 method: "GET",
//                 headers: {
//                     "Content-Type": "application/json",
//                     Authorization: `Bearer ${token}`,
//                     source: "web-admin",
//                 },
//             },
//         });
//         // console.log(response, "ijuhytffcgvbhnjm")
//         if (response?.status === 1 && response.payload?.data?.length > 0) {
//             setData(
//                 response.payload.data.map((log: any) => ({
//                     ID: log.ID,
//                     title: log.title,
//                     titleLng: log.titleLng,
//                     action: log.action,
//                     createdOn: log.createdOn,
//                     createdBy: log.createdBy,




//                 }))
//             );
//             setTotalRecords(response.payload.paginationInfo.total || 0);
//         } else {
//             setData([]);
//             message.warning(response.message || "No user logs found");
//         }
//     } catch (error: any) {
//         message.error(error)
//         setData([]);
//     }
//     finally {
//         setLoading(false);

//     }
// };

//    
//     useEffect(() => {
//         fetchNewsArticlesLogs();
//     }, [page, pageSize, search]); // ✅ Ensuring API fetches data when these change


// const getActionTag = (action: string, createdOn: string) => {
//     const tagStyles: Record<string, string> = {

//         "Publish": "bg-blue-100 text-blue-700 border-blue-300",
//         'Unpublish': "bg-gray-100 text-gray-700 border-gray-300",
//         'Delete': "bg-red-100 text-red-700 border-red-300",
//         'Delete-Correction-Log': "bg-red-100 text-red-700 border-red-300",
//         'Manage-SEO': "bg-cyan-100 text-cyan-700 border-cyan-300",
//         'Update': "bg-teal-100 text-teal-700 border-teal-300",
//         'View': "bg-indigo-100 text-indigo-700 border-indigo-300",
//         'View-SEO': "bg-indigo-100 text-indigo-700 border-indigo-300",
//         'View-Correction-Log': "bg-indigo-100 text-indigo-700 border-indigo-300",
//         'Add': "bg-green-100 text-green-700 border-green-300",
//         'Add-Correction-Log': "bg-green-100 text-green-700 border-green-300",
//     };

//     const styles = tagStyles[action] || "bg-pink-100 text-pink-700 border-pink-300"; // Default styling
//     const formattedAction = action.replace(/user-/g, "").toUpperCase();

//     return (
//         <span className={`p-2 text-xs text-center border rounded flex flex-col items-center font-semibold ${styles}`}>
//             {formattedAction}
//             {createdOn && <span className="text-gray-500 text-xs">{createdOn}</span>}

//         </span>
//     );
// };



//     // const columns: ColumnsType<Article> = [
//     //     // { title: "S.No", dataIndex: "serial", key: "serial", width: "5%", align: "center" },
//     //     {
//     //         title: "S. No",
//     //         dataIndex: "ID", key: "ID", width: "7%", align: "center",
//     //         render: (_: any, __: Article, index: number) => {
//     //             return (page - 1) * pageSize + index + 1; // Adjust serial number based on current page and page size
//     //         },
//     //     },
//     //     {
//     //         title: "Title",
//     //         dataIndex: "title",
//     //         key: "title",
//     //         width: "40%",
//     //         render: (_, records) => (
//     //             <div>
//     //                 <div className="text-gray-600">{records.titleLng}</div>
//     //                 <div className="font-semibold">{records.title}</div>
//     //             </div>
//     //         ),
//     //     },
//     //     { title: "Accessed By", dataIndex: "createdBy", align: "center", width: "20%", key: "createdBy" },
//     //     // { title: "Created On", dataIndex: "createdOn", key: "createdOn", width: "15%", align: "center" },


//     {
//         title: "Action",
//         dataIndex: "action",
//         key: "action",
//         align: "center",
//         width: "18%",
//         render: (action: string, record: any) => getActionTag(action, record.createdOn),
//     },

//     // ];

//     const columns: ColumnsType<any> = [
//         {
//             title: "S. No",
//             dataIndex: "key",
//             key: "key",
//             width: "7%",
//             align: "center",
//         },
//         {
//             title: "Accessed By",
//             dataIndex: "accessedBy",
//             key: "accessedBy",
//             width: "40%",
//         },
//     ];

//     // ✅ Child Table Columns
//     const expandedRowRender = (record: any) => {
//         const childColumns: ColumnsType<any> = [
//             { title: "Title", dataIndex: "title", key: "title", width: "50%" },
//             { title: "Action", dataIndex: "action", key: "action", align: "center" },
//             { title: "Accessed On", dataIndex: "accessedOn", key: "accessedOn", align: "center" },
//         ];

//         return <Table columns={childColumns} dataSource={record.actions} pagination={false} />;
//     };

//     return (
//         <div className="bg-gray-100">
//             <h1 className="text-lg font-bold mb-4 flex items-center gap-2"><TiNews /> News & Articles</h1>

//             <div className="bg-white p-5 rounded-md shadow-md">
//                 {/* 🔍 Search Bar */}
//                 <div className="flex justify-between items-center mb-4">


//                     <Input
//                         placeholder="Search here"
//                         className="w-full lg:w-1/4 rounded-md"
//                         prefix={<SearchOutlined />}
//                         value={query}
//                         onChange={(e) => setQuery(e.target.value.toLowerCase())}
//                         onPressEnter={handleSearch}
//                         onClear={handleClear}
//                         allowClear
//                     />
//                 </div>

//                 {/* 📊 Table */}
//                 {/* <Table
//                     className="border rounded-md"
//                     columns={columns}
//                     dataSource={data}
//                     loading={{ spinning: loading, indicator: <Spin indicator={redLoaderIcon} /> }}
//                     rowKey="K"

//                     pagination={{
//                         current: page,
//                         pageSize: pageSize,
//                         total: totalRecords,
//                         showSizeChanger: true,
//                         pageSizeOptions: ["10", "20", "50", "100"],
//                         showTotal: (total, range) => `Showing ${range[0]}-${range[1]} of ${total} records`,
//                         onChange: (newPage, newSize) => {
//                             setData([]); // ✅ Pehle data clear kar do taaki extra rows flash na ho

//                             setPage(newPage);
//                             setPageSize(newSize);
//                         },
//                     }}

//                     rowClassName={(_, index) => (index % 2 !== 0 ? "bg-gray-100" : "bg-white")}
//                     bordered={false}
//                 /> */}

//             </div>
//         </div>
//     );
// }



import { useEffect, useState } from "react";
import { Table, message, Drawer, Spin, Input } from "antd";
import { ColumnsType } from "antd/es/table";
import { createQueryString, usePermissions } from "../../utils/helpers";
import featuredFetch from "../../utils/featured-fetch";
import { LoadingOutlined, SearchOutlined } from "@ant-design/icons";
import { useQueryState } from "nuqs";
import { TiNews } from "react-icons/ti";
import Permissiondenied from "../notFound/Permissiondenied";


// ✅ TypeScript Interfaces
interface LogEntry {
    ID: number;
    action: string;
    accessedOn: string;
}

interface UserLog {
    ID: number;
    userId: number;
    accessedBy: string;
    actions: LogEntry[];
    title: string;
    titleLng: string;
}

export default function NewAndArticles() {
    const [drawerVisible, setDrawerVisible] = useState<boolean>(false);
    const [selectedLogs, setSelectedLogs] = useState<LogEntry[]>([]);

    const redLoaderIcon = <LoadingOutlined style={{ fontSize: 24, color: "red" }} spin />;
    const [totalRecords, setTotalRecords] = useState<number>(0);

    const [search, setSearch] = useQueryState("search", { history: "push", defaultValue: "" });
    const [loading, setLoading] = useState<boolean>(false);
    const [page, setPage] = useQueryState("page", { history: "push", defaultValue: 1, parse: Number });
    const [pageSize, setPageSize] = useQueryState("pageSize", { history: "push", defaultValue: 50, parse: Number });
    const [data, setData] = useState<UserLog[]>([]);
    const { checkPermission } = usePermissions();

    const [query, setQuery] = useState("");
    const handleSearch = () => {
        setSearch(query);
    };

    const handleClear = () => {
        setQuery("");
        setSearch("");
    };

    const fetchNewsArticlesLogs = async () => {

        try {
            const token = localStorage.getItem("CMS_TOKEN");
            if (!token) {
                message.error("Authentication failed. Please log in again.");
                return;
            }

            const query = createQueryString({
                page: page,
                recPerPage: pageSize,
                q: search,
            });

            setLoading(true);
            setData([]);

            const response = await featuredFetch<any>({
                input: `article/logs?${query}`,
                init: {
                    method: "GET",
                    headers: {
                        "Content-Type": "application/json",
                        Authorization: `Bearer ${token}`,
                        source: "web-admin",
                    },
                },
            });
            // console.log(response, "ijuhytffcgvbhnjm")
            if (response?.status === 1 && response.payload?.data) {
                // ✅ Format API response
                const formattedData: UserLog[] = response.payload.data.map((userLog: any, index: number) => ({
                    key: index + 1,
                    userId: userLog.userId,
                    accessedBy: userLog.accessedBy,
                    title: userLog.title,
                    titleLng: userLog.titleLng,
                    actions: userLog.entries.map((entry: any) => ({
                        ID: entry.ID,
                        action: entry.action,
                        accessedOn: entry.accessedOn,
                    })),
                }));

                setData(formattedData);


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
        fetchNewsArticlesLogs();
    }, [page, pageSize, search]);

    const getActionTag = (action: string) => {
        const tagStyles: Record<string, string> = {
            "Publish": "bg-blue-100 text-blue-700 border-blue-300",
            'Unpublish': "bg-gray-100 text-gray-700 border-gray-300",
            'Delete': "bg-red-100 text-red-700 border-red-300",
            'Delete-Correction-Log': "bg-red-100 text-red-700 border-red-300",
            'Manage-SEO': "bg-cyan-100 text-cyan-700 border-cyan-300",
            'Update': "bg-teal-100 text-teal-700 border-teal-300",
            'View': "bg-indigo-100 text-indigo-700 border-indigo-300",
            'View-SEO': "bg-indigo-100 text-indigo-700 border-indigo-300",
            'View-Correction-Log': "bg-indigo-100 text-indigo-700 border-indigo-300",
            'Add': "bg-green-100 text-green-700 border-green-300",
            'Add-Correction-Log': "bg-green-100 text-green-700 border-green-300",
        };

        const styles = tagStyles[action] || "bg-pink-100 text-pink-700 border-pink-300"; // Default styling
        const formattedAction = action.replace(/user-/g, "").toUpperCase();

        return (
            <span className={`p-2 text-xs text-center border rounded flex flex-col items-center font-semibold ${styles}`}>
                {formattedAction}
                {/* {accessedOn && <span className="text-gray-500 text-xs">{accessedOn}</span>} */}

            </span>
        );
    };


    const columns: ColumnsType<UserLog> = [
        {
            title: "S. No",
            dataIndex: "ID",
            key: "ID",
            width: "6%",
            align: "center",
            render: (_: any, __: UserLog, index: number) => (page - 1) * pageSize + (index + 1), // ✅ Corrected Serial Number

        },
        {
            title: "Title",
            dataIndex: "title",
            key: "title",
            width: "40%",
            render: (_, record) => (
                <div>
                    <div className="text-gray-600">{record.titleLng}</div>
                    <div className="font-semibold">{record.title}</div>
                </div>
            ),
        },
        {
            title: "Accessed By",
            dataIndex: "accessedBy",
            key: "accessedBy",
            width: "20%",
        },
        {
            title: "Action",
            key: "actions",
            align: "center",
            width: "20%",
            render: (_, record) => (
                <button
                    className="  text-primary hover:text-gray-700 font-semibold px-2 py-1 rounded-md"
                    onClick={() => {
                        setSelectedLogs(record.actions);
                        setDrawerVisible(true);
                    }}
                    disabled={record.actions.length === 0}
                >
                    View Logs
                </button>
            ),
        },
    ];


    const childColumns: ColumnsType<LogEntry> = [
        {
            title: "S. No",
            key: "ID",
            dataIndex: "ID",
            width: "2%",
            align: "center",
            render: (_: any, __: LogEntry, index: number) => index + 1,
        },

        {
            title: "Action",
            dataIndex: "action",
            key: "action",
            align: "center",
            width: "10%",
            render: (action: string) => getActionTag(action),
        },
        {
            title: "Accessed On",
            dataIndex: "accessedOn",
            key: "accessedOn",
            align: "center",
            width: "20%",
            render: (_, record) => (
                <div className="text-xs font-semibold text-gray-700">
                    {record.accessedOn}
                </div>
            )
        },
    ];


    
    return (
        <>
            {checkPermission("news-and-articles", "aView") ? (

                <>
                    <div className="bg-gray-100">
                        <h1 className="text-lg font-bold mb-4 flex items-center gap-2"><TiNews /> News & Articles</h1>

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

                    {/* Drawer for Child Logs */}
                    <Drawer
                        title=""
                        placement="right"
                        width="50%"
                        onClose={() => setDrawerVisible(false)}
                        open={drawerVisible}
                        maskClosable={false}
                    >

                        <Table
                            className=" rounded-md  border overflow-hidden"
                            columns={childColumns}
                            dataSource={selectedLogs}
                            rowKey="ID"
                            pagination={false}
                            rowClassName={(_, index) => (index % 2 !== 0 ? "bg-gray-100" : "bg-white")}
                            bordered={false}
                        />
                    </Drawer>
                </>

            ) : (
                <div className="h-full flex justify-center items-center">
                    <Permissiondenied />
                </div>
            )}
        </>
    );
};

