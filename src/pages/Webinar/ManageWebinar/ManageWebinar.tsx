



import { useEffect, useState } from "react";
import { Table, Button, Input, Dropdown, Menu, Drawer, Form, Popconfirm, Spin, message } from "antd";
import { SearchOutlined, PlusOutlined, EditOutlined, DeleteOutlined, EllipsisOutlined, LoadingOutlined, InboxOutlined } from "@ant-design/icons";
import type { ColumnsType } from "antd/es/table";
import ReactQuill from "react-quill";
import { useQueryState } from "nuqs";
import { createQueryString, usePermissions } from "../../../utils/helpers";
import featuredFetch from "../../../utils/featured-fetch";
import { ApiResult } from "../../../utils/api-common";
import Permissiondenied from "../../notFound/Permissiondenied";
import { SiNginxproxymanager } from "react-icons/si";
interface Category {
    ID: number;
    EnglishName: string;
    HindiName: string;
    scheduledFor: string;
    sentOn: string;
    image: string;
    description: string;
    viewType: string;
}


export default function ManageWebinar() {

    const [search, setSearch] = useQueryState("search", { history: "push", defaultValue: "" });
    const [page, setPage] = useQueryState("page", { history: "push", defaultValue: 1, parse: Number });
    const [pageSize, setPageSize] = useQueryState("pageSize", { history: "push", defaultValue: 50, parse: Number });

    const [data, setData] = useState<Category[]>([]);

    const [loading, setLoading] = useState<boolean>(false);
    const redLoaderIcon = <LoadingOutlined style={{ fontSize: 24, color: "red" }} spin />;

    const [totalRecords, setTotalRecords] = useState<number>(0);
    const [imageUrl, setImageUrl] = useState<string | null>(null);
    const [isDrawerOpen, setIsDrawerOpen] = useState(false);
    const [editingCategory, setEditingCategory] = useState<Category | null>(null);
    const [drawerTitle, setDrawerTitle] = useState<string>("");

    const [form] = Form.useForm(); // Ant Design form hook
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
        setIsDrawerOpen(false);
        setTimeout(() => {
            setEditingCategory(null);
            setDrawerTitle("");
            form.resetFields();
            setImageUrl("");
        }, 300); // Small delay to prevent UI flicker
    };





    const fetchCategories = async () => {
        try {
            setLoading(true);
            setData([]);

            const query = createQueryString({
                page,
                recPerPage: pageSize,
                q: search,
                // orderBy: "asc",
            });

            const response = await featuredFetch<ApiResult<any>>({
                input: `category/list?${query}`,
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
                const fetchedData: Category[] = response.payload.data.map((category: any) => ({

                    ID: category.ID,
                    EnglishName: category.name,
                    HindiName: category.nameLng,

                    scheduledFor: category.lastModifiedOn,
                    sentOn: category.lastModifiedOn,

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


    // const handleRemove = () => {
    //    
    //     setImageUrl(null)
    // };






    const handleEdit = async (category: Category) => {
        setIsDrawerOpen(true);
        try {
            const response = await featuredFetch<ApiResult<any>>({
                input: `category/${category.ID}/details`,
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
                const categoryData = response.payload;
                setEditingCategory(categoryData.ID);

                form.setFieldsValue({
                    nameHindi: categoryData.nameLng || "",
                    nameEnglish: categoryData.name || "",
                    parentCategory: categoryData.parentId || null,
                    description: categoryData.description || "",
                    viewType: categoryData.viewType || "",
                    imageURL: categoryData.media.thumbnail || null,
                    status: categoryData.status

                });


                if (categoryData.media?.thumbnail) {
                    setImageUrl(categoryData.media.thumbnail);
                }
            } else {
                form.setFieldsValue({
                    nameHindi: "",
                    nameEnglish: "",
                    parentCategory: null,
                    description: "",
                    imageURL: null,
                    status: 1
                });
            }
        } catch (error: any) {
            error
                ?.split(",")
                .map((e: string) => e.trim())
                .forEach((err: string) => message.error(err));
        }
    };


    const handleAddNewCategory = () => {
        setEditingCategory(null);  // Reset editing category
        setDrawerTitle("Add New Category");
        setImageUrl(""); // Clear image preview
        form.resetFields(); // Reset Ant Design form fields

        setIsDrawerOpen(true); // Open drawer
    };

    const handleSave = async () => {
        try {
            const values = await form.validateFields();
            let requestData: {
                name: any;
                nameLng: any;
                parent: any;
                imageURL: any;
                description: any;
                viewType: any;
                status?: number;
            } = {
                name: values.nameEnglish,
                nameLng: values.nameHindi,
                parent: values.parentCategory || null,
                imageURL: imageUrl ?? null,
                description: values.description || "",
                viewType: values.viewType || "",
            };

            if (editingCategory) {
                requestData.status = values.status || 1; // केवल Edit के समय ही status जोड़ें
            }

            let apiUrl = "category/add";
            let methodType: "POST" | "PUT" = "POST";


            if (editingCategory) {
                apiUrl = `category/${editingCategory}/update/details`;
                methodType = "PUT";
            }

            const response = await featuredFetch<ApiResult<any>>({
                input: apiUrl,
                init: {
                    method: methodType,
                    headers: {
                        "Content-Type": "application/json",
                        source: "web-admin",
                    },
                    body: JSON.stringify(requestData),
                },
            });

            if (response?.status === 1) {
                message.success(response.message || `Category ${editingCategory ? "updated" : "added"} successfully!`,);

                if (editingCategory) {
                    setData((prevCategories) =>
                        prevCategories.map((cat) =>
                            cat.ID === editingCategory.ID ? { ...cat, ...requestData } : cat
                        )
                    );
                }

                fetchCategories();
                handleDrawerClose();
                form.resetFields();
                setImageUrl("");
                setEditingCategory(null);
            } else {
                message.error(
                    response?.message || `Failed to ${editingCategory ? "update" : "add"} category`,);
            }
        } catch (error: any) {
            error
                .map((e: string) => e.trim())
                .forEach((err: string) => message.error(err));
        }

    };
    const handleDelete = async (categoryId: any) => {

        try {
            const token = localStorage.getItem("CMS_TOKEN");

            const response = await featuredFetch<ApiResult<any>>({
                input: `category/${categoryId.ID}/delete`, // API URL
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
                setData((prevData) => prevData.filter((item) => item.ID !== categoryId.ID));
                message.success("Category deleted successfully.");
            } else {
                message.error("Failed to delete category.");
            }
        } catch (error) {
            message.error("An error occurred while deleting the category.");
        }
        fetchCategories();
    }
    useEffect(() => {
        setLoading(true);
        fetchCategories();

    }, [page, pageSize, search]);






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

    const handleFiles = async (files: FileList) => {
        const selectedFile = files[0];


        const img = new Image();
        const objectUrl = URL.createObjectURL(selectedFile);
        img.src = objectUrl;

        img.onload = async () => {
            const width = img.width;
            const height = img.height;
            const aspectRatio = width / height;

            // ✅ Validate image dimensions and aspect ratio
            if (width < 534 || height < 300 || aspectRatio < 1.71 || aspectRatio > 1.79) {
                message.error("Image must be at least 534x300px and have an aspect ratio between 1.71 and 1.79.");
                URL.revokeObjectURL(objectUrl); // ✅ Prevent memory leak
                return;
            }

            setImageUrl(objectUrl)

            try {
                await uploadImage(selectedFile); // ✅ Upload image
                message.success("Image uploaded successfully!");
            } catch (error: any) {
                message.error(error.message || "Image upload failed.");
            } finally {
                // setIsUploading(false); // ✅ Hide "Uploading..." message
                URL.revokeObjectURL(objectUrl); // ✅ Clean up memory
            }
        };

        img.onerror = () => {
            alert("Invalid image file.");
            URL.revokeObjectURL(objectUrl); // ✅ Cleanup
        };
    };

    const uploadImage = async (file: File) => {
        try {
            const token = localStorage.getItem("CMS_TOKEN");
            const formData = new FormData();
            formData.append("file", file);

            const response = await featuredFetch<ApiResult<any>>({
                input: `media/upload/image`, // API URL
                init: {
                    method: "POST",
                    headers: {
                        Authorization: `Bearer ${token}`, // ✅ No need for Content-Type with FormData
                        source: "web-admin",
                    },
                    body: formData, // ✅ Pass FormData directly
                },
            });
            setImageUrl(response.payload.filePath)


            if (response && response.status === 1) {
            } else {
                throw new Error(response?.message || "File upload failed.");
            }
        } catch (error: any) {
            throw new Error(error.message || "Error while uploading.");
        }
    };


    const columns: ColumnsType<Category> = [
        {
            title: "S. No",
            dataIndex: "ID",
            key: "ID",
            width: "7%",
            render: (_: any, __: Category, index: number) => {
                return (page - 1) * pageSize + index + 1; // Adjust serial number based on current page and page size
            },
        },
        {
            title: "Name",
            dataIndex: "name",
            key: "name",
            width: "20%",
            render: (_, record) => (
                <div>
                    <div className=" font-semibold text-gray-600">{record.HindiName}</div>
                    <div className="  text-gray-600">{record.EnglishName}</div>
                </div>
            ),
        },


        { title: "Scheduled For	", dataIndex: "scheduledFor	", key: "scheduledFor", width: "20%", align: "center" },
        { title: "Sent On		", dataIndex: "sentOn		", key: "sentOn", width: "20%", align: "center" },





        {
            title: "Action",
            key: "action",
            width: 80,
            render: (_, record) => {


                const canEdit = checkPermission(1000078, "aEdit");
                const canDelete = checkPermission(1000078, "aDelete");


                const menu = (


                    <Menu>

                        {canEdit && (
                            <>
                                <Menu.Item key="edit" icon={<EditOutlined />} onClick={() => handleEdit(record)}>
                                    Edit
                                </Menu.Item>

                            </>
                        )}
                        {canDelete && (

                            <Popconfirm
                                title="Are you sure you want to delete this category?"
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
                );

                return (
                    <Dropdown overlay={menu} trigger={["click"]} placement="bottomRight">
                        <Button type="text" className="bg-gray-200 " icon={<EllipsisOutlined rotate={90} />} />
                    </Dropdown>
                );
            },
        },
    ];


    return (

        <>
            {checkPermission(1000078, "aView") ? (
                <div className="bg-gray-100">
                    <h1 className="text-lg font-bold mb-4 flex items-center gap-2"><SiNginxproxymanager />Manage Webinar</h1>
                    <div className="bg-white p-5 rounded-md shadow-md">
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

                            {checkPermission(1000078, "aAdd") && (

                                <button
                                    className="btn"
                                    onClick={() => handleAddNewCategory()}
                                >
                                    <PlusOutlined />
                                    Add
                                </button>
                            )}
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
                                total: totalRecords,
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

                            bordered={false}
                        />
                    </div>

                    {/* Drawer */}
                    <Drawer
                        placement="right"
                        width="50%"
                        onClose={handleDrawerClose}
                        open={isDrawerOpen}
                        maskClosable={false}    // outside click drawer close off
                    >
                        <div>
                            {/* Drawer Title and Tabs */}
                            {drawerTitle === "Add New Category" ? (
                                <div
                                    onClick={() => setDrawerTitle("Add New Category")}
                                    className="py-2 rounded-md mb-8 text-red-600 font-semibold"
                                >
                                    Add New Category
                                </div>
                            ) : (
                                <div className="flex items-center gap-5 mb-8 font-semibold text-gray-500">
                                    <div
                                        className={`py-2 rounded-md text-red-600 }`}
                                    >
                                        Edit Category
                                    </div>


                                </div>
                            )}

                            {/* Conditional Rendering Based on Active Section */}
                            <>
                                <Form
                                    form={form}
                                    layout="vertical"
                                >
                                    <div className="flex gap-4">
                                        {/* Name (Hindi) */}
                                        <Form.Item
                                            label="Name (In Hindi)"
                                            name="nameHindi"
                                            rules={[{ required: true, message: "Please enter category name in Hindi" }]}
                                            className="w-1/2"
                                        >
                                            <Input placeholder="Enter here" />
                                        </Form.Item>

                                        {/* Name (English) */}
                                        <Form.Item
                                            label="Subject Line (In Hindi)"
                                            name="nameEnglish"
                                            rules={[{ required: true, message: "Please enter category name in English" }]}
                                            className="w-1/2"
                                        >
                                            <Input placeholder="Enter here" />
                                        </Form.Item>
                                    </div>


                                    <Form.Item
                                        label="Description  (In Hindi)"
                                        name="description "
                                        rules={[{ required: true, message: "Please enter category name in English" }]}
                                        className="">
                                        <Input.TextArea
                                            placeholder="Enter blockquote..."
                                            autoSize={{ minRows: 3, maxRows: 6 }}

                                        />
                                    </Form.Item>

                                    <div className="p-5 border mb-3 ">

                                        <Form.Item className="w-full h-[200px]"
                                            name="description">
                                            <ReactQuill theme="snow" className="h-[130px] w-full"
                                                placeholder="Enter text... (optional)" />
                                        </Form.Item>
                                        <div className="relative">
                                            {/* Image Preview (Only if imageUrl exists) */}
                                            {imageUrl ? (
                                                <div
                                                    className="relative w-full h-48 border-2 border-gray-300 rounded-md overflow-hidden cursor-pointer"
                                                    onClick={() => document.getElementById("category-image")?.click()} // Click to upload
                                                >
                                                    <img
                                                        src={imageUrl}
                                                        alt="Uploaded preview"
                                                        className="w-full h-full object-cover"
                                                    />
                                                    <div className="absolute inset-0 bg-black bg-opacity-30 flex items-center justify-center text-white text-lg opacity-0 hover:opacity-100 transition-opacity">
                                                        Click to change image
                                                    </div>
                                                </div>
                                            ) : (
                                                // Drag & Drop or Click Upload Box
                                                <div
                                                    className={`p-6 border-2 rounded-md border-gray-300 bg-gray-50 hover:border-red-500 border-dashed transition duration-200`}
                                                    onDragEnter={handleDragEnter}
                                                    onDragLeave={handleDragLeave}
                                                    onDragOver={(e) => e.preventDefault()}
                                                    onDrop={handleDrop}
                                                    onClick={() => document.getElementById("category-image")?.click()} // Click to open file selector
                                                >
                                                    
                                                    <div className="flex flex-col items-center justify-center">
                                                        <InboxOutlined className="text-4xl text-red-500" />
                                                        <p className="text-lg font-medium text-gray-700">
                                                            Click or drag file to this area to upload
                                                        </p>
                                                        <label 
                                                            htmlFor="category-image" // Ensure label is linked to hidden input
                                                            className="px-4 py-2 bg-red-600 text-white rounded-lg cursor-pointer hover:bg-red-700 flex items-center"
                                                        >
                                                            <PlusOutlined className="mr-2" />
                                                            Upload Image
                                                        </label>

                                                    </div>
                                                </div>
                                            )}

                                            {/* Hidden File Input */}
                                            <input
                                                type="file"
                                                id="category-image"
                                                accept="image/*"
                                                style={{ display: "none" }}
                                                onChange={handleFileChange}
                                            />
                                        </div>



                                    </div>



                                    {/* Submit Button */}
                                    <Form.Item>
                                        <button className="btn" type="button" onClick={handleSave}>
                                            Save
                                        </button>
                                    </Form.Item>
                                </Form>
                            </>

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




