

import { useEffect, useState } from "react";
import { Table, Input, Switch, Drawer, Form, Popconfirm, Spin, message, Row, Col, Button, Upload } from "antd";
import { SearchOutlined, LoadingOutlined, DeleteOutlined, UploadOutlined, PictureOutlined } from "@ant-design/icons";
import type { ColumnsType } from "antd/es/table";
import { SiNginxproxymanager } from "react-icons/si";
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
}


export default function Index() {

    const [search, setSearch] = useQueryState("search", { history: "push", defaultValue: "" });
    const [page, setPage] = useQueryState("page", { history: "push", defaultValue: 1, parse: Number });
    const [pageSize, setPageSize] = useQueryState("pageSize", { history: "push", defaultValue: 50, parse: Number });

    const [data, setData] = useState<Category[]>([]);

    // const [loading, setLoading] = useState<boolean>(false);
    const redLoaderIcon = <LoadingOutlined style={{ fontSize: 24, color: "red" }} spin />;

    const [totalRecords, setTotalRecords] = useState<number>(0);

    const [isDrawerOpen, setIsDrawerOpen] = useState(false);
    const [editingCategory, setEditingCategory] = useState<any>(null);

    // State for input fields
    // const [form] = Form.useForm(); // Ant Design form hook
    const { checkPermission } = usePermissions();
    const [query, setQuery] = useState("");

      const [form] = Form.useForm();
      const [ogimage, setOgImage] = useState<string>("");
      const [twitterimage, setTwitterImage] = useState<string>("");
      const [loading, setLoading] = useState<boolean>(false);
      console.log(loading)
      const [ogid, setOgId] = useState<any>("");
      const [twitterid, setTwitterId] = useState<any>("");


        const handleUploadOG = async (info: any) => {
    try {
      const token = localStorage.getItem("CMS_TOKEN");
      const { file } = info;
      const formData = new FormData();
      formData.append("file", file);
      formData.append("imageType", "profile");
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
      if (response.status === 1 && response.payload?.filePath) {
        const uploadedImageUrl = response.payload.filePath;
        setOgImage(uploadedImageUrl);
        form.setFieldsValue({ ogimage: uploadedImageUrl });

        message.success(response.message);
      } else {
        message.error(response.message);
      }
    } catch (error: any) {
      error
        ?.split(",")
        .map((e: string) => e.trim())
        .forEach((err: string) => message.error(err, 3));
    }
  };

  // Twitter Image Upload
  const handleUploadTwitter = async (info: any) => {
    try {
      const token = localStorage.getItem("CMS_TOKEN");
      const { file } = info;
      const formData = new FormData();
      formData.append("file", file);
      formData.append("imageType", "profile");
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
      if (response.status === 1 && response.payload?.filePath) {
        const uploadedImageUrl = response.payload.filePath;
        setTwitterImage(uploadedImageUrl);
        form.setFieldsValue({ twitterimage: uploadedImageUrl });

        message.success(response.message);
      } else {
        message.error(response.message );
      }
    } catch (error: any) {
      error
        ?.split(",")
        .map((e: string) => e.trim())
        .forEach((err: string) => message.error(err, 3));
    }
  };

useEffect(() => {
  if (isDrawerOpen) {
    form.resetFields();
    setTwitterImage("");
    setOgImage("");
    setOgId("");  // Reset IDs when drawer opens
    setTwitterId("");
    fetchGloble();
  }
}, [isDrawerOpen]);

useEffect(() => {
  if (editingCategory && editingCategory.ID) {
    pagesdetails();
  }
}, [editingCategory]);

const fetchGloble = async () => {
  try {
    const response = await featuredFetch<ApiResult<any[]>>({
      input: `/global/details-list`,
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
      const payload = response.payload; 
      form.setFieldsValue({
        site: payload.find((item: any) => item.key_name === "og-sitename")?.key_value || "",
        type: payload.find((item: any) => item.key_name === "og-type")?.key_value || "",
        card: payload.find((item: any) => item.key_name === "twitter-card")?.key_value || "summary_large_image",
        Site: payload.find((item: any) => item.key_name === "twitter-site")?.key_value || "@SatyaHindi",
      });
    } else {
      message.error(response.message);
    }
  } catch (error: any) {
    message.error(error.message || "Error fetching data");
  }
};

const pagesdetails = async () => {
  if (!editingCategory || !editingCategory.ID) return;
  
  const ogquery = createQueryString({
    ID: editingCategory.ID,
    type: 'categories',
    typeSlug: 1
  });

  const twitterquery = createQueryString({
    ID: editingCategory.ID,
    type: 'categories',
    typeSlug: 2
  });

  try {
    // Fetch OG Tags data
    const ogResponse = await featuredFetch<ApiResult<any>>({
      input: `social-meida/details-list?${ogquery}`,
      init: {
        method: "GET",
        headers: {
          source: "web-admin",
          "Content-Type": "application/json",
          Authorization: `Bearer ${localStorage.getItem("CMS_TOKEN")}`,
        },
      },
    });

    // Handle OG Tags data
    if (ogResponse?.status === 1 && ogResponse.payload && ogResponse.payload.length > 0) {
      const ogRecord = ogResponse.payload[0];
      setOgId(ogRecord.uniqueId || "");
      
      // Set OG Tags data
      form.setFieldsValue({
        ogtitle: ogRecord.title || "",
        ogdescription: ogRecord.description || "",
        width: ogRecord.width || "",
        height: ogRecord.height || "",
      });
      
      if (ogRecord.image) {
        setOgImage(ogRecord.image);
      }
    }

    // Fetch Twitter Tags data
    const twResponse = await featuredFetch<ApiResult<any>>({
      input: `social-meida/details-list?${twitterquery}`,
      init: {
        method: "GET",
        headers: {
          source: "web-admin",
          "Content-Type": "application/json",
          Authorization: `Bearer ${localStorage.getItem("CMS_TOKEN")}`,
        },
      },
    });

    // Handle Twitter Tags data
    if (twResponse?.status === 1 && twResponse.payload && twResponse.payload.length > 0) {
      const twitterRecord = twResponse.payload[0];
      setTwitterId(twitterRecord.uniqueId || "");
      
      form.setFieldsValue({
        title: twitterRecord.title || "",
        description: twitterRecord.description || "",
      });
      
      if (twitterRecord.image) {
        setTwitterImage(twitterRecord.image);
      }
    } 

  } catch (error) {
    console.error("Error fetching social media details:", error);
  }
};

const generateSlug = (text: string): string => {
  if (!text) return '';
  const portalUrl = import.meta.env.VITE_BASE_PORTAL_URL; 
  return portalUrl+ '/' + text
    .toLowerCase()
    .replace(/[^\w\s-]/g, '') // Remove special characters
    .replace(/\s+/g, '-')     // Replace spaces with hyphens
    .replace(/-+/g, '-')      // Replace multiple hyphens with single hyphen
    .trim();                  // Trim leading/trailing spaces
};

useEffect(() => {
  if (isDrawerOpen && editingCategory) {
    const pageNameToUse = editingCategory.EnglishName || "";
    const generatedSlug = generateSlug(pageNameToUse);

    form.setFieldsValue({
      pageUrl: generatedSlug,
    });
  }
}, [isDrawerOpen, editingCategory]);

const onFinish = async (values: any) => {
  try {
    setLoading(true);
    const token = localStorage.getItem("CMS_TOKEN"); 
    
    // Create payload for OG Tags
    const ogPayload = {
      title: values.ogtitle || "",
      description: values.ogdescription || "",
      image: ogimage || '',
      width: values.width ? Number(values.width) : 0,
      height: values.height ? Number(values.height) : 0,
      typeSlug: 1,
      type: 'categories',
      objectId: editingCategory.ID
    };
    
    // Create payload for Twitter Card
    const twitterPayload = {
      title: values.title || "",
      description: values.description || "",
      image: twitterimage || '',
      typeSlug: 2,
      type: 'categories',
      objectId: editingCategory.ID
    };

    // Determine API endpoints based on whether IDs exist (THE KEY CHANGE)
    const ogEndpoint = `/social-meida/manage${ogid ? `?ID=${ogid}` : ''}`;
    const twitterEndpoint = `/social-meida/manage${twitterid ? `?ID=${twitterid}` : ''}`;

    // Make both API calls in parallel
    const [ogResponse, twitterResponse] = await Promise.all([
      // OG Tags API call
      featuredFetch({
        input: ogEndpoint,
        init: {
          method: "POST",
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
            source: "web-admin",
          },
          body: JSON.stringify(ogPayload),
        },
      }),
      
      // Twitter Card API call
      featuredFetch({
        input: twitterEndpoint,
        init: {
          method: "POST",
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
            source: "web-admin",
          },
          body: JSON.stringify(twitterPayload),
        },
      })
    ]);

    // Check if both API calls were successful
    if (ogResponse.status === 1 && twitterResponse.status === 1) {
      message.success("Social media details saved successfully");
      fetchCategories();
      setIsDrawerOpen(false);
      setTwitterImage('');
      setOgImage('');
      setOgId('');  // Reset IDs after saving
      setTwitterId('');
    } else {
      // Handle partial success or failures
      if (ogResponse.status !== 1) {
        message.error(ogResponse.message || "Failed to save OG tags");
      }
      
      if (twitterResponse.status !== 1) {
        message.error(twitterResponse.message || "Failed to save Twitter card");
      }
    }
  } catch (error: any) {
    if (typeof error === 'string') {
      error
        ?.split(",")
        .map((e: string) => e.trim())
        .forEach((err: string) => message.error(err));
    }
    else {
      message.error(error.message || "An error occurred while saving");
    }
  } finally {
    setLoading(false);
  }
};


    const handleSearch = () => {
        setSearch(query);
        setPage(1)

    };

    const handleClear = () => {
        setQuery("");
        setSearch("");
    };
    const handleDrawerClose = () => {
        setIsDrawerOpen(false);
        setTimeout(() => {
            setEditingCategory(null);
            form.resetFields();
            form.setFieldsValue({ keywords: [] })
        }, 300);
    };




    const handleSEO = async (category: Category) => {
        setEditingCategory(category);
        setIsDrawerOpen(true);

        try {
            const response = await featuredFetch<ApiResult<any>>({
                input: `category/${category.ID}/details/seo`,
                init: {
                    method: "GET",
                    headers: {
                        source: "web-admin",
                        "Content-Type": "application/json",
                        Authorization: `Bearer ${localStorage.getItem("CMS_TOKEN")}`,
                    },
                },
            });

            // const EnglishTitleslug = slugify(category?.EnglishName);


            if (response?.status === 1 && response?.payload) {
                const seoData = response.payload;

                form.setFieldsValue({
                    url: seoData?.url,
                    metaTitle: seoData.title || null,
                    keywords: seoData.keywords || null,
                    metaDescription: seoData.description || null

                });

            }
            // form.setFieldsValue({
            //   url: EnglishTitleslug,
            //   metaTitle: null,
            //   keywords: [],
            //   metaDescription: null,
            // });
        } catch (error: any) {
            // error
            //   ?.split(",")
            //   .map((e: string) => e.trim())
            //   .forEach((err: string) => message.error(err));
            // console.error('Error:', error);
        }
    };

    // const onFinish = async () => {
    //     try {
    //         const values = await form.validateFields();
    //         const token = localStorage.getItem("CMS_TOKEN");

    //         if (!token) {
    //             message.error("Authentication failed. Please log in again.");
    //             return;
    //         }

    //         if (!editingCategory || !editingCategory.ID) {
    //             message.error("No valid category selected for SEO update");
    //             return;
    //         }


    //         const requestData = {
    //             metaData: {
    //                 url: values.url,
    //                 title: values.metaTitle,
    //                 description: values.metaDescription,
    //                 keywords: values.keywords,
    //             }
    //         };


    //         const apiUrl = `category/${editingCategory.ID}/update/seo`; // ✅ Correct SEO API Endpoint

    //         const response = await featuredFetch<ApiResult<any>>({
    //             input: apiUrl,
    //             init: {
    //                 method: "PUT",
    //                 headers: {
    //                     "Content-Type": "application/json",
    //                     Authorization: `Bearer ${token}`,
    //                     source: "web-admin",
    //                 },
    //                 body: JSON.stringify(requestData),
    //             },
    //         });


    //         if (response?.status === 1) {
    //             message.success(response.message || "SEO data updated successfully!");

    //             // ✅ Update state only if response has payload with metaData
    //             if (response.payload && 'metaData' in response.payload) {
    //                 setData((prevCategories) =>
    //                     prevCategories.map((cat) =>
    //                         cat.ID === editingCategory.ID ? { ...cat, ...response.payload.metaData } : cat
    //                     )
    //                 );
    //             }

    //             fetchCategories(); // ✅ Refresh Category List
    //             setIsDrawerOpen(false); // ✅ Close Drawer
    //             form.resetFields(); // ✅ Clear Form
    //         } else {
    //             notification.error({
    //                 message: "Failed to update SEO data",
    //                 description: response?.message || "Something went wrong. Please try again.",
    //                 placement: "top",
    //             });
    //         }
    //     } catch (error: any) {
    //         error
    //             .map((e: string) => e.trim())
    //             .forEach((err: string) => message.error(err));
    //         console.error('Error:', error);
    //     }
    // };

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
                    lastModifiedOn: category.updatedOn === 0 ? category.createdOn : category.updatedOn,
                    newsItems: category.newsItems,
                    status: category.status,
                    image: category.media?.thumbnail,
                    description: category.description || "No Description",
                }));


                setData(fetchedData);
                setTotalRecords(response.payload.paginationInfo?.total || 0);
                // message.success(response.message)

            } else {
                message.error(response?.message)
            }
        } catch (error: any) {
            message.error(error)
        } finally {
            setLoading(false);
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
        } catch (error) {
            console.error('Error updating category status:', error);
            message.error('Failed to update category status.');

            // Revert local state on error
            setData((prev) =>
                prev.map((user) =>
                    user.ID === categoryId ? { ...user, userStatus: currentStatus } : user
                )
            );
        }
        fetchCategories()
    };





    useEffect(() => {
        if (search) {
            setQuery(search || ""); // ✅ Sync input field with URL when search changes
        }
        setLoading(true);
        fetchCategories();
    }, [page, pageSize, search]);




    const columns: ColumnsType<Category> = [
        {
            title: "S. No",
            dataIndex: "ID",
            key: "ID",
            width: "7%",
            render: (_: any, __: Category, index: number) => {
                return (page - 1) * pageSize + index + 1; // Adjust serial number based on current page and page size
            },
        }, {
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
            width: "10%",
            align: "center",
            render: (_, record) => (
                <div className="flex justify-center">
                    <SiNginxproxymanager
                        size={20}
                        className="text-gray-600 hover:text-red-500 cursor-pointer"
                        onClick={() => handleSEO(record)} // ✅ Click par drawer open hoga
                    />
                </div>
            ),
        },
    ];


    return (

        <>
            {checkPermission("category-social-media", "aView") ? (
                <div className="bg-gray-100">
                    <h1 className="text-lg font-bold mb-4 flex items-center gap-2"><MdOutlineCategory /> Categories</h1>
                    <div className="bg-white p-5 rounded-md shadow-md">
                        <div className="flex justify-between items-center mb-4">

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
    <div className="mx-auto">
      <div className="text-red-600 mb-2 font-semibold">Manage OG Tags</div>
      <Form form={form} layout="vertical" onFinish={onFinish}>
        <Row gutter={16}>
          <Col span={24}>
            <Form.Item label="Page URL" name="pageUrl">
              <Input placeholder="Page URL" disabled />
            </Form.Item>
          </Col>
        </Row>

        <Row gutter={16}>
          <Col span={12}>
            <Form.Item label="Site Name" name="site">
              <Input placeholder="Site Name" disabled />
            </Form.Item>
          </Col>
          <Col span={12}>
            <Form.Item label="Type" name="type">
              <Input placeholder="Type" disabled />
            </Form.Item>
          </Col>
        </Row>

        <Row gutter={16}>
          <Col span={12}>
            <Form.Item
              label="Title"
              name="ogtitle"
               rules={[{ required: true, message: 'Please enter the title' }]}
            >
              <Input placeholder="Enter Title" />
            </Form.Item>
          </Col>

          <Col span={12}>
            <Form.Item
              label="Description"
              name="ogdescription"
               rules={[{ required: true, message: 'Please enter the description' }]}
            >
              <Input placeholder="Enter Description" />
            </Form.Item>
          </Col>
        </Row>

        <div className="grid grid-cols-2 gap-4">
          <div style={{ display: "flex", alignItems: "center", gap: "16px" }} className="mb-6">
            <div
              style={{
                height: "101px",
                width: "106px",
                border: "1px dashed #d9d9d9",
                borderRadius: "4px",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                backgroundColor: "#fafafa",
                overflow: "hidden",
                position: "relative",
              }}
            >
              {ogimage ? (
                <>
                  <img
                    src={ogimage}
                    alt="uploaded"
                    style={{
                      width: "100%",
                      height: "100%",
                      objectFit: "cover",
                      borderRadius: "4px",
                    }}
                  />
                  <Button
                    shape="circle"
                    icon={<DeleteOutlined />}
                    size="small"
                    onClick={() => setOgImage("")}
                    style={{
                      position: "absolute",
                      top: "5px",
                      right: "5px",
                      backgroundColor: "rgba(0, 0, 0, 0.5)",
                      color: "white",
                      border: "none",
                    }}
                  />
                </>
              ) : (
                <PictureOutlined style={{ fontSize: "32px", color: "#8c8c8c" }} />
              )}
            </div>

            <div>
              <Upload customRequest={handleUploadOG} showUploadList={false} accept="image/png, image/jpeg, image/gif">
                <Button
                  icon={<UploadOutlined />}
                  style={{
                    backgroundColor: "#F3EDFF",
                    borderColor: "#722ed1",
                    fontWeight: "bold",
                    color: "blueviolet",
                  }}
                >
                  Upload File
                </Button>
              </Upload>
              <p style={{ marginTop: "8px", color: "black" }}>JPG, GIF, or PNG. Max size of 800K</p>
            </div>
          </div>

          {/* Two inputs side-by-side */}
          <div className="grid grid-cols-2 gap-2 ">
            <Form.Item label="Image Width (px)" name="width">
              <Input placeholder="Enter Width" />
            </Form.Item>

            <Form.Item label="Image Height (px)" name="height">
              <Input placeholder="Enter Height" />
            </Form.Item>
          </div>
        </div>

        {/* Manage Twitter Card */}
        <div className="h-[1.6px] bg-red-700"></div>

        <div className="text-red-600 mb-2 font-semibold mt-4">
          Manage X Card
        </div>

        <Row gutter={16}>
          <Col span={12}>
            <Form.Item
              label="Card"
              name="card"
              initialValue="summary_large_image"
            >
              <Input placeholder="Card" disabled />
            </Form.Item>
          </Col>

          <Col span={12}>
            <Form.Item
              label="Site"
              name="Site"
              initialValue="@SatyaHindi"
            >
              <Input placeholder="Site" disabled />
            </Form.Item>
          </Col>
        </Row>

        <Row gutter={16}>
          <Col span={12}>
            <Form.Item
              label="Title"
              name="title"
               rules={[{ required: true, message: 'Please enter the title' }]}
            >
              <Input placeholder="Enter Title" />
            </Form.Item>
          </Col>

          <Col span={12}>
            <Form.Item
              label="Description"
              name="description"
               rules={[{ required: true, message: 'Please enter the description' }]}
            >
              <Input placeholder="Enter Description" />
            </Form.Item>
          </Col>
        </Row>

        <div className="grid grid-cols-2 gap-4">
          <div style={{ display: "flex", alignItems: "center", gap: "16px" }} className="mb-6">
            <div
              style={{
                height: "101px",
                width: "106px",
                border: "1px dashed #d9d9d9",
                borderRadius: "4px",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                backgroundColor: "#fafafa",
                overflow: "hidden",
                position: "relative",
              }}
            >
              {twitterimage ? (
                <>
                  <img
                    src={twitterimage}
                    alt="uploaded"
                    style={{
                      width: "100%",
                      height: "100%",
                      objectFit: "cover",
                      borderRadius: "4px",
                    }}
                  />
                  <Button
                    shape="circle"
                    icon={<DeleteOutlined />}
                    size="small"
                    onClick={() => setTwitterImage("")}
                    style={{
                      position: "absolute",
                      top: "5px",
                      right: "5px",
                      backgroundColor: "rgba(0, 0, 0, 0.5)",
                      color: "white",
                      border: "none",
                    }}
                  />
                </>
              ) : (
                <PictureOutlined style={{ fontSize: "32px", color: "#8c8c8c" }} />
              )}
            </div>

            <div>
              <Upload customRequest={handleUploadTwitter} showUploadList={false} accept="image/png, image/jpeg, image/gif">
                <Button
                  icon={<UploadOutlined />}
                  style={{
                    backgroundColor: "#F3EDFF",
                    borderColor: "#722ed1",
                    fontWeight: "bold",
                    color: "blueviolet",
                  }}
                >
                  Upload File
                </Button>
              </Upload>
              <p style={{ marginTop: "8px", color: "black" }}>JPG, GIF, or PNG. Max size of 800K</p>
            </div>
          </div>
        </div>

        <Form.Item className="flex justify-start">
          <button type="submit" className="btn mt-0">
            Save
          </button>
        </Form.Item>
      </Form>
    </div>

                    </Drawer >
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
