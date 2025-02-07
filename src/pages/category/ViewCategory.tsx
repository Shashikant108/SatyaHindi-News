// import  { useState } from "react";
// import { Table, Button, Input, Dropdown, Menu, Switch, Drawer, Select } from "antd";
// import { SearchOutlined, PlusOutlined, EditOutlined, DeleteOutlined, EllipsisOutlined } from "@ant-design/icons";
// import type { ColumnsType } from "antd/es/table";
// import ReactQuill from "react-quill";
// import { SiNginxproxymanager } from "react-icons/si";

// interface Category {
//   key: string;
//   name: string;
//   parent: string;
//   lastModifiedOn: string;
//   newsItem: string;
//   status: string;

// }

// export default function ViewCategory() {
//   const [searchTerm, setSearchTerm] = useState<string>("");
//   const [data, setData] = useState<Category[]>([
//     {
//       key: "1",
//       name: "Health",
//       parent: "Lifestyle",
//       lastModifiedOn: "2025-01-10",
//       newsItem: "20",
//       status: "Active",
//     },
//     {
//       key: "2",
//       name: "Politics",
//       parent: "Current Affairs",
//       lastModifiedOn: "2025-01-15",
//       newsItem: "35",
//       status: "Inactive",
//     },
//   ]);

//   const [isDrawerOpen, setIsDrawerOpen] = useState(false);
//   const [editingCategory,  setEditingCategory] = useState<Category | null>(null);
//   const [drawerTitle, setDrawerTitle] = useState<string>("");

//   console.log("editingCategory", editingCategory);
//   // State for input fields
//   const [nameHindi, setNameHindi] = useState("");
//   const [nameEnglish, setNameEnglish] = useState("");
//   const [parentCategory, setParentCategory] = useState("");

//   const handleEdit = (category: Category) => {
//     setEditingCategory(category);
//     setDrawerTitle("Edit Category");
//     setNameHindi(category.name);
//     setNameEnglish(category.name);
//     setParentCategory(category.parent);
//     setIsDrawerOpen(true);
//   };

//   const handleSEO = (category: Category) => {
//     setEditingCategory(category);
//     setDrawerTitle("Manage SEO");
//     setNameHindi(category.name);
//     setNameEnglish(category.name);
//     setParentCategory(category.parent);
//     setIsDrawerOpen(true);
//   };

//   const handleAddNewCategory = () => {
//     setEditingCategory(null);
//     setDrawerTitle("Add New Category");
//     setNameHindi("");
//     setNameEnglish("");
//     setParentCategory("");
//     setIsDrawerOpen(true);
//   };

//   const handleDrawerClose = () => {
//     setIsDrawerOpen(false);
//     setEditingCategory(null);
//     setDrawerTitle("");
//   };

//   const handleSave = () => {
//     console.log({
//       nameHindi,
//       nameEnglish,
//       parentCategory,
//     });
//     setIsDrawerOpen(false);
//   };

//   const handleStatusChange = (key: string) => {
//     setData(data.map(item =>
//       item.key === key
//         ? { ...item, status: item.status === "Active" ? "Inactive" : "Active" }
//         : item
//     ));
//   };

//   const columns: ColumnsType<Category> = [
//     {
//       title: "#",
//       dataIndex: "key",
//       key: "key",
//       width: 50,
//     },
//     {
//       title: "Name",
//       dataIndex: "name",
//       key: "name",
//       width: 200,
//     },
//     {
//       title: "Parent",
//       dataIndex: "parent",
//       key: "parent",
//       width: 200,
//     },
//     {
//       title: "Last Modified On",
//       dataIndex: "lastModifiedOn",
//       key: "lastModifiedOn",
//       width: 150,
//     },
//     {
//       title: "News Item",
//       dataIndex: "newsItem",
//       key: "newsItem",
//       width: 100,
//       render: (newsItem) => <span>{newsItem} Items</span>,
//     },
//     {
//       title: "Status",
//       dataIndex: "status",
//       key: "status",
//       width: 100,
//       render: (status, record) => (
//         <div className="flex items-center gap-2">
//           <Switch
//             checked={status === "Active"}
//             onChange={() => handleStatusChange(record.key)}
//           />
//         </div>
//       ),
//     },
// {
//   title: "Action",
//   key: "action",
//   width: 100,
//   render: (_, record) => {
//     const menu = (
//       <Menu>
//         <Menu.Item key="edit" icon={<EditOutlined />} onClick={() => handleEdit(record)}>
//           Edit
//         </Menu.Item>
//         <Menu.Item key="seo" icon={<SiNginxproxymanager />} onClick={() => handleSEO(record)}>
//           Manage SEO
//         </Menu.Item>
//         <Menu.Item
//           key="delete"
//           icon={<DeleteOutlined />}
//           danger
//           onClick={() => setData(data.filter((item) => item.key !== record.key))}
//         >
//           Delete
//         </Menu.Item>
//       </Menu>
//     );

