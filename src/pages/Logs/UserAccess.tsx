





import { Drawer, Input, message, Spin, Table } from "antd";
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
    ipAddress: any;
    moduleName: string;
    name: string
    nameLng: string
    entries: any
    lastAction: any
}

interface Entry {
    serial: number;
    action: string;
    ipAddress: any
    accessedOn?: string;
    remarks?: string;
}

export default function UserAccess() {
    const [loading, setLoading] = useState<boolean>(false);
    const [loadingAction, setLoadingAction] = useState<boolean>(false);
    const redLoaderIcon = <LoadingOutlined style={{ fontSize: 24, color: "red" }} spin />;
    const [totalRecords, setTotalRecords] = useState<number>(0);

    const [search, setSearch] = useQueryState("search", { history: "push", defaultValue: "" });
    const [page, setPage] = useQueryState("page", { history: "push", defaultValue: 1, parse: Number });
    const [pageSize, setPageSize] = useQueryState("pageSize", { history: "push", defaultValue: 50, parse: Number });
    const { checkPermission } = usePermissions();
    const [data, setData] = useState<UserAccess[]>([]);
    const [dataAction, setDataAction] = useState<Entry[]>([]);
    const [query, setQuery] = useState("");
    const [openDrawer, setOpenDrawer] = useState(false);
    const [pageAction, setPageAction] = useState<number>(1);
    const [pageSizeAction, setPageSizeAction] = useState<number>(50);
    const [totalRecordsAction, setTotalRecordsAction] = useState<number>(0);
    const [userId, setUserId] = useState<any | null>(null);
    const [modules, setModules] = useState<any | null>(null);



    const closeDrawer = () => {
        setOpenDrawer(false);
    };

    const handleSearch = () => {
        setSearch(query);
        // setPageSize(50)
        setPage(1)
    };


    const handleClear = () => {
        setQuery("");
        setSearch("");
    };
    // ✅ Fetch User Logs Function
    const fetchUserLogs = async () => {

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
                console.log(response, "responese")

                const formattedData: UserAccess[] = response.payload.data.map((log: any, index: number) => ({
                    ID: log.userId,
                    serial: index + 1 + (page - 1) * pageSize,
                    accessedBy: log.accessedBy || "--",
                    ipAddress: log.ip_address,
                    name: log.fullName,
                    nameLng: log.fullNameLng,
                    moduleName: log.module,
                    action: log.action,
                    accessedOn: log.accessedOn,
                }));



                setData(formattedData)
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


    const fetchUserAction = async (userId: string, module: string) => {
        setDataAction([])
        setOpenDrawer(true);
        try {
            const token = localStorage.getItem("CMS_TOKEN");
            if (!token) {
                message.error("Authentication failed. Please log in again.");
                return;
            }

            const query = createQueryString({ module, userId, page: pageAction, recPerPage: pageSizeAction });

            setLoadingAction(true);
            const response = await featuredFetch<any>({
                input: `/user/log/items?${query}`,
                init: {
                    method: "GET",
                    headers: {
                        "Content-Type": "application/json",
                        Authorization: `Bearer ${token}`,
                        source: "web-admin",
                    },
                },
            });

            if (response?.status === 1 && response.payload.data?.length > 0) {
                console.log(response, "Response");

                const formattedData: Entry[] = response.payload.data.map((log: any, index: number) => ({
                    serial: index + 1, // Table ke liye S.No.
                    action: log.action,
                    accessedOn: log.accessedOn,
                    ipAddress: log.ip_address,
                    moduleName: log.module,
                    remarks: log.remarks || "--", // Agar remarks `null` hai toh `--` dikhe
                }));

                setDataAction(formattedData);
                setTotalRecordsAction(response.payload.paginationInfo.total || 0);

            } else {
                message.warning(response.message || "No user logs found");
                setDataAction([]); // Sirf yaha clear karna zaroori hai
            }
        } catch (error: any) {
            message.error(error.message || "Failed to fetch logs");
            setDataAction([]); // Error case me clear kare
        } finally {
            setLoadingAction(false);
        }
    };


    useEffect(() => {
        setQuery(search || ""); // ✅ Sync input field with URL when search changes
        fetchUserLogs();
    }, [page, pageSize, search]); // ✅ Ensuring API fetches data when these change

    useEffect(() => {
        if (userId && modules) {
            fetchUserAction(userId, modules);
        }
    }, [userId, modules, pageAction, pageSizeAction]);


    const getActionTag = (action: string, accessedOn?: string,) => {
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
            <span className={`py-2 text-xs text-center border rounded-md  flex flex-col items-center font-semibold ${styles}`}>
                {formattedAction}
                {/* {moduleName && <span className="text-gray-700 text-xs">{moduleName}</span>} */}
                {accessedOn && <span className="text-gray-500 text-xs">{accessedOn}</span>}
            </span>
        );
    };



    const columns: ColumnsType<UserAccess> = [
        { title: "S.No", dataIndex: "serial", key: "serial", width: "5%", align: "center" },
        {
            title: "Accessor Name", dataIndex: "accessorName", key: "accessor Name", width: "20%",
            render: (_, record) => (
                <div>
                    <div className="text-gray-600">{record.nameLng}</div>
                    <div className="font-semibold">{record.name}</div>
                </div>


            ),


        },
        { title: "Accessed By", dataIndex: "accessedBy", width: "4%", key: "accessedBy" },
        {
            title: "Last Action", dataIndex: "lastAction", key: "lastAction", width: "20%", align: "center",
            render: (_: any, record: any) => getActionTag(record.action, record.accessedOn),


        },
        { title: "IP Address", dataIndex: "ipAddress", width: "10%", key: "ipAddress", align: "center" },

        {
            title: "Actions",
            dataIndex: "actions",
            key: "actions",
            align: "center",
            width: "15%",
            render: (_, record) => (
                <button
                    className="text-primary hover:text-gray-700 font-semibold px-2 py-1 rounded-md"


                    onClick={() => {
                        setUserId(record.ID);
                        setModules(record.moduleName);
                        fetchUserAction(record.ID, record.moduleName)
                    }}
                >
                    View Logs
                </button>
            ),
        }
    ];



    const drawerColumns: ColumnsType<Entry> = [
        {
            title: "S.No", dataIndex: "serial", key: "serial", width: "5%", render: (_: any, __: any, index: number) => (pageAction - 1) * pageSizeAction + index + 1,
        },
        {
            title: "Action",
            dataIndex: "action",
            key: "action",
            align: "center",
            width: "25%",
            render: (_: any, record: any) => getActionTag(record.action, record.accessedOn),
        },

        { title: "View Type", dataIndex: "moduleName", width: "20%", key: "moduleName", align: "center" },
        { title: "IP Address", dataIndex: "ipAddress", width: "10%", key: "ipAddress", align: "center" },

        { title: "Remarks", dataIndex: "remarks", key: "remarks", width: "30%", render: (text: string) => text || "--" },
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
                                    setData([]);

                                    setPage(newPage);
                                    setPageSize(newSize);
                                },
                            }}

                            rowClassName={(_, index) => (index % 2 !== 0 ? "bg-gray-100" : "bg-white")}
                            bordered={false}
                        />

                        <Drawer title="User Access Logs" width="60%" open={openDrawer} onClose={closeDrawer} maskClosable={false}>
                            <Table
                                className=" rounded-md  border overflow-hidden"
                                rowClassName={(_, index) => (index % 2 !== 0 ? "bg-gray-100" : "bg-white")}
                                columns={drawerColumns}
                                dataSource={dataAction}
                                loading={{ spinning: loadingAction, indicator: <Spin indicator={redLoaderIcon} /> }}

                                rowKey="ID"
                                pagination={{
                                    current: pageAction,
                                    pageSize: pageSizeAction,
                                    total: totalRecordsAction,
                                    showSizeChanger: true,
                                    pageSizeOptions: ["10", "20", "50", "100"],
                                    showTotal: (total, range) => `Showing ${range[0]}-${range[1]} of ${total} records`,
                                    onChange: (newPage, newSize) => {
                                        setDataAction([]); // ✅ Pehle data clear kar do taaki extra rows flash na ho
                                        setPageAction(newPage);
                                        setPageSizeAction(newSize);
                                    }

                                }}
                            />
                        </Drawer>;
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




