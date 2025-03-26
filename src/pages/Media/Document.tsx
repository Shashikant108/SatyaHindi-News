import { DeleteOutlined, EditOutlined, EllipsisOutlined, InboxOutlined, LoadingOutlined, PlusOutlined, SearchOutlined } from "@ant-design/icons";
import { Button, Drawer, Dropdown, Form, Input, Menu, message, Popconfirm, Spin, Switch } from "antd";
import Table, { ColumnsType } from "antd/es/table";
import { useQueryState } from "nuqs";
import { useEffect, useState } from "react";
import { createQueryString, usePermissions } from "../../utils/helpers";
import featuredFetch from "../../utils/featured-fetch";
import { ApiResult } from "../../utils/api-common";
import { IoDocumentsOutline } from "react-icons/io5";
import { BsFile, BsFiletypeDoc, BsFiletypeDocx, BsFiletypePdf, BsFiletypeXlsx } from "react-icons/bs";
import Permissiondenied from "../notFound/Permissiondenied";



interface MediaDocuments {
    ID: Number;
    title: string;
    titleLng: string;
    mimeType: string;
    altText: string;
    description?: string;
    picture?: string;
    lastModifiedOn?: string;


}

export default function Document() {

    const [data, setData] = useState<MediaDocuments[]>([]);
    const [loading, setLoading] = useState(false);
    const redLoaderIcon = <LoadingOutlined style={{ fontSize: 24, color: "red" }} spin />;
    const whiteLoaderIcon = <LoadingOutlined style={{ fontSize: 24, color: "white" }} spin />;

    const [totalRecords, setTotalRecords] = useState(0);
    const [search, setSearch] = useQueryState("search", { history: "push", defaultValue: "" });
    const [page, setPage] = useQueryState("page", { history: "push", defaultValue: 1, parse: Number });
    const [pageSize, setPageSize] = useQueryState("pageSize", { history: "push", defaultValue: 50, parse: Number });
    const [isDrawerVisible, setIsDrawerVisible] = useState(false);
    const [editingMedia, setEditingMedia] = useState<MediaDocuments | null>(null);
    const [isUploading, setIsUploading] = useState(false);

    const [form] = Form.useForm();

    const { checkPermission } = usePermissions();

    const [query, setQuery] = useState("");
    const handleSearch = () => {
        setSearch(query);
    };


    const handleClear = () => {
        setQuery("");
        setSearch("");
    };

    const handleDrawerClose = () => {
        setIsDrawerVisible(false);
        form.resetFields();
    };



    const handleEdit = async (media: MediaDocuments) => {
        setIsDrawerVisible(true);
        try {
            const response = await featuredFetch<ApiResult<any>>({
                input: `media/details/${media.ID}`,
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
                const MediaData = response.payload;
                setEditingMedia(MediaData);
                form.setFieldsValue({
                    titleLng: MediaData.titleLng || "",
                    title: MediaData.title || "",
                    altText: MediaData.altText || null,
                    description: MediaData.description || "",
                    status: MediaData.status
                });

            } else {
                message.error(response.message || "failed to fetch details")
            }
        } catch (error: any) {
            error
                ?.split(",")
                .map((e: string) => e.trim())
                .forEach((err: string) => message.error(err));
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

            if (!editingMedia) {
                message.error("No media selected for editing.");
                return;
            }


            let requestData: any = {
                mediaTitle: values.title || editingMedia.title,
                mediaTitleLng: values.titleLng || editingMedia.titleLng,
                mediaDesc: values.description || editingMedia.description,
                altText: values.altText || editingMedia.altText,
                // status: 1
                status: values.status === true ? 1 : 0,


            }

            const response = await featuredFetch<ApiResult<any>>({
                input: `media/update/${editingMedia.ID}`,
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
                message.success(response.message);
                handleDrawerClose()
                fetchDocuments()
            } else {
                message.error(response?.message);
            }
        } catch (error: any) {
            message.error(error);
        }
    };
    const fetchDocuments = async () => {
        try {
            setData([])
            setLoading(true);
            const query = createQueryString({
                page,
                recPerPage: pageSize,
                q: search,
                fileType: "document"
            });

            const response = await featuredFetch<ApiResult<any>>({
                input: `media/list?${query}`,
                init: {
                    method: "GET",
                    headers: {
                        source: "web-admin",
                        "Content-Type": "application/json",
                        Authorization: `Bearer ${localStorage.getItem("CMS_TOKEN")}`,
                    },
                },
            });


            if (response && response.status === 1 && response?.payload) {
                const fetchedData: MediaDocuments[] = response.payload.data.map((Media: any) => ({
                    ID: Media.ID,
                    title: Media.title,
                    titleLng: Media.titleLng,
                    lastModifiedOn: Media.updatedOn ? Media.updatedOn : Media.createdOn,
                    altText: Media.altText,
                    mimeType: Media.mimeType.replace("application/", ""),
                    description: Media.description,
                    // picture: Media.filePath
                }));

                setData(fetchedData);
                // setImageList(response.payload.data); // ✅ Store full media object (not just title)
                setTotalRecords(response.payload.paginationInfo?.total || 0);

            } else {
                message.error(response?.message || "Failed to load document");
            }
        } catch (err: any) {
            message.error(err);
        } finally {
            setLoading(false);
        }
    };


    useEffect(() => {
        setLoading(true);
        fetchDocuments();

    }, [page, pageSize, search]);


    const handleDelete = async (Media: any) => {

        try {
            const token = localStorage.getItem("CMS_TOKEN");

            const response = await featuredFetch<ApiResult<any>>({
                input: `media/remove/${Media.ID}`, // API URL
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
                setData((prevData) => prevData.filter((item) => item.ID !== Media.ID));
                message.success("Media deleted successfully.");
            } else {
                message.error("Failed to delete category.");
            }
        } catch (error) {
            message.error("An error occurred while deleting the category.");
        }
        fetchDocuments();
    }


    const handleDragEnter = (e: React.DragEvent) => {
        e.preventDefault();
        e.stopPropagation();
    };

    const handleDragLeave = (e: React.DragEvent) => {
        e.preventDefault();
        e.stopPropagation();
    };

    const handleDrop = (e: React.DragEvent) => {
        e.preventDefault();
        e.stopPropagation();

        const files = e.dataTransfer.files;
        if (files.length > 0) {
            handleFiles(files);
        }
    };

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const files = e.target.files;
        if (files && files.length > 0) {
            handleFiles(files);
        }
    };

    // const handleFiles = async (files: FileList) => {
    //     const selectedFile = files[0];
    //     setIsUploading(true);

    //     try {
    //         await uploadDocument(selectedFile);
    //         message.success("Document uploaded successfully!");
    //         fetchDocuments();
    //     } catch (error: any) {
    //         message.error(error.message || "Document upload failed.");
    //     } finally {
    //         setIsUploading(false);
    //     }
    // };




    // const uploadDocument = async (file: File) => {
    //     try {
    //         const token = localStorage.getItem("CMS_TOKEN");
    //         const formData = new FormData();
    //         formData.append("file", file);

    //         const response = await featuredFetch<ApiResult<any>>({
    //             input: `media/upload/document`, // Updated API URL for documents
    //             init: {
    //                 method: "POST",
    //                 headers: {
    //                     Authorization: `Bearer ${token}`,
    //                     source: "web-admin",
    //                 },
    //                 body: formData,
    //             },
    //         });
    //         if (!response || response.status !== 1) {
    //             message.error(response?.message || "File upload failed.");
    //         }
    //     } catch (error: any) {
    //         message.error(error);
    //     }
    // };

    const handleFiles = async (files: FileList) => {
        const selectedFile = files[0];
        setIsUploading(true);

        try {
            const response = await uploadDocument(selectedFile);
            if (response?.status === 1) {  // ✅ Now response will be available
                message.success("Document uploaded successfully!");
                fetchDocuments();
            } else {
                message.error(response?.message || "File upload failed.");
            }
        } catch (error: any) {
            message.error(error.message || "Document upload failed.");
        } finally {
            setIsUploading(false);
        }
    };

    const uploadDocument = async (file: File) => {
        try {
            const token = localStorage.getItem("CMS_TOKEN");
            const formData = new FormData();
            formData.append("file", file);

            const response = await featuredFetch<ApiResult<any>>({
                input: `media/upload/document`,
                init: {
                    method: "POST",
                    headers: {
                        Authorization: `Bearer ${token}`,
                        source: "web-admin",
                    },
                    body: formData,
                },
            });

            if (!response || response.status !== 1) {
                throw new Error(response?.message || "File upload failed.");
            }

            return response; // ✅ Now returning response to handleFiles
        } catch (error: any) {
            throw new Error(error.message || "File upload error.");
        }
    };

    const fileTypeMapping: any = {
        "application/pdf": { label: "PDF", icon: <BsFiletypePdf className="text-red-500 w-6 h-6" /> },
        "application/msword": { label: "DOC", icon: <BsFiletypeDoc className="text-blue-500 w-6 h-6" /> },
        "application/vnd.openxmlformats-officedocument.wordprocessingml.document": { label: "DOCX", icon: <BsFiletypeDocx className="text-blue-500 w-6 h-6" /> },
        "application/vnd.ms-excel": { label: "XLS", icon: <BsFiletypeXlsx className="text-green-500 w-6 h-6" /> },
        "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet": { label: "XLSX", icon: <BsFiletypeXlsx className="text-green-500 w-6 h-6" /> },
    };



    const columns: ColumnsType<MediaDocuments> = [
        {
            title: "S. No",
            dataIndex: "serial",
            key: "serial",
            width: "7%",
            render: (_: any, __: MediaDocuments, index: number) => {
                return (page - 1) * pageSize + index + 1; // Adjust serial number based on current page and page size
            },
        },
        {
            title: "Title",
            dataIndex: "title",
            key: "title",
            width: "40%",


            render: (_, record) => {

                let mimeType = record.mimeType ? record.mimeType.toLowerCase().trim() : "";

                // ✅ Agar "application/" prefix missing hai, toh add kar do
                if (!mimeType.startsWith("application/")) {
                    mimeType = `application/${mimeType}`;
                }


                const fileType = fileTypeMapping[mimeType] || { label: "Unknown", icon: <BsFile className="text-gray-500 w-6 h-6" /> };


                const details = [
                    record.mimeType
                        ? `<span class=" font-semibold">File Type:</span> <span class="uppercase"> ${fileType.label}</span>`
                        : null,
                    record.altText
                        ? `<span class="font-semibold">Alt Text:</span> ${record.altText}`
                        : null,
                ]
                    .filter(Boolean) // ❌ Null, undefined, empty string hata dega
                    .join(" | "); // ✅ Sirf available values ke beech "|" lagayega

                return (
                    <div className="flex items-center gap-3">
                        {fileType.icon}


                        <div className="flex flex-col">
                            <div className=" font-semibold text-gray-600">{record.titleLng}</div>
                            <div className="  text-gray-600">{record.title}</div>
                            {/* <div className="  text-gray-600">{record.lastModifiedOn}</div> */}
                            {details && (
                                <div
                                    className="text-gray-900 mt-2"
                                    dangerouslySetInnerHTML={{ __html: details }} // ✅ HTML render karne ke liye
                                />
                            )}{" "}
                        </div>
                    </div>
                );
            },

        },

        { title: "Last Modified On", dataIndex: "lastModifiedOn", key: "lastModifiedOn", width: "16%", align: "center" }, { title: "Description", dataIndex: "description", key: "description", width: "30%", align: "center" },

        {
            title: "Action",
            key: "action",
            width: 100,
            render: (_, record) => {
                const canEdit = checkPermission("documents", "aEdit");
                const canDelete = checkPermission("documents", "aDelete");
                const menu = (
                    <Menu>
                        {canEdit && (

                            <Menu.Item
                                key="edit"
                                icon={<EditOutlined />}
                                onClick={() => {
                                    handleEdit(record);
                                }}
                            >
                                Edit
                            </Menu.Item>
                        )}
                        {canDelete && (

                            <Popconfirm
                                title="Are you sure you want to delete this MediaDocuments?"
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
                )


                return (
                    <Dropdown overlay={menu} trigger={["click"]} placement="bottomLeft">
                        <Button type="text" icon={<EllipsisOutlined rotate={90} />} className="bg-gray-100 hover:bg-gray-200" />
                    </Dropdown>
                );
            }
        },
    ];



    return (
        <>
            {checkPermission("documents", "aView") ? (

                <div className="bg-gray-100 ">
                    <h1 className="text-lg font-bold mb-4 flex items-center gap-2 "> <IoDocumentsOutline /> Document</h1>
                    <div className="bg-white p-5 rounded-md shadow-md">

                        {checkPermission("documents", "aAdd") && (

                            <div
                                className={`p-6 border-2 rounded-md border-gray-300 bg-gray-50 hover:border-red-500
                        border-dashed transition duration-200`}
                                onDragEnter={handleDragEnter}
                                onDragLeave={handleDragLeave}
                                onDragOver={(e) => e.preventDefault()}
                                onDrop={handleDrop}
                            >

                                <div className="flex flex-col items-center justify-center">
                                    <InboxOutlined className="text-4xl text-red-500" />
                                    <p className="text-lg font-medium text-gray-700">Click or drag file to this area to upload</p>
                                </div>
                                <div className="mt-4 flex justify-center">
                                    <label
                                        htmlFor="fileInput"
                                        className="px-4 py-2 bg-red-600 text-white rounded-lg cursor-pointer hover:bg-red-700 flex items-center"
                                    >
                                        {isUploading ? <Spin indicator={whiteLoaderIcon} className="mr-2" /> : <PlusOutlined className="mr-2" />}
                                        {isUploading ? "Uploading..." : "Upload Document"}
                                    </label>
                                    <input id="fileInput" type="file" accept=".pdf,.doc,.docx,.xlsx" className="hidden" onChange={handleFileChange} />
                                </div>
                            </div>
                        )}

                        {/* Search & Add Button */}
                        <div className="flex justify-between items-center my-4">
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
                        <Table
                            className="border rounded-md"
                            columns={columns}
                            dataSource={data}
                            loading={{
                                spinning: loading,
                                indicator: <Spin indicator={redLoaderIcon} />,
                            }}

                            rowKey="ID" // ✅ Yahan `ID` specify karein taaki unique key ka issue solve ho

                            pagination={{
                                current: page,
                                pageSize: pageSize,
                                total: totalRecords,  // ✅ Fix: Use `paginationInfo.total`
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
                        />

                    </div>


                    <Drawer
                        placement="right"
                        width="50%"
                        onClose={handleDrawerClose}
                        open={isDrawerVisible}
                        maskClosable={false}

                    >
                        <Form
                            form={form}
                            layout="vertical"
                        >

                            <div className="grid grid-cols-2 gap-4">
                                <Form.Item
                                    label="Title (English)"
                                    name="title"
                                    rules={[{ required: true, message: "Please enter title in English" }]}
                                >
                                    <Input placeholder="Enter title in English" />
                                </Form.Item>

                                <Form.Item
                                    label="Title (Hindi)"
                                    name="titleLng"
                                    rules={[{ required: true, message: "Please enter title in Hindi" }]}
                                >
                                    <Input placeholder="हिंदी में शीर्षक दर्ज करें" />
                                </Form.Item>

                            </div>

                            <div className="grid grid-cols-2 gap-4">


                                <div className="flex-flex-col" >
                                    <Form.Item
                                        label="Alt Text"
                                        name="altText"
                                    >
                                        <Input placeholder="Enter alt text for image" />
                                    </Form.Item>

                                    <Form.Item
                                        name="status"
                                        label="Status"
                                        className="font-semibold text-grey-500"
                                        valuePropName="checked"
                                    >
                                        <Switch />
                                    </Form.Item>
                                </div>

                                <Form.Item
                                    label="Description"
                                    name="description"
                                >
                                    <Input.TextArea rows={4} placeholder="Enter description" />
                                </Form.Item>

                            </div>


                            {/* 🟢 Submit & Cancel Buttons */}
                            <Form.Item>
                                <button className="btn" onClick={handleSave}>Save</button>
                            </Form.Item>
                        </Form>
                    </Drawer>
                </div >
            ) : (
                <div className="h-full flex justify-center items-center">
                    <Permissiondenied />
                </div>
            )}
        </>
    )
}