//     return (
//       <Dropdown overlay={menu} trigger={["click"]} placement="bottomRight">
//         <Button type="text" className="bg-gray-200 " icon={<EllipsisOutlined rotate={90} />} />
//       </Dropdown>
//     );
//   },
// },
//   ];

//   return (
//     <div className="bg-gray-100">
//       <h1 className="text-lg font-bold mb-4">Categories</h1>
//       <div className="bg-white p-5 rounded-md shadow-md">
//         {/* Search and Add Button */}
//         <div className="flex justify-between items-center mb-4">
//           <Input
//             placeholder="Search here"
//             className="w-full lg:w-1/4 rounded-md"
//             prefix={<SearchOutlined />}
//             onChange={(e) => setSearchTerm(e.target.value.toLowerCase())}
//           />
//           <button
//             className="btn"
//             onClick={() => handleAddNewCategory()}
//           >
//             <PlusOutlined /> 
//             Add 
//           </button>
//         </div>

//         {/* Table */}
//         <Table
//           className="border rounded-md"
//           columns={columns}
//           dataSource={data.filter((item) => item.name.toLowerCase().includes(searchTerm))}
//           pagination={{ pageSize: 1 }}
//           bordered={false}

//         />
//       </div>

//       {/* Drawer */}
//       <Drawer
//         placement="right"
//         width="83%"
//         onClose={handleDrawerClose}
//         visible={isDrawerOpen}
//         maskClosable={false}    // outside click drawer close off
//       >
//         <div>
//           {/* Drawer Title and Tabs */}
//           {drawerTitle === "Add New Category" ? (
//             <button
//               onClick={() => setDrawerTitle("Add New Category")}
//               className="py-2 rounded-md mb-8 text-red-600 font-semibold"
//             >
//               Add New Category
//             </button>
//           ) : (
//             <div className="flex items-center gap-5 mb-8 font-semibold text-gray-500">
//               <button
//                 onClick={() => setDrawerTitle("Edit Category")}
//                 className={`py-2 rounded-md ${drawerTitle === "Edit Category" ? "text-red-600" : ""}`}
//               >
//                 Edit Category
//               </button>

//               <button
//                 onClick={() => setDrawerTitle("Manage SEO")}
//                 className={`py-2 rounded-md ${drawerTitle === "Manage SEO" ? "text-red-600" : ""}`}
//               >
//                 Manage SEO
//               </button>
//             </div>
//           )}

//           {/* Conditional Rendering Based on Active Section */}
//           {drawerTitle === "Edit Category" || drawerTitle === "Manage SEO" || drawerTitle === "Add New Category" ? (
//             <>
//               <div className="flex w-full items-center gap-4">
//                 <div className="w-1/3">
//                   <label className="label ">
//                     Category Name (In Hindi)
//                   </label>
//                   <Input
//                     value={nameHindi}
//                     onChange={(e) => setNameHindi(e.target.value)}
//                     placeholder="Enter category name in Hindi"
//                     className="mb-4 hover:border-red-600"
//                   />
//                 </div>
//                 <div className="w-1/3">
//                   <label className="label ">
//                     Category Name (In English)
//                   </label>
//                   <Input
//                     value={nameEnglish}
//                     onChange={(e) => setNameEnglish(e.target.value)}
//                     placeholder="Enter category name in English"
//                     className="mb-4 hover:border-red-600"
//                   />
//                 </div>
//                 <div className="w-1/3">
//                   <label className="label ">
//                     Parent Category
//                   </label>
//                   <Select
//                     value={parentCategory}
//                     onChange={(value) => setParentCategory(value)}
//                     className="w-full mb-4 hover:border-red-600"
//                     placeholder="Select Parent Category"
//                   >
//                     <Select.Option value="Lifestyle">Lifestyle</Select.Option>
//                     <Select.Option value="Current Affairs">Current Affairs</Select.Option>
//                   </Select>
//                 </div>
//               </div>

