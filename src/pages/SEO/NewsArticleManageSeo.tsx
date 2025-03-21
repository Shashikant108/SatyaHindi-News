
import { useEffect, useState } from "react";
import { Table, Input, Space, DatePicker, Select, message, Spin, Drawer, Form, } from "antd";
import { SearchOutlined, LoadingOutlined, } from "@ant-design/icons";
import type { ColumnsType } from "antd/es/table";

import { useQueryState } from "nuqs";
import { createQueryString, usePermissions } from "../../utils/helpers";
import featuredFetch from "../../utils/featured-fetch";
import { ApiResult } from "../../utils/api-common";
import Permissiondenied from "../notFound/Permissiondenied";
import { GiNewspaper } from "react-icons/gi";
import { SiNginxproxymanager } from "react-icons/si";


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
    const [editingArticle, setEditingArticles] = useState<Article| null>(null);
    
    const [totalRecords, setTotalRecords] = useState<number>(0);
    
    const { checkPermission } = usePermissions();
    const [seoDrawerVisible, setSeoDrawerVisible] = useState(false);
    const [form] = Form.useForm();

    const [query, setQuery] = useState("");
    const handleSearch = () => {
        setSearch(query);
    };
    const handleClear = () => {
        setQuery("");
        setSearch("");
    };


    useEffect(() => {
        fetchArticles();
        fetchCategoryDropdown()
        fetchWriterDropdown()
        fetchStatusDropdown()
    }, [page, pageSize, search, author, category, statusList]);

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
                categoryId: category
                // startDate,
                // endDate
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

            // console.log(response, "pareant")

            if (response && response.status === 1 && response.payload) {
                const fetchedParentData = response.payload.map((category: any) => ({
                    ID: category.ID,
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
                    ID: writer.ID,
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

            console.log(response, "status")

            if (response && response.status === 1 && response.payload) {
                const fetchedStatusData = response.payload.map((status: any) => ({
                    value: status.value,
                    label: status.label,
                }));

                console.log(fetchedStatusData)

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

            console.log(response,"seodata")

            if (response?.status === 1 && response?.payload) {
                const seoData = response.payload;

                form.setFieldsValue({
                    url: seoData.url !== null ? seoData.url : null,
                    metaTitle: seoData.title || null,
                    keywords: seoData.keywords || null,
                    metaDescription: seoData.description || null

                });
            } else {
                form.setFieldsValue({
                    url: "",
                    metaTitle: "",
                    keywords: "",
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

            // ✅ Prepare request data
            const requestData = {
                metaData: {
                    url: values.url,
                    metaTitle: values.metaTitle,
                    metaDesc: values.metaDescription,
                    metaKeyword: values.keywords,
                    // metaStandout
                    // tags
                }
            };

            // console.log("📤 Sending SEO Update Request:", requestData);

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

            console.log("🛠️ SEO Update Response:", response);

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

                fetchArticles(); // ✅ Refresh Category List
                setSeoDrawerVisible(false); // ✅ Close Drawer
                form.resetFields(); // ✅ Clear Form
            } else {
                message.error(
                    response?.message || "Something went wrong. Please try again."
                );
            }
        } catch (error: any) {
            error
                .map((e: string) => e.trim())
                .forEach((err: string) => message.error(err));
            console.error('Error:', error);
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

        // {
        //   title: "Action",
        //   key: "action",
        //   width: 100,
        //   render: (_, record) => {

        //     const canEdit = checkPermission(1000029, "aEdit");
        //     const canDelete = checkPermission(1000029, "aDelete");
        //     const menu = (
        //       <Menu>

        //         {canEdit && (

        //           <Menu.Item
        //             key="edit"
        //             icon={<EditOutlined />}
        //           >
        //             <Link to={"/editorial/articles-news/edit-post"}>
        //               Edit
        //             </Link>
        //           </Menu.Item>
        //         )}
        //         <Menu.Item key="correction-log" icon={<SiNginxproxymanager />} >
        //           <Link to={"/editorial/articles-news/correction-log"}>

        //             Correction Log
        //           </Link>
        //         </Menu.Item>

        //         {canDelete && (
        //           <Popconfirm
        //             title="Are you sure you want to delete this category?"
        //             onConfirm={() => handleDelete(record)} // Corrected parameter
        //             okText="Yes"
        //             cancelText="No"
        //             okButtonProps={{ danger: true }}
        //           >
        //             <button className=" w-full flex gap-2 text-[#dc2626]  hover:border-[#dc2626] hover:border pl-3 p-1 rounded-[4px] mt-1" >
        //               <DeleteOutlined />   Delete
        //             </button>
        //           </Popconfirm>

        //         )}
        //       </Menu>
        //     );

        //     return (
        //       <Dropdown overlay={menu} trigger={['click']} placement="bottomLeft">
        //         <Button
        //           type="text"
        //           icon={<EllipsisOutlined rotate={90} />} // Vertical three dots
        //           className="bg-gray-100 hover:bg-gray-200"
        //         />
        //       </Dropdown>
        //     );
        //   },
        // },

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
            {checkPermission(1000029, "aView") ? (
                <div className="bg-gray-100 ">
                    <h1 className="text-lg font-bold mb-4 flex items-center gap-2"><GiNewspaper /> News & Articles</h1>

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



                        </div>

                        {/* Filters */}
                        <div className="flex justify-between items-center mb-4">
                            <Space>

                                <Select
                                    placeholder="All Categories"
                                    allowClear
                                    className="w-48"
                                    onChange={(newCategory) => {
                                        setCategory(newCategory || null, { shallow: true });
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
                                            {/* {category.nameLng} */}
                                        </Select.Option>
                                    ))}
                                </Select>

                                <Select
                                    placeholder="Choose Author"
                                    allowClear
                                    className="w-48"
                                    onChange={(newAuthor) => {
                                        setAuthor(newAuthor || null, { shallow: true });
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
                                    onChange={(newStatus) => {
                                        setStatusList(newStatus || null, { shallow: true });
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
                                <DatePicker.RangePicker className="hover:border-red-600" />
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
                        onClose={() => setSeoDrawerVisible(false)}
                        open={seoDrawerVisible}
                    >
                        <div className=" ">
                            <div className="text-red-600 mb-5 font-semibold">Manage SEO</div>

                            <Form
                                form={form}
                                layout="vertical"
                                onFinish={handleSaveSEO}
                                initialValues={{
                                    standout: "No",
                                }}
                            >
                                <div className='grid grid-cols-3 gap-4'>

                                    {/* Page URL */}

                                    <Form.Item label="Page URL" name="url">
                                        <Input placeholder="this-is-a-sample-news-article" />
                                    </Form.Item>

                                    {/* Meta Title */}
                                    <Form.Item label="Meta Title" name="metaTitle">
                                        <Input placeholder="Enter meta title" />
                                    </Form.Item>
                                    <Form.Item label="Is standout article?" name="standout">
                                        <Select>
                                            <Select.Option value="Yes">Yes</Select.Option>
                                            <Select.Option value="No">No</Select.Option>
                                        </Select>
                                    </Form.Item>
                                </div>

                                {/* Description */}
                                <Form.Item label="Description" name="metaDescription">
                                    <Input placeholder="Enter description" />
                                </Form.Item>

                                {/* Keywords */}
                                <Form.Item label="Keywords" name="keywords">
                                    <Input placeholder="Comma separated" />
                                </Form.Item>

                                {/* Tags */}
                                <Form.Item label="Tags (Only English)" name="tags">
                                    <Input placeholder="Comma separated" />
                                </Form.Item>


                                {/* Save Button */}
                                <Form.Item>
                                    <button className="btn">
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
