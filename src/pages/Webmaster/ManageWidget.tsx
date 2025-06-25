

import { useEffect, useState } from "react";
import { Table, Input, Spin, message, Select, } from "antd";
import { SearchOutlined, LoadingOutlined, } from "@ant-design/icons";
import type { ColumnsType } from "antd/es/table";
import { useQueryState } from "nuqs";
import { createQueryString, usePermissions } from "../../utils/helpers";
import featuredFetch from "../../utils/featured-fetch";
import { ApiResult } from "../../utils/api-common";
import Permissiondenied from "../notFound/Permissiondenied";
import { MdOutlineManageAccounts, MdOutlineWidgets } from "react-icons/md";
import { BlockEditorDrawer } from "../../components/manageWidget/BlockEditorDrawer ";

interface Category {
    ID: number;
    EnglishName: string;
    HindiName: string;
    parent: string | null;
    parentLng: string | null;
    lastModifiedOn: string;
    newsItems: number;
    status: Number;
    image: string;
    description: string;
    viewType: string;
}
interface StaticPage {
    key: string;
    id: number;
    name: string;
    title: string;
    scheduledFor?: string;
    sentOn?: string;
}

export default function ManageWidget() {
    const [search, setSearch] = useQueryState("search", { history: "push", defaultValue: "" });
    const [page, setPage] = useQueryState("page", { history: "push", defaultValue: 1, parse: Number });
    const [pageSize, setPageSize] = useQueryState("pageSize", { history: "push", defaultValue: 50, parse: Number });

    const [data, setData] = useState<Category[]>([]);
    const [dataStaticPage, setDataStaticPage] = useState<StaticPage[]>([]);

    const [loading, setLoading] = useState<boolean>(false);
    const redLoaderIcon = <LoadingOutlined style={{ fontSize: 24, color: "red" }} spin />;
    
    const [selectedType, setSelectedType] = useState<"category" | "static">("category");
    const [totalRecords, setTotalRecords] = useState<number>(0);
    const [totalRecordsStaticPage, setTotalRecordsStaticPage] = useState<number>(0);
    const { checkPermission } = usePermissions();
    const [isBlockEditorOpen, setIsBlockEditorOpen] = useState(false);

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








    const fetchCategories = async () => {
        try {
            setLoading(true);
            setData([]);

            const query = createQueryString({
                page,
                recPerPage: pageSize,
                q: search,
                // orderBy: "asc",
            });

            const response = await featuredFetch<ApiResult<any>>({
                input: `category/list?${query}`,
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
                const fetchedData: Category[] = response.payload.data.map((category: any) => ({

                    ID: category.ID,
                    EnglishName: category.name,
                    HindiName: category.nameLng,
                    parent: category.parent,
                    parentLng: category.parentLng,
                    lastModifiedOn: category.lastModifiedOn,
                    newsItems: category.newsItems,
                    status: category.status,
                    // image: category.media?.thumbnail,
                    // description: category.description || "No Description",
                    // viewType: category.viewType || "Grid View",
                }));


                setData(fetchedData);
                setTotalRecords(response.payload.paginationInfo?.total || 0);

            } else {
                message.error(response?.message)
            }
        } catch (error: any) {
            message.error(error)
        } finally {
            setLoading(false);
        }

    };



    const fetchStaticPages = async () => {
        const query = createQueryString({
            page: page,
            recPerPage: pageSize,
            q: search,
        });

        try {
            setDataStaticPage([]); // ✅ Clear previous data first
            setLoading(true);

            const response = await featuredFetch({
                input: `static/pages/list?${query}`,
                init: {
                    method: "GET",
                    headers: {
                        source: "web-admin",
                        "Content-Type": "application/json",
                        Authorization: `Bearer ${localStorage.getItem("CMS_TOKEN")}`,
                    },
                },
            });
            if (response?.status === 1) {
                const fetchedData: StaticPage[] = response.payload.data.map(
                    (item: any) => ({
                        key: String(item.ID),
                        id: item.ID,
                        name: item.titleLng || item.title,
                        title: item.title,
                        scheduledFor: item.scheduledFor ?? "",
                        sentOn: item.sentOn ?? "",
                    })
                );

                setDataStaticPage(fetchedData);
                setTotalRecordsStaticPage(
                    response.payload.paginationInfo?.total || fetchedData.length
                );
            } else {
                message.error(response.message);
            }
        }

        catch (error: any) {
            //  message.error("Error adding page:", error);
            error.map((e: any) => {
                message.error(e.trim())
            })
        } finally {
            setLoading(false);
        }
    };



    useEffect(() => {
        if (search) {
            setQuery(search || "");
        }

        if (selectedType === "category") {
            fetchCategories();
        } else if (selectedType === "static") {
            fetchStaticPages();
        }
    }, [page, pageSize, search, selectedType]);



    const handleManageWidget = async (category: any) => {

        setIsBlockEditorOpen(true)
        console.log(category, "ManageWidget")


    }



    const columnsCategory: ColumnsType<Category> = [
        {
            title: "S. No",
            dataIndex: "ID",
            key: "ID",
            width: "7%",
            render: (_: any, __: Category, index: number) => {
                return (page - 1) * pageSize + index + 1; // Adjust serial number based on current page and page size
            },
        },
        {
            title: "Name",
            dataIndex: "name",
            key: "name",
            width: "20%",
            render: (_, record) => (
                <div>
                    <div className=" font-semibold text-gray-600">{record.HindiName}</div>
                    <div className="  text-gray-600">{record.EnglishName}</div>
                </div>
            ),
        },
        {
            title: "Parent", dataIndex: "parent", key: "parent", width: "15%",
            render: (_, record) => (
                <div>
                    <div className=" font-semibold text-gray-600">{record.parentLng}</div>
                    <div className="  text-gray-600">{record.parent}</div>
                </div>
            ),
        },

        { title: "Last Modified On", dataIndex: "lastModifiedOn", key: "lastModifiedOn", width: "20%", align: "center" },
        { title: "News Items", dataIndex: "newsItems", key: "newsItems", width: 100, align: "center", render: (newsItems) => <span>{newsItems} </span> },




        {
            title: "Action",
            key: "action",
            width: 80,
            render: (_, record) => (


                <div className="flex justify-center">
                    <MdOutlineManageAccounts
                        size={20}
                        className="text-gray-600 hover:text-red-500 cursor-pointer"
                        onClick={() => handleManageWidget(record)

                        }
                    />
                </div>
            )
        },
    ];


    const columnsStaticPage: ColumnsType<StaticPage> = [
        {
            title: "S. No",
            dataIndex: "serial",
            key: "serial",
            width: "8%",
            render: (_: any, __: StaticPage, index: number) =>
                (page - 1) * pageSize + index + 1,
        },
        {
            title: "Title",
            dataIndex: "name",
            key: "name",
            width: "60%",
            render: (text: string, record: StaticPage) => (
                <div>
                    <div className="text-gray-500 font-semibold">{record.title}</div>
                    <div className="text-gray-500 text-sm">{text}</div>

                </div>
            ),
        },
        {
            title: "Action",
            key: "action",
            width: 80,
            render: (_, record) => (


                <div className="flex justify-center">
                    <MdOutlineManageAccounts
                        size={20}
                        className="text-gray-600 hover:text-red-500 cursor-pointer"
                        onClick={() => handleManageWidget(record)

                        }
                    />
                </div>
            )
        },
    ];


    return (
        <>
            {checkPermission("webmaster-manage-widget", "aView") ? (
                <div className="bg-gray-100">
                    <h1 className="text-lg font-bold mb-4 flex items-center gap-2"><MdOutlineWidgets />Manage Widget</h1>
                    <div className="bg-white p-5 rounded-md shadow-md">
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

                            <Select
                                className="w-[25%]"
                                value={selectedType}
                                onChange={(value) => {
                                    setSelectedType(value);        // change dropdown
                                    setSearch("");                 // clear search param
                                    setQuery("");                  // clear input value
                                    setPage(1);                    // reset page
                                    setPageSize(50);               // reset page size (default)
                                    setData([]);                   // clear category data
                                    setDataStaticPage([]);         // clear static page data
                                }}
                                options={[
                                    { label: "Category Page", value: "category" },
                                    { label: "Static Page", value: "static" },
                                ]}
                            />




                        </div>

                        {/* <Table
                            className="border rounded-md"
                            columns={columnsCategory}
                            dataSource={data}
                            loading={{
                                spinning: loading,
                                indicator: <Spin indicator={redLoaderIcon} />,
                            }}

                            rowKey="ID" // ✅ Yahan `ID` specify karein taaki unique key ka issue solve ho


                            pagination={{
                                current: page,
                                pageSize: pageSize,
                                total: totalRecords,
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
                        <Table
                            className="border rounded-md"
                            columns={columnsStaticPage}
                            dataSource={dataStaticPage}
                            loading={{
                                spinning: loading,
                                indicator: <Spin indicator={redLoaderIcon} />,
                            }}

                            rowKey="ID" // ✅ Yahan `ID` specify karein taaki unique key ka issue solve ho


                            pagination={{
                                current: page,
                                pageSize: pageSize,
                                total: totalRecordsStaticPage,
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
                        /> */}


                        {selectedType === "category" && (
                            <Table
                                className="border rounded-md"
                                columns={columnsCategory}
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
                        )}

                        {selectedType === "static" && (
                            <Table
                                className="border rounded-md"
                                columns={columnsStaticPage}
                                dataSource={dataStaticPage}
                                loading={{
                                    spinning: loading,
                                    indicator: <Spin indicator={redLoaderIcon} />,
                                }}
                                rowKey="id"
                                pagination={{
                                    current: page,
                                    pageSize: pageSize,
                                    total: totalRecordsStaticPage,
                                    showSizeChanger: true,
                                    pageSizeOptions: ["10", "20", "50", "100"],
                                    showTotal: (total, range) => `Showing ${range[0]}-${range[1]} of ${total} records`,
                                    onChange: (newPage, newSize) => {
                                        setDataStaticPage([]);
                                        setPage(newPage);
                                        setPageSize(newSize);
                                    },
                                }}
                                rowClassName={(_, index) => (index % 2 !== 0 ? "bg-gray-100" : "bg-white")}
                                bordered={false}
                            />
                        )}


                    </div>


                    <BlockEditorDrawer
                        open={isBlockEditorOpen}
                        onClose={() => setIsBlockEditorOpen(false)}
                    />


                </div >
            ) : (
                <div className="h-full flex justify-center items-center">
                    <Permissiondenied />
                </div>
            )
            }
        </>
    );
}






