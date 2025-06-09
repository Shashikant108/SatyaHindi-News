
import React, { useCallback, useEffect, useState } from "react";
import { Table, Input, Space, DatePicker, Select, message, Spin, Drawer, Form, } from "antd";
import { SearchOutlined, LoadingOutlined, } from "@ant-design/icons";
import type { ColumnsType } from "antd/es/table";

import { parseAsString, useQueryState } from "nuqs";
import { createQueryString, usePermissions } from "../../utils/helpers";
import featuredFetch from "../../utils/featured-fetch";
import { ApiResult } from "../../utils/api-common";
import Permissiondenied from "../notFound/Permissiondenied";
import { GiNewspaper } from "react-icons/gi";
import { SiNginxproxymanager } from "react-icons/si";
import { debounce } from 'lodash';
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
    picture: string


}

export default function ManageSeo() {

    const [search, setSearch] = useQueryState("search", { history: "push", defaultValue: "" });
    const [page, setPage] = useQueryState("page", { history: "push", defaultValue: 1, parse: Number });
    const [pageSize, setPageSize] = useQueryState("pageSize", { history: "push", defaultValue: 50, parse: Number });
    const [author, setAuthor] = useQueryState("author", { history: "push", defaultValue: "" });
    const [category, setCategory] = useQueryState("category", { history: "push", defaultValue: "" });
    const [statusList, setStatusList] = useQueryState("statusList", { history: "push" });

    const [data, setData] = useState<Article[]>([]);

    const [loading, setLoading] = useState<boolean>(false);
    const redLoaderIcon = <LoadingOutlined style={{ fontSize: 24, color: "red" }} spin />;
    const [categories, setCategories] = useState<{ ID: number; name: string; nameLng: string }[]>([]);
    const [writers, setWriters] = useState<{ ID: number; name: string; nameLng: string }[]>([]);
    const [status, setStatus] = useState<{ value: string; label: string; }[]>([]);
    const [editingArticle, setEditingArticles] = useState<Article | null>(null);

    const [totalRecords, setTotalRecords] = useState<number>(0);
    const [tags, setTags] = useState([]); // API fetched options
    const [selectedTags, setSelectedTags] = useState([]); // User selected values
    const [searchText, setSearchText] = useState(""); // Track input text
    const [existingArticleDetails, setExistingArticleDetails] = useState<any>(null);
    const [storyTypeFilter, setStoryTypeFilter] = useQueryState("storyTypeFilter", {
        history: "push",
        defaultValue: "", // default empty string like category
    });
    const [storyType, setStoryType] = useState<{ storyTypeID: number; storyTypeName: string; storyTypeNameHindi: string; }[]>([]);
    const { checkPermission } = usePermissions();
    const [seoDrawerVisible, setSeoDrawerVisible] = useState(false);
    const [form] = Form.useForm();
    const [startDate, setStartDate] = useQueryState(
        "startDate",
        parseAsString.withDefault("")
    );

    const [endDate, setEndDate] = useQueryState(
        "endDate",
        parseAsString.withDefault("")
    );
    const [query, setQuery] = useState("");
    const handleSearch = () => {
        setSearch(query);
        setPage(1)

    };
    const handleClear = () => {
        setQuery("");
        setSearch("");
    };

    const handleCloseSeoDrawer = () => {
        setSeoDrawerVisible(false);
        form.resetFields(); // Reset all form fields
        setSelectedTags([]); // Reset selected tags state
        setExistingArticleDetails(null); // Reset existing article details
    };


    const handleDateChange = (dates: any) => {
        if (dates) {
            setStartDate(dayjs(dates[0]).format("DD-MM-YYYY"));
            setEndDate(dayjs(dates[1]).format("DD-MM-YYYY"));
        } else {
            setStartDate(null);
            setEndDate(null);
        }
        setPage(1); // 👈 Reset to first page on date filter change

    };

    useEffect(() => {
        if (search) {
            setQuery(search || ""); // ✅ Sync input field with URL when search changes
        }
        fetchArticles();
        fetchCategoryDropdown()
        fetchWriterDropdown()
        fetchStatusDropdown()
        fetchStoryType()
    }, [page, pageSize, search, author, category, statusList, startDate, endDate, storyTypeFilter]);

    const fetchArticles = async () => {
        try {
            setLoading(true);
            setData([]);

            const query = createQueryString({
                page,
                recPerPage: pageSize,
                q: search,
                // orderBy,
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
                message.error(response?.message)
            }
        } catch (error: any) {
            message.error(error)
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
                setStatus(fetchedStatusData)
            } else {
                console.error("Failed to fetch parentcategories.");
            }
        } catch (error) {
            console.error("Error fetching parentcategories:", error);
        } finally {
            setLoading(false);
        }
    };

    
    // Debounce function to optimize API calls
    const fetchTags = async (searchText: string) => {

        if (searchText.length < 3) {
            setTags([]);
            return;
        }
        setLoading(true);
        const query = createQueryString({ q: searchText });

        try {
            const response = await featuredFetch({
                input: `tags/list/basic?${query}`,
                init: {
                    method: "GET",
                    headers: {
                        source: "web-admin",
                        "Content-Type": "application/json",
                        Authorization: `Bearer ${localStorage.getItem("CMS_TOKEN")}`,
                    },
                },
            });


            if (response && response.status === 1) {
                const tagOptions = response.payload.map((tag: any) => ({
                    label: tag.name,
                    value: tag.ID.toString(),
                }));
                setTags(tagOptions);
            } else {
                setTags([]);
            }
        } catch (error: any) {
            // console.error("Error fetching tags:", error);
            setTags([]);
        }

        setLoading(false);
    };


    const debouncedFetchTags = useCallback(
        debounce((searchText) => {
            fetchTags(searchText);
        }, 500),
        []
    );

    const filteredTags = tags.filter(
        (tag: any) => tag.label.toLowerCase() !== searchText.trim().toLowerCase()
    );




    const handleOpenSeoDrawer = async (article: Article) => {
        setEditingArticles(article);
        setSeoDrawerVisible(true);
        try {
            const response = await featuredFetch<ApiResult<any>>({
                input: `article/${article.ID}/seo`,

                init: {
                    method: "GET",
                    headers: {
                        source: "web-admin",
                        "Content-Type": "application/json",
                        Authorization: `Bearer ${localStorage.getItem("CMS_TOKEN")}`,
                    },
                },
            });


            if (response?.status === 1 && response?.payload) {
                const seoData = response.payload[0];
                setExistingArticleDetails(seoData)


                form.setFieldsValue({
                    url: seoData.slug || null, // ✅ Fixed: Uses shortenURL directly
                    metaTitle: seoData.metaTitle || null,
                    keywords: seoData.metaKeyword || null, // ✅ Convert array to string
                    metaDescription: seoData.metaDesc || null,
                    standout: seoData.metaStandout !== null ? seoData.metaStandout : undefined,
                });


            }
        } catch (error: any) {
            // error
            //   ?.split(",")
            //   .map((e: string) => e.trim())
            //   .forEach((err: string) => message.error(err));
            // console.error('Error:', error); 
        }
    };
    useEffect(() => {
        if (seoDrawerVisible && existingArticleDetails?.tags?.length) {
            // Map API tags to { label, value } format for Select
            const prefilledTags = existingArticleDetails.tags.map((tag: string) => ({
                label: tag,
                value: tag, // ✅ Keep value same as label for Select component
            }));

            // ✅ Set prefilled tags in the form when drawer opens
            form.setFieldsValue({ tags: prefilledTags });


            // ✅ Update selected tags state
            setSelectedTags(prefilledTags.map((tag: any) => tag.value));
        }
    }, [seoDrawerVisible, existingArticleDetails])


    const handleSaveSEO = async () => {

        try {
            const values = await form.validateFields();
            const token = localStorage.getItem("CMS_TOKEN");

            if (!token) {
                message.error("Authentication failed. Please log in again.");
                return;
            }

            if (!editingArticle || !editingArticle.ID) {
                message.error("No valid category selected for SEO update");
                return;
            }
            // let tags = values.tags
            //     ? values.tags.map((tag: any) => tag.label) // ✅ Extract labels as strings
            //     : [];

            const processedTags = values.tags?.map((tag: any) => {
                // If it's a new tag (created from input), tag will be a string (like "sanny deol")
                if (typeof tag === "string") {
                    return tag; // Use directly
                }
                // If it's an object (label/value), use either label or value depending on what you want
                return tag.label || tag.value;
            });

            const requestData = {
                metaTitle: values.metaTitle,
                metaDesc: values.metaDescription || null,
                metaKeyword: values.keywords || [],
                metaStandout: values.standout ?? null,
                tags: processedTags || []

            };


            const apiUrl = `article/${editingArticle.ID}/update/seo`; // ✅ Correct SEO API Endpoint

            const response = await featuredFetch<ApiResult<any>>({
                input: apiUrl,
                init: {
                    method: "PUT",
                    headers: {
                        "Content-Type": "application/json",
                        Authorization: `Bearer ${token}`,
                        source: "web-admin",
                    },
                    body: JSON.stringify(requestData),
                },
            });


            if (response?.status === 1) {
                message.success(response.message || "SEO data updated successfully!");

                // ✅ Update state only if response has payload with metaData
                if (response.payload && 'metaData' in response.payload) {
                    setData((prevCategories) =>
                        prevCategories.map((cat) =>
                            cat.ID === editingArticle.ID ? { ...cat, ...response.payload.metaData } : cat
                        )
                    );
                }

                setSeoDrawerVisible(false); // ✅ Close Drawer
                form.resetFields(); // ✅ Clear Form
                fetchArticles(); // ✅ Refresh Category List
            } else {
                message.error(
                    response?.message || "Something went wrong. Please try again."
                );
            }
        } catch (error: any) {

            error
                .map((e: string) => e.trim())
                .forEach((err: any) => {
                    console.log("Showing error:", err);
                    message.open({
                        content: err,
                        type: "error", // "success" | "error" | "info" | "warning"
                        // duration: 4,

                    });

                });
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
            width: "60%",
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
                    <div className="flex items-center gap-3">
                        <img
                            src={record.picture}
                            alt="News image"
                            className="w-40  rounded-md object-cover"
                            loading="lazy"
                            onError={(e) => {
                                e.currentTarget.src = "https://cdn.pixabay.com/photo/2021/11/24/05/19/user-6820232_1280.png";
                            }}
                        />
                        <div>
                            <div className="font-semibold text-gray-600">{record.titleLng}</div>
                            <div className="text-gray-600">{record.title}</div>
                            {/* ✅ Sirf agar `details` me kuch value ho tab dikhayega */}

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
                // ✅ Status ke basis par color aur date ka selection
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
                    <span className={`p-2  text-xs text-center   border rounded flex flex-col justify-start font-semibold ${bgColor}`}>
                        {record.status}
                        {displayDate && <span className="  text-gray-600 ">{displayDate}</span>}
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
                        onClick={() => handleOpenSeoDrawer(record)} // ✅ Click par drawer open hoga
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
                        {/* Search and Add Button */}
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
                        {/* Filters */}
                        <div className="flex justify-between items-center  mb-4">
                            <Space>

                                <Select
                                    placeholder="Choose Category"
                                    allowClear
                                    className="w-44"
                                    value={category || undefined} // set selected value

                                    onChange={(newCategory) => {
                                        setCategory(newCategory || "", { shallow: true });
                                        setPage(1); // 👈 Reset to page 1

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
                                    value={writers.find((w: any) => w.ID === author)?.ID || undefined} // 👈 match author ID from URL

                                    onChange={(newAuthor: any) => {
                                        setAuthor(newAuthor || "", { shallow: true });
                                        setPage(1); // 👈 Reset to page 1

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



                                <Select
                                    placeholder="Choose Status"
                                    className="w-44"
                                    allowClear
                                    value={status.find((s) => s.value === statusList)?.value || undefined} // 👈 handles refresh + matching

                                    onChange={(newStatus) => {
                                        setStatusList(newStatus || null, { shallow: true });
                                        setPage(1); // 👈 Reset to page 1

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


                    <Drawer
                        placement="right"
                        width="50%"
                        onClose={handleCloseSeoDrawer}
                        open={seoDrawerVisible}
                        maskClosable={false}
                    >
                        <div className=" ">
                            <div className="text-red-600 mb-5 font-semibold">Manage SEO</div>

                            <Form
                                form={form}
                                layout="vertical"
                                initialValues={{
                                    standout: "No",
                                }}
                            >

                                {/* Page URL */}
                                <Form.Item label="Page URL" name="url" >
                                    <Input disabled placeholder="" />
                                </Form.Item>
                                <div className='grid grid-cols-2 gap-4'>
                                    {/* Meta Title */}
                                    <Form.Item label="Meta Title" name="metaTitle">
                                        <Input placeholder="Enter meta title" />
                                    </Form.Item>

                                    <Form.Item label="Is standout article?" name="standout">
                                        <Select>
                                            <Select.Option value={1}>Yes</Select.Option>
                                            <Select.Option value={0}>No</Select.Option>
                                        </Select>
                                    </Form.Item>
                                </div>

                                {/* Description */}
                                <Form.Item label="Description" name="metaDescription">
                                    <Input placeholder="Enter description" />
                                </Form.Item>

                                {/* Keywords */}
                                {/* <Form.Item label="Keywords" name="keywords">
                                    <Select
                                        mode="tags"
                                        placeholder="Enter keywords and press Enter and Comma"
                                        tokenSeparators={[","]} 
                                    />
                                </Form.Item> */}
                                <Form.Item label="Keywords" name="keywords">
                                    <Select
                                        mode="tags"
                                        tokenSeparators={[","]}
                                        placeholder="Enter keywords and type Comma to make tag"
                                        showSearch
                                        onInputKeyDown={(e) => {
                                            if (e.key === "Enter") {
                                                // ✅ Block Enter only if input is empty
                                                e.preventDefault();
                                                e.stopPropagation();
                                            }
                                        }}
                                    />
                                </Form.Item>

                                <Form.Item label="Tags (Only English)" name="tags">

                                    {/* <Select
                                        mode="tags"
                                        showSearch
                                        placeholder="Type at least 3 letters... (only in english) and type Comma to make tag"
                                        value={selectedTags?.map((id: any) => {
                                            const tag: any = tags.find((t: any) => t.value === id);
                                            return tag ? { label: tag.label, value: tag.value } : { label: id, value: id };
                                        })}
                                        labelInValue
                                        onChange={(value: any) => {
                                            // Process the values to handle both new and existing tags
                                            const processedValues = value.map((item: any) => {
                                                // Check if this is a completely new tag (not in our tags array)
                                                const existingTag = tags.find((tag: any) => tag.value === item.value);
                                                if (!existingTag && item.value) {
                                                    // For new tags, make the label and value the same
                                                    return {
                                                        label: item.value,
                                                        value: `new-${item.value}` // Add prefix to identify new tags
                                                    };
                                                }
                                                return item;
                                            });

                                            setSelectedTags(processedValues);
                                            setSearchText("");
                                            setTags([]);
                                        }}
                                        onSearch={(value) => {
                                            setSearchText(value);
                                            debouncedFetchTags(value);
                                        }}
                                        options={tags}
                                        filterOption={false}
                                        tokenSeparators={[',']}
                                        onInputKeyDown={(e) => {
                                            if (e.key === "Enter") {
                                                // ✅ Block Enter only if input is empty
                                                e.preventDefault();
                                                e.stopPropagation();
                                            }
                                        }}

                                        loading={loading}
                                        notFoundContent={searchText.length < 3 ? null : undefined}
                                    /> */}


                                    <Select
                                        mode="tags"
                                        showSearch
                                        placeholder="Type at least 3 letters... (only in english) and type Comma to make tag"
                                        value={selectedTags?.map((id: any) => {
                                            const tag: any = tags.find((t: any) => t.value === id);
                                            return tag ? { label: tag.label, value: tag.value } : { label: id, value: id };
                                        })}
                                        labelInValue
                                        onChange={(value: any) => {
                                            const processedValues = value.map((item: any) => {
                                                const existingTag = tags.find((tag: any) => tag.value === item.value);
                                                if (!existingTag && item.value) {
                                                    return {
                                                        label: item.value,
                                                        value: `new-${item.value}`,
                                                    };
                                                }
                                                return item;
                                            });

                                            setSelectedTags(processedValues);
                                            setSearchText("");
                                            setTags([]);
                                        }}
                                        onSearch={(value) => {
                                            setSearchText(value);
                                            debouncedFetchTags(value);
                                        }}
                                        options={searchText ? filteredTags : tags}
                                        filterOption={false}
                                        tokenSeparators={[',']}
                                        onInputKeyDown={(e) => {
                                            if (e.key === "Enter") {
                                                e.preventDefault();
                                                e.stopPropagation();
                                            }
                                        }}
                                        loading={loading}
                                        notFoundContent={searchText.length < 3 ? null : undefined}
                                    />



                                </Form.Item>


                                {/* Save Button */}
                                <Form.Item>
                                    <div className="flex justify-start">
                                        <button className="btn" onClick={handleSaveSEO}>
                                            Save
                                        </button>
                                    </div>
                                </Form.Item>

                            </Form>
                        </div>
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
