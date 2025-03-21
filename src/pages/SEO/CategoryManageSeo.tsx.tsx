

import { useEffect, useState } from "react";
import { Table, Input, Switch, Drawer, Form, notification, Popconfirm, Spin, message, Select } from "antd";
import { SearchOutlined, LoadingOutlined } from "@ant-design/icons";
import type { ColumnsType } from "antd/es/table";
import { SiNginxproxymanager } from "react-icons/si";
import featuredFetch from "../../utils/featured-fetch";
import { ApiResult } from "../../utils/api-common";
import { createQueryString, usePermissions } from "../../utils/helpers";
import { useQueryState } from "nuqs";
import Permissiondenied from "../notFound/Permissiondenied";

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


export default function CategoryManageSeo() {

  const [search, setSearch] = useQueryState("search", { history: "push", defaultValue: "" });
  const [page, setPage] = useQueryState("page", { history: "push", defaultValue: 1, parse: Number });
  const [pageSize, setPageSize] = useQueryState("pageSize", { history: "push", defaultValue: 50, parse: Number });

  const [data, setData] = useState<Category[]>([]);

  const [loading, setLoading] = useState<boolean>(false);
  const redLoaderIcon = <LoadingOutlined style={{ fontSize: 24, color: "red" }} spin />;

  const [totalRecords, setTotalRecords] = useState<number>(0);

  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState<Category | null>(null);

  // State for input fields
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
      form.resetFields();
    }, 300); // Small delay to prevent UI flicker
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


      if (response?.status === 1 && response?.payload) {
        const seoData = response.payload;

        form.setFieldsValue({
          url: seoData.url !== null ? seoData.url : null,
          metaTitle: seoData.title || null,
          keywords: seoData.keywords || null,
          metaDescription: seoData.description || null

        });
      } else {
        form.setFieldsValue({
          url: "",
          metaTitle: "",
          keywords: "",
        });
      }
    } catch (error: any) {
      // error
      //   ?.split(",")
      //   .map((e: string) => e.trim())
      //   .forEach((err: string) => message.error(err));
      // console.error('Error:', error);
    }
  };

  const handleSaveSEO = async () => {
    try {
      const values = await form.validateFields();
      const token = localStorage.getItem("CMS_TOKEN");

      if (!token) {
        message.error("Authentication failed. Please log in again.");
        return;
      }

      if (!editingCategory || !editingCategory.ID) {
        message.error("No valid category selected for SEO update");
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
        message.success(response.message || "SEO data updated successfully!");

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
    } catch (error: any) {
      error
        .map((e: string) => e.trim())
        .forEach((err: string) => message.error(err));
      console.error('Error:', error);
    }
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
          lastModifiedOn: category.updatedOn === 0 ? category.createdOn : category.updatedOn,
          newsItems: category.newsItems,
          status: category.status,
          image: category.media?.thumbnail,
          description: category.description || "No Description",
        }));


        // console.log(fetchedData, "sbhuydhnx")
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

    // {
    //   title: "Action",
    //   key: "action",
    //   width: 80,
    //   render: (_, record) => {


    //     const canEdit = checkPermission(1000030, "aEdit");


    //     const menu = (


    //       <Menu>

    //         {canEdit && (
    //           <>
    //             <Menu.Item key="seo" icon={<SiNginxproxymanager />} onClick={() => handleSEO(record)}>
    //               Manage SEO
    //             </Menu.Item>
    //           </>
    //         )}


    //       </Menu>
    //     );

    //     return (
    //       <Dropdown overlay={menu} trigger={["click"]} placement="bottomRight">
    //         <Button type="text" className="bg-gray-200 " icon={<EllipsisOutlined rotate={90} />} />
    //       </Dropdown>
    //     );
    //   },
    // },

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
      {checkPermission(1000030, "aView") ? (
        <div className="bg-gray-100">
          <h1 className="text-lg font-bold mb-4">Categories</h1>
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
            <div
              className={`py-2 rounded-md text-red-600`} >
              Manage SEO
            </div>




            <Form
              form={form}
              layout="vertical"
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
                <Input placeholder="Enter meta description" />

              </Form.Item>

              {/* 
              <Form.Item label="Keywords" name="keywords">
                <Input placeholder="comma separated" />
              </Form.Item> */}
              <Form.Item label="Keywords" name="keywords">
                <Select
                  mode="tags"
                  placeholder="Enter keywords and press Space or Enter"
                  tokenSeparators={[' ', ',']} // Space and comma will create tags
                />
              </Form.Item>

              {/* Save Button */}
              <Form.Item>
                <button className="btn" type="button" onClick={handleSaveSEO} >
                  Save
                </button>
              </Form.Item>
            </Form>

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
