import React, { useState } from "react";
import { Table, Button, Input, Dropdown, Menu, Switch, Drawer, Select, Form, Steps, } from "antd";
import { SearchOutlined, EditOutlined, DeleteOutlined, EllipsisOutlined, PlusOutlined, UserOutlined, ShareAltOutlined, DollarOutlined, BankOutlined } from "@ant-design/icons";
import type { ColumnsType } from "antd/es/table";
import ReactQuill from "react-quill";

interface Writer {
    key: string;
    name: string;
    newsItems: string;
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
    tds?: string;
    picture?: string;
}

export default function Writer() {
    const [searchTerm, setSearchTerm] = useState<string>("");
    const [data, setData] = useState<Writer[]>([
        { key: "1", name: "Yusuf Kirmani", newsItems: "Breaking News 1", status: "Active" },
        { key: "2", name: "Royal Naidu", newsItems: "Market Update", status: "Inactive" },
    ]);
    const [isDrawerOpen, setIsDrawerOpen] = useState(false);
    const [editingWriter, setEditingWriter] = useState<Writer | null>(null);
    const [form] = Form.useForm();

    const [currentStep, setCurrentStep] = useState(0);

    const steps = [
        { title: "Basic Info", icon: <UserOutlined /> },
        { title: "Social Handle", icon: <ShareAltOutlined /> },
        { title: "Financial Details", icon: <DollarOutlined /> },
        { title: "Bank Details", icon: <BankOutlined /> }
    ];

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

    const handleNext = async () => {
        try {
            await form.validateFields(); // Ensures required fields are filled
            setCurrentStep((prevStep) => prevStep + 1);
        } catch (error) {
            console.error("Validation failed:", error);
        }
    };

    const columns: ColumnsType<Writer> = [
        { title: "#", dataIndex: "key", key: "key", width: 50 },
        // { title: "Name", dataIndex: "name", key: "name", width: 200 },

        {
            title: "Name",
            dataIndex: "name",
            key: "name",
            width: 250,
            render: (text, record) => (
                <div className="flex items-center gap-3">
                    <img
                        src={record.picture || 'https://static.vecteezy.com/system/resources/thumbnails/000/439/863/small/Basic_Ui__28186_29.jpg'}
                        alt="User Avatar"
                        className="w-9 h-9 rounded-md"
                    />
                    <span>{text}</span>
                </div>
            ),
        },

        { title: "News Items", dataIndex: "newsItems", key: "newsItems", width: 250 },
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
            <div className="bg-white p-5 rounded-md shadow-md">

                {/* Search & Add Button */}
                <div className="flex justify-between items-center mb-4">
                    <Input
                        placeholder="Search here"
                        className="w-full lg:w-1/4 rounded-md"
                        prefix={<SearchOutlined />}
                        onChange={(e) => setSearchTerm(e.target.value.toLowerCase())}
                    />
                    <button className="btn" onClick={handleAddNew}>
                        <PlusOutlined />
                        Add
                    </button>
                </div>

                {/* Writers Table */}
                <Table
                    className="border rounded-md"
                    columns={columns}
                    dataSource={data.filter((item) => item.name?.toLowerCase().includes(searchTerm.toLowerCase()))}
                    pagination={{ pageSize: 5 }}
                />
            </div>

            {/* Writer Drawer */}
            <Drawer width="70%" onClose={handleDrawerClose} open={isDrawerOpen} maskClosable={false} destroyOnClose>
                <div className="flex">
                    {/* Left Sidebar - Steps */}
                    <div className="w-1/4 p-4 border-r">
                        <Steps direction="vertical" current={currentStep} onChange={setCurrentStep} >
                            {steps.map((step, index) => (
                                <Steps.Step key={index} title={step.title} icon={step.icon} className="border-b border-red-200 mt-3   " />
                            ))}
                        </Steps>
                    </div>

                    {/* Right Side - Form */}
                    <div className="w-3/4 p-6">
                        <Form
                            layout="vertical"
                            form={form}
                            onFinish={(values) => handleSave(values)}
                            initialValues={{ status: "Active", unit: "Per Article" }}
                        >
                            {/* Step 1: Basic Info */}
                            {currentStep === 0 && (
                                <div className="">
                                    <div className="flex gap-6">


                                        <Form.Item label=" Name In Hindi" name="hindiName" rules={[{ required: true, message: "Please enter the Hindi name" }]}>
                                            <div className="flex gap-2">

                                                <Input placeholder="First name" />
                                                <Input placeholder="Last name" />
                                            </div>
                                        </Form.Item>
                                        <Form.Item label="Name In English" name="name" rules={[{ required: true, message: "Please enter the English name" }]}>
                                            <div className="flex gap-2">

                                                <Input placeholder="First name" />
                                                <Input placeholder="Last name" />
                                            </div>
                                        </Form.Item>
                                    </div>

                                    <div className="flex gap-6 ">


                                        <div className=" w-1/2">

                                            <Form.Item label="News Items" name="newsItems" rules={[{ required: true, message: "Please enter the news items" }]}>
                                                <Input placeholder="Enter here" />
                                            </Form.Item>
                                            <Form.Item label="Status" name="status" valuePropName="checked">
                                                <Switch defaultChecked />
                                            </Form.Item>
                                        </div>
                                        <Form.Item className="w-1/2 border flex items-center justify-center ">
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
                                                    "Add  Image (Optional)"
                                                )}
                                            </label>
                                        </Form.Item>
                                    </div>

                                    <Form.Item label="Description" className="w-full h-[200px]">

                                        <ReactQuill
                                            theme="snow"
                                            placeholder="Enter text ..."
                                            className="h-[130px] w-full"
                                        />
                                    </Form.Item>
                                </div>
                            )}

                            {/* Step 2: Social Handles */}
                            {currentStep === 1 && (
                                <div className="grid grid-cols-3 gap-4">
                                    <Form.Item label="Twitter Handle" name="twitter">
                                        <Input placeholder="Enter Twitter Handle" />
                                    </Form.Item>
                                    <Form.Item label="Facebook Page" name="facebook">
                                        <Input placeholder="Enter Facebook URL" />
                                    </Form.Item>
                                    <Form.Item label="LinkedIn" name="linkedin">
                                        <Input placeholder="Enter LinkedIn Profile" />
                                    </Form.Item>
                                </div>
                            )}

                            {/* Step 3: Financial Details */}
                            {currentStep === 2 && (
                                <>
                                    <div className="grid grid-cols-2 gap-4 ">
                                        <Form.Item label="Amount" name="amount">
                                            <Input placeholder="Enter Amount" />
                                        </Form.Item>
                                        <Form.Item label="Unit" name="unit">
                                            <Select>
                                                <Select.Option value="Per Article">Per Article</Select.Option>
                                                <Select.Option value="Per Word">Per Word</Select.Option>
                                            </Select>
                                        </Form.Item>
                                        <Form.Item label="PAN" name="pan">
                                            <Input placeholder="PAN" />
                                        </Form.Item>
                                        <Form.Item label="TDS (%)" name="tds">
                                            <Input placeholder="Enter TDS Percentage" />
                                        </Form.Item>

                                    </div>


                                </>
                            )}
                            {currentStep === 3 && (
                                <>

                                    <div className="grid grid-cols-3 gap-4">

                                        <Form.Item
                                            label="Branch Name" name="branchName">
                                            <Input placeholder="Enter Branch Name" />
                                        </Form.Item>
                                        <Form.Item
                                            label="Bank Name" name="bankName">
                                            <Input placeholder="Enter Bank Name" />
                                        </Form.Item>
                                        <Form.Item label="Bank Account Number" name="accountNumber">
                                            <Input placeholder="Enter Bank Account Number" />
                                        </Form.Item>
                                        <Form.Item label="IFSC Code" name="ifsc">
                                            <Input placeholder="Enter IFSC Code" />
                                        </Form.Item>
                                        <Form.Item label="Beneficiary Name" name="beneficiaryName">
                                            <Input placeholder="Enter Beneficiary Name" />
                                        </Form.Item>
                                    </div>
                                </>
                            )}

                            {/* Navigation Buttons */}
                            <div className="flex gap-5">
                                {currentStep > 0 && (
                                    <button className="btn2" type="button" onClick={() => setCurrentStep(currentStep - 1)}>
                                        Previous
                                    </button>
                                )}
                                {currentStep < steps.length - 1 ? (
                                    <button className="btn" type="button" onClick={handleNext}>
                                        Next
                                    </button>
                                ) : (
                                    <button className="btn" type="submit">
                                        Save
                                    </button>
                                )}
                            </div>

                        </Form>
                    </div>
                </div>
            </Drawer>

        </div>
    );
}