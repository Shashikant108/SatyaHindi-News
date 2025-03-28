
// import { useEffect, useState } from "react";
// import { Table, Button, Input, Dropdown, Menu, Switch, Drawer, Select, Form, Popconfirm, Spin, message } from "antd";
// import { SearchOutlined, PlusOutlined, EditOutlined, DeleteOutlined, EllipsisOutlined, LoadingOutlined } from "@ant-design/icons";
// import type { ColumnsType } from "antd/es/table";
// import ReactQuill from "react-quill";
// import { IoIosClose } from "react-icons/io";
// import { useQueryState } from "nuqs";
// import { createQueryString, usePermissions } from "../../../utils/helpers";
// import featuredFetch from "../../../utils/featured-fetch";
// import { ApiResult } from "../../../utils/api-common";
// import Permissiondenied from "../../notFound/Permissiondenied";
// import { MdOutlineCategory } from "react-icons/md";
// interface Category {
//   ID: number;
//   EnglishName: string;
//   HindiName: string;
//   parent: string | null;
//   parentLng: string | null;
//   lastModifiedOn: string;
//   newsItems: number;
//   status: Number;
//   image: string;
//   description: string;
//   viewType: string;
// }


// export default function ViewCategory() {

//   const [search, setSearch] = useQueryState("search", { history: "push", defaultValue: "" });
//   const [page, setPage] = useQueryState("page", { history: "push", defaultValue: 1, parse: Number });
//   const [pageSize, setPageSize] = useQueryState("pageSize", { history: "push", defaultValue: 50, parse: Number });

//   const [data, setData] = useState<Category[]>([]);

//   const [loading, setLoading] = useState<boolean>(false);
//   const redLoaderIcon = <LoadingOutlined style={{ fontSize: 24, color: "red" }} spin />;

//   const [totalRecords, setTotalRecords] = useState<number>(0);
//   const [imageUrl, setImageUrl] = useState<string | null>(null);
//   // const [preview, setPreview] = useState<string | null>(null);
//   const [isDrawerOpen, setIsDrawerOpen] = useState(false);
//   const [editingCategory, setEditingCategory] = useState<Category | null>(null);
//   const [drawerTitle, setDrawerTitle] = useState<string>("");
//   const [parentCategories, setParentCategories] = useState<{ parentID: number; parentName: string; }[]>([]);



//   const [form] = Form.useForm(); // Ant Design form hook
//   const { checkPermission } = usePermissions();

//   const [query, setQuery] = useState("");
//   const handleSearch = () => {
//     setSearch(query);
//   };

//   const handleClear = () => {
//     setQuery("");
//     setSearch("");
//   };
//   const handleDrawerClose = () => {
//     setIsDrawerOpen(false);
//     setTimeout(() => {
//       setEditingCategory(null);
//       setDrawerTitle("");
//       form.resetFields();
//       setImageUrl("");
//     }, 300); // Small delay to prevent UI flicker
//   };




//   const fetchCategories = async () => {
//     try {
//       setLoading(true);
//       setData([]);

//       const query = createQueryString({
//         page,
//         recPerPage: pageSize,
//         q: search,
//         // orderBy: "asc",
//       });

//       const response = await featuredFetch<ApiResult<any>>({
//         input: `category/list?${query}`,
//         init: {
//           method: "GET",
//           headers: {
//             source: "web-admin",
//             "Content-Type": "application/json",
//             Authorization: `Bearer ${localStorage.getItem("CMS_TOKEN")}`,
//           },
//         },
//       });

//       if (response && response.status === 1 && response.payload) {
//         const fetchedData: Category[] = response.payload.data.map((category: any) => ({

//           ID: category.ID,
//           EnglishName: category.name,
//           HindiName: category.nameLng,
//           parent: category.parent,
//           parentLng: category.parentLng,
//           lastModifiedOn: category.lastModifiedOn,
//           newsItems: category.newsItems,
//           status: category.status,
//           image: category.media?.thumbnail,
//           description: category.description || "No Description",
//           viewType: category.viewType || "",
//         }));


//         setData(fetchedData);
//         setTotalRecords(response.payload.paginationInfo?.total || 0);

