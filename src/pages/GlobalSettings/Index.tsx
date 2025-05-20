import React, { useEffect, useState } from "react";
import {
  Table,
  Input,
  Button,
  Space,
  Dropdown,
  Menu,
  Form,
  Popconfirm,
  message,
} from "antd";
import {
  PlusOutlined,
  DeleteOutlined,
  EllipsisOutlined,
  SearchOutlined,
  CloseOutlined,
  SettingOutlined,
  EditOutlined,
} from "@ant-design/icons";
import featuredFetch from "../../utils/featured-fetch";
import { createQueryString, usePermissions } from "../../utils/helpers";
import { parseAsInteger, parseAsString, useQueryState } from "nuqs";
import { ApiResult } from "../../utils/api-common";
import Permissiondenied from "../notFound/Permissiondenied";

const Index = () => {
  const { checkPermission } = usePermissions();
  const [data, setData] = useState<any[]>([]);
  const [totalRecords, setTotalRecords] = useState(0);
  const [pageSize, setPageSize] = useQueryState(
    "pageSize",
    parseAsInteger.withDefault(50)
  );
  const [page, setPage] = useQueryState("page", parseAsInteger.withDefault(1));
  const [searchText, setSearchText] = useQueryState(
    "search",
    parseAsString.withDefault("")
  );
  const [inputSearchText, setInputSearchText] = useState("");

  const [isAdding, setIsAdding] = useState(false);
  const [editingKey, setEditingKey] = useState<string | null>(null);
  const [form] = Form.useForm();

  // Initialize inputSearchText with searchText value
  useEffect(() => {
    setInputSearchText(searchText);
  }, [searchText]);

  // Handle search
  const handleSearch = () => {
    setSearchText(inputSearchText);
    setPage(1);
  };

  // Handle Enter key press for search
  const handleKeyPress = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") {
      handleSearch();
    }
  };

  useEffect(() => {
    fetchdata();
  }, [searchText, page, pageSize]);

  // Fetch static pages from API
  const fetchdata = async () => {
    const query = createQueryString({
      page: page,
      recPerPage: pageSize,
      q: searchText,
    });
    try {
      const response = await featuredFetch({
        input: `settings/key/list?${query}`,
        init: {
          method: "GET",
          headers: {
            source: "web-admin",
            "Content-Type": "application/json",
            Authorization: `Bearer ${localStorage.getItem("CMS_TOKEN")}`,
          },
        },
      });

      console.log('response',response)
      if (response?.status === 1) {
        const fetchedData = response.payload.data.map((item: any) => ({
          key: String(item.ID),
          id: item.ID,
          name: item.keyName,
          value: item.keyValue,
          // createdOn: item.createdOn,
          createdOn: item.lastModifiedOn,
        }));

        setData(fetchedData);
        setTotalRecords(
          response.payload.paginationInfo?.total || fetchedData.length
        );
      } else {
        message.error(response.message)
      }
    }
   catch (error: any) {
      error
        ?.split(",")
        .map((e: string) => e.trim())
        .forEach((err: string) => message.error(err,2));
    }
  };

  // Add New Entry
  const handleAdd = async (values: { name: string; value: string }) => {
    try {
      const payload = {
        key_name: values.name,
        key_value: values.value,
      };

      const response = await featuredFetch({
        input: "settings/key/add",
        init: {
          method: "POST",
          headers: {
            source: "web-admin",
            "Content-Type": "application/json",
            Authorization: `Bearer ${localStorage.getItem("CMS_TOKEN")}`,
          },
          body: JSON.stringify(payload),
        },
      });

      if (response?.status === 1) {
        fetchdata(); // Refresh the table with new data
        form.resetFields();
        setIsAdding(false);
      } else {
        message.error(response.message)
      }
    } 
   catch (error: any) {
      error
        ?.split(",")
        .map((e: string) => e.trim())
        .forEach((err: string) => message.error(err,2));
    }
  };

  // Start Editing
  const handleEdit = (record: any) => {
    setEditingKey(record.key); // Set the editing key to the selected record's key
    form.setFieldsValue({
      name: record.name,
      value: record.value,
    });
  };

  // Save Edited Entry (Update API Integration)
  const handleSave = async () => {
    try {
      const values = await form.validateFields();

      if (isAdding) {
        // Handle adding new entry
        await handleAdd(values);
      } else if (editingKey) {
        // Handle updating existing entry
        const payload = {
          key_name: values.name,
          key_value: values.value,
          status: 1,
        };

        // Make API call to update the setting
        const response = await featuredFetch({
          input: `settings/key/update/${editingKey}`,
          init: {
            method: "PUT",
            headers: {
              source: "web-admin",
              "Content-Type": "application/json",
              Authorization: `Bearer ${localStorage.getItem("CMS_TOKEN")}`,
            },
            body: JSON.stringify(payload),
          },
        });

        if (response?.status === 1) {
          fetchdata();
          setEditingKey(null);
        } else {
          message.error(response.message);
        }
      }
    } 
   catch (error: any) {
      error
        ?.split(",")
        .map((e: string) => e.trim())
        .forEach((err: string) => message.error(err,2));
    }
  };

  // Cancel Editing
  const handleCancel = () => {
    setEditingKey(null);
    setIsAdding(false);
    form.resetFields();
  };

  // Prepare table data with new form row if needed
  const getTableData = () => {
    if (isAdding) {
      const newRow = {
        key: "new-item",
        name: "",
        value: "",
        createdOn: "",
        isNewRow: true,
      };
      return [newRow, ...data];
    }
    return data;
  };

  const handleDelete = async (Id: number) => {
    try {
      const response = await featuredFetch<ApiResult<{ message: string }>>({
        input: `settings/key/delete//${Id}`,
        init: {
          method: "DELETE",
          headers: {
            source: "web-admin",
            "Content-Type": "application/json",
            Authorization: `Bearer ${localStorage.getItem("CMS_TOKEN")}`,
          },
        },
      });

      if (response?.status === 1) {
        fetchdata();
      } else {
        message.error(response?.payload?.message);
      }
    } catch (error:any) {
      message.error(error);
    }
  };

  const columns = [
    {
      title: "S. No",
      dataIndex: "key",
      key: "sno",
      width: "7%",
      render: (_: any, record: any, index: number) =>
        record.isNewRow ? "" : (page - 1) * pageSize + index + 1,
    },

    {
      title: "Variable Name",
      key: "name",
      render: (_: any, record: any) => {
        if (record.isNewRow) {
          return (
            <Form.Item
              name="name"
              className="!m-0"
              rules={[
                { required: true, message: "Please enter variable name" },
              ]}
            >
              <Input placeholder="Enter variable name" />
            </Form.Item>
          );
        } else if (editingKey === record.key) {
          return (
            <Form.Item
              name="name"
              className="!m-0"
              rules={[
                { required: true, message: "Please enter variable name" },
              ]}
            >
              <Input />
            </Form.Item>
          );
        } else {
          return <span>{record.name}</span>;
        }
      },
    },
    {
      title: "Variable Value",
      key: "value",
      render: (_: any, record: any) => {
        if (record.isNewRow) {
          return (
            <Form.Item
              name="value"
              className="!m-0"
              rules={[
                { required: true, message: "Please enter variable value" },
              ]}
            >
              <Input placeholder="Enter variable value" />
            </Form.Item>
          );
        } else if (editingKey === record.key) {
          return (
            <Form.Item
              name="value"
              className="!m-0"
              rules={[
                { required: true, message: "Please enter variable value" },
              ]}
            >
              <Input />
            </Form.Item>
          );
        } else {
          return <span>{record.value}</span>;
        }
      },
    },
    {
      title: "Last Modified On",
      dataIndex: "createdOn",
      key: "createdOn",
      render: (text: any, record: any) => (record.isNewRow ? "" : text),
    },
    {
      title: "Action",
      key: "action",
      width: 100,
      render: (_: any, record: any) => {
        if (record.isNewRow) {
          return (
            <Space className="mt-0">
              <button className="btn" onClick={handleSave}>
                Save
              </button>
              <button className="btn2" onClick={handleCancel}>
                <CloseOutlined />
              </button>
            </Space>
          );
        } else if (editingKey === record.key) {
          return (
            <Space>
              <button className="btn" onClick={handleSave}>
                Update
              </button>
              <button className="btn2" onClick={handleCancel}>
                <CloseOutlined />
              </button>
            </Space>
          );
        } else {
          return (
            <Dropdown
              overlay={
                <Menu>
                  <Menu.Item
                    key="edit"
                    icon={<EditOutlined />}
                    onClick={() => handleEdit(record)}
                  >
                    Edit
                  </Menu.Item>
                  <Menu.Item key="delete">
                    <Popconfirm
                      title="Are you sure you want to delete this static page?"
                      onConfirm={() => handleDelete(record.id)}
                      okText="YES"
                      okButtonProps={{ danger: true }}
                      cancelText="No"
                    >
                      <div className="flex items-center text-red-500">
                        <DeleteOutlined className="mr-2" />
                        Delete
                      </div>
                    </Popconfirm>
                  </Menu.Item>
                </Menu>
              }
              trigger={["click"]}
            >
              <Button type="text" icon={<EllipsisOutlined rotate={90} />} />
            </Dropdown>
          );
        }
      },
    },
  ];

  return (
    <>
      {checkPermission("global-settings", "aView") ? (
    <div className="bg-gray-100">
      <h1 className="text-lg font-bold mb-4 flex items-center">
        <SettingOutlined className="mr-1 text-[15px]" />
        Global Settings
      </h1>
      <div className="bg-white p-5 rounded-md shadow-md">
        <div className="flex justify-between items-center mb-4">
          <Input
            placeholder="Search here"
            prefix={<SearchOutlined />}
            className="w-[302px]"
            value={inputSearchText}
            onChange={(e) => {
              setInputSearchText(e.target.value);
              if (!e.target.value) {
                setSearchText("");
                setPage(1);
              }
            }}
            onKeyPress={handleKeyPress}
            allowClear
          />
          <button
            className="btn"
            onClick={() => {
              setIsAdding(true);
              setEditingKey(null);
              form.resetFields();
            }}
            disabled={isAdding}
          >
            <PlusOutlined /> Add
          </button>
        </div>
        <Form form={form} onFinish={handleAdd}>
          <Table
            columns={columns}
            dataSource={getTableData()}
            className="border rounded-md "
            // className="px-4"
            pagination={{
              current: page,
              pageSize: pageSize,
              total: totalRecords,
              showSizeChanger: true,
              pageSizeOptions: ["10", "20", "50", "100"],
              showTotal: (total, range) =>
                `Showing ${range[0]}-${range[1]} of ${total} records`,

              onChange: (newPage, newSize) => {
                setPage(newPage);
                setPageSize(newSize);
              },
            }}
            rowClassName={(_, index) =>
              index % 2 !== 0 ? "bg-gray-100" : "bg-white"
            }
            bordered={false}
          />
        </Form>
      </div>
    </div>
          ) : (
            // <p>You do not have permission to view this page.</p>
            <div className="h-full flex justify-center items-center">
              <Permissiondenied />
            </div>
          )}
        </>
  );
};

export default Index;
