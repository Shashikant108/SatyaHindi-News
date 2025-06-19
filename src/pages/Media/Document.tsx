import { DeleteOutlined, DownloadOutlined, EditOutlined, EllipsisOutlined, FileUnknownOutlined, InboxOutlined, LoadingOutlined, PlusOutlined, SearchOutlined } from "@ant-design/icons";
import { Button, Drawer, Dropdown, Form, Input, Menu, message, Modal, Popconfirm, Spin, Switch } from "antd";
import Table, { ColumnsType } from "antd/es/table";
import { useQueryState } from "nuqs";
import { useEffect, useRef, useState } from "react";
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
    file?: string;
    lastModifiedOn?: string;
    uploadedBy?: any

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
    const tableTopRef = useRef<HTMLDivElement | null>(null);

    const [form] = Form.useForm();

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
                    file: Media.filePath,
                    uploadedBy: Media.uploadedBy

                }));



                setData(fetchedData);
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
        if (search) {
            setQuery(search || ""); // ✅ Sync input field with URL when search changes
        }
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


    const [docFile, setDocFile] = useState<File | any>(null);
    const [uploadDocModalVisible, setUploadDocModalVisible] = useState(false);
    const [docUploadForm] = Form.useForm();
    const [isDocUploading, setIsDocUploading] = useState(false);

    const handleDocumentDragEnter = (e: React.DragEvent) => {
        e.preventDefault();
        e.stopPropagation();
    };

    const handleDocumentDragLeave = (e: React.DragEvent) => {
        e.preventDefault();
        e.stopPropagation();
    };

    const handleDocumentDrop = (e: React.DragEvent) => {
        e.preventDefault();
        const files = e.dataTransfer.files;
        if (files.length > 0) {
            handleDocumentFileForPreview(files[0]);
        }
    };

    const handleDocumentFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files.length > 0) {
            handleDocumentFileForPreview(e.target.files[0]);
            e.target.value = "";
        }
    };

    const handleDocumentFileForPreview = (file: File) => {
        const validTypes = [
            "application/pdf",
            "application/msword",
            "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
            "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
        ];

        if (!validTypes.includes(file.type)) {
            message.error("Only PDF, Word, or Excel files are allowed!");
            return;
        }

        setDocFile(file);
        setUploadDocModalVisible(true);
    };

    const handleDocModalClose = () => {
        setUploadDocModalVisible(false);
        setDocFile(null);
        docUploadForm.resetFields();
    };

    const handleDocumentUpload = async () => {
        try {
            const values = await docUploadForm.validateFields();

            if (!docFile) {
                message.error("No document file selected!");
                return;
            }

            setIsDocUploading(true);
            const token = localStorage.getItem("CMS_TOKEN");
            const formData = new FormData();
            formData.append("file", docFile);
            formData.append("mediaTitle", values.title);
            formData.append("mediaTitleLng", values.titleLng);
            // formData.append("altText", values.altText || "");
            formData.append("fileType", "3"); // fileType 3 for document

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

            if (response && response.status === 1) {
                message.success(response.message || "Document uploaded successfully!");
                setUploadDocModalVisible(false);
                fetchDocuments(); // your document refresh logic
            } else {
                message.error(response?.message || "Document upload failed.");
            }
        } catch (error: any) {
            message.error(error || "Error uploading document");
        } finally {
            setIsDocUploading(false);
            setDocFile(null);
            docUploadForm.resetFields();
        }
    };


    const getFileIcon = (fileType: string) => {
        if (fileType === "application/pdf") {
            return <BsFiletypePdf className="text-5xl text-red-500" />;
        }
        if (
            fileType === "application/msword" ||
            fileType === "application/vnd.openxmlformats-officedocument.wordprocessingml.document"
        ) {
            return <BsFiletypeDoc className="text-5xl text-blue-600" />;
        }
        if (fileType === "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet") {
            return <BsFiletypeXlsx className="text-5xl text-green-600" />;
        }

        return <FileUnknownOutlined className="text-5xl text-gray-500" />;
    };



    const [isHindiValid, setIsHindiValid] = useState(true);

    // allowed charter
    // Hindi consonants (क, ख, ग... ह)
    // Hindi vowels (अ, आ, इ, ई... औ)
    // Matras (ा, ि, ी... ौ)
    // Special Hindi signs (ं, ः, ँ)
    // Nukta (़), Chandrabindu
    // Space ( )
    const handleTitleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const value = e.target.value;
        const hindiRegex = /^[\u0900-\u097F\s]+$/;

        if (value === "" || hindiRegex.test(value)) {
            setIsHindiValid(true);
        } else {
            setIsHindiValid(false);
            message.error("Please enter only Hindi characters.");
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
            width: "35%",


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
                                    dangerouslySetInnerHTML={{ __html: details }}
                                />
                            )}{" "}
                        </div>
                    </div>
                );
            },

        },
        {
            title: <span className="font-semibold text-grey-500">Uploaded By</span>,
            dataIndex: "uploadedBy",
            key: "uploadedBy",
            width: "22%",
            align: "center",
            render: (_, record) => {

                return (
                    <div className={`border rounded px-3 py-1 text-xs font-semibold flex flex-col items-center bg-green-100 text-green-700 border-green-300`}>
                        <span>{record.uploadedBy}</span>

                        <span className="text-[10px] text-gray-500 font-semibold mt-1">
                            {record.lastModifiedOn}
                        </span>

                    </div>
                );
            }
        },


        { title: "Description", dataIndex: "description", key: "description", width: "25%", align: "center" },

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


                        <Menu.Item
                            key="download"
                            onClick={() => window.open(record.file, "_blank")}
                        >
                            <DownloadOutlined />   Download File
                        </Menu.Item>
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

                <div className="bg-gray-100 " ref={tableTopRef}>
                    <h1 className="text-lg font-bold mb-4 flex items-center gap-2 "> <IoDocumentsOutline /> Document</h1>
                    <div className="bg-white p-5 rounded-md shadow-md">

                        {checkPermission("documents", "aAdd") && (

                            <>
                                <div
                                    className="p-6 border-2 rounded-md border-gray-300 bg-gray-50 hover:border-red-500 border-dashed transition duration-200"
                                    onDragEnter={handleDocumentDragEnter}
                                    onDragLeave={handleDocumentDragLeave}
                                    onDragOver={(e) => e.preventDefault()}
                                    onDrop={handleDocumentDrop}
                                >
                                    <div className="flex flex-col items-center justify-center">
                                        <InboxOutlined className="text-4xl text-red-500" />
                                        <p className="text-lg font-medium text-gray-700">
                                            Drag & drop document here or click to select
                                        </p>
                                    </div>
                                    <div className="mt-4 flex justify-center">
                                        <label
                                            htmlFor="documentFileInput"
                                            className="px-4 py-2 bg-red-600 text-white rounded-lg cursor-pointer hover:bg-red-700 flex items-center"
                                        >
                                            <PlusOutlined className="mr-2" />
                                            Upload Document
                                        </label>
                                        <input
                                            id="documentFileInput"
                                            type="file"
                                            accept=".pdf,.doc,.docx,.xlsx"
                                            className="hidden"
                                            onChange={handleDocumentFileChange}
                                        />
                                    </div>
                                </div>

                                <Modal
                                    title="Upload Document"
                                    visible={uploadDocModalVisible}
                                    onCancel={handleDocModalClose}
                                    width={700}
                                    footer={null}
                                >
                                    <div className="flex gap-6">
                                        {/* <div className="border rounded-md p-4 w-1/2">
                                            <div className="text-gray-700 font-medium">{docFile?.name}</div>
                                            <div className="text-sm text-gray-500">
                                                {(docFile?.size / (1024 * 1024)).toFixed(2)} MB
                                            </div>

                                            <div className="mt-4">
                                                <label
                                                    htmlFor="modalDocInput"
                                                    className="flex justify-center px-4 py-1 border border-gray-400 text-gray-800 rounded cursor-pointer hover:border-gray-700"
                                                >
                                                    Change Document
                                                </label>
                                                <input
                                                    id="modalDocInput"
                                                    type="file"
                                                    accept=".pdf,.doc,.docx,.xlsx"
                                                    className="hidden"
                                                    onChange={handleDocumentFileChange}
                                                />
                                            </div>
                                        </div> */}
                                        <div className="border rounded-md p-4 w-1/2 flex flex-col items-center justify-center gap-3 text-center">
                                            {getFileIcon(docFile?.type)}
                                            <div className="text-gray-700 font-medium break-all">{docFile?.name}</div>
                                            <div className="text-sm text-gray-500">
                                                {(docFile?.size / (1024 * 1024)).toFixed(2)} MB
                                            </div>

                                            <div className="mt-4">
                                                <label
                                                    htmlFor="modalDocInput"
                                                    className="flex justify-center px-4 py-1 border border-gray-400 text-gray-800 rounded cursor-pointer hover:border-gray-700"
                                                >
                                                    Change Document
                                                </label>
                                                <input
                                                    id="modalDocInput"
                                                    type="file"
                                                    accept=".pdf,.doc,.docx,.xlsx"
                                                    className="hidden"
                                                    onChange={handleDocumentFileChange}
                                                />
                                            </div>
                                        </div>


                                        <div className="w-1/2">
                                            <Form form={docUploadForm} layout="vertical">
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
                                                    validateStatus={!isHindiValid ? "error" : ""}
                                                    help={!isHindiValid ? "Only Hindi characters are allowed." : ""}
                                                >
                                                    <Input
                                                        placeholder="हिंदी में शीर्षक दर्ज करें"
                                                        onChange={handleTitleChange}
                                                    />
                                                </Form.Item>

                                                {/* <Form.Item
                                                    label="Alt Text"
                                                    name="altText"
                                                    rules={[{ required: true, message: "Please enter alt text" }]}
                                                >
                                                    <Input placeholder="Enter alt text for document" />
                                                </Form.Item> */}
                                            </Form>

                                            <div className="flex gap-3">
                                                <button
                                                    onClick={handleDocumentUpload}
                                                    className="btn"
                                                    disabled={isDocUploading}
                                                >
                                                    {isDocUploading ? <Spin indicator={whiteLoaderIcon} /> : 'Save'}
                                                </button>
                                            </div>
                                        </div>
                                    </div>
                                </Modal>
                            </>

                        )}

                        {/* Search & Add Button */}
                        <div className="flex justify-between items-center my-4">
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
                                    if (tableTopRef.current) {
                                        tableTopRef.current.scrollIntoView({ behavior: "smooth" });
                                    }
                                    else {
                                        // Fallback
                                        window.scrollTo({ top: 0, behavior: "smooth" });
                                    }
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