//               <div className="flex justify-between items-center gap-4 h-44">
//                 <div className="w-1/3 border flex items-center justify-center h-full">
//                   <label
//                     htmlFor="category-image"
//                     className="cursor-pointer flex flex-col justify-center items-center gap-y-3 text-gray-700 font-semibold hover:text-red-700"
//                   >
//                     <PlusOutlined  />
//                     Add Category Image
//                   </label>
//                   <input type="file" id="category-image" className="hidden" />
//                 </div>
//                 <div className="w-3/4 h-full">
//                   <ReactQuill
//                     theme="snow"
//                     placeholder="Enter text ..."
//                     className="h-[134px]"
//                   />
//                 </div>
//               </div>

//               <button
//                 onClick={handleSave}
//                 className="btn mt-10 px-4 py-2 rounded-md"
//               >
//                 Save 
//               </button>
//             </>
//           ) : null}
//         </div>
//       </Drawer>
//     </div>
//   );
// }








import { useEffect, useState } from "react";
import { Table, Button, Input, Dropdown, Menu, Switch, Drawer, Select, Form } from "antd";
import { SearchOutlined, PlusOutlined, EditOutlined, DeleteOutlined, EllipsisOutlined } from "@ant-design/icons";
import type { ColumnsType } from "antd/es/table";
import ReactQuill from "react-quill";
import { SiNginxproxymanager } from "react-icons/si";
import featuredFetch from "../../utils/featured-fetch";
import { ApiResult } from "../../utils/api-common";
import { createQueryString } from "../../utils/helpers";

interface Category {
  ID: number;
  EnglishName: string;
  HindiName: string;
  parent: string | null;
  lastModifiedOn: string;
  newsItems: number;
  status: "Active" | "Inactive";
  image: string;
  description: string;
}