//       } else {
//         message.error(response?.message)
//       }
//     } catch (error: any) {
//       message.error(error)
//     } finally {
//       setLoading(false);
//     }

//   };

//   const fetchParentCategory = async () => {
//     try {
//       setLoading(true);
//       const response = await featuredFetch<ApiResult<any>>({
//         input: `category/list/basic`,
//         init: {
//           method: "GET",
//           headers: {
//             source: "web-admin",
//             "Content-Type": "application/json",
//             Authorization: `Bearer ${localStorage.getItem("CMS_TOKEN")}`,
//           },
//         },
//       });

//       if (response && response.status === 1 && response.payload) {
//         const fetchedParentData = response.payload.map((category: any) => ({
//           parentID: category.ID,
//           parentName: category.name,
//         }));

//         setParentCategories(fetchedParentData)
//       } else {
//         // console.error("Failed to fetch parentcategories.");
//       }
//     } catch (error) {
//       // console.error("Error fetching parentcategories:", error);
//     } finally {
//       setLoading(false);
//     }
//   };

//   const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
//     const selectedFile = e.target.files?.[0] || null;

//     if (selectedFile) {
//       setImageUrl(URL.createObjectURL(selectedFile)); // Generate preview for UI

//       try {
//         await uploadImage(selectedFile);

//         e.target.value = "";
//       } catch (error: any) {
//         message.error(error);
//       }
//     }
//   };
//   const handleRemove = () => {
//     setImageUrl(null)
//   };




//   const uploadImage = async (file: File) => {
//     try {
//         const token = localStorage.getItem("CMS_TOKEN");
//         const formData = new FormData();
//         formData.append("file", file);

//         const response = await featuredFetch<ApiResult<any>>({
//             input: `media/upload/image`, // API URL
//             init: {
//                 method: "POST",
//                 headers: {
//                     Authorization: `Bearer ${token}`,  // ✅ Content-Type header HATA diya
//                     source: "web-admin",
//                 },
//                 body: formData,  // ✅ FormData pass kiya
//             },
//         });

//         if (response && response.status === 1) {
//             setImageUrl(response.payload.filePath);
//         } else {
//             message.error(response?.message || "File upload failed.");
//         }
//     } catch (error: any) {
//         message.error("Error uploading file: " + error.message);
//     }
// };


//   const PinnedToggleStatus = async (categoryId: number, currentStatus: number) => {
//     try {
//       // Optimistically update UI
//       setData((prev) =>
//         prev.map((user) =>
//           user.ID === categoryId ? { ...user, userStatus: currentStatus === 1 ? 0 : 1 } : user
//         )
//       );

//       const response = await featuredFetch<ApiResult<{ message: string }>>({
//         input: `category/${categoryId}/update/status`,
//         init: {
//           method: 'PUT',
//           headers: {
//             source: 'web-admin',
//             'Content-Type': 'application/json',
//             Authorization: `Bearer ${localStorage.getItem('CMS_TOKEN')}`,
//           },
//           body: JSON.stringify({
//             status: currentStatus === 1 ? 0 : 1,
//           }),
//         },
//       });

//       if (response?.status === 1) {
//         message.success('Category status updated successfully.');
//       } else {
//         message.error(response?.payload?.message || 'Failed to update category status.');
//         // Revert local state on failure
//         setData((prev) =>
//           prev.map((user) =>
//             user.ID === categoryId ? { ...user, userStatus: currentStatus } : user
//           )
//         );
//       }
//     } catch (error: any) {
//       message.error(error);

//       // Revert local state on error
//       setData((prev) =>
//         prev.map((user) =>
//           user.ID === categoryId ? { ...user, userStatus: currentStatus } : user
//         )
//       );
//     }
//     fetchCategories()
//   };


//   const handleEdit = async (category: Category) => {
//     setIsDrawerOpen(true);
//     try {
//       const response = await featuredFetch<ApiResult<any>>({
//         input: `category/${category.ID}/details`,
//         init: {
//           method: "GET",
//           headers: {
//             source: "web-admin",
//             "Content-Type": "application/json",
//             Authorization: `Bearer ${localStorage.getItem("CMS_TOKEN")}`,
//           },
//         },
//       });


//       if (response?.status === 1 && response?.payload) {
//         const categoryData = response.payload;
//         setEditingCategory(categoryData.ID);

