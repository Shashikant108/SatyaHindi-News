



import React, { useEffect, useState } from "react";
import {
    Drawer,
    Input,
    Pagination,
    Modal,
    Form,
    message,
    Spin,
} from "antd";
import { PlusOutlined, SearchOutlined, InboxOutlined, LoadingOutlined } from "@ant-design/icons";
import featuredFetch from "../utils/featured-fetch";
import { ApiResult } from "../utils/api-common";
import { createQueryString } from "../utils/helpers";

interface ImageSelectorDrawerProps {
    open: boolean;
    onClose: () => void;
    onImageSelect: (url: string) => void;
    imageType?: string;
}

const ImageSelectorDrawer: React.FC<ImageSelectorDrawerProps> = ({
    open,
    onClose,
    onImageSelect,
    imageType,
}) => {
    const [imageList, setImageList] = useState<any[]>([]);
    const [imageQuery, setImageQuery] = useState("");
    const [imageSearch, setImageSearch] = useState("");

    const [imagePage, setImgPage] = useState(1);
    const [imgPerPage, setImgPerPage] = useState(51);
    const [totalImages, setTotalImages] = useState(0);
    const [loading, setLoading] = useState(false); // Loading state

    const [uploadModalVisible, setUploadModalVisible] = useState(false);
    const [selectedFile, setSelectedFile] = useState<File | null>(null);
    const [filePreview, setFilePreview] = useState<string>("");
    const [isUploading, setIsUploading] = useState(false);
    const [uploadForm] = Form.useForm();

    const whiteLoaderIcon = <LoadingOutlined style={{ fontSize: 24, color: "white" }} spin />;




    const handleImageSearch = () => {
        setImageSearch(imageQuery);
        setImgPage(1)
        console.log(1)
    };
    const handleImageClear = () => {
        setImageQuery("");
        setImageSearch("");
        setImgPage(1);
        fetchImages();
        console.log(2)


    };
    const fetchImages = async () => {
        try {
            setLoading(true); // Start loading

            setImageList([])
            setTotalImages(0)

            const query = createQueryString({
                page: imagePage,
                recPerPage: imgPerPage,
                q: imageSearch,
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

            if (response?.status === 1 && response?.payload?.data) {
                setImageList(response.payload.data); // ✅ Store full media object (not just title)
                setTotalImages(response.payload.paginationInfo?.total || 0);

            } else {
                message.error(response?.message || "Failed to load images");
            }
        } catch (err: any) {
            // message.error(err);
        } finally {
            setLoading(false); // End loading
        }
    };
    useEffect(() => {
        if (open) fetchImages();
    }, [open, imagePage, imageSearch]);

    // const handleFileForPreview = (file: File) => {
    //     if (!file.type.startsWith("image/")) {
    //         message.error("Only image files are allowed!");
    //         return;
    //     }
    //     setSelectedFile(file);
    //     setFilePreview(URL.createObjectURL(file));
    //     setUploadModalVisible(true);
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
            if (imageType) {
                if (width < 300 || height < 300 || Math.abs(aspectRatio - 1) > 0.01) {
                    message.error("Image must be at least 300x300px and have an aspect ratio of 1:1.");
                    URL.revokeObjectURL(objectUrl);
                    return;
                }
            } else {
                if ((width < 534 || height < 300) || (aspectRatio < 1.71 || aspectRatio > 1.79)) {
                    message.error("Image must be at least 534x300px and have an aspect ratio between 1.71 and 1.79.");
                    URL.revokeObjectURL(objectUrl); // cleanup
                    return;
                }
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
            e.target.value = "";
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
            if (imageType) formData.append("imageType", imageType);
            formData.append("mediaTitle", values.title);
            formData.append("mediaTitleLng", values.titleLng);
            formData.append("altText", values.altText || "");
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
                onImageSelect(response.payload.filePath);
                handleUploadModalClose();
                fetchImages();
                onClose();
            } else {
                message.error(response?.message || "File upload failed.");
            }
        } catch (error: any) {
            message.error(error || "Error uploading image");
        } finally {
            setIsUploading(false);
            if (filePreview) URL.revokeObjectURL(filePreview);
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


    return (
        <Drawer
            width="50%"
            placement="right"
            open={open}
            onClose={() => {
                onClose();
                handleImageClear();
            }}
            maskClosable={false}
        >
            <div
                className="p-6 border-2 rounded-md border-gray-300 bg-gray-50 hover:border-red-500 border-dashed transition duration-200"
                onDragOver={(e) => e.preventDefault()}
                onDrop={(e) => {
                    e.preventDefault();
                    const files = e.dataTransfer.files;
                    if (files.length > 0) {
                        handleFileForPreview(files[0]);
                    }
                }}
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
                        <PlusOutlined className="mr-2" /> Upload Image
                    </label>
                    <input
                        id="fileInput"
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={handleFileChange}
                    />
                </div>
            </div>

            <Modal
                title="Upload Image"
                open={uploadModalVisible}
                onCancel={handleUploadModalClose}
                width={800}
                footer={null}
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
                                        className="flex justify-center px-4 py-1 border border-gray-400 text-gray-800 rounded cursor-pointer hover:border-gray-700"
                                    >
                                        Change Image
                                    </label>
                                    <input
                                        id="modalFileInput"
                                        type="file"
                                        accept="image/*"
                                        className="hidden"
                                        onChange={handleFileChange}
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
                            {/* <Form.Item
                                label="Title (Hindi)"
                                name="titleLng"
                                rules={[{ required: true, message: "Please enter title in Hindi" }]}
                            >
                                <Input placeholder="हिंदी में शीर्षक दर्ज करें" />
                            </Form.Item> */}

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
                        </Form>
                        <div className="flex gap-3">
                            <button
                                onClick={handleUpload}
                                className="btn"
                                disabled={isUploading}
                            >
                                {isUploading ? <Spin /> : "Save"}
                            </button>
                        </div>
                    </div>
                </div>
            </Modal>

            <div className="mt-10">



                <Input
                    placeholder="Search here"
                    className="w-1/3  rounded-md"
                    prefix={<SearchOutlined />}
                    value={imageQuery}
                    onChange={(e) => setImageQuery(e.target.value)}
                    onPressEnter={handleImageSearch}
                    onClear={handleImageClear}
                    allowClear
                />
                <div className="mt-5 grid grid-cols-3 gap-3 auto-rows-[120px] lg:auto-rows-[140px]">

                    {loading ? (
                        <div className="flex items-center justify-center h-40">
                            <Spin indicator={whiteLoaderIcon} tip="Loading images..." />
                        </div>
                    ) :
                        imageList.length > 0 ? (
                            imageList.map((image, index) => (
                                <div
                                    key={index}
                                    className="relative border border-gray-300 rounded-md overflow-hidden shadow-sm cursor-pointer"
                                    onClick={() => {
                                        onImageSelect(image.filePath);
                                        onClose();
                                    }}
                                >
                                    <img
                                        src={image.filePath}
                                        alt={image.title || `Uploaded-${index}`}
                                        className="w-full h-full object-cover"
                                    />
                                </div>
                            ))
                        ) : (
                            <p className="text-gray-500 col-span-3 text-center">No images found</p>
                        )}


                </div>
                {totalImages > imgPerPage && (
                    <div className="mt-5 flex justify-center">
                        <Pagination
                            current={imagePage}
                            pageSize={imgPerPage}
                            total={totalImages}
                            onChange={(page, size) => {
                                setImgPage(page);
                                setImgPerPage(size);
                            }}
                            showSizeChanger={false}
                        />
                    </div>
                )}
            </div>
        </Drawer>
    );
};

export default ImageSelectorDrawer;
