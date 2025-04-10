
import { DatePicker, Drawer, Form, Input, message, Popconfirm, Select, Spin, Table } from 'antd'
import { useCallback, useEffect, useState } from 'react';
import ReactQuill from 'react-quill';
import { useNavigate, useSearchParams, } from 'react-router-dom';
import featuredFetch from '../../../utils/featured-fetch';
import { ApiResult } from '../../../utils/api-common';
import { useQueryState } from 'nuqs';
import { createQueryString, usePermissions } from '../../../utils/helpers';
import { DeleteOutlined, LoadingOutlined } from '@ant-design/icons';
import { ColumnsType } from 'antd/es/table';
import moment from "moment";
import { debounce } from 'lodash';


interface correctionLog {
    ID: string;
    correctionLog: string;
    lastModifiedOn: string;
}


export default function CorrectionLog() {
    const [form] = Form.useForm();



    const [searchParams] = useSearchParams();
    const selectedStoryID = searchParams.get("storyId");

    // const [search, setSearch] = useQueryState("search", { history: "push", defaultValue: "" });
    const [page, setPage] = useQueryState("page", { history: "push", defaultValue: 1, parse: Number });
    const [pageSize, setPageSize] = useQueryState("pageSize", { history: "push", defaultValue: 50, parse: Number });
    const redLoaderIcon = <LoadingOutlined style={{ fontSize: 24, color: "red" }} spin />;
    const [data, setData] = useState<correctionLog[]>([]);
    const [loading, setLoading] = useState<boolean>(false);
    const [totalRecords, setTotalRecords] = useState<number>(0);
    const { checkPermission } = usePermissions();

    const [dates, setDates] = useState<moment.Moment | null>(null);

    const handleDateChange = (date: moment.Moment | null) => {
        if (date) {
            setDates(date); // Store selected date
        }
    };


    const handleSave = async () => {
        try {

            // Validate form fields
            const values = await form.validateFields();

            const token = localStorage.getItem("CMS_TOKEN");
            if (!token) {
                message.error(
                    "Authentication failed. Please log in again.",
                );
                return;
            }
            const unixTimestamp = dates ? dates.unix() : null;

            let requestData = {
                storyId: selectedStoryID,
                change_txt: values.correctionLog,
                changeLoggedOn: unixTimestamp
            }
            const response = await featuredFetch<ApiResult<any>>({
                input: "article/save/log",
                init: {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json",
                        Authorization: `Bearer ${token}`,
                        source: "web-admin",
                    },
                    body: JSON.stringify(requestData),
                },
            });

            // Handle API response
            if (response?.status === 1) {
                message.success(response.message);
                fetchCorrectioLogs()
                // form.resetFields();

            } else {
                message.error(response?.message);
            }
        } catch (error: any) {
            console.log(error, "err")
            message.error(error || "Something went wrong");
        }
    };




    const handleDelete = async (correction: any) => {

        try {
            const token = localStorage.getItem("CMS_TOKEN");

            const response = await featuredFetch<ApiResult<any>>({
                input: `article/${correction.ID}/delete/log`, // API URL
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
                setData((prevData) => prevData.filter((item) => item.ID !== correction.ID));
            }
            message.success(response.message || "Log Deleted successfull");
            fetchCorrectioLogs();
        } catch (error: any) {
            message.error(error);
        }
    }


    const [canAccess, setCanAccess] = useState(false);
    //   const [selectedArticle, setSelectedArticle] = useState<any>(null);
    const navigate = useNavigate(); // Ensure useNavigate is imported

    const handleCheckAccess = async () => {

        try {

            const response = await featuredFetch<ApiResult<any>>({
                input: `article/${selectedStoryID}/check/story-access`,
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
                if (response.payload.canAccess) {
                    setCanAccess(true);
                } else {
                    message.error(response.payload.errorMessage);
                }
            }
        } catch (error: any) {
            message.error(error);
        }
    };

    useEffect(() => {
        if (canAccess && selectedStoryID) {
            navigate(`/editorial/articles-news/edit-post/?storyId=${selectedStoryID}`);
        }
    }, [canAccess, selectedStoryID, navigate]);


    const fetchCorrectioLogs = async () => {
        try {
            setLoading(true);
            setData([]);

            const query = createQueryString({
                page: page,
                recPerPage: pageSize,
                storyId: selectedStoryID,
                // q: search,
                // orderBy,
            });



            const response = await featuredFetch<ApiResult<any>>({
                input: `article/corrction-logs?${query}`,
                init: {
                    method: "GET",
                    headers: {
                        source: "web-admin",
                        "Content-Type": "application/json",
                        Authorization: `Bearer ${localStorage.getItem("CMS_TOKEN")}`,
                    },
                },
            });



            console.log(response, "response")

            if (response && response.status === 1) {
                form.setFieldsValue({
                    storyTitle: response.payload.data.storyTitle,
                });
                const fetchedData: correctionLog[] = response.payload.data.logs.map((correction: any) => ({
                    ID: correction.ID,
                    correctionLog: correction.correctionLog.replace(/<\/?[^>]+(>|$)/g, ""),
                    lastModifiedOn: correction.createdOn ? correction.createdOn : correction.updatedOn,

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

    useEffect(() => {

        fetchCorrectioLogs()
    }, [selectedStoryID]);


    const [tags, setTags] = useState([]); // API fetched options
    const [selectedTags, setSelectedTags] = useState([]); // User selected values
    const [seoDrawerVisible, setSeoDrawerVisible] = useState(false);
    const [searchText, setSearchText] = useState(""); // Track input text

    const handleCloseSeoDrawer = () => {
        setSeoDrawerVisible(false); // ✅ Close the drawer
        form.setFieldsValue({ tags: [] }); // Reset only the tags field
        setSelectedTags([]); // Reset selected tags state
        setExistingSEODetails(null); // Reset existing article details
    };

    const fetchTags = async (searchText: string) => {
        if (searchText.length < 3) {
            setTags([]); // Hide dropdown if input is less than 3 letters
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
                    value: tag.ID.toString(), // Ensure value is always a string
                }));
                setTags(tagOptions);
            }
        } catch (error: any) {
            // message.error(error);
        }
        setLoading(false);
    };

    // Debounce function to optimize API calls
    const debouncedFetchTags = useCallback(debounce(fetchTags, 500), []);


    const [existingSEODetails, setExistingSEODetails] = useState<any>(null);

    useEffect(() => {
        if (seoDrawerVisible && existingSEODetails?.tags?.length) {
            // Map API tags to { label, value } format for Select
            const prefilledTags = existingSEODetails.tags.map((tag: string) => ({
                label: tag,
                value: tag, // ✅ Keep value same as label for Select component
            }));

            // ✅ Set prefilled tags in the form when drawer opens
            form.setFieldsValue({ tags: prefilledTags });

            // ✅ Update selected tags state
            setSelectedTags(prefilledTags.map((tag: any) => tag.value));
        }
    }, [seoDrawerVisible, existingSEODetails])

    const handleOpenSeoDrawer = async (selectedStoryID: any) => {
        setSeoDrawerVisible(true);
        try {
            const response = await featuredFetch<ApiResult<any>>({
                input: `article/${selectedStoryID}/seo`,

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
                setExistingSEODetails(seoData)


                form.setFieldsValue({
                    url: seoData.slug || null, // ✅ Fixed: Uses shortenURL directly
                    metaTitle: seoData.title || null,
                    keywords: seoData.metaKeyword || null, // ✅ Convert array to string
                    metaDescription: seoData.metaDesc || null,
                    standout: seoData.metaStandout !== null ? seoData.metaStandout : undefined, // ✅ Ensures 0 or 1 is set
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

            if (!selectedStoryID) {
                message.error("No valid category selected for SEO update");
                return;
            }
            let tags = values.tags
                ? values.tags.map((tag: any) => tag.label) // ✅ Extract labels as strings
                : [];

            const requestData = {
                metaTitle: values.metaTitle,
                metaDesc: values.metaDescription || null,
                metaKeyword: values.keywords || [], 
                metaStandout: values.standout ?? null,
                tags: tags || []

            };


            const apiUrl = `article/${selectedStoryID}/update/seo`; // ✅ Correct SEO API Endpoint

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
                            cat.ID === selectedStoryID ? { ...cat, ...response.payload.metaData } : cat
                        )
                    );
                }

                setSeoDrawerVisible(false); // ✅ Close Drawer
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
    const columns: ColumnsType<correctionLog> = [
        {
            title: "S. No",
            dataIndex: "ID", key: "ID", width: "7%",
            render: (_: any, __: correctionLog, index: number) => {
                return (page - 1) * pageSize + index + 1; // Adjust serial number based on current page and page size
            },
        },

        {
            title: "Correction Log",
            dataIndex: "correctionLog",
            key: "correctionLog",
            width: "60%",
            render: (_, record) => {
                // ✅ Sirf available values ko filter karke join karein

                return (
                    <div>
                        <div className="font-semibold text-gray-600">{record.correctionLog}</div>
                        {/* <div className="text-gray-600">{record.title}</div> */}
                        {/* ✅ Sirf agar `details` me kuch value ho tab dikhayega */}

                    </div>
                );
            },
        },

        { title: "Last Modified On", dataIndex: "lastModifiedOn", key: "lastModifiedOn", width: "30%", align: "center" },
        {
            title: "Action",
            key: "action",
            width: "20%",
            align: "center",
            render: (_, record) => (
                <div >

                    <Popconfirm
                        title="Are you sure you want to delete this log?"
                        onConfirm={() => handleDelete(record)} // Corrected parameter
                        okText="Yes"
                        cancelText="No"
                        okButtonProps={{ danger: true }}
                    >
                        <DeleteOutlined
                            size={20}
                            className="text-gray-600 hover:text-red-500 cursor-pointer"
                        />
                    </Popconfirm>
                </div>
            ),
        },
    ];

    const canEdit = checkPermission("news-and-articles", "aEdit");


    return (
        <div>
            <div className=" p-4 bg-white rounded-md ">
                <div className=' font-semibold text-gray-600 flex gap-10'>

                    <div className="mb-10 font-semibold text-red-600 underline">Correction Log</div>

                    {canEdit && (
                        <div className="mb-10 font-semibold  cursor-pointer hover:text-blue-400" onClick={() =>
                            handleCheckAccess()

                        }>  Edit Post
                        </div>

                    )}
                    <div className="cursor-pointer hover:text-blue-400"
                        onClick={() => handleOpenSeoDrawer(selectedStoryID)}
                    >
                        Manage SEO

                    </div>

                </div>

                {/* Manage SEO form */}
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
                            <Form.Item label="Keywords" name="keywords">
                                <Select
                                    mode="tags"
                                    placeholder="Enter keywords and press Space or Enter"
                                    tokenSeparators={[' ', ',']} // Space and comma will create tags
                                />
                            </Form.Item>


                            {/* Tags */}

                            <Form.Item label="Tags (Only English)" name="tags">
                                <Select
                                    mode="multiple"
                                    showSearch
                                    placeholder="Type at least 3 letters..."
                                    value={selectedTags?.map((id: any) => {
                                        const tag: any = tags.find((t: any) => t.value === id);
                                        return tag ? { label: tag.label, value: tag.value } : { label: id, value: id };
                                    })}


                                    labelInValue
                                    onChange={(value: any) => {
                                        setSelectedTags(value.map((item: any) => item.value)); // ✅ Always store ID properly
                                        setSearchText(""); // Clear input after selection
                                        setTags([]); // Close dropdown after selecting
                                    }}
                                    onSearch={(value) => {
                                        setSearchText(value);
                                        debouncedFetchTags(value);
                                    }}
                                    options={tags}
                                    filterOption={false}
                                    loading={loading}
                                    style={{ width: "100%" }}
                                    notFoundContent={searchText.length < 3 ? null : undefined}
                                />
                            </Form.Item>

                            {/* <Form.Item label="Tags (Only English)" name="tags">
                                    <Select
                                        mode="multiple"
                                        showSearch
                                        placeholder="Type at least 3 letters..."
                                        value={selectedTags?.map((id: any) => {
                                            const tag: any = tags.find((t: any) => t.value === id);
                                            return tag ? { label: tag.label, value: tag.value } : { label: id, value: id };
                                        })}
                                        labelInValue
                                        onChange={(value: any) => {
                                            setSelectedTags(value.map((item: any) => item.value)); // ✅ Always store ID properly
                                            setSearchText(""); // Clear input after selection
                                            setTags([]); // Close dropdown after selecting
                                        }}
                                        onSearch={(value) => {
                                            setSearchText(value);
                                            debouncedFetchTags(value);
                                        }}
                                        onInputKeyDown={(e) => {
                                            if ((e.key === "Enter" || e.key === " ") && searchText.trim().length > 0) {
                                                e.preventDefault(); // Default submit behavior rokne ke liye

                                                const newTag = { label: searchText.trim(), value: searchText.trim() };

                                                if (!tags.some((tag: any) => tag.value === searchText.trim())) {
                                                    setTags((prev): any => [...prev, newTag]); // Add new tag to options
                                                }

                                                if (!selectedTags.includes(searchText.trim())) {
                                                    setSelectedTags((prev): any => [...prev, searchText.trim()]); // Add to selected
                                                }

                                                setSearchText(""); // Clear input
                                            }
                                        }}
                                        options={tags}
                                        filterOption={false}
                                        loading={loading}
                                        style={{ width: "100%" }}
                                        notFoundContent={searchText.length < 3 ? null : undefined}
                                    />
                                </Form.Item> */}




                            {/* Save Button */}
                            <Form.Item>
                                <div className="btn  w-fit" onClick={handleSaveSEO}>
                                    Save
                                </div>
                            </Form.Item>
                        </Form>
                    </div>
                </Drawer>


                {/* correction log */}
                <Form
                    form={form}
                    layout="vertical"
                    onFinish={handleSave}
                    initialValues={{
                        standout: "No",
                    }}
                >
                    <div className='grid grid-cols-2 gap-4'>



                        <Form.Item label="Story Title" name="storyTitle">
                            <Input disabled />
                        </Form.Item>

                        <Form.Item label="Correction Logged At" name="correctionLoggedAt">
                            {/* <DatePicker
                                showTime
                                format="YYYY-MM-DD HH:mm:ss"
                                onChange={handleDateChange}
                                value={dates}
                                allowClear
                                className='w-full'
                            /> */}

                            <DatePicker
                                showTime
                                format="YYYY-MM-DD HH:mm A"
                                value={dates}
                                allowClear
                                onChange={handleDateChange}
                                className="w-full"
                                disabledDate={(current) => current && current > moment().endOf("day")} // Disable future dates
                            />
                        </Form.Item>
                    </div>

                    <Form.Item label="Correction Log" name="correctionLog">

                        <ReactQuill theme="snow" className='h-24 mb-10' placeholder="Enter change log" />

                    </Form.Item>


                    <Form.Item>
                        <button className="btn">
                            Save
                        </button>
                    </Form.Item>
                </Form>


                <div className='mt-20'>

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
        </div>
    )
}