//         form.setFieldsValue({
//           nameHindi: categoryData.nameLng || "",
//           nameEnglish: categoryData.name || "",
//           parentCategory: categoryData.parentId || null,
//           description: categoryData.description || "",
//           viewType: categoryData.viewType || "",
//           imageURL: categoryData.media.thumbnail || null,
//           status: categoryData.status

//         });


//         if (categoryData.media?.thumbnail) {
//           setImageUrl(categoryData.media.thumbnail);
//         }
//       } else {
//         form.setFieldsValue({
//           nameHindi: "",
//           nameEnglish: "",
//           parentCategory: null,
//           description: "",
//           imageURL: null,
//           status: 1
//         });
//       }
//     } catch (error: any) {
//       error
//         ?.split(",")
//         .map((e: string) => e.trim())
//         .forEach((err: string) => message.error(err));
//     }
//   };


//   const handleAddNewCategory = () => {
//     setEditingCategory(null);  // Reset editing category
//     setDrawerTitle("Add New Category");
//     setImageUrl(""); // Clear image preview
//     form.resetFields(); // Reset Ant Design form fields

//     setIsDrawerOpen(true); // Open drawer
//   };

//   const handleSave = async () => {
//     try {
//       const values = await form.validateFields();
//       let requestData: {
//         name: any;
//         nameLng: any;
//         parent: any;
//         imageURL: any;
//         description: any;
//         viewType: any;
//         status?: number;
//       } = {
//         name: values.nameEnglish,
//         nameLng: values.nameHindi,
//         parent: values.parentCategory || null,
//         imageURL: imageUrl ?? null,
//         description: values.description || "",
//         viewType: values.viewType || "",
//       };

//       if (editingCategory) {
//         requestData.status = values.status || 1; // केवल Edit के समय ही status जोड़ें
//       }

//       let apiUrl = "category/add";
//       let methodType: "POST" | "PUT" = "POST";


//       if (editingCategory) {
//         apiUrl = `category/${editingCategory}/update/details`;
//         methodType = "PUT";
//       }

//       const response = await featuredFetch<ApiResult<any>>({
//         input: apiUrl,
//         init: {
//           method: methodType,
//           headers: {
//             "Content-Type": "application/json",
//             source: "web-admin",
//           },
//           body: JSON.stringify(requestData),
//         },
//       });

//       if (response?.status === 1) {
//         message.success(response.message || `Category ${editingCategory ? "updated" : "added"} successfully!`,);

//         if (editingCategory) {
//           setData((prevCategories) =>
//             prevCategories.map((cat) =>
//               cat.ID === editingCategory.ID ? { ...cat, ...requestData } : cat
//             )
//           );
//         }

//         fetchCategories();
//         handleDrawerClose();
//         form.resetFields();
//         setImageUrl("");
//         setEditingCategory(null);
//       } else {
//         message.error(
//           response?.message || `Failed to ${editingCategory ? "update" : "add"} category`,);
//       }
//     } catch (error: any) {
//       error
//         .map((e: string) => e.trim())
//         .forEach((err: string) => message.error(err));
//     }

//   };
//   const handleDelete = async (categoryId: any) => {

//     try {
//       const token = localStorage.getItem("CMS_TOKEN");

//       const response = await featuredFetch<ApiResult<any>>({
//         input: `category/${categoryId.ID}/delete`, // API URL
//         init: {
//           method: "DELETE",
//           headers: {
//             "Content-Type": "application/json",
//             Authorization: `Bearer ${token}`,
//             source: "web-admin",
//           },
//         },
//       });

//       if (response && response.status === 1) {
//         setData((prevData) => prevData.filter((item) => item.ID !== categoryId.ID));
//         message.success("Category deleted successfully.");
//       } else {
//         message.error("Failed to delete category.");
//       }
//     } catch (error:any) {
//       message.error(error);
//     }
//     fetchCategories();
//   }
//   useEffect(() => {
//     setLoading(true);
//     fetchCategories();

//   }, [page, pageSize, search]);


//   useEffect(() => {
//     fetchParentCategory()
//   }, [isDrawerOpen]);


