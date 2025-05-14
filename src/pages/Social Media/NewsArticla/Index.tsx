
import { useEffect, useState } from "react";
import { Table, Input, Space, DatePicker, Select, message, Spin, Drawer, Form, Button, Upload, Row, Col, } from "antd";
import { SearchOutlined, LoadingOutlined, UploadOutlined, DeleteOutlined, } from "@ant-design/icons";
import type { ColumnsType } from "antd/es/table";

import { parseAsString, useQueryState } from "nuqs";

import { GiNewspaper } from "react-icons/gi";
import { SiNginxproxymanager } from "react-icons/si";
// import { debounce } from 'lodash';
import dayjs from "dayjs"; // ✅ Ensure you have `dayjs` installed for date formatting
import { createQueryString, usePermissions } from "../../../utils/helpers";
import featuredFetch from "../../../utils/featured-fetch";
import { ApiResult } from "../../../utils/api-common";
import Permissiondenied from "../../notFound/Permissiondenied";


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

export default function Index() {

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
    const [selectedTags, setSelectedTags] = useState([]); // User selected values
    console.log(selectedTags)
    const [existingArticleDetails, setExistingArticleDetails] = useState<any>(null);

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
    }, [page, pageSize, search, author, category, statusList, startDate, endDate]);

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
                endDate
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


    // const fetchTags = async (searchText: string) => {
    //     if (searchText.length < 3) {
    //         setTags([]); // Hide dropdown if input is less than 3 letters
    //         return;
    //     }

    //     setLoading(true);
    //     const query = createQueryString({ q: searchText });

    //     try {
    //         const response = await featuredFetch({
    //             input: `tags/list/basic?${query}`,
    //             init: {
    //                 method: "GET",
    //                 headers: {
    //                     source: "web-admin",
    //                     "Content-Type": "application/json",
    //                     Authorization: `Bearer ${localStorage.getItem("CMS_TOKEN")}`,
    //                 },
    //             },
    //         });

    //         if (response && response.status === 1) {
    //             const tagOptions = response.payload.map((tag: any) => ({
    //                 label: tag.name,
    //                 value: tag.ID.toString(), // Ensure value is always a string
    //             }));
    //             setTags(tagOptions);
    //         }
    //     } catch (error: any) {
    //         // message.error(error);
    //     }
    //     setLoading(false);
    // };

    // Debounce function to optimize API calls
    // const fetchTags = async (searchText: string) => {

    //     if (searchText.length < 3) {
    //         setTags([]);
    //         return;
    //     }

    //     setLoading(true);
    //     const query = createQueryString({ q: searchText });

    //     try {
    //         const response = await featuredFetch({
    //             input: `tags/list/basic?${query}`,
    //             init: {
    //                 method: "GET",
    //                 headers: {
    //                     source: "web-admin",
    //                     "Content-Type": "application/json",
    //                     Authorization: `Bearer ${localStorage.getItem("CMS_TOKEN")}`,
    //                 },
    //             },
    //         });


    //         if (response && response.status === 1) {
    //             const tagOptions = response.payload.map((tag: any) => ({
    //                 label: tag.name,
    //                 value: tag.ID.toString(),
    //             }));
    //             setTags(tagOptions);
    //         } else {
    //             setTags([]);
    //         }
    //     } catch (error: any) {
    //         // console.error("Error fetching tags:", error);
    //         setTags([]);
    //     }

    //     setLoading(false);
    // };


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


    const onFinish = async () => {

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
            {checkPermission("news-and-articles-social-media", "aView") ? (

                <div className="bg-gray-100 ">
                    <h1 className="text-lg font-bold mb-4 flex items-center gap-2"><GiNewspaper /> News & Articles Tag</h1>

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
                                    placeholder="All Categories"
                                    allowClear
                                    className="w-48"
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
                                    className="w-48"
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
                                    placeholder="All Status"
                                    className="w-48"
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


                    <Drawer
                        placement="right"
                        width="50%"
                        onClose={handleCloseSeoDrawer}
                        open={seoDrawerVisible}
                        maskClosable={false}
                    >
                        <div className="mx-auto">
                            <div className="text-red-600 mb-2 font-semibold">Manage OG Tags</div>
                            <Form form={form} layout="vertical" onFinish={onFinish}>
                                <Row gutter={16}>
                                    <Col span={24}>
                                        <Form.Item label="Page URL" name="pageUrl">
                                            <Input placeholder="Page URL" disabled />
                                        </Form.Item>
                                    </Col>
                                </Row>

                                <Row gutter={16}>
                                    <Col span={12}>
                                        <Form.Item label="Site Name" name="site">
                                            <Input placeholder="Site Name" disabled />
                                        </Form.Item>
                                    </Col>
                                    <Col span={12}>
                                        <Form.Item label="Type" name="type">
                                            <Input placeholder="Type" disabled />
                                        </Form.Item>
                                    </Col>
                                </Row>

                                <Row gutter={16}>
                                    <Col span={12}>
                                        <Form.Item
                                            label="Title"
                                            name="title"
                                        // rules={[{ required: true, message: 'Please enter the meta title' }]}
                                        >
                                            <Input placeholder="Enter Title" />
                                        </Form.Item>
                                    </Col>

                                    <Col span={12}>
                                        <Form.Item
                                            label="Description"
                                            name="description"
                                        // rules={[{ required: true, message: 'Please enter the meta title' }]}
                                        >
                                            <Input placeholder="Enter Description" />
                                        </Form.Item>
                                    </Col>
                                </Row>

                                <div className="grid grid-cols-2 gap-4">
                                    <div
                                        style={{
                                            display: "flex",
                                            alignItems: "center",
                                            gap: "16px",
                                            marginBottom: "20px",
                                        }}
                                    >
                                        {/* Image Preview Div */}
                                        <div
                                            style={{
                                                height: "101px",
                                                width: "106px",
                                                border: "1px dashed #d9d9d9",
                                                borderRadius: "4px",
                                                display: "flex",
                                                alignItems: "center",
                                                justifyContent: "center",
                                                backgroundColor: "#fafafa",
                                                overflow: "hidden",
                                                position: "relative",
                                            }}
                                        >
                                            {/* {image ? ( */}
                                            <>
                                                <img
                                                    src={
                                                        "https://upload.wikimedia.org/wikipedia/commons/9/99/Sample_User_Icon.png"
                                                    }
                                                    alt="uploaded"
                                                    style={{
                                                        width: "100%",
                                                        height: "100%",
                                                        objectFit: "cover",
                                                        borderRadius: "4px",
                                                    }}
                                                    // crossOrigin=""
                                                    crossOrigin="anonymous"
                                                />
                                                {/* Delete button with inline function */}
                                                <Button
                                                    shape="circle"
                                                    icon={<DeleteOutlined />}
                                                    size="small"
                                                    //   onClick={() => setImage("")} // Inline function to remove image
                                                    style={{
                                                        position: "absolute",
                                                        top: "5px",
                                                        right: "5px",
                                                        backgroundColor: "rgba(0, 0, 0, 0.5)",
                                                        color: "white",
                                                        border: "none",
                                                    }}
                                                />
                                            </>
                                            {/* ) : (
              <PictureOutlined style={{ fontSize: "32px", color: "#8c8c8c" }} />
            )} */}
                                        </div>

                                        {/* Upload Button */}
                                        <div>
                                            <Upload
                                                //   customRequest={handleUpload}
                                                showUploadList={false}
                                                accept="image/png, image/jpeg, image/gif"
                                            >
                                                <Button
                                                    icon={<UploadOutlined />}
                                                    style={{
                                                        backgroundColor: "#F3EDFF",
                                                        borderColor: "#722ed1",
                                                        fontWeight: "bold",
                                                        color: "blueviolet",
                                                    }}
                                                >
                                                    Upload File
                                                </Button>
                                            </Upload>
                                            <p style={{ marginTop: "8px", color: "black" }}>
                                                JPG, GIF, or PNG. Max size of 800K
                                            </p>
                                        </div>
                                    </div>

                                    {/* Two inputs side-by-side */}
                                    <div className="grid grid-cols-2 gap-2 ">
                                        <Form.Item label="Image Width (px)" name="width">
                                            <Input placeholder="Enter Width" />
                                        </Form.Item>

                                        <Form.Item label="Image Height (px)" name="height">
                                            <Input placeholder="Enter Height" />
                                        </Form.Item>
                                    </div>
                                </div>

                                {/* Manage Twitter Card */}
                                <div className="h-[1.6px] bg-red-700"></div>

                                <div className="text-red-600 mb-2 font-semibold mt-4">
                                    Manage Twitter Card
                                </div>

                                <Row gutter={16}>
                                    <Col span={12}>
                                        <Form.Item
                                            label="Card"
                                            name="card"
                                        // rules={[{ required: true, message: 'Please enter the meta title' }]}
                                        >
                                            <Input placeholder="Card" disabled />
                                        </Form.Item>
                                    </Col>

                                    <Col span={12}>
                                        <Form.Item
                                            label="Site"
                                            name="Site"
                                        // rules={[{ required: true, message: 'Please enter the meta title' }]}
                                        >
                                            <Input placeholder="Site" disabled />
                                        </Form.Item>
                                    </Col>
                                </Row>

                                <Row gutter={16}>
                                    <Col span={12}>
                                        <Form.Item
                                            label="Title"
                                            name="title"
                                        // rules={[{ required: true, message: 'Please enter the meta title' }]}
                                        >
                                            <Input placeholder="Enter Title" />
                                        </Form.Item>
                                    </Col>

                                    <Col span={12}>
                                        <Form.Item
                                            label="Description"
                                            name="description"
                                        // rules={[{ required: true, message: 'Please enter the meta title' }]}
                                        >
                                            <Input placeholder="Enter Description" />
                                        </Form.Item>
                                    </Col>
                                </Row>

                                <div className="grid grid-cols-2 gap-4">
                                    <div
                                        style={{
                                            display: "flex",
                                            alignItems: "center",
                                            gap: "16px",
                                            marginBottom: "20px",
                                        }}
                                    >
                                        {/* Image Preview Div */}
                                        <div
                                            style={{
                                                height: "101px",
                                                width: "106px",
                                                border: "1px dashed #d9d9d9",
                                                borderRadius: "4px",
                                                display: "flex",
                                                alignItems: "center",
                                                justifyContent: "center",
                                                backgroundColor: "#fafafa",
                                                overflow: "hidden",
                                                position: "relative",
                                            }}
                                        >
                                            {/* {image ? ( */}
                                            <>
                                                <img
                                                    src={
                                                        "https://upload.wikimedia.org/wikipedia/commons/9/99/Sample_User_Icon.png"
                                                    }
                                                    alt="uploaded"
                                                    style={{
                                                        width: "100%",
                                                        height: "100%",
                                                        objectFit: "cover",
                                                        borderRadius: "4px",
                                                    }}
                                                    // crossOrigin=""
                                                    crossOrigin="anonymous"
                                                />
                                                {/* Delete button with inline function */}
                                                <Button
                                                    shape="circle"
                                                    icon={<DeleteOutlined />}
                                                    size="small"
                                                    //   onClick={() => setImage("")} // Inline function to remove image
                                                    style={{
                                                        position: "absolute",
                                                        top: "5px",
                                                        right: "5px",
                                                        backgroundColor: "rgba(0, 0, 0, 0.5)",
                                                        color: "white",
                                                        border: "none",
                                                    }}
                                                />
                                            </>
                                            {/* ) : (
              <PictureOutlined style={{ fontSize: "32px", color: "#8c8c8c" }} />
            )} */}
                                        </div>

                                        {/* Upload Button */}
                                        <div>
                                            <Upload
                                                //   customRequest={handleUpload}
                                                showUploadList={false}
                                                accept="image/png, image/jpeg, image/gif"
                                            >
                                                <Button
                                                    icon={<UploadOutlined />}
                                                    style={{
                                                        backgroundColor: "#F3EDFF",
                                                        borderColor: "#722ed1",
                                                        fontWeight: "bold",
                                                        color: "blueviolet",
                                                    }}
                                                >
                                                    Upload File
                                                </Button>
                                            </Upload>
                                            <p style={{ marginTop: "8px", color: "black" }}>
                                                JPG, GIF, or PNG. Max size of 800K
                                            </p>
                                        </div>
                                    </div>
                                </div>

                                <Form.Item className="flex justify-start">
                                    <button type="submit" className="btn mt-0">
                                        Save
                                    </button>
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
