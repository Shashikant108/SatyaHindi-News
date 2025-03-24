
import { DatePicker, Form, Input, message, Popconfirm, Spin, Table } from 'antd'
import { useEffect, useState } from 'react';
import ReactQuill from 'react-quill';
import { useLocation, useNavigate,  } from 'react-router-dom';
import featuredFetch from '../../../utils/featured-fetch';
import { ApiResult } from '../../../utils/api-common';
import { useQueryState } from 'nuqs';
import { createQueryString, usePermissions } from '../../../utils/helpers';
import { DeleteOutlined, LoadingOutlined } from '@ant-design/icons';
import { ColumnsType } from 'antd/es/table';



interface correctionLog {
    ID: string;
    correctionLog: string;
    lastModifiedOn: string;
}


export default function CorrectionLog() {
    const [form] = Form.useForm();

    const location = useLocation();
    const selectedStory = location.state?.selectedStory;


    // const [searchParams] = useSearchParams();
    // const id = searchParams.get("Id"); // Extract ID from URL

    // console.log("Extracted ID:", id);


    // const [search, setSearch] = useQueryState("search", { history: "push", defaultValue: "" });
    const [page, setPage] = useQueryState("page", { history: "push", defaultValue: 1, parse: Number });
    const [pageSize, setPageSize] = useQueryState("pageSize", { history: "push", defaultValue: 50, parse: Number });
    const redLoaderIcon = <LoadingOutlined style={{ fontSize: 24, color: "red" }} spin />;
    const [data, setData] = useState<correctionLog[]>([]);
    const [loading, setLoading] = useState<boolean>(false);
    const [totalRecords, setTotalRecords] = useState<number>(0);
    const { checkPermission } = usePermissions();

    useEffect(() => {
        if (selectedStory) {
            form.setFieldsValue({ storyTitle: selectedStory.title });
        }
        fetchCorrectioLogs()
    }, [selectedStory]);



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


            let requestData = {
                storyId: selectedStory?.ID,
                change_txt: values.correctionLog
            }


            // Make the API request to add the election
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
                form.resetFields();

            } else {
                message.error(response?.message);
            }
        } catch (error: any) {
            message.error(error
            );
        }
    };

    const [dates, setDates] = useState("");

    // Handle Date Selection
    const handleDateChange = (dateString: any) => {
        setDates(dateString); // Update input value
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
                input: `article/${selectedStory.ID}/check/story-access`,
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
        if (canAccess && selectedStory) {
            navigate(`/editorial/articles-news/edit-post/?Id=${selectedStory.ID}`, {
                state: {selectedStory: selectedStory },
              });
        }

        
    }, [canAccess, selectedStory, navigate]);




    const fetchCorrectioLogs = async () => {
        try {
            setLoading(true);
            setData([]);

            const query = createQueryString({
                page,
                recPerPage: pageSize,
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


            if (response && response.status === 1) {
                const fetchedData: correctionLog[] = response.payload.data.map((correction: any) => ({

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
                </div>

                <Form
                    form={form}
                    layout="vertical"
                    onFinish={handleSave}
                    initialValues={{
                        standout: "No",
                    }}
                >
                    <div className='grid grid-cols-2 gap-4'>

                        {/* <Form.Item label="Story Title" name="storyTitle">
                            <Input placeholder="this-is-a-sample-news-article" />
                        </Form.Item> */}
                        <Form.Item label="Story Title" name="storyTitle">
                            <Input disabled />
                        </Form.Item>

                        <Form.Item label="Correction Logged At" name="correctionLoggedAt">
                            <DatePicker
                                showTime
                                format="YYYY-MM-DD HH:mm:ss"
                                onChange={handleDateChange}
                                value={dates}
                                allowClear
                                style={{ width: "100%" }} // Full width
                            />
                        </Form.Item>
                    </div>

                    {/* Correction Log*/}
                    <Form.Item label="Correction Log" name="correctionLog">

                        <ReactQuill theme="snow" className='h-24 mb-10' placeholder="Enter change log" />

                    </Form.Item>


                    {/* Save Button */}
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
