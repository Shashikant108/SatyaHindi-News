import { DeleteOutlined, EditOutlined, EllipsisOutlined, InboxOutlined, LoadingOutlined, PlusOutlined, SearchOutlined } from "@ant-design/icons";
import { Button, Drawer, Dropdown, Form, Input, Menu, message, Modal, Popconfirm, Spin, Switch } from "antd";
import Table, { ColumnsType } from "antd/es/table";
import { useQueryState } from "nuqs";
import { useEffect, useRef, useState } from "react";
import { FaRegImages } from "react-icons/fa";
import { createQueryString, usePermissions } from "../../utils/helpers";
import featuredFetch from "../../utils/featured-fetch";
import { ApiResult } from "../../utils/api-common";
import Permissiondenied from "../notFound/Permissiondenied";



interface MediaImages {
    ID: Number;
    title: string;
    titleLng: string;
    mimeType: string;
    altText: string;
    description?: string;
    picture?: string;
    lastModifiedOn?: string;
    uploadedBy?: any


}

export default function Images() {

    const [data, setData] = useState<MediaImages[]>([]);
    const [loading, setLoading] = useState(false);
    const redLoaderIcon = <LoadingOutlined style={{ fontSize: 24, color: "red" }} spin />;
    const whiteLoaderIcon = <LoadingOutlined style={{ fontSize: 24, color: "white" }} spin />;

    const [totalRecords, setTotalRecords] = useState(0);
    const [search, setSearch] = useQueryState("search", { history: "push", defaultValue: "" });
    const [page, setPage] = useQueryState("page", { history: "push", defaultValue: 1, parse: Number });
    const [pageSize, setPageSize] = useQueryState("pageSize", { history: "push", defaultValue: 50, parse: Number });
    const [isDrawerVisible, setIsDrawerVisible] = useState(false);
    const [editingMedia, setEditingMedia] = useState<MediaImages | null>(null);
    const [modalVisible, setModalVisible] = useState(false);
    const [previewImage, setPreviewImage] = useState("");
    const tableTopRef = useRef<HTMLDivElement | null>(null);



    // Add these with your existing state declarations
    const [uploadModalVisible, setUploadModalVisible] = useState(false);
    const [selectedFile, setSelectedFile] = useState<File | any>(null);
    const [filePreview, setFilePreview] = useState<string>("");
    const [uploadForm] = Form.useForm();
    const [isUploading, setIsUploading] = useState(false);

    const [form] = Form.useForm();

    const { checkPermission } = usePermissions();

    const [query, setQuery] = useState("");
    const handleSearch = () => {
        setSearch(query);
        // setPageSize(50)
        setPage(1)
    };

    const handleImageClick = (imageUrl: any) => {
        setPreviewImage(imageUrl);
        setModalVisible(true);
    };

    const handleClear = () => {
        setQuery("");
        setSearch("");
    };

    const handleDrawerClose = () => {
        setIsDrawerVisible(false);
        form.resetFields();
    };



    const handleEdit = async (media: MediaImages) => {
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
                    status: MediaData.status,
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
                fileType: 1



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
                fetchImages()
            } else {
                message.error(response?.message);
            }
        } catch (error: any) {
            message.error(error);
        }
    };

    const fetchImages = async () => {
        try {
            setData([])
            setLoading(true);


            const query = createQueryString({
                page,
                recPerPage: pageSize,
                q: search,
                fileType: "image"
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
                const fetchedData: MediaImages[] = response.payload.data.map((Media: any) => ({
                    ID: Media.ID,
                    title: Media.title,
                    titleLng: Media.titleLng,
                    lastModifiedOn: Media.updatedOn ? Media.updatedOn : Media.createdOn,
                    altText: Media.altText,
                    mimeType: Media.mimeType.replace("image/", ""),
                    description: Media.description,
                    picture: Media.filePath,
                    uploadedBy: Media.uploadedBy
                }));

                setData(fetchedData);
                // setImageList(response.payload.data); // ✅ Store full media object (not just title)
                setTotalRecords(response.payload.paginationInfo?.total || 0);

            } else {
                message.error(response?.message || "Failed to load images");
            }
        } catch (err: any) {
            message.error(err);
        } finally {
            setLoading(false);
        }
    };


    useEffect(() => {
        if (search) {
            setQuery(search || "");
        }
        setLoading(true);
        fetchImages();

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
                message.success(response.message || "Media deleted successfully.");
            } else {
                message.error("Failed to delete category.");
            }
        } catch (error) {
            message.error("An error occurred while deleting the category.");
        }
        fetchImages();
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
        const files = e.dataTransfer.files;
        if (files.length > 0) {
            handleFileForPreview(files[0]); // Modified to use new handler
        }
    };

    // New unified handler for both drag-drop and file input
    // const handleFileForPreview = (file: File) => {
    //     // Validate image type
    //     if (!file.type.startsWith('image/')) {
    //         message.error("Only image files are allowed!");
    //         return;
    //     }

    //     setSelectedFile(file);
    //     setFilePreview(URL.createObjectURL(file));
    //     setUploadModalVisible(true); // Open modal
    // };



    const handleFileForPreview = (file: File) => {
        if (!file.type.startsWith("image/")) {
            message.error("Only image files are allowed!");
            return;
        }

        const objectUrl = URL.createObjectURL(file);
        const img = new Image();

        img.onload = () => {
            const width = img.width;
            const height = img.height;
            const aspectRatio = width / height;

            if ((width < 534 || height < 300) || (aspectRatio < 1.71 || aspectRatio > 1.79)) {
                message.error("Image must be at least 534x300px and have an aspect ratio between 1.71 and 1.79.");
                URL.revokeObjectURL(objectUrl); // cleanup
                return;
            }

            // ✅ Valid image
            setSelectedFile(file);
            setFilePreview(objectUrl);
            setUploadModalVisible(true);
        };

        img.onerror = () => {
            message.error("Invalid image file.");
            URL.revokeObjectURL(objectUrl);
        };

        img.src = objectUrl;
    };


    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files.length > 0) {
            handleFileForPreview(e.target.files[0]);
            e.target.value = ""; // Reset input
        }
    };


    const handleUpload = async () => {
        try {
            const values = await uploadForm.validateFields();

            if (!selectedFile) {
                message.error("No file selected!");
                return;
            }
            setIsUploading(true);
            const token = localStorage.getItem("CMS_TOKEN");
            const formData = new FormData();
            formData.append("file", selectedFile);
            formData.append("mediaTitle", values.title);
            formData.append("mediaTitleLng", values.titleLng);
            formData.append("altText", values.altText || "");
            // formData.append("description", values.description || "");
            formData.append("fileType", "1");

            const response = await featuredFetch<ApiResult<any>>({
                input: `media/upload/image`,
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
                message.success(response.message || "Image uploaded successfully!");
                setUploadModalVisible(false);
                fetchImages();
            } else {
                message.error(response?.message || "File upload failed.");
            }
        } catch (error: any) {
            message.error(error || "Error uploading image");
        } finally {
            setIsUploading(false);
            // Clean up old preview if any
            if (filePreview) {
                URL.revokeObjectURL(filePreview);
            }

        }
    };


    const handleUploadModalClose = () => {
        setUploadModalVisible(false);
        if (filePreview) {
            URL.revokeObjectURL(filePreview);
            setFilePreview("");
        }
        setSelectedFile(null);
        uploadForm.resetFields();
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

    // const handleDownload = async (url: any) => {
    //     try {
    //         const response = await fetch(url, { mode: "cors" }); // or 'no-cors' if you want to test CORS issues
    //         const blob = await response.blob();

    //         const blobUrl = window.URL.createObjectURL(blob);
    //         const link = document.createElement("a");
    //         link.href = blobUrl;
    //         link.download = url.split("/").pop() || "download.jpg"; // or provide custom name
    //         document.body.appendChild(link);
    //         link.click();
    //         document.body.removeChild(link);
    //         window.URL.revokeObjectURL(blobUrl);
    //     } catch (err) {
    //         console.error("Image download failed", err);
    //     }
    // };


    const columns: ColumnsType<MediaImages> = [
        {
            title: "S. No",
            dataIndex: "serial",
            key: "serial",
            width: "9%",
            render: (_: any, __: MediaImages, index: number) => {
                return (page - 1) * pageSize + index + 1; // Adjust serial number based on current page and page size
            },
        },
        {
            title: "Photo",
            dataIndex: "photo",
            key: "photo",
            width: "20%",
            render: (_, record) => {
                return (
                    <div>
                        <div className="">
                            <img
                                src={record.picture}
                                alt="User Avatar"
                                className="  rounded-md object-cover cursor-pointer"
                                loading="lazy"
                                onError={(e) => {
                                    e.currentTarget.src = "https://cdn.pixabay.com/photo/2021/11/24/05/19/user-6820232_1280.png";
                                }}
                                onClick={() => handleImageClick(record.picture)}
                            />
                        </div>

                        {modalVisible && (
                            <div className="fixed inset-0 flex items-center justify-center backdrop-blur-3xl backdrop-brightness-75 z-50">
                                <div className="relative">
                                    <button
                                        onClick={() => setModalVisible(false)}
                                        className="absolute -top-4 -right-4 bg-white/60 text-red-800 hover:bg-white  transition-transform p-2 rounded-full shadow-lg"
                                    >
                                        ✖
                                    </button>
                                    <img
                                        src={previewImage}
                                        alt="Preview"
                                        className="max-h-[85vh] max-w-[85vw] object-contain rounded-2xl shadow-2xl border border-white/20"
                                    />
                                </div>
                            </div>
                        )}

                    </div>
                );
            },

        },

        {
            title: "Title",
            dataIndex: "title",
            key: "title",
            width: "25%",

            render: (_, record) => {

                const details = [
                    record.mimeType
                        ? `<span class=" font-semibold">File Type:</span>  <span class ="uppercase"> ${record.mimeType} </span> `
                        : null,
                    record.altText
                        ? `<span class="font-semibold">Alt Text:</span> ${record.altText}`
                        : null,
                ]
                    .filter(Boolean)
                    .join(" | ");

                return (
                    <div className="">
                        <div className="   font-semibold text-gray-600">{record.titleLng}</div>
                        <div className=" text-gray-600">{record.title}</div>
                        {details && (
                            <div
                                className="text-gray-900 mt-2"
                                dangerouslySetInnerHTML={{ __html: details }} // ✅ HTML render karne ke liye
                            />
                        )}{" "}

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


        { title: "Description", dataIndex: "description", key: "description", width: "30%", align: "center" },


        {
            title: "Action",
            key: "action",
            width: "10%",
            render: (_, record) => {
                const canEdit = checkPermission(
                    "images ", "aEdit");
                const canDelete = checkPermission(
                    "images ", "aDelete");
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

                        {/* <Menu.Item
                            key="download"
                            icon={<DownloadOutlined />}
                            onClick={() => handleDownload(record.picture)}
                        >
                            Download
                        </Menu.Item> */}

                        {canDelete && (

                            <Popconfirm
                                title="Are you sure you want to delete this MediaImages?"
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
            {checkPermission("images ", "aView") ? (
                <div className="bg-gray-100 " ref={tableTopRef}>
                    <h1 className="text-lg font-bold mb-4 flex items-center gap-2 "> <FaRegImages /> Images</h1>
                    <div className="bg-white p-5 rounded-md shadow-md">

                        {checkPermission("images ", "aAdd") && (
                            <div
                                className={`p-6 border-2 rounded-md border-gray-300 bg-gray-50 hover:border-red-500 border-dashed transition duration-200`}
                                onDragEnter={handleDragEnter}
                                onDragLeave={handleDragLeave}
                                onDragOver={(e) => e.preventDefault()}
                                onDrop={handleDrop} // Updated handler
                            >
                                <div className="flex flex-col items-center justify-center">
                                    <InboxOutlined className="text-4xl text-red-500" />
                                    <p className="text-lg font-medium text-gray-700">
                                        Drag & drop image here or click to select
                                    </p>
                                </div>
                                <div className="mt-4 flex justify-center">
                                    <label
                                        htmlFor="fileInput"
                                        className="px-4 py-2 bg-red-600 text-white rounded-lg cursor-pointer hover:bg-red-700 flex items-center"
                                    >
                                        <PlusOutlined className="mr-2" />
                                        Upload Image
                                    </label>
                                    <input
                                        id="fileInput"
                                        type="file"
                                        accept="image/*"
                                        className="hidden"
                                        onChange={handleFileChange} // Updated handler
                                    />
                                </div>
                            </div>
                        )}


                        <Modal
                            title="Upload Image"
                            visible={uploadModalVisible}
                            onCancel={handleUploadModalClose}
                            width={800}
                            footer={null} // Yeh line OK aur Cancel button hata degi

                        >
                            <div className="flex gap-6">
                                <div className="w-1/2">

                                    {filePreview && (
                                        <div className="border rounded-md p-2 relative">
                                            <img
                                                src={filePreview}
                                                alt="Preview"
                                                className="w-full h-auto max-h-64 object-contain"
                                            />
                                            <div className="mt-2 text-sm text-gray-500">
                                                {selectedFile?.name}
                                            </div>

                                            <div className="mt-4">
                                                <label
                                                    htmlFor="modalFileInput"
                                                    className="flex justify-center  px-4 py-1 border border-gray-400 text-gray-800  rounded cursor-pointer hover:border-gray-700"
                                                >
                                                    Change Image
                                                </label>
                                                <input
                                                    id="modalFileInput"
                                                    type="file"
                                                    accept="image/*"
                                                    className="hidden"
                                                    onChange={handleFileChange} // You can reuse the same handler
                                                />
                                            </div>
                                        </div>
                                    )}

                                </div>
                                <div className="w-1/2">
                                    <Form form={uploadForm} layout="vertical">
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

                                        <Form.Item
                                            label="Alt Text"
                                            name="altText"
                                            rules={[{ required: true, message: "Please enter alt Text" }]}

                                        >
                                            <Input placeholder="Enter alt text for image" />
                                        </Form.Item>

                                        {/* <Form.Item
                                            label="Description"
                                            name="description"
                                        >
                                            <Input.TextArea rows={3} placeholder="Enter description" />
                                        </Form.Item> */}
                                    </Form>

                                    <div className="flex  gap-3">

                                        <button
                                            onClick={handleUpload}
                                            className="btn"
                                            disabled={isUploading} // AntD ka loading nahi chalega yaha, use disabled karein
                                        >
                                            {isUploading ? <Spin indicator={whiteLoaderIcon} /> : 'Save'}
                                        </button>

                                    </div>

                                </div>
                            </div>
                        </Modal>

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
                            tableLayout="fixed"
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
