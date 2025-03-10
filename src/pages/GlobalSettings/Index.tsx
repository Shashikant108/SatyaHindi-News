import React, { useEffect, useState } from "react";
import { Table, Input, Button, Space, Dropdown, Menu, Form, Popconfirm } from "antd";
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
import { createQueryString } from "../../utils/helpers";
import { parseAsInteger, parseAsString, useQueryState } from "nuqs";
import { ApiResult } from "../../utils/api-common";

const Index = () => {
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
        console.error("Failed to fetch static pages");
      }
    } catch (error) {
      console.error("Error fetching static pages:", error);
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
        console.error("Failed to add setting key");
      }
    } catch (error) {
      console.error("Error adding setting key:", error);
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
          console.error("Failed to update setting key");
        }
      }
    } catch (error) {
      console.error("Error saving/updating setting key:", error);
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
        key: 'new-item',
        name: '',
        value: '',
        createdOn: '',
        isNewRow: true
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
        console.error("Failed to delete user:", response?.payload?.message);
      }
    } catch (error) {
      console.error("Error deleting user:", error);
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
      render: (_:any, record:any) => {
        if (record.isNewRow) {
          return (
            <Form.Item
              name="name" className="!m-0"
              rules={[{ required: true, message: "Please enter variable name" }]}
            >
              <Input placeholder="Enter variable name" />
            </Form.Item>
          );
        } else if (editingKey === record.key) {
          return (
            <Form.Item
              name="name" className="!m-0"
              rules={[{ required: true, message: "Please enter variable name" }]}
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
      render: (_:any, record:any) => {
        if (record.isNewRow) {
          return (
            <Form.Item
              name="value" className="!m-0"
              rules={[{ required: true, message: "Please enter variable value" }]}
            >
              <Input placeholder="Enter variable value" />
            </Form.Item>
          );
        } else if (editingKey === record.key) {
          return (
            <Form.Item
              name="value" className="!m-0"
              rules={[{ required: true, message: "Please enter variable value" }]}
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
      render: (text:any, record:any) => record.isNewRow ? "" : text
    },
    {
      title: "Action",
      key: "action",
      width: 100,
      render: (_:any, record:any) => {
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
          {/* <Table
            columns={columns}
            dataSource={getTableData()}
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
            rowClassName={(record, index) => {
              if (record.isNewRow) return "bg-gray-100";
              return index % 2 === 0 ? "bg-gray-50" : "bg-white";
            }}
          /> */}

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
  );
};

export default Index;

// import React, { useState } from "react";
// import { Table, Input, Space, Menu, Dropdown, Button, Drawer, Modal, Form } from "antd";
// import { SearchOutlined, ProfileOutlined, EllipsisOutlined, PlusOutlined, DeleteOutlined } from "@ant-design/icons";
// import { MdReportProblem } from "react-icons/md";
// import EditGlobal from "./EditGlobal";
// import AddGlobal from "./AddGlobal";

// const staticData = [
//   {
//     key: "1",
//     name: "Text",
//     value: "Fontsize",
//     modifiedOn: "7 March 2025"
//   },
//   {
//     key: "2",
//     name: "color",
//     value: "Green",
//     modifiedOn: "7 March 2025"
//   },
// ];

// const Index = () => {
//   const [inputSearchText, setInputSearchText] = useState("");
//   const [filteredData, setFilteredData] = useState(staticData);
//   const [drawerVisible, setDrawerVisible] = useState(false);
//   const [selectedUser, setSelectedUser] = useState(null);
//   const [isEditMode, setIsEditMode] = useState(false);
//   const [form] = Form.useForm();

//   const handleSearch = () => {
//     setFilteredData(
//       staticData.filter((item) =>
//         item.firstnamelng.toLowerCase().includes(inputSearchText.toLowerCase())
//       )
//     );
//   };

//   const handleKeyPress = (e) => {
//     if (e.key === "Enter") {
//       handleSearch();
//     }
//   };

//   const handleDrawerOpen = (record = null) => {
//     setSelectedUser(record);
//     setIsEditMode(!!record);
//     setDrawerVisible(true);
//   };

//   const handleDrawerClose = () => {
//     setDrawerVisible(false);
//     setSelectedUser(null);
//   };

//   const handleDelete = (record) => {
//     Modal.confirm({
//       title: "Are you sure you want to delete this user?",
//       content: `${record.firstnamelng} ${record.lastnameLng}`,
//       okText: "Yes",
//       okType: "danger",
//       cancelText: "No",
//       onOk: () => {
//         setFilteredData(filteredData.filter((item) => item.key !== record.key));
//       },
//     });
//   };

//   const columns = [
//     {
//       title: "S. No",
//       dataIndex: "key",
//       key: "key",
//       width: "7%",
//       render: (text, record, index) => index + 1,
//     },
//     {
//       title: "Variable Name",
//       key: "name",
//       width: "270px",
//       render: (_, record) => (
//         <span className="text-gray-500 font-semibold">
//           {record.name}
//         </span>
//       ),
//     },
//     {
//       title: "Variable Value",
//       dataIndex: "value",
//       key: "value",
//       width: "180px",
//     },

//     {
//         title: "Last Modified On",
//         dataIndex: "modifiedOn",
//         key: "modifiedOn",
//         width: "180px",
//       },
//     {
//       title: "Action",
//       key: "action",
//       width: 100,
//       render: (_, record) => {
//         const menu = (
//           <Menu>
//             <Menu.Item key="edit" icon={<ProfileOutlined />} onClick={() => handleDrawerOpen(record)}>
//               Edit
//             </Menu.Item>
//             <Menu.Item key="delete" icon={<DeleteOutlined />} onClick={() => handleDelete(record)}>
//               Delete
//             </Menu.Item>
//           </Menu>
//         );
//         return (
//           <Dropdown overlay={menu} trigger={["click"]} placement="bottomLeft">
//             <Button type="text" icon={<EllipsisOutlined rotate={90} />} className="bg-gray-100 hover:bg-gray-200" />
//           </Dropdown>
//         );
//       },
//     },
//   ];

//   return (
// <div className="bg-gray-100">
//   <h1 className="text-lg font-bold mb-4 flex items-center">
//     <MdReportProblem className="mr-1 text-[15px]" /> Global Settings
//   </h1>
//   <div className="bg-white p-5 rounded-md shadow-md">
//     <div className="flex justify-between items-center mb-4">
//       <Space>
//         <Input
//           placeholder="Search here"
//           prefix={<SearchOutlined />}
//           className="w-[302px]"
//           value={inputSearchText}
//           onChange={(e) => setInputSearchText(e.target.value)}
//           onKeyPress={handleKeyPress}
//           allowClear
//         />
//       </Space>
//       <button className="btn" onClick={() => handleDrawerOpen(null)}>
//         <PlusOutlined /> Add
//       </button>
//     </div>
//     <Table columns={columns} dataSource={filteredData} pagination={false} className="border rounded-md" />
//   </div>

//   <Drawer
//     title={isEditMode ? "Edit Global Setting" : "Add Global Setting"}
//     width={700}
//     visible={drawerVisible}
//     onClose={handleDrawerClose}
//   >
//     {isEditMode ? (
//       <EditGlobal/>
//     ) : (
//       <AddGlobal />
//     )}
//   </Drawer>
// </div>
//   );
// };

// export default Index;
