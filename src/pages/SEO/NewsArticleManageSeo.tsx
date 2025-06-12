
import React, { useEffect, useState } from "react";
import { Table, Input, Space, DatePicker, Select, message, Spin } from "antd";
import { SearchOutlined, LoadingOutlined } from "@ant-design/icons";
import type { ColumnsType } from "antd/es/table";
import { parseAsString, useQueryState } from "nuqs";
import { createQueryString, usePermissions } from "../../utils/helpers";
import featuredFetch from "../../utils/featured-fetch";
import { ApiResult } from "../../utils/api-common";
import Permissiondenied from "../notFound/Permissiondenied";
import { GiNewspaper } from "react-icons/gi";
import { SiNginxproxymanager } from "react-icons/si";
import dayjs from "dayjs";
import SeoDrawer from "../../components/NewsAndArticle/SeoDrawer";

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
    storyType: string;
    publishedDate: string;
    draftedDate: string;
    scheduleDate: string;
    picture: string;
}

export default function ManageSeo() {
    const [search, setSearch] = useQueryState("search", { history: "push", defaultValue: "" });
    const [page, setPage] = useQueryState("page", { history: "push", defaultValue: 1, parse: Number });
    const [pageSize, setPageSize] = useQueryState("pageSize", { history: "push", defaultValue: 50, parse: Number });
    const [author, setAuthor] = useQueryState("author", { history: "push", defaultValue: "" });
    const [category, setCategory] = useQueryState("category", { history: "push", defaultValue: "" });
    const [statusList, setStatusList] = useQueryState("statusList", { history: "push" });
    const [storyTypeFilter, setStoryTypeFilter] = useQueryState("storyTypeFilter", {
        history: "push",
        defaultValue: "",
    });
    const [startDate, setStartDate] = useQueryState("startDate", parseAsString.withDefault(""));
    const [endDate, setEndDate] = useQueryState("endDate", parseAsString.withDefault(""));

    const [data, setData] = useState<Article[]>([]);
    const [loading, setLoading] = useState<boolean>(false);
    const redLoaderIcon = <LoadingOutlined style={{ fontSize: 24, color: "red" }} spin />;
    const [categories, setCategories] = useState<{ ID: number; name: string; nameLng: string }[]>([]);
    const [writers, setWriters] = useState<{ ID: number; name: string; nameLng: string }[]>([]);
    const [status, setStatus] = useState<{ value: string; label: string; }[]>([]);
    const [editingArticle, setEditingArticle] = useState<Article | any>(null);
    const [totalRecords, setTotalRecords] = useState<number>(0);
    const [storyType, setStoryType] = useState<{ storyTypeID: number; storyTypeName: string; storyTypeNameHindi: string; }[]>([]);
    const [query, setQuery] = useState("");
    const [seoDrawerVisible, setSeoDrawerVisible] = useState(false);

    const { checkPermission } = usePermissions();

    const handleSearch = () => {
        setSearch(query);
        setPage(1);
    };

    const handleClear = () => {
        setQuery("");
        setSearch("");
    };

    const handleDateChange = (dates: any) => {
        if (dates) {
            setStartDate(dayjs(dates[0]).format("DD-MM-YYYY"));
            setEndDate(dayjs(dates[1]).format("DD-MM-YYYY"));
        } else {
            setStartDate("");
            setEndDate("");
        }
        setPage(1);
    };

    useEffect(() => {
        if (search) {
            setQuery(search || "");
        }
        fetchArticles();
        fetchCategoryDropdown();
        fetchWriterDropdown();
        fetchStatusDropdown();
        fetchStoryType();
    }, [page, pageSize, search, author, category, statusList, startDate, endDate, storyTypeFilter]);

    const fetchArticles = async () => {
        try {
            setLoading(true);
            setData([]);

            const query = createQueryString({
                page,
                recPerPage: pageSize,
                q: search,
                author,
                status: statusList,
                categoryId: category,
                startDate,
                endDate,
                storyType: storyTypeFilter
            });

            const response = await featuredFetch<ApiResult<any>>({
                input: `article/list?${query}`,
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
                    status: Article.status,
                    publishedDate: Article.timestamps.publishedOn,
                    draftedDate: Article.timestamps.lastModifiedOn,
                    scheduleDate: Article.timestamps.publishedOn,
                    picture: Article.postImg,
                }));
                setData(fetchedData);
                setTotalRecords(response.payload.paginationInfo?.total || 0);
            } else {
                message.error(response?.message);
            }
        } catch (error: any) {
            message.error(error);
        } finally {
            setLoading(false);
        }
    };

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
                        storyTypeID: Number(parsed.code),
                        storyTypeName: storyType.name,
                        storyTypeNameHindi: storyType.nameLng,
                    };
                });
                setStoryType(StoryTypeData);
            }
        } catch (error: any) {
            console.error("Error fetching story types:", error);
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
                setCategories(fetchedParentData);
            }
        } catch (error) {
            console.error("Error fetching categories:", error);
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
                setWriters(fetchedwriterData);
            }
        } catch (error) {
            console.error("Error fetching writers:", error);
        } finally {
            setLoading(false);
        }
    };

    const fetchStatusDropdown = async () => {
        try {
            setLoading(true);
            const response = await featuredFetch<ApiResult<any>>({
                input: `article/list/status`,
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
                const fetchedStatusData = response.payload.map((status: any) => ({
                    value: String(status.value),
                    label: status.label,
                }));
                setStatus(fetchedStatusData);
            }
        } catch (error) {
            console.error("Error fetching statuses:", error);
        } finally {
            setLoading(false);
        }
    };

    const handleOpenSeoDrawer = (article: Article) => {
        setEditingArticle(article);
        setSeoDrawerVisible(true);
    };

    const handleCloseSeoDrawer = () => {
        setSeoDrawerVisible(false);
        setEditingArticle(null); 
    };



    const columns: ColumnsType<Article> = [
        {
            title: "S. No",
            dataIndex: "ID",
            key: "ID",
            width: "7%",
            render: (_: any, __: Article, index: number) => {
                return (page - 1) * pageSize + index + 1;
            },
        },
        {
            title: "Title",
            dataIndex: "title",
            key: "title",
            width: "60%",
            render: (_, record) => {
                const details = [
                    record.ID,
                    record.lastModifiedOn,
                    record.categoryNameLng,
                    record.categoryName,
                    record.storyType,
                    record.writerName,
                ]
                    .filter(Boolean)
                    .join(" | ");

                return (
                    <div className="flex items-center gap-3">
                        <img
                            src={record.picture}
                            alt="News image"
                            className="w-40 rounded-md object-cover"
                            loading="lazy"
                            onError={(e) => {
                                e.currentTarget.src = "https://cdn.pixabay.com/photo/2021/11/24/05/19/user-6820232_1280.png";
                            }}
                        />
                        <div>
                            <div className="font-semibold text-gray-600">{record.titleLng}</div>
                            <div className="text-gray-600">{record.title}</div>
                            {details && <div className="text-gray-900 mt-2">{details}</div>}
                        </div>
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
                const isPublished = record.status === "Published";
                const isScheduled = record.status === "Scheduled";

                const bgColor = isPublished
                    ? "bg-green-100 text-green-700 border-green-300"
                    : isScheduled
                        ? "bg-yellow-100 text-yellow-700 border-yellow-300"
                        : "bg-orange-100 text-orange-700 border-orange-300";

                const displayDate = isPublished
                    ? record.publishedDate
                    : isScheduled
                        ? record.scheduleDate
                        : record.draftedDate;
                return (
                    <span className={`p-2 text-xs text-center border rounded flex flex-col justify-start font-semibold ${bgColor}`}>
                        {record.status}
                        {displayDate && <span className="text-gray-600">{displayDate}</span>}
                    </span>
                );
            },
        },
        {
            title: "Action",
            key: "action",
            width: "10%",
            align: "center",
            render: (_, record) => (
                <div className="flex justify-center">
                    <SiNginxproxymanager
                        size={20}
                        className="text-gray-600 hover:text-red-500 cursor-pointer"
                        onClick={() => handleOpenSeoDrawer(record)}
                    />
                </div>
            ),
        },
    ];

    return (
        <>
            {checkPermission("news-and-articles-meta-tag", "aView") ? (
                <div className="bg-gray-100 ">
                    <h1 className="text-lg font-bold mb-4 flex items-center gap-2"><GiNewspaper /> News & Articles Meta Tag</h1>

                    <div className="bg-white p-5 rounded-md shadow-md">
                        <div className="flex items-center mb-4">
                            <Input
                                placeholder="Search here"
                                className="w-full lg:w-[36.7%] rounded-md"
                                prefix={<SearchOutlined />}
                                value={query}
                                onChange={(e) => setQuery(e.target.value)}
                                onPressEnter={handleSearch}
                                onClear={handleClear}
                                allowClear
                            />
                        </div>

                        <div className="flex justify-between items-center mb-4">
                            <Space>
                                <Select
                                    placeholder="Choose Category"
                                    allowClear
                                    className="w-44"
                                    value={category || undefined}
                                    onChange={(newCategory) => {
                                        setCategory(newCategory || "", { shallow: true });
                                        setPage(1);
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
                                    className="w-44"
                                    value={writers.find((w: any) => w.ID === author)?.ID || undefined}
                                    onChange={(newAuthor: any) => {
                                        setAuthor(newAuthor || "", { shallow: true });
                                        setPage(1);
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

                                <Select
                                    placeholder="Choose Status"
                                    className="w-44"
                                    allowClear
                                    value={status.find((s) => s.value === statusList)?.value || undefined}
                                    onChange={(newStatus) => {
                                        setStatusList(newStatus || null, { shallow: true });
                                        setPage(1);
                                    }}
                                    showSearch
                                    optionFilterProp="children"
                                    filterOption={(input: string, option: any) =>
                                        option?.children?.toString().toLowerCase().includes(input.toLowerCase())
                                    }
                                >
                                    {status.map((status) => (
                                        <Select.Option key={status.value} value={status.value}>
                                            {status.label}
                                        </Select.Option>
                                    ))}
                                </Select>
                            </Space>

                            <Space className="ml-2">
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

                    <SeoDrawer
                        visible={seoDrawerVisible}
                        onClose={handleCloseSeoDrawer}
                        articleID={editingArticle?.ID}
                        refreshArticles={fetchArticles}
                    />
                </div>
            ) : (
                <div className="h-full flex justify-center items-center">
                    <Permissiondenied />
                </div>
            )}
        </>
    );
}