export default function ViewCategory() {
  const [searchTerm, setSearchTerm] = useState<string>("");
  const [data, setData] = useState<Category[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [totalRecords, setTotalRecords] = useState<number>(0);
  const currentPage = 1;
  const [file, setFile] = useState<File | null>(null);
  const [pageSize, setPageSize] = useState(50);
  const [page, setPage] = useState(4);
  const [imageUrl, setImageUrl] = useState<string | null>(null);

  console.log(imageUrl)



  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState<Category | null>(null);
  const [drawerTitle, setDrawerTitle] = useState<string>("");

  console.log("editingCategory", editingCategory);
  // State for input fields
  const [nameHindi, setNameHindi] = useState("");
  const [nameEnglish, setNameEnglish] = useState("");
  const [parentCategory, setParentCategory] = useState("");
  const [form] = Form.useForm(); // Ant Design form hook
  const handleSubmit = (values: any) => {
    console.log("Form Submitted:", values);
    //    onSave(values); // Pass the form data to the parent component or API
  };


  const handleEdit = (category: Category) => {
    setEditingCategory(category);
    setDrawerTitle("Edit Category");
    setNameHindi(category.HindiName);
    setNameEnglish(category.EnglishName);
    setParentCategory(category.parent || ""); // Fix: Ensure it is not null
    setIsDrawerOpen(true);
  };

  const handleSEO = (category: Category) => {
    setEditingCategory(category);
    setDrawerTitle("Manage SEO");
    setNameHindi(category.HindiName);
    setNameEnglish(category.EnglishName);
    setParentCategory(category.parent || ""); // Fix: Ensure it is not null
    setIsDrawerOpen(true);
  };



  const handleAddNewCategory = () => {
    setEditingCategory(null);
    setDrawerTitle("Add New Category");
    setNameHindi("");
    setNameEnglish("");
    setParentCategory("");
    setIsDrawerOpen(true);
  };

  const handleDrawerClose = () => {
    setIsDrawerOpen(false);
    setEditingCategory(null);
    setDrawerTitle("");
  };

  const handleSave = () => {
    console.log({
      nameHindi,
      nameEnglish,
      parentCategory,
    });
    setIsDrawerOpen(false);
  };

  const fetchCategories = async () => {
    try {
      setLoading(true);
      const query = createQueryString({
        page:currentPage,
        recPerPage: pageSize,
        q: searchTerm,
        orderBy: "asc",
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
          EnglishName: category.name || "N/A",
          HindiName: category.nameLng || "N/A",
          parent: category.parent || "N/A",
          lastModifiedOn: category.lastModifiedOn || "N/A",
          newsItems: category.newsItems || 0,
          status: category.status === 1 ? "Active" : "Inactive",
          image: category.media?.thumbnail || "https://via.placeholder.com/100",
          description: category.description || "No Description",
        }));

        setData(fetchedData);
        setTotalRecords(response.payload.paginationInfo?.total || 0);
      } else {
        console.error("Failed to fetch categories.");
      }
    } catch (error) {
      console.error("Error fetching categories:", error);
    } finally {
      setLoading(false);
    }

  };
  useEffect(() => {
    fetchCategories();
  }, [currentPage, searchTerm]);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0] || null;
    if (selectedFile) {
      setFile(selectedFile);
      await uploadImage(selectedFile);
    }
  };

  const uploadImage = async (file: File) => {
    try {
      setLoading(true);
      const formData = new FormData();
      formData.append("file", file);

      const response = await featuredFetch<ApiResult<any>>({
        input: "upload/media/local",
        init: {
          method: "POST",
          headers: {
            Authorization: `Bearer ${localStorage.getItem("CMS_TOKEN")}`,
          },
          body: formData,
        },
      });

      if (response && response.status === 1 && response.payload.length > 0) {
        setImageUrl(response.payload[0].url); // API response se URL set kar rahe hain
        console.log(response.payload[0].url, "imageurl");
      } else {
        console.error("Image upload failed.");
      }
    } catch (error) {
      console.error("Error uploading image:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleStatusChange = async (ID: number) => {
    const updatedData = data.map((item) =>
      item.ID === ID ? { ...item, status: item.status === "Active" ? "Inactive" : "Active" } : item
    );
    // setData(updatedData);

    try {
      await featuredFetch({
        input: `category/update-status/${ID}`,
        init: {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${localStorage.getItem("CMS_TOKEN")}`,
          },
          body: JSON.stringify({ status: updatedData.find((item) => item.ID === ID)?.status === "Active" ? 1 : 0 }),
        },
      });
    } catch (error) {
      console.error("Error updating status:", error);
    }
  };

  const columns: ColumnsType<Category> = [
    { title: "#", dataIndex: "ID", key: "ID", width: 50 },
    {
      title: "Name",
      dataIndex: "name",
      key: "name",
      width: 250,
      render: (_, record) => (
        <div>
          <div className="text-gray-600">{record.HindiName}</div>
          <div className="font-semibold">{record.EnglishName}</div>
        </div>
      ),
    },
    { title: "Parent", dataIndex: "parent", key: "parent", width: 200 },
    { title: "Last Modified On", dataIndex: "lastModifiedOn", key: "lastModifiedOn", width: 150 },
    { title: "News Items", dataIndex: "newsItems", key: "newsItems", width: 100, render: (newsItems) => <span>{newsItems} Items</span> },
    {
      title: "Status",
      dataIndex: "status",
      key: "status",
      width: 100,
      render: (status, record) => (
        <Switch checked={status === "Active"} onChange={() => handleStatusChange(record.ID)} />
      )
    },
    {
      title: "Action",
      key: "action",
      width: 100,
      render: (_, record) => {
        const menu = (
          <Menu>
            <Menu.Item key="edit" icon={<EditOutlined />} onClick={() => handleEdit(record)}>
              Edit
            </Menu.Item>
            <Menu.Item key="seo" icon={<SiNginxproxymanager />} onClick={() => handleSEO(record)}>
              Manage SEO
            </Menu.Item>
            <Menu.Item
              key="delete"
              icon={<DeleteOutlined />}
              danger
              onClick={() => setData(data.filter((item) => item.ID !== record.ID))}
            >
              Delete
            </Menu.Item>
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
    <div className="bg-gray-100">
      <h1 className="text-lg font-bold mb-4">Categories</h1>
      <div className="bg-white p-5 rounded-md shadow-md">
        <div className="flex justify-between items-center mb-4">
          <Input
            placeholder="Search here"
            className="w-full lg:w-1/4 rounded-md"
            prefix={<SearchOutlined />}
            onChange={(e) => setSearchTerm(e.target.value.toLowerCase())}
          />
          <button
            className="btn"
            onClick={() => handleAddNewCategory()}
          >
            <PlusOutlined />
            Add
          </button>
        </div>

        <Table
          className="border rounded-md"
          columns={columns}
          dataSource={data}
          loading={loading}
          rowKey="ID" // ✅ Yahan `ID` specify karein taaki unique key ka issue solve ho

         
          pagination={{
            current: page,
            pageSize: pageSize,
            total: totalRecords,  // ✅ Fix: Use `paginationInfo.total`
            showSizeChanger: true,
            pageSizeOptions: ["10", "20", "50", "100"],
            showTotal: (total, range) => `Showing ${range[0]}-${range[1]} of ${total} records`,  // ✅ Add this line

            onChange: (newPage, newPageSize) => {
              //   console.log("Page changed:", newPage, "PageSize:", newPageSize);  // Debugging
              setPage(newPage);
              setPageSize(newPageSize);
            },
          }}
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
            <button
              onClick={() => setDrawerTitle("Add New Category")}
              className="py-2 rounded-md mb-8 text-red-600 font-semibold"
            >
              Add New Category
            </button>
          ) : (
            <div className="flex items-center gap-5 mb-8 font-semibold text-gray-500">
              <button
                onClick={() => setDrawerTitle("Edit Category")}
                className={`py-2 rounded-md ${drawerTitle === "Edit Category" ? "text-red-600" : ""}`}
              >
                Edit Category
              </button>

              <button
                onClick={() => setDrawerTitle("Manage SEO")}
                className={`py-2 rounded-md ${drawerTitle === "Manage SEO" ? "text-red-600" : ""}`}
              >
                Manage SEO
              </button>
            </div>
          )}

          {/* Conditional Rendering Based on Active Section */}
          {drawerTitle === "Edit Category" || drawerTitle === "Manage SEO" || drawerTitle === "Add New Category" ? (
            <>


              <Form
                form={form}
                layout="vertical"
                onFinish={handleSubmit}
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
                  {/* Parent Category */}
                  <Form.Item
                    label="Parent Category"
                    name="parentCategory"
                    className="w-1/2"
                  >
                    <Select placeholder="Select Parent Category">
                      <Select.Option value="Lifestyle">Lifestyle</Select.Option>
                      <Select.Option value="Current Affairs">Current Affairs</Select.Option>
                    </Select>
                  </Form.Item>

                  {/* Upload Category Image */}
                  <Form.Item className="w-1/2 h-32 border flex items-center justify-center ">
                    <input
                      type="file"
                      id="category-image"
                      accept="image/*"
                      style={{ display: "none" }}
                      onChange={handleFileChange}
                    />
                    <label
                      htmlFor="category-image"
                      className="cursor-pointer flex flex-col justify-center items-center gap-y-3 text-gray-500 hover:text-red-700"
                    >
                      <PlusOutlined />
                      {file ? (
                        <span className="text-red-600 text-center">File Uploaded: {file.name}</span>
                      ) : (
                        "Add  Image "
                      )}
                    </label>
                  </Form.Item>

                </div>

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
          ) : null}
        </div>
      </Drawer>
    </div>
  );
}