//   const columns: ColumnsType<Category> = [
//     {
//       title: "S. No",
//       dataIndex: "ID",
//       key: "ID",
//       width: "7%",
//       render: (_: any, __: Category, index: number) => {
//         return (page - 1) * pageSize + index + 1; // Adjust serial number based on current page and page size
//       },
//     }, 
//     {
//       title: "Name",
//       dataIndex: "name",
//       key: "name",
//       width: "20%",
//       render: (_, record) => (
//         <div>
//           <div className=" font-semibold text-gray-600">{record.HindiName}</div>
//           <div className="  text-gray-600">{record.EnglishName}</div>
//         </div>
//       ),
//     },
//     {
//       title: "Parent", dataIndex: "parent", key: "parent", width: "15%",
//       render: (_, record) => (
//         <div>
//           <div className=" font-semibold text-gray-600">{record.parentLng}</div>
//           <div className="  text-gray-600">{record.parent}</div>
//         </div>
//       ),
//     },

//     { title: "Last Modified On", dataIndex: "lastModifiedOn", key: "lastModifiedOn", width: "20%", align: "center" },
//     { title: "News Items", dataIndex: "newsItems", key: "newsItems", width: 100, align: "center", render: (newsItems) => <span>{newsItems} </span> },


//     {
//       title: <span className='font-semibold text-grey-500'>Status</span>,
//       dataIndex: "status",
//       key: "status",
//       width: 100,
//       render: (value: number, record) => (
//         <Popconfirm
//           title={`Are you sure you want to ${value === 1 ? 'deactivate' : 'activate'} this category?`}
//           okText="Yes"
//           cancelText="No"
//           onConfirm={() => PinnedToggleStatus(record.ID, value)}
//           okButtonProps={{ danger: true }}

//         >
//           <Switch checked={value === 1} />
//         </Popconfirm>
//       ),
//     },

//     {
//       title: "Action",
//       key: "action",
//       width: 80,
//       render: (_, record) => {


//         const canEdit = checkPermission("categories", "aEdit");
//         const canDelete = checkPermission("categories", "aDelete");


//         const menu = (


//           <Menu>

//             {canEdit && (
//               <>
//                 <Menu.Item key="edit" icon={<EditOutlined />} onClick={() => handleEdit(record)}>
//                   Edit
//                 </Menu.Item>

//               </>
//             )}
//             {canDelete && (

//               <Popconfirm
//                 title="Are you sure you want to delete this category?"
//                 onConfirm={() => handleDelete(record)} // Corrected parameter
//                 okText="Yes"
//                 cancelText="No"
//                 okButtonProps={{ danger: true }}
//               >
//                 <button className=" w-full flex gap-2 text-[#dc2626]  hover:border-[#dc2626] hover:border pl-3 p-1 rounded-[4px] mt-1" >
//                   <DeleteOutlined />   Delete
//                 </button>
//               </Popconfirm>
//             )}

//           </Menu>
//         );

//         return (
//           <Dropdown overlay={menu} trigger={["click"]} placement="bottomRight">
//             <Button type="text" className="bg-gray-200 " icon={<EllipsisOutlined rotate={90} />} />
//           </Dropdown>
//         );
//       },
//     },
//   ];


//   return (
//     <>
//       {checkPermission("categories", "aView") ? (
//         <div className="bg-gray-100">
//           <h1 className="text-lg font-bold mb-4 flex items-center gap-2"><MdOutlineCategory/>Categories</h1>
//           <div className="bg-white p-5 rounded-md shadow-md">
//             <div className="flex justify-between items-center mb-4">

//               <Input
//                 placeholder="Search here"
//                 className="w-full lg:w-1/4 rounded-md"
//                 prefix={<SearchOutlined />}
//                 value={query}
//                 onChange={(e) => setQuery(e.target.value.toLowerCase())}
//                 onPressEnter={handleSearch}
//                 onClear={handleClear}
//                 allowClear
//               />

//               {checkPermission("categories", "aAdd") && (

//                 <button
//                   className="btn"
//                   onClick={() => handleAddNewCategory()}
//                 >
//                   <PlusOutlined />
//                   Add
//                 </button>
//               )}
//             </div>

