
import { PlusOutlined, SearchOutlined } from "@ant-design/icons";
import { Drawer, Form, Input, message, Pagination, Select } from "antd";
import { useEffect, useState } from "react";
import { IoIosClose } from "react-icons/io";
import featuredFetch from "../../utils/featured-fetch";
import { ApiResult } from "../../utils/api-common";
import { createQueryString } from "../../utils/helpers";

export default function EditAdForm({ initialData, onClose }: { initialData: any, onClose: () => void }) {

    const [form] = Form.useForm();
    const { Option } = Select
    const [loading, setLoading] = useState(false);
    const [imageList, setImageList] = useState<string[]>([]);
    const [totalImages, setTotalImages] = useState(0); // Total 
    const [imgPerPage, setImgPerPage] = useState(11);
    const [error, setError] = useState<string>("");
    const [open, setOpen] = useState(false);
    const [search, setSearch] = useState("");

    const [currentPage, setCurrentPage] = useState(1);
    const recPerPage = 16; // Fixed images per page
    const [imageUrl, setImageUrl] = useState<string | null>(null);
    const [preview, setPreview] = useState<string | null>(null);
    console.log(imageUrl, loading, onClose)
    
    const [query, setQuery] = useState("");
    const handleSearch = () => {
        setSearch(query);
    };
    const handleClear = () => {
        setQuery("");
        setSearch("");
    };

    useEffect(() => {
        form.setFieldsValue(initialData); // ✅ Edit ke liye initial values set karein
    }, [initialData, form]);


    const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const selectedFile = e.target.files?.[0] || null;
        if (!selectedFile) return;

        const img = new Image();
        img.src = URL.createObjectURL(selectedFile);

        img.onload = async () => {
            if (img.width < 300 || img.height < 300) {
                setError("Image dimensions must be at least 300x300px.");
                message.error("Image dimensions must be at least 300x300px.");
                setPreview(null);
                return;
            }

            // ✅ Valid image: Clear error message
            setError("");
            message.destroy(); // Remove previous error messages
            setPreview(img.src);

            try {
                await uploadImage(selectedFile);
                e.target.value = "";
            } catch (error: any) {
                message.error(error.message || "Image upload failed.");
            }
        };
    };

    const handleRemove = () => {
        setPreview(null);
        setImageUrl(null)
        setError("")
    };
    const uploadImage = async (file: File) => {
        try {
            const token = localStorage.getItem("CMS_TOKEN");
            const formData = new FormData();
            formData.append("imageFile", file);

            const response = await featuredFetch<ApiResult<any>>({
                input: `media/upload`, // API URL
                init: {
                    method: "POST",
                    headers: {
                        Authorization: `Bearer ${token}`,  // ✅ Content-Type header HATA diya
                        source: "web-admin",
                    },
                    body: formData,  // ✅ FormData pass kiya
                },
            });

            if (response && response.status === 1) {
                setImageUrl(response.payload.imageURL);
            } else {
                message.error(response?.message || "File upload failed.");
            }
        } catch (error: any) {
            message.error(error);
        }
    };

    const getGridStyles = (index: number) => {
        const patterns = [
            "col-span-2 row-span-2", // Large
            "col-span-1 row-span-1", // Small
            "col-span-1 row-span-1", // Medium Tall
            "col-span-3 row-span-2", // Medium Wide
        ];
        return patterns[index % patterns.length];
    };


    const fetchImages = async (page = 1) => {
        try {
            setLoading(true);

            const query = createQueryString({
                page,
                recPerPage: imgPerPage,
                q: search,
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

            console.log(response.payload.data, "Fetched Media");

            if (response?.status === 1 && response?.payload?.data) {
                setImageList(response.payload.data); // ✅ Store full media object (not just title)
                setTotalImages(response.payload.paginationInfo?.total || 0);
            } else {
                message.error(response?.message || "Failed to load images");
            }
        } catch (err) {
            message.error("Failed to load images");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        if (open) {
            fetchImages(currentPage); // Fetch images when Drawer opens
        }
    }, [open, currentPage]);



    return (
        <Form form={form} layout="vertical" >


            <div className="grid grid-cols-2 gap-4">

                <Form.Item label="Advertisement Name" name="name" rules={[{ required: true, message: "Enter Advertisement Name" }]}>
                    <Input />
                </Form.Item>

                <Form.Item label="Source" name="source" rules={[{ required: true }]}>
                    <Select>
                        <Option value="internal">Internal</Option>
                        <Option value="external">External</Option>
                    </Select>
                </Form.Item>

            </div>
            <Form.Item label="Target URL" name="url" rules={[{ required: true, type: "url", message: "Enter valid URL" }]}>
                <Input />
            </Form.Item>

            <div className="grid grid-cols-3 gap-4">

                <Form.Item label="Dimension" name="dimension">
                    <Select>
                        <Option value="728x90">728x90</Option>
                        <Option value="300x250">300x250</Option>
                        <Option value="160x600">160x600</Option>
                    </Select>
                </Form.Item>

                <Form.Item label="Type" name="type">
                    <Select>
                        <Option value="image">Image</Option>
                        <Option value="script">Script</Option>
                    </Select>
                </Form.Item>

                <Form.Item label="Status" name="status">
                    <Select>
                        <Option value="active">Active</Option>
                        <Option value="inactive">Inactive</Option>
                    </Select>
                </Form.Item>
            </div>


            <Form.Item className=" flex items-center justify-center">
                <label
                    className="cursor-pointer flex flex-col justify-center items-center gap-y-3 text-gray-500 hover:text-red-700 font-semibold  px-6 border-2 py-1 border-dashed hover:border-red-400"
                    onClick={() => setOpen(true)}                 >
                    {preview ? (
                        <div>
                            <img
                                src={preview}
                                alt="Preview"
                                className=" w-full object-cover rounded-md shadow-md"
                            />
                            <button
                                onClick={(e) => {
                                    e.stopPropagation(); // ✅ Stop event bubbling
                                    handleRemove();
                                }}
                                className="absolute -top-2 -right-2 bg-white border border-gray-300 text-red-500 rounded-full shadow-md p-1 hover:bg-red-100 transition"
                            >
                                <IoIosClose size={20} />
                            </button>
                        </div>

                    ) : (
                        <div className="   ">
                            <PlusOutlined />
                            Add
                        </div>
                    )}
                </label>

            </Form.Item>

            {/* Drawer Component */}
            <Drawer width="50%" placement="right" onClose={() => setOpen(false)} open={open} maskClosable={false}>
                <div className="flex  items-start gap-3">
                    <input
                        type="file"
                        id="category-image"
                        accept="image/*"
                        style={{ display: "none" }}
                        onChange={handleFileChange}
                    />
                    {error && <p className="text-red-500 w-1/2 text-sm">{error}</p>}

                    <label
                        htmlFor="category-image"
                        className=" bg-gray-100 text-gray-700 font-semibold border-gray-300 border-2 border-dashed flex gap-2  rounded-md px-3 py-2 cursor-pointer  items-center "
                    >
                        <div className="bg-gray-200 rounded-md px-3 py-1 ">

                            <span >Broswer file </span>
                        </div>
                    </label>
                </div>

                <div className="mt-20 ">

                    <Input
                        placeholder="Search here"
                        className="w-full lg:w-1/4 mb-4 rounded-md"
                        prefix={<SearchOutlined />}
                        value={query}
                        onChange={(e) => setQuery(e.target.value.toLowerCase())}
                        onPressEnter={handleSearch}
                        onClear={handleClear}
                        allowClear
                    />
                    <div className=" grid grid-cols-3 gap-3 auto-rows-[100px] md:auto-rows-[150px] lg:auto-rows-[140px]">
                        {imageList.length > 0 ? (
                            imageList.map((image: any, index: number) => (
                                <div
                                    key={index}
                                    className={`relative border border-gray-300 rounded-md overflow-hidden shadow-sm ${getGridStyles(index)}`}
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

                    {/* Pagination */}
                    {totalImages > recPerPage && (
                        <div className="mt-5 flex justify-center">
                            <Pagination
                                current={currentPage}
                                pageSize={imgPerPage}
                                total={totalImages}
                                onChange={(page: number, size: number) => {
                                    setCurrentPage(page)
                                    setImgPerPage(size);
                                }}
                                showSizeChanger={false}
                            />
                        </div>
                    )}
                </div>



            </Drawer>



            <Form.Item label="Ad Code" name="code">
                <Input.TextArea rows={5} />
            </Form.Item>

            <button className="btn" >
                Save
            </button>
        </Form>
    );
}
