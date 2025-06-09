import React, { useEffect, useState } from "react";
import { Table, Button, Input, Space, DatePicker, Select, Dropdown, Menu, message, Spin, Popconfirm, Modal, } from "antd";
import { SearchOutlined, EllipsisOutlined, LoadingOutlined, } from "@ant-design/icons";
import type { ColumnsType } from "antd/es/table";

import { useQueryState, parseAsString } from "nuqs";

import { GrScheduleNew } from "react-icons/gr";
import featuredFetch from "../../utils/featured-fetch";
import { ApiResult } from "../../utils/api-common";
import Permissiondenied from "../notFound/Permissiondenied";
import { createQueryString, usePermissions } from "../../utils/helpers";
import { MdPublish, MdPublishedWithChanges, MdUnpublished } from "react-icons/md";

import dayjs from "dayjs";

interface Article {
    ID: string;
    title: string;
    titleLng: string;
    category: string;
    author: string;
    status: string;
    lastModifiedOn: string;
    categoryName: string;
    categoryNameLng: string;
    writerName: string;
    storyType: string
    publishedDate: string
    draftedDate: string
    scheduleDate: string

}

export default function ScheduledPost() {

    const [search, setSearch] = useQueryState("search", { history: "push", defaultValue: "" });
    const [page, setPage] = useQueryState("page", { history: "push", defaultValue: 1, parse: Number });
    const [pageSize, setPageSize] = useQueryState("pageSize", { history: "push", defaultValue: 50, parse: Number });
    const [author, setAuthor] = useQueryState("author", { history: "push", defaultValue: "" });
    const [category, setCategory] = useQueryState("category", { history: "push", defaultValue: "" });

    const [data, setData] = useState<Article[]>([]);

    const [loading, setLoading] = useState<boolean>(false);
    const redLoaderIcon = <LoadingOutlined style={{ fontSize: 24, color: "red" }} spin />;
    const [categories, setCategories] = useState<{ ID: number; name: string; nameLng: string }[]>([]);
    const [writers, setWriters] = useState<{ ID: number; name: string; nameLng: string }[]>([]);
    const [storyTypeFilter, setStoryTypeFilter] = useQueryState("storyTypeFilter", {
        history: "push",
        defaultValue: "", // default empty string like category
    });
    const [storyType, setStoryType] = useState<{ storyTypeID: number; storyTypeName: string; storyTypeNameHindi: string; }[]>([]);
    const [totalRecords, setTotalRecords] = useState<number>(0);
    const [startDate, setStartDate] = useQueryState(
        "startDate",
        parseAsString.withDefault("")
    );

    const [endDate, setEndDate] = useQueryState(
        "endDate",
        parseAsString.withDefault("")
    );
    const { checkPermission } = usePermissions();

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

    useEffect(() => {
        if (search) {
            setQuery(search || ""); // ✅ Sync input field with URL when search changes
        }
        fetchArticles();
        fetchCategoryDropdown()
        fetchWriterDropdown()
        fetchStoryType()
    }, [page, pageSize, search, author, category, startDate, endDate, storyTypeFilter]);

    const handleDateChange = (dates: any) => {
        if (dates) {
            setStartDate(dayjs(dates[0]).format("DD-MM-YYYY"));
            setEndDate(dayjs(dates[1]).format("DD-MM-YYYY"));
        } else {
            setStartDate(null);
            setEndDate(null);
        }
    };

    const [rescheduleDate, setRescheduleDate] = useState(null);

    const [isModalOpen, setIsModalOpen] = useState(false);

    // ✅ Show Modal on Button Click
    const showModal = () => {
        setIsModalOpen(true);
        setRescheduleDate(null);
    };

    // ✅ Handle Date Selection

    const handleRescheduleTime = (date: any) => {
        setRescheduleDate(date);
    };

    // ✅ Handle Reschedule API Call
    const handleReschedule = async (articleId: any) => {
        if (!rescheduleDate) {
            message.warning("Please select a date before rescheduling.");
            return;
        }

        setLoading(true);

        try {
            const token = localStorage.getItem("CMS_TOKEN");
            const formattedTimestamp = dayjs(rescheduleDate).unix(); // ✅ Convert date to Unix timestamp

            const response = await featuredFetch<ApiResult<any>>({
                input: `article/${articleId.ID}/reschedule`,
                init: {
                    method: "PUT",
                    headers: {
                        "Content-Type": "application/json",
                        Authorization: `Bearer ${token}`,
                        source: "web-admin",
                    },
                    body: JSON.stringify({ datetime: formattedTimestamp }) // ✅ Send timestamp
                },
            });

            if (response && response.status === 1) {
                message.success(response.message || "Article Rescheduled successfully.");
                fetchArticles(); // ✅ Refresh article list
                setIsModalOpen(false); // ✅ Close modal after success

            } else {
                message.error(response?.message || "Failed to reschedule article.");
            }
        } catch (error) {
            message.error("Failed to reschedule article.");
        } finally {
            setLoading(false);
        }
    };


    const fetchArticles = async () => {
        try {
            setLoading(true);
            setData([]);
            const query = createQueryString({
                page,
                recPerPage: pageSize,
                q: search,
                author,
                scheduledOnly: true,
                categoryId: category,
                startDate,
                endDate,
                storyType: storyTypeFilter

            });

            const response = await featuredFetch<ApiResult<any>>({
                input: `article/list/published?${query}`,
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
                const fetchedData: Article[] = response.payload.data.map((Article: any) => ({

                    ID: Article.ID,
                    title: Article.title,
                    titleLng: Article.titleLng,
                    lastModifiedOn: Article.timestamps.lastModifiedOn,
                    categoryNameLng: Article.category.nameLng,
                    categoryName: Article.category.name,
                    writerName: Article.author.writerNames,
                    storyType: Article.storyType,
                    scheduleDate: Article.timestamps.publishedOn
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


    // const handleDelete = async (articleId: any) => {

    //     try {
    //         const token = localStorage.getItem("CMS_TOKEN");

    //         const response = await featuredFetch<ApiResult<any>>({
    //             input: `article/${articleId.ID}/delete`, // API URL
    //             init: {
    //                 method: "DELETE",
    //                 headers: {
    //                     "Content-Type": "application/json",
    //                     Authorization: `Bearer ${token}`,
    //                     source: "web-admin",
    //                 },
    //             },
    //         });

    //         if (response && response.status === 1) {
    //             setData((prevData) => prevData.filter((item) => item.ID !== articleId.ID));
    //             message.success(response.message || "Category deleted successfully.");
    //         }
    //     } catch (error: any) {
    //         message.error(error);
    //     }
    //     fetchArticles();
    // }


    const handlePublish = async (articleId: any) => {

        try {
            const token = localStorage.getItem("CMS_TOKEN");

            const response = await featuredFetch<ApiResult<any>>({
                input: `article/${articleId.ID}/publish`, // API URL
                init: {
                    method: "PUT",
                    headers: {
                        "Content-Type": "application/json",
                        Authorization: `Bearer ${token}`,
                        source: "web-admin",
                    },
                },
            });

            if (response && response.status === 1) {
                setData((prevData) => prevData.filter((item) => item.ID !== articleId.ID));
                message.success(response.message || "Article Publish successfully.");
            }
        } catch (error: any) {
            message.error(error);
        }
        fetchArticles();
    }

    const handleUnpublish = async (articleId: any) => {

        try {
            const token = localStorage.getItem("CMS_TOKEN");

            const response = await featuredFetch<ApiResult<any>>({
                input: `article/${articleId.ID}/unpublish`, // API URL
                init: {
                    method: "PUT",
                    headers: {
                        "Content-Type": "application/json",
                        Authorization: `Bearer ${token}`,
                        source: "web-admin",
                    },
                },
            });

            if (response && response.status === 1) {
                setData((prevData) => prevData.filter((item) => item.ID !== articleId.ID));
                message.success(response.message || "Article Unpublish successfully.");
            }
        } catch (error: any) {
            message.error(error);
        }
        fetchArticles();
    }



    const fetchStoryType = async () => {
        try {
            const response = await featuredFetch<ApiResult<any>>({
                input: `master-data/list/story-type`,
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
                const StoryTypeData = response.payload.data.map((storyType: any) => {
                    const parsed = JSON.parse(storyType.description);
                    return {
                        storyTypeID: Number(parsed.code), // ✅ send this in filter
                        storyTypeName: storyType.name,
                        storyTypeNameHindi: storyType.nameLng,
                    };
                });

                setStoryType(StoryTypeData);
            }
        } catch (error: any) {
            // message.error(error);
        }
    };
    const fetchCategoryDropdown = async () => {
        try {
            setLoading(true);
            const response = await featuredFetch<ApiResult<any>>({
                input: `category/list/basic`,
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
                const fetchedParentData = response.payload.map((category: any) => ({
                    ID: String(category.ID),
                    name: category.name,
                    nameLng: category.nameLng ? category.nameLng : category.name
                }));


                setCategories(fetchedParentData)
            } else {
                console.error("Failed to fetch parentcategories.");
            }
        } catch (error) {
            console.error("Error fetching parentcategories:", error);
        } finally {
            setLoading(false);
        }
    };

    const fetchWriterDropdown = async () => {
        try {
            setLoading(true);
            const response = await featuredFetch<ApiResult<any>>({
                input: `writer/list/basic`,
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
                const fetchedwriterData = response.payload.map((writer: any) => ({
                    ID: String(writer.ID),
                    name: writer.firstName + " " + writer.lastName,
                    nameLng: writer.firstNameLng + " " + writer.lastNameLng ? writer.firstNameLng + " " + writer.lastNameLng : writer.firstName + " " + writer.lastName
                }));


                setWriters(fetchedwriterData)
            } else {
                console.error("Failed to fetch parentcategories.");
            }
        } catch (error) {
            console.error("Error fetching parentcategories:", error);
        } finally {
            setLoading(false);
        }
    };



    const columns: ColumnsType<Article> = [
        {
            title: "S. No",
            dataIndex: "ID", key: "ID", width: "7%",
            render: (_: any, __: Article, index: number) => {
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
                    record.ID,
                    record.lastModifiedOn,
                    record.categoryNameLng,
                    record.categoryName,
                    record.storyType,
                    record.writerName,
                ]
                    .filter(Boolean) // ❌ Null, undefined, empty string hata dega
                    .join(" | "); // ✅ Sirf available values ke beech "|" lagayega

                return (
                    <div>
                        <div className="font-semibold text-gray-600">{record.titleLng}</div>
                        <div className="text-gray-600">{record.title}</div>
                        {/* ✅ Sirf agar `details` me kuch value ho tab dikhayega */}

                        {details && <div className="text-gray-900 mt-2">{details}</div>}
                    </div>
                );
            },
        },

        {
            title: "Status",
            dataIndex: "status",
            key: "status",
            width: "20%",
            render: (_, record) => {

                return (
                    <span className={`p-2  text-xs text-center   border rounded flex flex-col justify-start font-semibold bg-yellow-100 text-yellow-700 border-yellow-300 `}>
                        <span>Scheduled For</span>
                        <span className="  text-gray-600 ">{record.scheduleDate}</span>
                    </span>
                );
            },
        },

        {
            title: "Action",
            key: "action",
            width: 100,
            render: (_, record) => {

                // const canEdit = checkPermission("schedule-posts", "aEdit");
                const menu = (
                    <Menu>

                        <Popconfirm
                            title="Are you sure you want to Publish this article?"
                            onConfirm={() => handlePublish(record)} // Corrected parameter
                            okText="Yes"
                            cancelText="No"
                            okButtonProps={{ danger: true }}
                        >
                            <button className=" w-full flex gap-2 items-center text-gray-700   hover:bg-gray-100    p-1 rounded-md " >
                                <MdPublish />   Publish
                            </button>

                        </Popconfirm>



                        <>
                            {/* Reschedule Button (Opens Modal) */}
                            <button
                                onClick={showModal}
                                className="flex gap-2 items-center text-gray-700  hover:bg-gray-100  px-1 p-1 rounded-md"
                            >
                                <MdPublishedWithChanges /> Reschedule
                            </button>

                            {/* Modal for Date Selection */}
                            <Modal
                                title="Select Reschedule Date"
                                open={isModalOpen}
                                onCancel={() => { setIsModalOpen(false); setRescheduleDate(null) }}
                                maskClosable={false}
                                footer={[

                                    <button
                                        className="btn"
                                        onClick={() => handleReschedule(record)}
                                        disabled={!rescheduleDate}
                                    >
                                        Confirm
                                    </button>,
                                ]}
                            >
                                {/* DatePicker inside Modal */}
                                <DatePicker
                                    showTime
                                    format="DD MMM YYYY, h:mm A" // Updated format
                                    className="w-full"
                                    onChange={handleRescheduleTime}  // ✅ Directly passing function
                                    value={rescheduleDate}
                                    disabled={loading}
                                />
                            </Modal>
                        </>








                        <Popconfirm
                            title="Are you sure you want to Unpublish this article?"
                            onConfirm={() => handleUnpublish(record)} // Corrected parameter
                            okText="Yes"
                            cancelText="No"
                            okButtonProps={{ danger: true }}
                        >
                            <button className=" w-full flex gap-2 items-center text-gray-700   hover:bg-gray-100    p-1 rounded-md " >
                                <MdUnpublished /> Unpublish

                            </button>
                        </Popconfirm>
                        {/* 
                        {canDelete && (
                            <Popconfirm
                                title="Are you sure you want to delete this acticle?"
                                onConfirm={() => handleDelete(record)} // Corrected parameter
                                okText="Yes"
                                cancelText="No"
                                okButtonProps={{ danger: true }}
                            >
                                <button className=" w-full flex gap-2 text-[#dc2626] bg-red-50  hover:border-[#dc2626] hover:border pl-3 p-1 rounded-[4px] mt-1" >
                                    <DeleteOutlined />   Delete
                                </button>
                            </Popconfirm>

                        )} */}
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
        },
    ];


    return (
        <>
            {checkPermission("schedule-posts", "aView") ? (
                <div className="bg-gray-100 ">
                    <h1 className="text-lg font-bold mb-4 flex items-center gap-2"><GrScheduleNew /> Schedules Post</h1>

                    <div className="bg-white p-5 rounded-md shadow-md">
                        {/* Search and Add Button */}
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

                        {/* Filters */}
                        <div className="flex justify-between items-center mb-4">
                            <Space>
                                <Select
                                    placeholder="Choose Category"
                                    allowClear
                                    className="w-48"
                                    value={category || undefined} // set selected value

                                    onChange={(newCategory) => {
                                        setCategory(newCategory || "", { shallow: true });
                                    }}
                                    showSearch
                                    optionFilterProp="children"
                                    filterOption={(input: string, option: any) =>
                                        option?.children?.toString().toLowerCase().includes(input.toLowerCase())
                                    }
                                >
                                    {categories.map((category) => (
                                        <Select.Option key={category.ID} value={category.ID}>
                                            {category.name}
                                        </Select.Option>
                                    ))}
                                </Select>



                                <Select
                                    placeholder="Choose Author"
                                    allowClear
                                    className="w-48"
                                    value={writers.find((w: any) => w.ID === author)?.ID || undefined} // 👈 match author ID from URL

                                    onChange={(newAuthor: any) => {
                                        setAuthor(newAuthor || "", { shallow: true });
                                    }}

                                    showSearch
                                    optionFilterProp="children"
                                    filterOption={(input: string, option: any) =>
                                        option?.children?.toString().toLowerCase().includes(input.toLowerCase())
                                    }
                                >
                                    {writers.map((writer) => (
                                        <Select.Option key={writer.ID} value={writer.ID}>
                                            {writer.name}
                                            {/* {writer.nameLng} */}
                                        </Select.Option>
                                    ))}
                                </Select>

                                <Select
                                    placeholder="Choose Story Type"
                                    allowClear
                                    className="w-44"
                                    showSearch
                                    labelInValue
                                    value={
                                        storyTypeFilter
                                            ? {
                                                value: storyTypeFilter,
                                                label:
                                                    storyType.find((s) => s.storyTypeID === Number(storyTypeFilter))
                                                        ?.storyTypeName ?? "",
                                            }
                                            : undefined
                                    }
                                    onChange={(newValue) => {
                                        setStoryTypeFilter(newValue?.value ?? "");
                                        setPage(1);
                                    }}
                                    filterOption={(input, option: any) => {
                                        const children = option.children;
                                        const text = React.Children.toArray(children)
                                            .map((child) => {
                                                if (typeof child === "string" || typeof child === "number")
                                                    return child.toString();
                                                if (React.isValidElement(child) && child.props.children)
                                                    return child.props.children.toString();
                                                return "";
                                            })
                                            .join(" ")
                                            .toLowerCase();

                                        return text.includes(input.toLowerCase());
                                    }}
                                >
                                    {storyType?.map((strtype) => (
                                        <Select.Option key={strtype.storyTypeID} value={strtype.storyTypeID}>
                                            <span>{strtype.storyTypeName}</span>
                                        </Select.Option>
                                    ))}
                                </Select>

                            </Space>
                            <Space>
                                <DatePicker.RangePicker
                                    format="DD-MM-YYYY"
                                    onChange={handleDateChange}
                                    value={
                                        startDate && endDate
                                            ? [dayjs(startDate, "DD-MM-YYYY"), dayjs(endDate, "DD-MM-YYYY")]
                                            : null
                                    }
                                    allowClear
                                />
                            </Space>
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
                </div>
            ) : (
                <div className="h-full flex justify-center items-center">
                    <Permissiondenied />
                </div>
            )}
        </>
    );
}
