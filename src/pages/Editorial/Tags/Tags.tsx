
import { useState, useEffect } from "react";
import { Table, Button, Input, Dropdown, Menu, Modal, Form, Popconfirm, Spin, message, DatePicker } from "antd";
import { SearchOutlined, EditOutlined, DeleteOutlined, EllipsisOutlined, LoadingOutlined } from "@ant-design/icons";
import type { ColumnsType } from "antd/es/table";
import { createQueryString, usePermissions } from "../../../utils/helpers";
import featuredFetch from "../../../utils/featured-fetch";
import { ApiResult } from "../../../utils/api-common";
import Permissiondenied from "../../notFound/Permissiondenied";

import { parseAsString, useQueryState } from "nuqs";
import { IoPricetagsOutline } from "react-icons/io5";
import dayjs from "dayjs";
// import React from "react";

// Type definition for Tag
interface Tag {
  ID: number;
  name: string;
  nameLng: string;
  counts: number
}

export default function Tags() {

  const [search, setSearch] = useQueryState("search", { history: "push", defaultValue: "" });
  const [page, setPage] = useQueryState("page", { history: "push", defaultValue: 1, parse: Number });
  const [pageSize, setPageSize] = useQueryState("pageSize", { history: "push", defaultValue: 50, parse: Number });
    const firstDayOfMonth = dayjs().startOf("month").format("YYYY-MM-DD");
    const today = dayjs().format("YYYY-MM-DD");
    const [dateFrom, setDateFrom] = useQueryState(
    "dateFrom",
    parseAsString.withDefault(firstDayOfMonth)
  );
  const [dateTo, setDateTo] = useQueryState(
    "dateTo",
    parseAsString.withDefault(today)
  );


  const [data, setData] = useState<Tag[]>([]);

  const [loading, setLoading] = useState<boolean>(false);
  const redLoaderIcon = <LoadingOutlined style={{ fontSize: 24, color: "red" }} spin />;

  const [isModalVisible, setIsModalVisible] = useState(false);
  const [editingTag, setEditingTag] = useState<Tag | null>(null);
  const [totalRecords, setTotalRecords] = useState<number>(0);
  const [form] = Form.useForm();
  const { checkPermission } = usePermissions();
  const [query, setQuery] = useState("");
  const handleSearch = () => {
    setSearch(query);
    // setPageSize(50)
    setPage(1)
  };

    // Initialize dateRange properly
    const [dateRange, setDateRange] = useState<
      [dayjs.Dayjs | null, dayjs.Dayjs | null]
    >([dateFrom ? dayjs(dateFrom) : null, dateTo ? dayjs(dateTo) : null]);
  
    // Handle DatePicker change and update query state
    const handleDateChange = (dates: any) => {
      if (dates && dates[0] && dates[1]) {
        setDateRange([dates[0], dates[1]]);
        setDateFrom(dates[0].format("YYYY-MM-DD"));
        setDateTo(dates[1].format("YYYY-MM-DD"));
      } else {
        setDateRange([null, null]);
        setDateFrom("");
        setDateTo("");
      }
    };


  const handleClear = () => {
    setQuery("");
    setSearch("");
  };

  // ✅ API Fetch Function Using featuredFetch
  const fetchTags = async () => {
    try {
      const token = localStorage.getItem("CMS_TOKEN");

      if (!token) {
        message.error("Authentication failed. Please log in again.");
        return;
      }
            // Format dates in DD-MM-YYYY format for API
      const formattedStartDate = dateRange[0]
        ? dateRange[0].format("DD-MM-YYYY")
        : undefined;

      const formattedEndDate = dateRange[1]
        ? dateRange[1].format("DD-MM-YYYY")
        : undefined;

      const query = createQueryString({
        page,
        recPerPage: pageSize,
        q: search,
        startDate: formattedStartDate, 
        endDate: formattedEndDate,
      });

      setLoading(true);
      setData([]); // ✅ Pehle data clear kar do taaki extra rows flash na ho


      const response = await featuredFetch<ApiResult<any>>({
        input: `tags/list?${query}`,
        init: {
          method: "GET",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
            source: "web-admin",
          },
        },
      });

      if (response) {

        if (response.status === 1 && response.payload?.data?.length > 0) {
          const formattedData = response.payload.data.map((tag: any) => ({
            ID: tag.ID, // ✅ Ensure correct ID mapping
            name: tag.name,
            // nameLng: tag.nameLng,
            counts: tag.totalCounts
          }));

          setData(formattedData);
          setTotalRecords(response.payload.paginationInfo.total); // ✅ Total records set karo
          // message.success(response.message)

        } else {
          message.error(response?.message)
          // message.warning("No tags found");
          setData([]); // ✅ No data toh empty set karo
        }
      }
    } catch (error: any) {
      message.error(error)
    } finally {
      setLoading(false);
    }
  };
  // Fetch tags on component mount & when searchTerm changes
  useEffect(() => {
    if (search) {
      setQuery(search || ""); // ✅ Sync input field with URL when search changes
    }
    fetchTags();
  }, [page, pageSize, search,dateRange]);



  const handleEdit = (tag: Tag) => {
    setEditingTag({
      ID: tag.ID, name: tag.name, nameLng: tag.nameLng, counts: tag.counts
    });
    form.setFieldsValue({
      name: tag.name,
      // nameLng: tag.nameLng,
    });
    setIsModalVisible(true);
  };

  const handleDelete = async (tagId: number) => {

    try {
      const token = localStorage.getItem("CMS_TOKEN");

      if (!token) {
        message.error("Authentication failed. Please log in again.");
        return;
      }

      const response = await featuredFetch<ApiResult<any>>({
        input: `tags/${tagId}/delete`, // API Endpoint
        init: {

          method: "DELETE", headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
            source: "web-admin",
          },

        },
      });

      if (response && response.status === 1) {
        // ✅ Remove tag from UI
        setData((prevData) => prevData.filter((item) => item.ID !== tagId));

        message.success("Tag deleted successfully.");
      } else {
        message.error("Failed to delete tag.");
      }
    } catch (error) {
      message.error("An error occurred while deleting the tag.");
    }
    fetchTags()
  };


  // ✅ Close Modal
  const handleModalClose = () => {
    setIsModalVisible(false);
    setEditingTag(null);
    form.resetFields();
  };




  const handleSave = async () => {
    try {
      const values = await form.validateFields();
      const token = localStorage.getItem("CMS_TOKEN");

      if (!token) {
        message.error("Authentication failed. Please log in again");
        return;
      }

      if (!editingTag || !editingTag.ID) {
        message.error("No valid tag selected for editing");
        return;
      }

      const requestData = {
        name: values.name,
        //   nameLng: values.nameLng,  // ✅ Make sure this is being correctly assigned
        status: values.status || 1
      };


      const apiUrl = `tags/${editingTag.ID}/update`;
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


      if (response?.status === 1) {
        message.success("Tag updated successfully!");

        setData((prevTags) =>
          prevTags.map((tag) =>
            tag.ID === editingTag.ID ? { ...tag, ...requestData } : tag
          )
        );

        fetchTags();
        handleModalClose();
      } else {


        message.error(response?.message || "Something went wrong. Please try again")
      }
    } catch (error: any) {
      error
        .map((e: string) => e.trim())
        .forEach((err: string) => message.error(err));
    }
  };

  const columns: ColumnsType<Tag> = [
    {

      title: "S. No",
      dataIndex: "ID",
      key: "ID",
      width: "7%",
      render: (_: any, __: Tag, index: number) => {
        return (page - 1) * pageSize + index + 1; // Adjust serial number based on current page and page size
      }
    },
    {
      title: "Tags",
      dataIndex: "tags",
      key: "tags",
      width: "20%",
      render: (_, record) => (
        <div>
          <div className="text-gray-600">{record.nameLng}</div> {/* Hindi Name */}
          <div className="font-semibold">{record.name}</div> {/* English Name */}
        </div>
      ),
    },

    // {
    //   title: "Count",
    //   dataIndex: "count",
    //   key: "count",
    //   width: 100,
    //   render: (totalCounts) => <span>{totalCounts}</span>,
    // },
    {
      title: "Count",
      dataIndex: "counts", // ✅ Corrected from "count" to "counts"
      key: "counts",
      width: 100,
      align: "center",
      render: (counts) => <span>{counts}</span>, // ✅ Ensure it references "counts"
    },
    {
      title: "Action",
      key: "action",
      width: 100,
      align: "center",
      render: (_, record) => {
        const canEdit = checkPermission("tags", "aEdit");
        const canDelete = checkPermission("tags", "aDelete");

        const menu = (
          <Menu>
            {canEdit && (

              <Menu.Item key="edit" icon={<EditOutlined />} onClick={() => handleEdit(record)}>
                Edit
              </Menu.Item>
            )}
            {canDelete && (
              <Popconfirm
                title="Are you sure you want to delete this category?"
                onConfirm={() => handleDelete(record.ID)} // Use record.ID instead of record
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
            <Button type="text" className="bg-gray-200" icon={<EllipsisOutlined rotate={90} />} />
          </Dropdown>
        );
      },
    },
  ];

  return (
 

    <>
      {checkPermission("tags", "aView") ? (
        <div className="bg-gray-100">
          <h1 className="text-lg font-bold mb-4 flex items-center gap-2"><IoPricetagsOutline/>Tags</h1>
          <div className="bg-white p-5 rounded-md shadow-md">
            {/* Search Bar */}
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

                                <div>
                    <DatePicker.RangePicker
                      className="hover:border-red-600 w-60 mb-3"
                      value={
                        dateRange[0] && dateRange[1]
                          ? [dateRange[0], dateRange[1]]
                          : null
                      }
                      format="DD/MM/YYYY"
                      onChange={handleDateChange}
                      allowClear
                      disabledDate={(current) => {
                        // Sirf future dates disable hongi, past and current dates allow honge
                        return current > dayjs().endOf("day");
                      }}
                      defaultPickerValue={[
                        dayjs().subtract(1, "month"),
                        dayjs(),
                      ]}
                    />
                  </div>
            </div>

            {/* Table */}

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
                },
              }}
              rowClassName={(_, index) => (index % 2 !== 0 ? "bg-gray-100" : "bg-white")}
              bordered={false}
            />

          </div>

          {/* Modal */}
          <Modal title="Edit Tag" open={isModalVisible} onCancel={handleModalClose} footer={null} maskClosable={false}>
            <Form form={form} layout="vertical">

              <div className="">
                <Form.Item
                  label="Tag Name (English)"
                  name="name"
                  rules={[{ required: true, message: "Please enter the English name" }]}
                >
                  <Input placeholder="Enter tag name" />
                </Form.Item>
                {/* 
            <Form.Item
              label="Tag Name (Hindi)"
              name="nameLng"
              rules={[{ required: true, message: "Please enter the Hindi name" }]}
            >
              <Input placeholder="Enter tag name (Hindi)" />
            </Form.Item> */}
              </div>

              <div className="flex justify-end gap-4">

                <button className="btn2" onClick={handleModalClose}>
                  Cancel
                </button>
                <button className="btn" onClick={handleSave}>
                  Update
                </button>
              </div>
            </Form>
          </Modal>
        </div>
      ) : (
        <div className="h-full flex justify-center items-center">
          <Permissiondenied />
        </div>
      )}
    </>

  );
}
