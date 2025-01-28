import React, { useState } from "react";
import { Table, Button, Input, Dropdown, Menu, Switch, Drawer, Select, Form } from "antd";
import { SearchOutlined, EditOutlined, DeleteOutlined, EllipsisOutlined, PlusOutlined } from "@ant-design/icons";
import type { ColumnsType } from "antd/es/table";
import ReactQuill from "react-quill";

interface Writer {
    key: string;
    name: string;
    email: string;
    status: "Active" | "Inactive";
    hindiName?: string;
    twitter?: string;
    facebook?: string;
    linkedin?: string;
    description?: string;
    amount?: string;
    unit?: string;
    beneficiaryName?: string;
    accountNumber?: string;
    ifsc?: string;
    branchName?: string;
    bankName?: string;
    pan?: string;

}

export default function Writer() {
    const [searchTerm, setSearchTerm] = useState<string>("");
    const [data, setData] = useState<Writer[]>([
        { key: "1", name: "Yusuf Kirmani", email: "yusuf.kirmani@gmail.com", status: "Active" },
        { key: "2", name: "Royal Naidu", email: "royal@gmail.com", status: "Inactive" },
    ]);
    const [isDrawerOpen, setIsDrawerOpen] = useState(false);
    const [editingWriter, setEditingWriter] = useState<Writer | null>(null);
    const [form] = Form.useForm();


    // Handle Opening Drawer
    const handleEdit = (writer: Writer) => {
        setEditingWriter(writer);
        setIsDrawerOpen(true);
        form.setFieldsValue(writer); // Prepopulate fields
    };

    const handleAddNew = () => {
        setEditingWriter(null);
        form.resetFields();

        setIsDrawerOpen(true);
    };

    const handleDrawerClose = () => {
        setIsDrawerOpen(false);
        setEditingWriter(null);
        form.resetFields();

    };

    // Handle Status Change
    const handleStatusChange = (key: string) => {
        setData(data.map((item) => (item.key === key ? { ...item, status: item.status === "Active" ? "Inactive" : "Active" } : item)));
    };


    const [file, setFile] = useState<File | null>(null);



    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const selectedFile = e.target.files?.[0];
        if (selectedFile) {
            setFile(selectedFile);
        }
    };

    // Handle Form Submission

    const handleSave = (values: Writer) => {
        if (editingWriter) {
            // Update existing writer
            setData(data.map((item) => (item.key === editingWriter.key ? { ...item, ...values } : item)));
        } else {
            // Add new writer
            setData([...data, { ...values, key: (data.length + 1).toString(), status: "Active" }]);
        }
        handleDrawerClose();
    };


    const columns: ColumnsType<Writer> = [
        { title: "#", dataIndex: "key", key: "key", width: 50 },
        { title: "Name", dataIndex: "name", key: "name", width: 200 },
        { title: "Email", dataIndex: "email", key: "email", width: 250 },
        {
            title: "Status",
            dataIndex: "status",
            key: "status",
            width: 100,
            render: (status, record) => (
                <Switch checked={status === "Active"} onChange={() => handleStatusChange(record.key)} />
            ),
        },
        {
            title: "Action",
            key: "action",
            width: 100,
            render: (_, record) => {
                const menu = (
                    <Menu>
                        <Menu.Item key="edit" icon={<EditOutlined />} onClick={() => handleEdit(record)}> Edit </Menu.Item>
                        <Menu.Item key="delete" icon={<DeleteOutlined />} danger onClick={() => setData(data.filter((item) => item.key !== record.key))}> Delete </Menu.Item>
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
        <div className="bg-gray-100 ">
            <h1 className="text-lg font-bold mb-4">Writers</h1>

            {/* Search & Add Button */}
            <div className="flex justify-between items-center mb-4">
                <Input
                    placeholder="Search Writers"
                    className="w-full lg:w-1/4 rounded-md"
                    prefix={<SearchOutlined />}
                    onChange={(e) => setSearchTerm(e.target.value.toLowerCase())}
                />
                <button className="btn" onClick={handleAddNew}>
                    <PlusOutlined /> Add New Writer
                </button>
            </div>

            {/* Writers Table */}
            <Table
                className="border rounded-md"
                columns={columns}
                dataSource={data.filter((item) => item.name.toLowerCase().includes(searchTerm))}
                pagination={{ pageSize: 5 }}
            />

            {/* Writer Drawer */}
            <Drawer title={editingWriter ? "Edit Writer" : "Add New Writer"} width={1070} onClose={handleDrawerClose} open={isDrawerOpen} maskClosable={false} destroyOnClose>
                <Form
                    layout="vertical"
                    form={form}
                    onFinish={handleSave}
                    initialValues={{ status: "Active", unit: "Per Article" }}
                >
                    {/* Writer Names */}
                    <div className=" grid grid-cols-2 gap-4">

                        <Form.Item
                            label="Writer Name (In Hindi)"
                            name="hindiName"
                            rules={[{ required: true, message: "Please enter the Hindi name" }]}
                        >
                            <Input placeholder="Enter Hindi Name" />
                        </Form.Item>
                        <Form.Item
                            label="Writer Name (In English)"
                            name="name"
                            rules={[{ required: true, message: "Please enter the English name" }]}
                        >
                            <Input placeholder="Enter English Name" />
                        </Form.Item>
                    </div>

                    {/* Email & Twitter , Facebook & LinkedIn Handle  */}
                    <div className="  grid grid-cols-4 gap-4">
                        <Form.Item label="Email" name="email" rules={[{ required: true, type: "email", message: "Please enter a valid email" }]}>
                            <Input placeholder="Enter Email" />
                        </Form.Item>
                        <Form.Item label="Twitter Handle" name="twitter">
                            <Input placeholder="Enter Twitter Handle" />
                        </Form.Item>
                        <Form.Item label="Facebook Page" name="facebook">
                            <Input placeholder="Enter Facebook URL" />
                        </Form.Item>
                        <Form.Item label="LinkedIn" name="linkedin" >
                            <Input placeholder="Enter LinkedIn Profile" />
                        </Form.Item>
                    </div>

                    {/* Image Upload */}
                    <div className="flex my-4 justify-between items-center gap-4 h-44">
                        <Form.Item className="w-1/3 border flex items-center justify-center h-full">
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
                                    <span className="text-red-600">File Uploaded: {file.name}</span>
                                ) : (
                                    "Add Writer Image (Optional)"
                                )}
                            </label>
                        </Form.Item>
                        <Form.Item className="w-3/4 h-full">
                            <ReactQuill
                                theme="snow"
                                placeholder="Enter text ..."
                                className="h-[134px]"
                            />
                        </Form.Item>
                    </div>

                    {/* Amount & Unit */}
                    <div className="  grid grid-cols-3 gap-4">

                        <div className=" grid grid-cols-2 gap-4">

                            <Form.Item label="Amount" name="amount">
                                <Input placeholder="Enter Amount" />
                            </Form.Item>
                            <Form.Item label="Unit" name="unit">
                                <Select>
                                    <Select.Option value="Per Article">Per Article</Select.Option>
                                    <Select.Option value="Per Word">Per Word</Select.Option>
                                </Select>
                            </Form.Item>
                        </div>

                        {/* Bank Details */}
                        <Form.Item
                            label="Beneficiary Name" name="beneficiaryName">
                            <Input placeholder="Enter Beneficiary Name" />
                        </Form.Item>
                        <Form.Item label="Bank Account Number" name="accountNumber">
                            <Input placeholder="Enter Bank Account Number" />
                        </Form.Item>
                    </div>

                    <div className="  grid grid-cols-3 gap-4">
                        <Form.Item label="IFSC Code" name="ifsc">
                            <Input placeholder="Enter IFSC Code" />
                        </Form.Item>

                        <Form.Item
                            label="Branch Name" name="branchName">
                            <Input placeholder="Enter Branch Name" disabled />
                        </Form.Item>
                        <Form.Item
                            label="Bank Name" name="bankName">
                            <Input placeholder="Enter Bank Name" disabled />
                        </Form.Item>
                    </div>

                    {/*PAN, Status & Delete Option */}
                    <div className="  grid grid-cols-3 gap-4">
                        <div>
                            <label className="mb-2 block font-semibold text-gray-700 ">PAN Details</label>
                            <Input placeholder="PAN" />
                        </div>
                        <div>
                            <label className="mb-2 block font-semibold text-gray-700">Status</label>
                            <Select defaultValue="Active" className="w-full">
                                <Select.Option value="Active">Active</Select.Option>
                                <Select.Option value="Inactive">Inactive</Select.Option>
                            </Select>
                        </div>
                        <div>
                            <label className="mb-2 block font-semibold text-gray-700">Delete</label>
                            <Select defaultValue="No" className="w-full">
                                <Select.Option value="No">No</Select.Option>
                                <Select.Option value="Yes">Yes</Select.Option>
                            </Select>
                        </div>
                    </div>

                    {/* Save Button */}
                    <div className="my-6 ">
                        <button className="btn" onClick={handleDrawerClose}>
                            Save Writer
                        </button>
                    </div>
                </Form>
            </Drawer>
        </div>
    );
}