//             <Table
//               className="border rounded-md"
//               columns={columns}
//               dataSource={data}
//               loading={{
//                 spinning: loading,
//                 indicator: <Spin indicator={redLoaderIcon} />,
//               }}

//               rowKey="ID" // ✅ Yahan `ID` specify karein taaki unique key ka issue solve ho


//               pagination={{
//                 current: page,
//                 pageSize: pageSize,
//                 total: totalRecords,
//                 showSizeChanger: true,
//                 pageSizeOptions: ["10", "20", "50", "100"],
//                 showTotal: (total, range) => `Showing ${range[0]}-${range[1]} of ${total} records`,  // ✅ Add this line

//                 onChange: (newPage, newSize) => {
//                   setData([]); // ✅ Pehle data clear kar do taaki extra rows flash na ho

//                   setPage(newPage);
//                   setPageSize(newSize);

//                 },
//               }}
//               rowClassName={(_, index) => (index % 2 !== 0 ? "bg-gray-100" : "bg-white")}

//               bordered={false}
//             />
//           </div>

//           {/* Drawer */}
//           <Drawer
//             placement="right"
//             width="50%"
//             onClose={handleDrawerClose}
//             open={isDrawerOpen}
//             maskClosable={false}    // outside click drawer close off
//           >
//             <div>
//               {/* Drawer Title and Tabs */}
//               {drawerTitle === "Add New Category" ? (
//                 <div
//                   onClick={() => setDrawerTitle("Add New Category")}
//                   className="py-2 rounded-md mb-8 text-red-600 font-semibold"
//                 >
//                   Add New Category
//                 </div>
//               ) : (
//                 <div className="flex items-center gap-5 mb-8 font-semibold text-gray-500">
//                   <div
//                     className={`py-2 rounded-md text-red-600 }`}
//                   >
//                     Edit Category
//                   </div>


//                 </div>
//               )}

//               {/* Conditional Rendering Based on Active Section */}
//               <>
//                 <Form
//                   form={form}
//                   layout="vertical"
//                 >
//                   <div className="flex gap-4">
//                     {/* Name (Hindi) */}
//                     <Form.Item
//                       label="Name (In Hindi)"
//                       name="nameHindi"
//                       rules={[{ required: true, message: "Please enter category name in Hindi" }]}
//                       className="w-1/2"
//                     >
//                       <Input placeholder="Enter here" />
//                     </Form.Item>

//                     {/* Name (English) */}
//                     <Form.Item
//                       label="Name (In English)"
//                       name="nameEnglish"
//                       rules={[{ required: true, message: "Please enter category name in English" }]}
//                       className="w-1/2"
//                     >
//                       <Input placeholder="Enter here" />
//                     </Form.Item>
//                   </div>

//                   <div className="flex justify-between gap-4">

//                     <Form.Item
//                       label="Parent Category"
//                       name="parentCategory"
//                       className="w-1/2"
//                     >
//                       <Select placeholder="Select Parent Category"
//                         allowClear
//                         showSearch
//                         optionFilterProp="children"
//                         filterOption={(input: string, option: any) =>
//                           option?.children?.toString().toLowerCase().includes(input.toLowerCase())
//                         }>
//                         {parentCategories.map((category) => (
//                           <Select.Option key={category.parentID} value={category.parentID}>
//                             {category.parentName}
//                           </Select.Option>
//                         ))}
//                       </Select>
//                     </Form.Item>


//                     <Form.Item label="View Type" name="viewType" className="w-1/2">
//                       <Select placeholder="Select View Type" allowClear>
//                         <Select.Option value="list-view">List View</Select.Option>
//                         <Select.Option value="grid-view">Grid View</Select.Option>
//                       </Select>
//                     </Form.Item>

//                     {/* Upload Category Image */}

//                   </div>
//                   <Form.Item className="h-32 w-1/2 border-dashed border flex items-center justify-center flex-col gap-3 p-4">
//                     {/* Hidden File Input */}
//                     <input
//                       type="file"
//                       id="category-image"
//                       accept="image/*"
//                       style={{ display: "none" }}
//                       onChange={handleFileChange}
//                       className="relative"
//                     />


//                     {imageUrl ? (
//                       <div >
//                         <img

//                           src={imageUrl}
//                           alt="Preview"
//                           className="h-28 w-full object-cover rounded-md shadow-md"
//                         />

