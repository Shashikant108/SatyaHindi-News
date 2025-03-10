




import { useEffect, useState } from "react";
import { Table, Button, Input, Dropdown, Menu, message, Spin, Popconfirm, Switch, Drawer, Form, } from "antd";
import { SearchOutlined, PlusOutlined, EllipsisOutlined, EditOutlined, DeleteOutlined, LoadingOutlined, } from "@ant-design/icons";
import type { ColumnsType } from "antd/es/table";
import {  Link } from "react-router-dom";

import { useQueryState } from "nuqs";
import { createQueryString, usePermissions } from "../../utils/helpers";
import featuredFetch from "../../utils/featured-fetch";
import { ApiResult } from "../../utils/api-common";
import Permissiondenied from "../notFound/Permissiondenied";
import { RiAdvertisementLine } from "react-icons/ri";
import { LuCodeXml } from "react-icons/lu";
import AddAdForm from "./AddAdForm"; // ✅ Add ke liye form
import EditAdForm from "./EditAdForm"; // ✅ Edit ke liye form

interface Advertisment {
    ID: string;
    title: string;
    titleLng: string;
    status: string;
    lastModifiedOn: string;
    code: string,
    dimensions: string,
    source: string,
    type: string,


}

export default function AdManagement() {

    const [search, setSearch] = useQueryState("search", { history: "push", defaultValue: "" });
    const [page, setPage] = useQueryState("page", { history: "push", defaultValue: 1, parse: Number });
    const [pageSize, setPageSize] = useQueryState("pageSize", { history: "push", defaultValue: 50, parse: Number });

    const [data, setData] = useState<Advertisment[]>([]);

    const [loading, setLoading] = useState<boolean>(false);
    const redLoaderIcon = <LoadingOutlined style={{ fontSize: 24, color: "red" }} spin />;
    const { checkPermission } = usePermissions();

    const [totalRecords, setTotalRecords] = useState<number>(0);
    const [drawerOpen, setDrawerOpen] = useState(false);
    const [drawerMode, setDrawerMode] = useState<"add" | "edit">("add"); // ✅ Track karein ki add ya edit
    const [selectedAd, setSelectedAd] = useState<any>(null); // ✅ Edit ke liye data store karega
    
    
    const [form] = Form.useForm();

    
    const handleOpenDrawer = (mode: "add" | "edit", data: any = null) => {
        setDrawerMode(mode);
        setSelectedAd(data);
        setDrawerOpen(true);
        form.resetFields();
    };


    const [query, setQuery] = useState("");
    const handleSearch = () => {
        setSearch(query);
    };
    const handleClear = () => {
        setQuery("");
        setSearch("");
    };


    useEffect(() => {
        fetchAdvertiment();

    }, [page, pageSize, search]);

    const fetchAdvertiment = async () => {
        try {
            setLoading(true);
            setData([]);

            const query = createQueryString({
                page,
                recPerPage: pageSize,
                q: search,

            });

            const response = await featuredFetch<ApiResult<any>>({
                input: `advertisement/list?${query}`,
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
                const fetchedData: Advertisment[] = response.payload.data.map((Advertisment: any) => ({

                    ID: Advertisment.ID,
                    title: Advertisment.name,
                    code: Advertisment.code,
                    dimensions: Advertisment.dimensions,
                    source: Advertisment.source,
                    type: Advertisment.type,
                    lastModifiedOn: Advertisment.createdOn,
                    status: Advertisment.status,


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


    const handleDelete = async (addvertimentId: any) => {
        try {
            const token = localStorage.getItem("CMS_TOKEN");

            const response = await featuredFetch<ApiResult<any>>({
                input: `advertisement/${addvertimentId.ID}/delete`, // API URL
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
                setData((prevData) => prevData.filter((item) => item.ID !== addvertimentId.ID));
                message.success(response.message || "Category deleted successfully.");
            }
        } catch (error: any) {
            message.error(error);
        }
        fetchAdvertiment();
    }



    const columns: ColumnsType<Advertisment> = [
        {
            title: "S. No",
            dataIndex: "ID", key: "ID", width: "7%",
            render: (_: any, __: Advertisment, index: number) => {
                return (page - 1) * pageSize + index + 1; // Adjust serial number based on current page and page size
            },
        },


        {
            title: "Title",
            dataIndex: "title",
            key: "title",
            width: "50%",
            render: (_, record) => {
                // ✅ Sirf available values ko filter karke join karein
                const details = [
                    // record.lastModifiedOn,
                    record.code ? `<span class=" font-bold">Code:</span> ${record.code}` : null,
                    record.dimensions ? `<span class="font-bold">Dimensions:</span> ${record.dimensions}` : null,
                    record.source ? `<span class="font-bold">Source:</span> ${record.source}` : null,
                    record.type ? `<span class="font-bold">Type:</span> ${record.type}` : null,


                ]
                    .filter(Boolean) // ❌ Null, undefined, empty string hata dega
                    .join(" | "); // ✅ Sirf available values ke beech "|" lagayega

                return (
                    <div>
                        <div className="font-semibold text-gray-600">{record.title}</div>
                        {details && (
                            <div
                                className="text-gray-900 mt-2"
                                dangerouslySetInnerHTML={{ __html: details }} // ✅ HTML render karne ke liye
                            />
                        )}                    </div>
                );
            },
        },

        { title: "Last Modified On", dataIndex: "lastModifiedOn", key: "lastModifiedOn", width: "30%", align: "center" },

        {
            title: "Status",
            dataIndex: "status",
            key: "status",
            width: "5%",
            render: (value: number) => (
                // <Popconfirm
                //     title={`Are you sure you want to ${value === 1 ? 'deactivate' : 'activate'} this category?`}
                //     okText="Yes"
                //     cancelText="No"
                //     // onConfirm={() => PinnedToggleStatus(record.ID, value)}
                //     okButtonProps={{ danger: true }}

                // >
                <Switch checked={value === 1} />
                // </Popconfirm>
            ),
        },


        {
            title: "Action",
            key: "action",
            width: 100,
            render: (_, record) => {

                const canEdit = checkPermission(1000082, "aEdit");
                const canDelete = checkPermission(1000082, "aDelete");
                const menu = (
                    <Menu>

                        {canEdit && (

                            <Menu.Item
                                key="edit"
                                icon={<EditOutlined />}
                                onClick={() => handleOpenDrawer("edit", record)}

                            >
                            
                                    Edit
                                

                            </Menu.Item>
                        )}
                        <Menu.Item key="get-Ad-Code" icon={<LuCodeXml />} >
                            <Link
                                to="/editorial/articles-news/correction-log"
                                state={{ selectedStory: record }}
                            >
                                Get Ad Code
                            </Link>
                        </Menu.Item>



                        {canDelete && (
                            <Popconfirm
                                title="Are you sure you want to delete this category?"
                                onConfirm={() => handleDelete(record)} // Corrected parameter
                                okText="Yes"
                                cancelText="No"
                                okButtonProps={{ danger: true }}
                            >
                                <button className=" w-full flex gap-2 text-[#dc2626]  hover:border-[#dc2626] hover:border pl-3 p-1 rounded-[4px] mt-1" >
                                    <DeleteOutlined />   Delete
                                </button>
                            </Popconfirm>

                        )}
                    </Menu>
                );

                return (
                    <Dropdown overlay={menu} trigger={['click']} placement="bottomLeft">
                        <Button
                            type="text"
                            icon={<EllipsisOutlined rotate={90} />} // Vertical three dots
                            className="bg-gray-100 hover:bg-gray-200"
                        />
                    </Dropdown>
                );
            },
        }
    ]


    return (
        <>
            {checkPermission(1000082, "aView") ? (
                <div className="bg-gray-100 ">
                    <h1 className="text-lg font-bold mb-4 flex items-center gap-2"><RiAdvertisementLine /> Ad Management</h1>

                    <div className="bg-white p-5 rounded-md shadow-md">
                        {/* Search and Add Button */}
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

                            {checkPermission(1000082, "aAdd") && (

                                <button className="btn "
                                    onClick={() => handleOpenDrawer("add")}
                                >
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
                    </div>

                    <Drawer
                        open={drawerOpen}
                        onClose={() => setDrawerOpen(false)}
                        width="60%"
                        maskClosable= {false}
                    >
                        {drawerMode === "add" ? (
                            <AddAdForm  setDrawerOpen = {setDrawerOpen} form={form} />
                        ) : (
                            <EditAdForm initialData={selectedAd} setDrawerOpen = {setDrawerOpen} form={form} />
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
