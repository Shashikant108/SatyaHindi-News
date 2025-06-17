


import { useEffect, useState } from "react";
import { Table, message, Drawer, Spin, Input } from "antd";
import { ColumnsType } from "antd/es/table";
import { createQueryString, usePermissions } from "../../utils/helpers";
import featuredFetch from "../../utils/featured-fetch";
import { LoadingOutlined, SearchOutlined } from "@ant-design/icons";
import { useQueryState } from "nuqs";
import { TiNews } from "react-icons/ti";
import Permissiondenied from "../notFound/Permissiondenied";


interface LogEntry {
    ID: number;
    action: string;
    accessedOn: string;
    fullName: string
    fullNameLng: string
    accessedBy: string
    user: string
}

interface UserLog {
    ID: number;
    accessedBy: string;
    title: string;
    titleLng: string;
    fullName: string
    fullNameLng: string
}

export default function NewAndArticles() {
    const [drawerVisible, setDrawerVisible] = useState<boolean>(false);
    const [selectedLogsData, setSelectedLogsData] = useState<LogEntry[]>([]);

    const redLoaderIcon = <LoadingOutlined style={{ fontSize: 24, color: "red" }} spin />;
    const [totalRecords, setTotalRecords] = useState<number>(0);

    const [search, setSearch] = useQueryState("search", { history: "push", defaultValue: "" });
    const [loading, setLoading] = useState<boolean>(false);
    const [loadingAction, setLoadingAction] = useState<boolean>(false);
    const [page, setPage] = useQueryState("page", { history: "push", defaultValue: 1, parse: Number });
    const [pageSize, setPageSize] = useQueryState("pageSize", { history: "push", defaultValue: 50, parse: Number });
    const [pageAction, setPageAction] = useState<number>(1);
    const [pageSizeAction, setPageSizeAction] = useState<number>(50);
    const [totalRecordsAction, setTotalRecordsAction] = useState<number>(0);
    const [data, setData] = useState<UserLog[]>([]);
    const { checkPermission } = usePermissions();
    const [storyId, setStoryId] = useState<number | null>(null);

    const [query, setQuery] = useState("");
    const handleSearch = () => {
        setSearch(query);
        // setPageSize(50)
        setPage(1)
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
            if (response?.status === 1 && response.payload?.data) {

                console.log(response,"res")             
                   const formattedData: UserLog[] = response.payload.data.map((userLog: any) => ({
                    ID: userLog.storyId,
                    accessedBy: userLog.accessedBy,
                    title: userLog.title,
                    titleLng: userLog.titleLng,
                    fullName: userLog.fullName,
                    fullNameLng: userLog.fullNameLng,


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
    const fetchNewsArticlesLogsAction = async (storyId: number) => {
        setDrawerVisible(true);

        try {
            const token = localStorage.getItem("CMS_TOKEN");
            if (!token) {
                message.error("Authentication failed. Please log in again.");
                return;
            }

            const query = createQueryString({
                storyId,
                page: pageAction,  // ✅ Ensure correct page number
                recPerPage: pageSizeAction, // ✅ Ensure correct page size
            });

            setLoadingAction(true);
            setSelectedLogsData([]);

            const response = await featuredFetch<any>({
                input: `article/log/items?${query}`,
                init: {
                    method: "GET",
                    headers: {
                        "Content-Type": "application/json",
                        Authorization: `Bearer ${token}`,
                        source: "web-admin",
                    },
                },
            });


            if (response?.status === 1 && response.payload?.data) {
                const formattedData: LogEntry[] = response.payload.data.map((log: any, index: number) => ({
                    ID: (pageAction - 1) * pageSizeAction + (index + 1), // ✅ Correct Serial Number for Pagination
                    action: log.action,
                    accessedOn: log.accessedOn,
                    accessedBy: log.accessedBy,
                    fullName: log.fullName,
                    fullNameLng: log.fullNameLng,
                }));

                setSelectedLogsData(formattedData);
                setTotalRecordsAction(response.payload.paginationInfo.total || 0);

            } else {
                setSelectedLogsData([]);
                message.warning(response.message || "No logs found");
            }
        } catch (error: any) {
            message.error(error);
            setSelectedLogsData([]);
        } finally {
            setLoadingAction(false);
        }
    };


    useEffect(() => {
        setQuery(search || ""); // ✅ Sync input field with URL when search changes
        fetchNewsArticlesLogs();

    }, [page, pageSize, search]);

    useEffect(() => {

        if (storyId) {
            fetchNewsArticlesLogsAction(storyId);
        }
    }, [storyId, pageAction, pageSizeAction,]);

    const getActionTag = (action: string, accessedOn: string) => {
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
            <span className={`p-2 py-3 text-xs text-center border rounded flex flex-col items-center font-semibold ${styles}`}>
                {formattedAction}
                {accessedOn && <span className="text-gray-500 text-xs">{accessedOn}</span>}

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
            title: "Last Accessed By",
            dataIndex: "accessedBy",
            key: "accessedBy",
            align: "center",
            width: "15%",
            render: (_, record) => (
                <div className="border border-red-500 bg-red-50 text-xs p-1 rounded-md">
                    <div className="text-gray-600 font-semibold">{record.fullNameLng}</div>
                    <div className="font-semibold text-gray-600">{record.fullName}</div>
                    <div className="font-semibold">{record.accessedBy}</div>
                </div>
            ),
        },
        {
            title: "Action",
            key: "actions",
            align: "center",
            width: "15%",
            render: (_, record) => (
                <button
                    className="  text-primary hover:text-gray-700 font-semibold px-2 py-1 rounded-md"
                    onClick={() => {
                        setStoryId(record.ID)
                        fetchNewsArticlesLogsAction(record.ID)
                    }}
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
            width: "6%",
            align: "center",
            // render: (_: any, __: LogEntry, index: number) => index + 1,
            render: (_: any, __: LogEntry, index: number) => (pageAction - 1) * pageSizeAction + index + 1,
        },

        {
            title: "User",
            dataIndex: "user",
            key: "user",
            align: "center",
            width: "15%",
            render: (_, record) => (
                <div className="border border-red-500 bg-red-50 text-xs p-1 rounded-md">
                    <div className="text-gray-600 font-semibold">{record.fullNameLng}</div>
                    <div className="font-semibold text-gray-600">{record.fullName}</div>
                    <div className="font-semibold">{record.accessedBy}</div>
                </div>
            )
        },
        {
            title: "Action",
            dataIndex: "action",
            key: "action",
            align: "center",
            width: "20%",
            render: (_: any, record: any) => getActionTag(record.action, record.accessedOn),
        },
    ];



    return (
        <>
            {checkPermission("news-and-articles-logs", "aView") ? (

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
                                    onChange={(e) => setQuery(e.target.value)}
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
                            dataSource={selectedLogsData}
                            rowKey="ID"
                            loading={{ spinning: loadingAction, indicator: <Spin indicator={redLoaderIcon} /> }}


                            pagination={{
                                current: pageAction,
                                pageSize: pageSizeAction,
                                total: totalRecordsAction,
                                showSizeChanger: true,
                                pageSizeOptions: ["10", "20", "50", "100"],
                                showTotal: (total, range) => `Showing ${range[0]}-${range[1]} of ${total} records`,
                                onChange: (newPage, newSize) => {
                                    setSelectedLogsData([]); // ✅ Pehle data clear kar do taaki extra rows flash na ho
                                    setPageAction(newPage);
                                    setPageSizeAction(newSize);
                                },
                            }}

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