//                         <button onClick={handleRemove} className='absolute -top-4 -right-6  text-red-500  rounded-full p-1' >
//                           <IoIosClose size={25} />
//                         </button>
//                       </div>
//                     ) : (
//                       // Upload Prompt
//                       <label
//                         htmlFor="category-image"
//                         className="cursor-pointer flex flex-col justify-center items-center gap-y-3 text-gray-500 hover:text-red-700"
//                       >
//                         <PlusOutlined />
//                         <span>Add Image</span>
//                       </label>
//                     )}
//                   </Form.Item>


//                   {/* Category Description */}
//                   <Form.Item label="Description" className="w-full h-[200px]"
//                     name="description">
//                     <ReactQuill theme="snow" className="h-[130px] w-full"
//                       placeholder="Enter description..." />
//                   </Form.Item>

//                   {/* Submit Button */}
//                   <Form.Item>
//                     <button className="btn" type="button" onClick={handleSave}>
//                       Save
//                     </button>
//                   </Form.Item>
//                 </Form>
//               </>

//             </div>
//           </Drawer>
//         </div>
//       ) : (
//         <div className="h-full flex justify-center items-center">
//           <Permissiondenied />
//         </div>
//       )}
//     </>
//   );
// }




import { useEffect, useRef, useState } from "react";
import { Table, Button, Input, Dropdown, Menu, Switch, Drawer, Select, Form, Popconfirm, Spin, message, Pagination } from "antd";
import { SearchOutlined, PlusOutlined, EditOutlined, DeleteOutlined, EllipsisOutlined, LoadingOutlined, InboxOutlined } from "@ant-design/icons";
import type { ColumnsType } from "antd/es/table";
import ReactQuill from "react-quill";
import { IoIosClose } from "react-icons/io";
import { useQueryState } from "nuqs";
import { createQueryString, usePermissions } from "../../../utils/helpers";
import featuredFetch from "../../../utils/featured-fetch";
import { ApiResult } from "../../../utils/api-common";
import Permissiondenied from "../../notFound/Permissiondenied";
import { MdOutlineCategory } from "react-icons/md";
interface Category {
  ID: number;
  EnglishName: string;
  HindiName: string;
  parent: string | null;
  parentLng: string | null;
  lastModifiedOn: string;
  newsItems: number;
  status: Number;
  image: string;
  description: string;
  viewType: string;
}




