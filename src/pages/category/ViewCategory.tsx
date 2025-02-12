

import { useEffect, useState } from "react";
import { Table, Button, Input, Dropdown, Menu, Switch, Drawer, Select, Form, notification, Popconfirm } from "antd";
import { SearchOutlined, PlusOutlined, EditOutlined, DeleteOutlined, EllipsisOutlined } from "@ant-design/icons";
import type { ColumnsType } from "antd/es/table";
import ReactQuill from "react-quill";
import { SiNginxproxymanager } from "react-icons/si";
import featuredFetch from "../../utils/featured-fetch";
import { ApiResult } from "../../utils/api-common";
import { createQueryString } from "../../utils/helpers";
import { IoIosClose } from "react-icons/io";
import { useQueryState } from "nuqs";

interface Category {
  ID: number;
  EnglishName: string;
  HindiName: string;
  parent: string | null;
  lastModifiedOn: string;
  newsItems: number;
  status: Number;
  image: string;
  description: string;
}


export default function ViewCategory() {

  const [search, setSearch] = useQueryState("search", { history: "push", defaultValue: "" });
  const [page, setPage] = useQueryState("page", { history: "push", defaultValue: 1, parse: Number });
  const [pageSize, setPageSize] = useQueryState("pageSize", { history: "push", defaultValue: 50, parse: Number });

  const [data, setData] = useState<Category[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [totalRecords, setTotalRecords] = useState<number>(0);
  const currentPage = 1;

  const [file, setFile] = useState<File | null>(null);
  console.log("file", file);
  const [imageUrl, setImageUrl] = useState<string | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState<Category | null>(null);
  const [drawerTitle, setDrawerTitle] = useState<string>("");
  // State for input fields
  const [form] = Form.useForm(); // Ant Design form hook



  const handleDrawerClose = () => {
    setIsDrawerOpen(false);
    setEditingCategory(null);
    setDrawerTitle("");
    form.resetFields()
    setPreview("")
  };



  const handleDrawerTabChange = (tabName: string) => {
    setDrawerTitle(tabName);

    if (tabName === "Edit Category") {
      // Ensure that editing data reloads when switching back
      if (editingCategory) {
        handleEdit(editingCategory);
      }
    }

    if (tabName === "Manage SEO") {
      // form.setFieldsValue({
      //   url: editingCategory?.seo?.url || "",
      //   metaTitle: editingCategory?.seo?.title || "",
      //   metaDescription: editingCategory?.seo?.description || "",
      //   keywords: editingCategory?.seo?.keywords || "",
      // });
    }
  };

  const handleSubmit = (values: any) => {
    console.log("Form Submitted:", values);
    //    onSave(values); // Pass the form data to the parent component or API
  };

  const handleSEO = (category: Category) => {
    setEditingCategory(category);
    setDrawerTitle("Manage SEO");
    setIsDrawerOpen(true);


    console.log("📝 Selected Category for SEO:", category);

    // ✅ Check if category has SEO metadata
    const seoData = (category as any).seo || {};

    // ✅ Update form fields with existing SEO data
    form.setFieldsValue({
      url: seoData.url || "",
      metaTitle: seoData.title || "",
      metaDescription: seoData.description || "",
      keywords: seoData.keywords || "",
    });

    console.log("📌 Form Updated with SEO Data:", seoData);
  };

  const handleSaveSEO = async () => {
    try {
      const values = await form.validateFields();
      const token = localStorage.getItem("CMS_TOKEN");

      if (!token) {
        notification.error({ message: "Authentication failed. Please log in again.", placement: "top" });
        return;
      }

      if (!editingCategory || !editingCategory.ID) {
        notification.error({ message: "No valid category selected for SEO update", placement: "top" });
        return;
      }

      // ✅ Prepare request data
      const requestData = {
        metaData: {
          url: values.url,
          title: values.metaTitle,
          description: values.metaDescription,
          keywords: values.keywords,
        }
      };

      console.log("📤 Sending SEO Update Request:", requestData);

      const apiUrl = `category/${editingCategory.ID}/update/seo`; // ✅ Correct SEO API Endpoint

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

      console.log("🛠️ SEO Update Response:", response);

      if (response?.status === 1) {
        notification.success({
          message: response.message || "SEO data updated successfully!",
          placement: "top",
        });

        // ✅ Update state only if response has payload with metaData
        if (response.payload && 'metaData' in response.payload) {
          setData((prevCategories) =>
            prevCategories.map((cat) =>
              cat.ID === editingCategory.ID ? { ...cat, ...response.payload.metaData } : cat
            )
          );
        }

        fetchCategories(); // ✅ Refresh Category List
        setIsDrawerOpen(false); // ✅ Close Drawer
        form.resetFields(); // ✅ Clear Form
      } else {
        notification.error({
          message: "Failed to update SEO data",
          description: response?.message || "Something went wrong. Please try again.",
          placement: "top",
        });
      }
    } catch (error) {
      console.error("❌ Error:", error);
      notification.error({ message: "An unexpected error occurred", placement: "top" });
    }
  };




  // const fetchSEOData = async (categoryId: number) => {
  //   try {
  //     const response = await featuredFetch<ApiResult<any>>({
  //       input: `category/update/${categoryId}/seo`,
  //       init: {
  //         method: "GET",
  //         headers: {
  //           source: "web-admin",
  //           "Content-Type": "application/json",
  //           Authorization: `Bearer ${localStorage.getItem("CMS_TOKEN")}`,
  //         },
  //       },
  //     });

  //     if (response && response.status === 1 && response.payload) {
  //       const { metaData } = response.payload;
  //       form.setFieldsValue({
  //         url: metaData.url,
  //         metaTitle: metaData.title,
  //         metaDescription: metaData.description,
  //         keywords: metaData.keywords,
  //       });
  //     } else {
  //       throw new Error("Failed to fetch SEO data");
  //     }
  //   } catch (error) {
  //     notification.error({
  //       message: "Failed to load SEO data",
  //       description: error instanceof Error ? error.message : "Something went wrong",
  //     });
  //   }
  // };
  // useEffect(() => {
  //   if (editingCategory?.ID) {
  //     fetchSEOData(editingCategory.ID);
  //   }
  // }, [editingCategory]);

  // const SaveSeoData = async () => {
  //   try {
  //     const values = await form.validateFields();

  //     const token = localStorage.getItem("CMS_TOKEN");
  //     if (!token) {
  //       notification.error({
  //         message: "Authentication failed. Please log in again.",
  //         placement: "top",
  //       });
  //       return;
  //     }

  //     if (!editingCategory?.ID) {
  //       notification.error({
  //         message: "Category ID is missing",
  //         placement: "top",
  //       });
  //       return;
  //     }

  //     const requestData = {
  //       metaData: {
  //         url: values.url,
  //         title: values.metaTitle,
  //         description: values.metaDescription,
  //         keywords: values.keywords,
  //       },
  //     };

  //     console.log("📤 Sending Data:", requestData);

  //     const apiUrl = `category/update/${editingCategory.ID}/seo`;

  //     const response = await featuredFetch<{ status: number; message?: string }>({
  //       input: apiUrl,
  //       init: {
  //         method: "POST",
  //         headers: {
  //           "Content-Type": "application/json",
  //           Authorization: `Bearer ${token}`,
  //           source: "web-admin",
  //         },
  //         body: JSON.stringify(requestData),
  //       },
  //     });

  //     if (response?.status === 1) {
  //       notification.success({
  //         message: "SEO updated successfully!",
  //         placement: "top",
  //       });

  //       fetchCategories(); // Refresh category list
  //       handleDrawerClose();
  //       // Close drawer after save
  //       form.resetFields(); // Reset form
  //     } else {
  //       notification.error({
  //         message: "Failed to update SEO",
  //         description: response?.message || "Something went wrong. Please try again.",
  //         placement: "top",
  //       });
  //     }
  //   } catch (error) {
  //     console.error("❌ Error:", error);
  //     notification.error({
  //       message: "An unexpected error occurred",
  //       placement: "top",
  //     });
  //   }
  // };


  const fetchCategories = async () => {
    try {
      setLoading(true);
      const query = createQueryString({
        page: currentPage,
        recPerPage: pageSize,
        q: search,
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
          parent: category.parent,
          lastModifiedOn: category.updatedOn,
          newsItems: category.newsItems ,
          status: category.status === 1 ? "Active" : "Inactive",
          image: category.media?.thumbnail || "https://via.placeholder.com/100",
          description: category.description || "No Description",
        }));


        console.log(fetchedData, "sbhuydhnx")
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


  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0] || null;

    if (selectedFile) {
      setFile(selectedFile);
      setPreview(URL.createObjectURL(selectedFile)); // Generate preview for UI

      try {
        await uploadImage(selectedFile);
      } catch (error) {
        console.error("Image upload failed:", error);
      }
    }
  };
  const handleRemove = () => {
    setFile(null);
    setPreview(null);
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
      item.ID === ID ? { ...item, status: item.status === 1 ? "Active" : "Inactive" } : item
    );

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


  const handleEdit = (category: Category) => {
    setEditingCategory(category);
    setDrawerTitle("Edit Category");
    console.log(category, "click edit then open ")

    // Update `formData` with existing category values
    const updatedFormData = {
      nameHindi: category.HindiName || "",
      nameEnglish: category.EnglishName || "",
      parentCategory: category.parent || "",
      description: category.description || "",
      imageURL: category.image || "",
      status: 1
    };

    console.log(updatedFormData, " updatedFormData")

    setPreview(category.image || ""); // For image preview
    setIsDrawerOpen(true); // Open Drawer

    // Fill Form Fields in Ant Design Form
    form.setFieldsValue(updatedFormData);
  };

  const handleAddNewCategory = () => {
    setEditingCategory(null);  // Reset editing category
    setDrawerTitle("Add New Category");
    setPreview(""); // Clear image preview
    form.resetFields(); // Reset Ant Design form fields

    setIsDrawerOpen(true); // Open drawer
  };

  const handleSave = async () => {
    try {
      const values = await form.validateFields();

      const token = localStorage.getItem("CMS_TOKEN");
      if (!token) {
        notification.error({
          message: "Authentication failed. Please log in again.",
          placement: "top",
        });
        return;
      }

      let requestData: {
        name: any;
        nameLng: any;
        parent: any;
        imageURL: string;
        description: any;
        status?: number;
      } = {
        name: values.nameEnglish,
        nameLng: values.nameHindi,
        parent: values.parentCategory || null,
        imageURL: imageUrl || (editingCategory ? editingCategory.image : ""), // ✅ FIXED
        description: values.description || "",
      };

      if (editingCategory) {
        requestData.status = values.status || 1; // केवल Edit के समय ही status जोड़ें
      }

      console.log("📤 Sending Data:", requestData);

      let apiUrl = "category/add";
      let methodType: "POST" | "PUT" = "POST";

      if (editingCategory) {
        apiUrl = `category/${editingCategory.ID}/update/details`;
        methodType = "PUT";
      }

      const response = await featuredFetch<ApiResult<any>>({
        input: apiUrl,
        init: {
          method: methodType,
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
            source: "web-admin",
          },
          body: JSON.stringify(requestData),
        },
      });

      if (response?.status === 1) {
        notification.success({
          message: response.message || `Category ${editingCategory ? "updated" : "added"} successfully!`,
          placement: "top",
        });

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
        setPreview("");
        setEditingCategory(null);
      } else {
        notification.error({
          message: `Failed to ${editingCategory ? "update" : "add"} category`,
          description: response?.message || "Something went wrong. Please try again.",
          placement: "top",
        });
      }
    } catch (error) {
      console.error("❌ Error:", error);
      notification.error({
        message: "An unexpected error occurred",
        placement: "top",
      });
    }

  };

  const handleDelete = async (categoryId: any) => {
    console.log("✅ Deleting category with ID:", categoryId.ID);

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
        notification.success({ message: "Category deleted successfully.", placement: "top" });
      } else {
        notification.error({ message: "Failed to delete category.", placement: "top" });
      }
    } catch (error) {
      console.error("❌ Error deleting category:", error);
      notification.error({ message: "An error occurred while deleting the category.", placement: "top" });
    }
  }
  useEffect(() => {
    fetchCategories();
  }, [currentPage, search]);


  const columns: ColumnsType<Category> = [
    {
      title: "#", // Column Title
      dataIndex: "ID",
      key: "ID",
      width: 50,
      render: (_: any, __: Category, index: number) => {
        return (currentPage - 1) * pageSize + index + 1; // ✅ Adjust serial number dynamically
      },
    }, {
      title: "Name",
      dataIndex: "name",
      key: "name",
      width: 200,
      render: (_, record) => (
        <div>
          <div className="text-gray-600">{record.HindiName}</div>
          <div className="font-semibold">{record.EnglishName}</div>
        </div>
      ),
    },
    { title: "Parent", dataIndex: "parent", key: "parent", width: 150 },
    { title: "Last Modified On", dataIndex: "lastModifiedOn", key: "lastModifiedOn", width: 150 },
    { title: "News Items", dataIndex: "newsItems", key: "newsItems", width: 100, render: (newsItems) => <span>{newsItems} </span> },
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

            <Popconfirm
              title="Are you sure you want to delete this category?"
              onConfirm={() => handleDelete(record)} // Corrected parameter
              okText="Yes"
              cancelText="No"
              okButtonProps={{ danger: true }}
            >
              <Button type="link" icon={<DeleteOutlined />} style={{ color: '#FF4D4F' }}>
                Delete
              </Button>
            </Popconfirm>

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


  useEffect(() => {
    setLoading(true);
    const timer = setTimeout(() => setLoading(false), 1000); // Simulate API loading delay
    return () => clearTimeout(timer);
  }, [page, pageSize]);


  return (
    <div className="bg-gray-100">
      <h1 className="text-lg font-bold mb-4">Categories</h1>
      <div className="bg-white p-5 rounded-md shadow-md">
        <div className="flex justify-between items-center mb-4">
          <Input
            placeholder="Search here"
            className="w-full lg:w-1/4 rounded-md"
            prefix={<SearchOutlined />}
            value={search}
            onChange={(e) => setSearch(e.target.value.toLowerCase())}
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

            onChange: (newPage, newSize) => {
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
            <button
              onClick={() => setDrawerTitle("Add New Category")}
              className="py-2 rounded-md mb-8 text-red-600 font-semibold"
            >
              Add New Category
            </button>
          ) : (
            <div className="flex items-center gap-5 mb-8 font-semibold text-gray-500">
              <button
                onClick={() => handleDrawerTabChange("Edit Category")}
                className={`py-2 rounded-md ${drawerTitle === "Edit Category" ? "text-red-600" : ""}`}
              >
                Edit Category
              </button>

              <button
                onClick={() => handleDrawerTabChange("Manage SEO")}
                className={`py-2 rounded-md ${drawerTitle === "Manage SEO" ? "text-red-600" : ""}`}
              >
                Manage SEO
              </button>
            </div>
          )}

          {/* Conditional Rendering Based on Active Section */}
          {drawerTitle === "Edit Category" || drawerTitle === "Add New Category" ? (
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
                      <Select.Option value="0">0</Select.Option>
                      <Select.Option value="1">1</Select.Option>
                    </Select>
                  </Form.Item>

                  {/* Upload Category Image */}
                  <Form.Item className="h-32 w-1/2 border-dashed border flex items-center justify-center flex-col gap-3 p-4">
                    {/* Hidden File Input */}
                    <input
                      type="file"
                      id="category-image"
                      accept="image/*"
                      style={{ display: "none" }}
                      onChange={handleFileChange}
                      className="relative"
                    />

                    {preview ? (
                      // Image Preview with Remove Button
                      <div >
                        <img
                        
                          src={preview}
                          alt="Preview"
                          className="h-28 w-full object-cover rounded-md shadow-md"
                          crossOrigin="anonymous"
                        />

                        <button onClick={handleRemove} className='absolute -top-4 -right-6  text-red-500  rounded-full p-1' >
                          <IoIosClose size={25} />
                        </button>
                      </div>
                    ) : (
                      // Upload Prompt
                      <label
                        htmlFor="category-image"
                        className="cursor-pointer flex flex-col justify-center items-center gap-y-3 text-gray-500 hover:text-red-700"
                      >
                        <PlusOutlined />
                        <span>Add Image</span>
                      </label>
                    )}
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
          )

            :

            <Form
              form={form}
              layout="vertical"
              onFinish={handleSubmit}
              initialValues={{
                standout: "No",
              }}
            >

              {/* Page URL */}

              <Form.Item label="Page URL" name="url">
                <Input placeholder="this-is-a-sample-news-article" />
              </Form.Item>

              {/* Meta Title */}
              <Form.Item label="Meta Title" name="metaTitle">
                <Input placeholder="Enter meta title" />
              </Form.Item>

              {/* Description */}
              <Form.Item label="Description" name="metaDescription">

                <ReactQuill theme="snow" className='h-24 mb-10' placeholder="Enter meta description" />

              </Form.Item>


              <Form.Item label="Keywords" name="keywords">
                <Input placeholder="select" />
              </Form.Item>

              {/* Save Button */}
              <Form.Item>
                <button className="btn" type="button" onClick={handleSaveSEO} >
                  Save
                </button>
              </Form.Item>
            </Form>
          }
        </div>
      </Drawer>
    </div>
  );
}