export default function ViewCategory() {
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
  const [parentCategories, setParentCategories] = useState<{ parentID: number; parentName: string; }[]>([]);

  const [open, setOpen] = useState(false);
  const [isUploading, setIsUploading] = useState(false); // ✅ Upload state
  const [imageList, setImageList] = useState<string[]>([]);
  const [totalImages, setTotalImages] = useState(0); // Total 
  const [imgPerPage, setImgPerPage] = useState(51);
  const [imagequery, setImageQuery] = useState("");
  const [imageSearch, setImageSearch] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const recPerPage = 16; // Fixed images per page
  const whiteLoaderIcon = <LoadingOutlined style={{ fontSize: 24, color: "white" }} spin />;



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


  const handleImageSearch = () => {
    setImageSearch(imagequery);
  };
  const handleImageClear = () => {
    setImageQuery("");
    setImageSearch("");
  };


  const fetchImages = async (page = 1) => {
    try {
      setImageList([])
      setTotalImages(0)
      setLoading(true);

      const query = createQueryString({
        page,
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
      setLoading(false);
    }
  };


  useEffect(() => {
    if (open) {
      fetchImages(currentPage);
    }

  }, [open, currentPage, imageSearch]);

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
          parent: category.parent,
          parentLng: category.parentLng,
          lastModifiedOn: category.lastModifiedOn,
          newsItems: category.newsItems,
          status: category.status,
          image: category.media?.thumbnail,
          description: category.description || "No Description",
          viewType: category.viewType || "",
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

  const fetchParentCategory = async () => {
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
          parentID: category.ID,
          parentName: category.name,
        }));

        setParentCategories(fetchedParentData)
      } else {
        // console.error("Failed to fetch parentcategories.");
      }
    } catch (error) {
      // console.error("Error fetching parentcategories:", error);
    } finally {
      setLoading(false);
    }
  };




  const handleRemove = () => {
    setImageUrl(null)
  };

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

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files && files.length > 0) {
      handleFiles(files);

      e.target.value = "";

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



      setImageUrl(objectUrl); // ✅ Show temporary preview before upload
      setIsUploading(true);

      try {
        await uploadImage(selectedFile); // ✅ Upload image
        message.success("Image uploaded successfully!");
        fetchImages()
      } catch (error: any) {
        message.error(error.message || "Image upload failed.");
      } finally {
        setIsUploading(false); // ✅ Hide "Uploading..." message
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

      if (response && response.status === 1) {

        setImageUrl(response.payload.filePath);


      } else {
        throw new Error(response?.message || "File upload failed.");
      }
    } catch (error: any) {
      throw new Error(error.message || "Error while uploading.");
    }
  };







  const PinnedToggleStatus = async (categoryId: number, currentStatus: number) => {
    try {
      // Optimistically update UI
      setData((prev) =>
        prev.map((user) =>
          user.ID === categoryId ? { ...user, userStatus: currentStatus === 1 ? 0 : 1 } : user
        )
      );

      const response = await featuredFetch<ApiResult<{ message: string }>>({
        input: `category/${categoryId}/update/status`,
        init: {
          method: 'PUT',
          headers: {
            source: 'web-admin',
            'Content-Type': 'application/json',
            Authorization: `Bearer ${localStorage.getItem('CMS_TOKEN')}`,
          },
          body: JSON.stringify({
            status: currentStatus === 1 ? 0 : 1,
          }),
        },
      });

      if (response?.status === 1) {
        message.success('Category status updated successfully.');
      } else {
        message.error(response?.payload?.message || 'Failed to update category status.');
        // Revert local state on failure
        setData((prev) =>
          prev.map((user) =>
            user.ID === categoryId ? { ...user, userStatus: currentStatus } : user
          )
        );
      }
    } catch (error: any) {
      message.error(error);

      // Revert local state on error
      setData((prev) =>
        prev.map((user) =>
          user.ID === categoryId ? { ...user, userStatus: currentStatus } : user
        )
      );
    }
    fetchCategories()
  };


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
    } catch (error: any) {
      message.error(error);
    }
    fetchCategories();
  }
  useEffect(() => {
    if (search) {
      setQuery(search || ""); // ✅ Sync input field with URL when search changes
    }
    setLoading(true);
    fetchCategories();

  }, [page, pageSize, search]);


  useEffect(() => {
    fetchParentCategory()
  }, [isDrawerOpen]);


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
    {
      title: "Parent", dataIndex: "parent", key: "parent", width: "15%",
      render: (_, record) => (
        <div>
          <div className=" font-semibold text-gray-600">{record.parentLng}</div>
          <div className="  text-gray-600">{record.parent}</div>
        </div>
      ),
    },

    { title: "Last Modified On", dataIndex: "lastModifiedOn", key: "lastModifiedOn", width: "20%", align: "center" },
    { title: "News Items", dataIndex: "newsItems", key: "newsItems", width: 100, align: "center", render: (newsItems) => <span>{newsItems} </span> },


    {
      title: <span className='font-semibold text-grey-500'>Status</span>,
      dataIndex: "status",
      key: "status",
      width: 100,
      render: (value: number, record) => (
        <Popconfirm
          title={`Are you sure you want to ${value === 1 ? 'deactivate' : 'activate'} this category?`}
          okText="Yes"
          cancelText="No"
          onConfirm={() => PinnedToggleStatus(record.ID, value)}
          okButtonProps={{ danger: true }}

        >
          <Switch checked={value === 1} />
        </Popconfirm>
      ),
    },

    {
      title: "Action",
      key: "action",
      width: 80,
      render: (_, record) => {


        const canEdit = checkPermission("categories", "aEdit");
        const canDelete = checkPermission("categories", "aDelete");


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
      {checkPermission("categories", "aView") ? (
        <div className="bg-gray-100">
          <h1 className="text-lg font-bold mb-4 flex items-center gap-2"><MdOutlineCategory />Categories</h1>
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

              {checkPermission("categories", "aAdd") && (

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
                      label="Name (In English)"
                      name="nameEnglish"
                      rules={[{ required: true, message: "Please enter category name in English" }]}
                      className="w-1/2"
                    >
                      <Input placeholder="Enter here" />
                    </Form.Item>
                  </div>

                  <div className="flex justify-between gap-4">

                    <Form.Item
                      label="Parent Category"
                      name="parentCategory"
                      className="w-1/2"
                    >
                      <Select placeholder="Select Parent Category"
                        allowClear
                        showSearch
                        optionFilterProp="children"
                        filterOption={(input: string, option: any) =>
                          option?.children?.toString().toLowerCase().includes(input.toLowerCase())
                        }>
                        {parentCategories.map((category) => (
                          <Select.Option key={category.parentID} value={category.parentID}>
                            {category.parentName}
                          </Select.Option>
                        ))}
                      </Select>
                    </Form.Item>


                    <Form.Item label="View Type" name="viewType" className="w-1/2">
                      <Select placeholder="Select View Type" allowClear>
                        <Select.Option value="list-view">List View</Select.Option>
                        <Select.Option value="grid-view">Grid View</Select.Option>
                      </Select>
                    </Form.Item>

                  </div>
                  <Form.Item
                    className="h-32 w-full aspect-[16/9] border-dashed border flex items-center justify-center"
                  >
                    <label
                      className="cursor-pointer flex flex-col justify-center items-center gap-y-3 text-gray-500 hover:text-red-700"
                      onClick={() => setOpen(true)} // ✅ Click karne par Drawer ya File Upload khul jayega
                    >
                      {
                        imageUrl ? (

                          <div className="  relative"  >
                            <img
                              src={imageUrl}
                              alt="Preview"
                              className=" h-32  object-fill rounded-md shadow-md"
                            />
                          </div>

                        )

                          : (
                            <>
                              <PlusOutlined />
                              Add Lead


                            </>
                          )}
                    </label>


                    {imageUrl &&
                      <div onClick={handleRemove} className='absolute -right-6 -top-5 border cursor-pointer  border-red-600   text-red-500  rounded-full ' >
                        <IoIosClose size={25} />
                      </div>
                    }


                  </Form.Item>



                  {/* Category Description */}
                  <Form.Item label="Description" className="w-full h-[200px]"
                    name="description">
                    <ReactQuill theme="snow" className="h-[130px] w-full"
                      placeholder="Enter description..." />
                  </Form.Item>

                  {/* Submit Button */}
                  <Form.Item>
                    <button className="btn" type="button" onClick={handleSave}>
                      Save
                    </button>
                  </Form.Item>
                </Form>
              </>

            </div>



            <Drawer width="50%" placement="right" onClose={() => setOpen(false)} open={open} maskClosable={false}>

              <div
                className={`p-6 border-2 rounded-md  border-gray-300 bg-gray-50 hover:border-red-500  border-dashed transition duration-200`}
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
                    {isUploading ? "Uploading..." : "Upload Image"}
                  </label>
                  <input id="fileInput" ref={fileInputRef}
                    type="file" accept="image/*" className="hidden" onChange={handleFileChange} />
                </div>
              </div>


              <div className='mt-20'>


                <Input
                  placeholder="Search here"
                  className="w-1/3  rounded-md"
                  prefix={<SearchOutlined />}
                  value={imagequery}
                  onChange={(e) => setImageQuery(e.target.value.toLowerCase())}
                  onPressEnter={handleImageSearch}
                  onClear={handleImageClear}
                  allowClear
                />


                <div className="mt-5 grid grid-cols-3 gap-3 auto-rows-[120px]  lg:auto-rows-[140px]">

                  {imageList.length > 0 ? (
                    imageList.map((image: any, index: number) => (
                      <div
                        key={index}
                        className={`relative border border-gray-300 rounded-md overflow-hidden shadow-sm cursor-pointer `}

                        onClick={() => {
                          setImageUrl(image.filePath)
                          setOpen(false); // ✅ Close the Drawer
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

          </Drawer >


          {/* image upload drawer */}


        </div >
      ) : (
        <div className="h-full flex justify-center items-center">
          <Permissiondenied />
        </div>
      )
      }
    </>
  );
}






