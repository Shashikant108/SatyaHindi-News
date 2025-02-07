



// import { useEffect, useState } from "react";
// import { Table, Button, Input, Dropdown, Menu, Switch, Drawer, Select, Form, Steps, notification, } from "antd";
// import { SearchOutlined, EditOutlined, DeleteOutlined, EllipsisOutlined, PlusOutlined, UserOutlined, ShareAltOutlined, DollarOutlined, BankOutlined } from "@ant-design/icons";
// import type { ColumnsType } from "antd/es/table";
// import ReactQuill from "react-quill";
// import { ApiResult } from "../../utils/api-common";
// import featuredFetch from "../../utils/featured-fetch";
// import { createQueryString } from "../../utils/helpers";

// interface Writer {
//     ID: Number;
//     EnglishName: string;
//     HindiName: string;
//     firstName: string;
//     firstNameLng: string;
//     lastName: string;
//     lastNameLng: string;
//     newsItems: Number;
//     status: "Active" | "Inactive";
//     hindiName?: string;
//     twitter?: string;
//     facebook?: string;
//     linkedin?: string;
//     description?: string;
//     amount?: string;
//     unit?: Number;
//     beneficiaryName?: string;
//     accountNumber?: string;
//     ifsc?: string;
//     branchName?: string;
//     bankName?: string;
//     pan?: string;
//     tds?: string;
//     picture?: string;
// }
// export default function Writer() {
//     const [searchTerm, setSearchTerm] = useState<string>("");
//     // const [debouncedSearch, setDebouncedSearch] = useState("");
//     const [data, setData] = useState<Writer[]>([]);
//     const [isDrawerOpen, setIsDrawerOpen] = useState(false);
//     const [loading, setLoading] = useState(false);
//     const [totalRecords, setTotalRecords] = useState(0);
//     const [form] = Form.useForm();
//     const [currentStep, setCurrentStep] = useState(0);
//     const [pageSize, setPageSize] = useState(50);
//     const [page, setPage] = useState(4);
//     const [description, setDescription] = useState("");  // Local state to hold the description
//     const [file, setFile] = useState<File | null>(null);
//     const [imageUrl, setImageUrl] = useState<string | null>(null);
//     const handleDescriptionChange = (value: string) => {
//         setDescription(value);  // Update the local state with the content of ReactQuill
//         form.setFieldsValue({ description: value });  // Update the form value
//     };
//     const [editInfo, setEditInfo] = useState<any>(null); // Store fetched data for editing


//     const [formData, setFormData] = useState({
//         personalDetails: {},
//         profileDetails: {},
//         socialMedia: {},
//         financialDetails: {},
//     });


//     // useEffect(() => {
//     //     const handler = setTimeout(() => {
//     //         setDebouncedSearch(searchTerm);
//     //     }, 500);  // ✅ 500ms delay for better performance

//     //     return () => clearTimeout(handler);
//     // }, [searchTerm]);

//     useEffect(() => {
//         fetchWriters();
//     }, [page, pageSize, searchTerm]);
//     const fetchWriters = async () => {
//         try {
//             setLoading(true);

//             const query = createQueryString({
//                 page,
//                 recPerPage: pageSize,
//                 q: searchTerm,
//                 orderBy: "asc",
//             });

//             //   console.log("Fetching data with query:", query);  // Debugging

//             const response = await featuredFetch<ApiResult<any>>({
//                 input: `writer/list?${query}`,
//                 init: {
//                     method: "GET",
//                     headers: {
//                         source: "web-admin",
//                         "Content-Type": "application/json",
//                         Authorization: `Bearer ${localStorage.getItem("CMS_TOKEN")}`,
//                     },
//                 },
//             });
//             //     console.log("API Response:", response); // Debugging
//             if (response && response.status === 1) {
//                 const fetchedData: Writer[] = response.payload.data.map((writer: any) => ({
//                     ID: writer.ID.toString(),
//                     EnglishName: `${writer.personalDetails.firstName} ${writer.personalDetails.lastName}`,
//                     HindiName: `${writer.personalDetails.firstNameLng} ${writer.personalDetails.lastNameLng}`,
//                     picture: writer.personalDetails.picture || "https://static.vecteezy.com/system/resources/thumbnails/000/439/863/small/Basic_Ui__28186_29.jpg",
//                     description: writer.profileDetails.about,
//                     status: writer.profileDetails.status === 1 ? "Active" : "Inactive",
//                 }));

//                 setData(fetchedData);

//                 // ✅ Set total records correctly
//                 const total = response.payload.paginationInfo?.total;
//                 if (total !== undefined) {
//                     setTotalRecords(total);
//                     //             console.log("Total Records Set:", total); // Debugging
//                 } else {
//                     console.error("Error: `paginationInfo.total` is missing in API response");
//                 }
//             } else {
//                 console.error("Failed to fetch writers.");
//             }
//         } catch (error) {
//             console.error("Error fetching writers:", error);
//         } finally {
//             setLoading(false);
//         }
//     };

//     const handleStatusChange = (ID: Number) => {
//         setData((prevData) =>
//             prevData.map((item) =>
//                 item.ID === ID ? { ...item, status: item.status === "Active" ? "Inactive" : "Active" } : item
//             )
//         );
//     };

//     const handleDrawerClose = () => {
//         setIsDrawerOpen(false);
//         setEditInfo(null);
//         form.resetFields();
//     };

//     const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
//         const selectedFile = e.target.files?.[0] || null;
//         if (selectedFile) {
//             setFile(selectedFile);
//             await uploadImage(selectedFile);
//         }
//     };

//     // Upload Image to API using featuredFetch
//     const uploadImage = async (file: File) => {
//         try {
//             setLoading(true);
//             const formData = new FormData();
//             formData.append("file", file);

//             const response = await featuredFetch<ApiResult<any>>({
//                 input: "upload/media/local",
//                 init: {
//                     method: "POST",
//                     headers: {
//                         Authorization: `Bearer ${localStorage.getItem("CMS_TOKEN")}`,
//                     },
//                     body: formData,
//                 },
//             });

//             if (response && response.status === 1 && response.payload.length > 0) {
//                 setImageUrl(response.payload[0].url); // API response se URL set kar rahe hain
//                 console.log(response.payload[0].url, "imageurl");
//             } else {
//                 console.error("Image upload failed.");
//             }
//         } catch (error) {
//             console.error("Error uploading image:", error);
//         } finally {
//             setLoading(false);
//         }
//     };


//     const getStepData = (values: any) => ({
//         ...(currentStep === 0 && {
//             personalDetails: {
//                 firstName: values.firstName || editInfo?.personalDetails?.firstName || "",
//                 lastName: values.lastName || editInfo?.personalDetails?.lastName || "",
//                 firstNameLng: values.firstNameLng || editInfo?.personalDetails?.firstNameLng || "",
//                 lastNameLng: values.lastNameLng || editInfo?.personalDetails?.lastNameLng || "",
//                 email: values.email || editInfo?.personalDetails?.email || "",
//                 picture: imageUrl ? imageUrl : editInfo?.personalDetails?.picture || "https://static.vecteezy.com/system/resources/thumbnails/000/439/863/small/Basic_Ui__28186_29.jpg",
//             },
//             profileDetails: {
//                 about: values.description || editInfo?.profileDetails?.about || "",
//             },
//         }),
//         ...(currentStep === 1 && {
//             socialMedia: {
//                 twitter: values.twitter || editInfo?.socialMedia?.twitter || "",
//                 facebook: values.facebook || editInfo?.socialMedia?.facebook || "",
//                 linkedin: values.linkedin || editInfo?.socialMedia?.linkedin || "",
//             },
//         }),
//         ...(currentStep === 2 && {
//             financialDetails: {
//                 ...formData.financialDetails, // Keep existing financial data intact
//                 unit: typeof values.unit === "number" ? values.unit : Number(values.unit) || editInfo?.financialDetails?.unit || 0,
//                 amount: values.amount || editInfo?.financialDetails?.amount || "",
//                 PAN: values.pan || editInfo?.financialDetails?.PAN || "",
//                 tds: values.tds || editInfo?.financialDetails?.tds || "",
//             },
//         }),
//         ...(currentStep === 3 && {
//             bankDetails: {
//                 IFSC: values.ifsc || editInfo?.bankDetails?.IFSC || "",
//                 bankName: values.bankName || editInfo?.bankDetails?.bankName || "",
//                 branchName: values.branchName || editInfo?.bankDetails?.branchName || "",
//                 accountNumber: values.accountNumber || editInfo?.bankDetails?.accountNumber || "",
//                 beneficiary: values.beneficiaryName || editInfo?.bankDetails?.beneficiary || "",
//             },
//         }),
//     });

//     const handleSave = async () => {
//         try {
//             const values = await form.validateFields(); // Validate form fields
//             const finalData = { ...formData, ...getStepData(values) }; // Combine form data with any additional data

//             console.log("✅ Final Saved Data:", finalData);

//             setFormData(finalData); // Update the form data state
//             form.setFieldsValue(finalData); // Prevent form reset on save

//             const token = localStorage.getItem("CMS_TOKEN");
//             let url = "";
//             let method: "POST" | "PUT" = "POST";   // If editing an existing writer, use PUT
//             console.log(editInfo, "editInfo");
//             if (editInfo) {
//                 url = `writer/update/${editInfo.ID}`; // Use PUT for updating existing data
//                 method = "PUT";
//             } else {
//                 url = "writer/add"; // Use POST for adding new data
//             }

//             const response = await featuredFetch<ApiResult<any>>({
//                 input: url,
//                 init: {
//                     method,
//                     headers: {
//                         "Content-Type": "application/json",
//                         Authorization: `Bearer ${token}`,
//                         source: "web-admin",
//                     },
//                     body: JSON.stringify(finalData),
//                 },
//             });

//             if (response && response.status === 1) {
//                 fetchWriters(); // Refresh the list after saving
//                 handleDrawerClose(); // Close the drawer only on success
//                 setEditInfo(null); // Reset editInfo
//             } else {
//                 notification.error({
//                     message: "Failed to save writer data.",
//                     placement: "top",
//                 });
//             }
//         } catch (error) {
//             notification.error({
//                 message: "An error occurred while saving the writer.",
//                 placement: "top",
//             });

//             console.error("❌ Error saving writer:", error);
//         }
//     };


//     const handleNext = async () => {
//         try {
//             const values = await form.validateFields();
//             setFormData((prevData) => ({
//                 ...prevData,
//                 ...getStepData(values),
//             }));
//             setCurrentStep((prev) => prev + 1);
//         } catch (error) {
//             console.error("Validation failed:", error);
//         }
//     };

//     const handleDelete = async (writerId: any) => {
//         // Delete writer using the writerId
//         console.log("✅ Deleting writer with ID:", writerId.ID);

//         try {
//             const token = localStorage.getItem("CMS_TOKEN");

//             // Call the Delete API
//             const response = await featuredFetch<ApiResult<any>>({
//                 input: `writer/delete/${writerId.ID}`, // Use writer's ID to delete
//                 init: {
//                     method: "DELETE", // Use DELETE method
//                     headers: {
//                         "Content-Type": "application/json",
//                         Authorization: `Bearer ${token}`,
//                         source: "web-admin",
//                     },
//                 },
//             });

//             if (response && response.status === 1) {
//                 // Successfully deleted, update the table data
//                 setData((prevData) => prevData.filter((item) => item.ID !== writerId.ID)); // Remove deleted writer from state
//                 notification.success({
//                     message: "Writer deleted successfully.",
//                     placement: "top",
//                 });
//             } else {
//                 notification.error({
//                     message: "Failed to delete writer.",
//                     placement: "top",
//                 });
//             }
//         } catch (error) {
//             console.error("❌ Error deleting writer:", error);
//             notification.error({
//                 message: "An error occurred while deleting the writer.",
//                 placement: "top",
//             });
//         }
//     };



//     const handleEdit = async (writerId: any) => {
//         // Fetch writer details using the ID
//         console.log("✅ Editing writer with ID:", writerId);
//         try {
//             const token = localStorage.getItem("CMS_TOKEN");

//             const response = await featuredFetch<ApiResult<any>>({
//                 input: `writer/details/${writerId.ID}`, // Fetch by ID
//                 init: {
//                     method: "GET",
//                     headers: {
//                         "Content-Type": "application/json",
//                         Authorization: `Bearer ${token}`,
//                         source: "web-admin",
//                     },
//                 },
//             });

//             if (response && response.status === 1) {
//                 console.log("✅ Fetched Writer Data:", response.payload);
//                 setEditInfo(response.payload); // Store fetched data into the state
//                 form.setFieldsValue({
//                     // Pre-fill the form with the writer's data
//                     firstName: response.payload.personalDetails.firstName,
//                     lastName: response.payload.personalDetails.lastName,
//                     firstNameLng: response.payload.personalDetails.firstNameLng,
//                     lastNameLng: response.payload.personalDetails.lastNameLng,
//                     email: response.payload.personalDetails.email,
//                     picture: response.payload.personalDetails.picture || "default_picture_url",
//                     description: response.payload.profileDetails.about,
//                     twitter: response.payload.socialMedia.twitter,
//                     facebook: response.payload.socialMedia.facebook,
//                     linkedin: response.payload.socialMedia.linkedin,
//                     unit: response.payload.financialDetails.unit,
//                     amount: response.payload.financialDetails.amount,
//                     pan: response.payload.financialDetails.PAN,
//                     tds: response.payload.financialDetails.TDS,
//                     ifsc: response.payload.bankDetails.IFSC,
//                     bankName: response.payload.bankDetails.bankName,
//                     branchName: response.payload.bankDetails.branchName,
//                     accountNumber: response.payload.bankDetails.accountNumber,
//                     beneficiaryName: response.payload.bankDetails.beneficiary,
//                 });
//                 setIsDrawerOpen(true); // Open the drawer for editing
//             } else {
//                 notification.error({
//                     message: "Failed to fetch writer data.",
//                     placement: "top",
//                 });
//             }
//         } catch (error) {
//             console.error("❌ Error fetching writer data:", error);
//             notification.error({
//                 message: "An error occurred while fetching writer data.",
//                 placement: "top",
//             });
//         }
//     };





//     // In your `handleAddNew`, reset the form and open the drawer for a new writer



//     const handleAddNew = () => {
//         setEditInfo(null); // Reset the editing writer to null (creating a new one)
//         form.resetFields(); // Reset the form fields
//         setIsDrawerOpen(true); // Open the drawer
//     };




//     const steps = [
//         { title: "Basic Info", icon: <UserOutlined /> },
//         { title: "Social Handle", icon: <ShareAltOutlined /> },
//         { title: "Financial Details", icon: <DollarOutlined /> },
//         { title: "Bank Details", icon: <BankOutlined /> }
//     ];




//     const columns: ColumnsType<Writer> = [
//         {
//             title: "S. No",
//             dataIndex: "serial",
//             ID: "serial",
//             width: 50,
//             render: (_: any, __: Writer, index: number) => {
//                 return (page - 1) * pageSize + index + 1; // Adjust serial number based on current page and page size
//             },
//         }, {
//             title: "Name",
//             dataIndex: "name",
//             ID: "name",
//             width: 250,
//             render: (_, record) => (
//                 <div className="flex items-center gap-3">
//                     <img
//                         src={record.picture || "https://static.vecteezy.com/system/resources/thumbnails/000/439/863/small/Basic_Ui__28186_29.jpg"}
//                         alt="User Avatar"
//                         className="w-9 h-9 rounded-md"
//                     />
//                     <div>
//                         <span className="">{record.HindiName}</span>
//                         <br />
//                         <span className="">{record.EnglishName}</span>
//                     </div>
//                 </div>
//             ),
//         },
//         { title: "News Items", dataIndex: "newsItems", ID: "newsItems", width: 250 },
//         {
//             title: "Status", dataIndex: "status", ID: "status", width: 100, render: (status, record) => (
//                 <Switch checked={status === "Active"} onChange={() => handleStatusChange(record.ID)} />


//             ),
//         },
//         {
//             title: "Action",
//             ID: "action",
//             width: 100,
//             render: (_, record) => (
//                 <Dropdown
//                     overlay={
//                         <Menu>
//                             <Menu.Item ID="edit" icon={<EditOutlined />} onClick={() => handleEdit(record)}>
//                                 Edit
//                             </Menu.Item>
//                             <Menu.Item ID="delete" icon={<DeleteOutlined />} danger onClick={() => handleDelete(record)}>
//                                 Delete
//                             </Menu.Item>

//                         </Menu>
//                     }
//                     trigger={["click"]}
//                     placement="bottomRight"
//                 >
//                     <Button type="text" className="bg-gray-200" icon={<EllipsisOutlined rotate={90} />} />
//                 </Dropdown>
//             ),
//         },
//     ];
//     return (
//         <div className="bg-gray-100 ">
//             <h1 className="text-lg font-bold mb-4">Writers</h1>
//             <div className="bg-white p-5 rounded-md shadow-md">

//                 {/* Search & Add Button */}
//                 <div className="flex justify-between items-center mb-4">
//                     <Input
//                         placeholder="Search here"
//                         className="w-full lg:w-1/4 rounded-md"
//                         prefix={<SearchOutlined />}
//                         onChange={(e) => setSearchTerm(e.target.value.toLowerCase())}
//                     />
//                     <button className="btn" onClick={handleAddNew}>
//                         <PlusOutlined />
//                         Add
//                     </button>
//                 </div>

//                 {/* Writers Table */}
//                 <Table
//                     className="border rounded-md"
//                     columns={columns}
//                     dataSource={data}
//                     loading={loading}
//                     rowKey="ID" // ✅ Yahan `ID` specify karein taaki unique key ka issue solve ho

//                     pagination={{
//                         current: page,
//                         pageSize: pageSize,
//                         total: totalRecords,  // ✅ Fix: Use `paginationInfo.total`
//                         showSizeChanger: true,
//                         pageSizeOptions: ["10", "20", "50", "100"],
//                         showTotal: (total, range) => `Showing ${range[0]}-${range[1]} of ${total} records`,  // ✅ Add this line

//                         onChange: (newPage, newPageSize) => {
//                             //   console.log("Page changed:", newPage, "PageSize:", newPageSize);  // Debugging
//                             setPage(newPage);
//                             setPageSize(newPageSize);
//                         },
//                     }}
//                 />

//             </div>

//             {/* Writer Drawer */}
//             <Drawer width="70%" onClose={handleDrawerClose} open={isDrawerOpen} maskClosable={false}>
//                 <div className="flex">
//                     <div className="w-1/4 p-4 border-r">

//                         <Steps direction="vertical" current={currentStep} onChange={setCurrentStep} >
//                             {steps.map((step, index) => (
//                                 <Steps.Step ID={index} title={step.title} icon={step.icon} />
//                             ))}
//                         </Steps>
//                     </div>

//                     <div className="w-3/4 p-6">
//                         <Form form={form} layout="vertical">
//                             {currentStep === 0 && (
//                                 <div className="">
//                                     <div className="flex gap-6">
//                                         {/* Name In Hindi */}
//                                         <div>
//                                             <Form.Item
//                                                 label={<span className="text-sm font-medium text-gray-600"><span className="text-red-500 ">*</span> Name In Hindi </span>}
//                                             >
//                                                 <div className="flex gap-4">
//                                                     <Form.Item name="firstNameLng" rules={[{ required: true, message: "Please enter first name in Hindi" }]} noStyle>
//                                                         <Input placeholder="First name" />
//                                                     </Form.Item>
//                                                     <Form.Item name="lastNameLng" rules={[{ required: true, message: "Please enter last name in Hindi" }]} noStyle>
//                                                         <Input placeholder="Last name" />
//                                                     </Form.Item>
//                                                 </div>
//                                             </Form.Item>
//                                         </div>

//                                         {/* Name In English */}
//                                         <div>
//                                             <Form.Item
//                                                 label={<span className="text-sm font-medium text-gray-600"><span className="text-red-500">*</span> Name In English </span>}
//                                             >
//                                                 <div className="flex gap-4">
//                                                     <Form.Item name="firstName" rules={[{ required: true, message: "Please enter first name in English" }]} noStyle>
//                                                         <Input placeholder="First name" />
//                                                     </Form.Item>
//                                                     <Form.Item name="lastName" rules={[{ required: true, message: "Please enter last name in English" }]} noStyle>
//                                                         <Input placeholder="Last name" />
//                                                     </Form.Item>
//                                                 </div>
//                                             </Form.Item>
//                                         </div>
//                                     </div>


//                                     <div className="flex gap-6 ">
//                                         <div className=" w-1/2">

//                                             <Form.Item label="Email" name="email" rules={[{ required: true, message: "Please enter the field" }]}>
//                                                 <Input placeholder="Enter here" />
//                                             </Form.Item>
//                                             <Form.Item label="Status" name="status" valuePropName="checked">
//                                                 <Switch defaultChecked />
//                                             </Form.Item>
//                                         </div>
//                                         <Form.Item className="w-1/2 border flex items-center justify-center ">
//                                             <input
//                                                 type="file"
//                                                 id="category-image"
//                                                 accept="image/*"
//                                                 style={{ display: "none" }}
//                                                 onChange={handleFileChange}
//                                             />
//                                             <label
//                                                 htmlFor="category-image"
//                                                 className="cursor-pointer flex flex-col justify-center items-center gap-y-3 text-gray-500 hover:text-red-700"
//                                             >
//                                                 <PlusOutlined />
//                                                 {file ? (
//                                                     <span className="text-red-600">File Uploaded: {file.name}</span>
//                                                 ) : (
//                                                     "Add  Image (Optional)"
//                                                 )}
//                                             </label>
//                                         </Form.Item>
//                                     </div>

//                                     {/* <Form.Item label="Description" className="w-full h-[200px]">

//                                         <ReactQuill
//                                             theme="snow"
//                                             placeholder="Enter text ..."
//                                             className="h-[130px] w-full"
//                                         />
//                                     </Form.Item> */}

//                                     <Form.Item
//                                         label="Description"
//                                         name="description"
//                                         className="w-full h-[200px]"
//                                         rules={[{ required: true, message: "Please enter a description" }]}
//                                     >
//                                         <ReactQuill
//                                             theme="snow"
//                                             placeholder="Enter text ..."
//                                             className="h-[130px] w-full"
//                                             value={description}
//                                             onChange={handleDescriptionChange}  // Attach the handler to the onChange event
//                                         />
//                                     </Form.Item>
//                                 </div>
//                             )}

//                             {currentStep === 1 && (
//                                 <div className="grid grid-cols-3 gap-4">
//                                     <Form.Item label="Twitter Handle" name="twitter">
//                                         <Input placeholder="Enter Twitter Handle" />
//                                     </Form.Item>
//                                     <Form.Item label="Facebook Page" name="facebook">
//                                         <Input placeholder="Enter Facebook URL" />
//                                     </Form.Item>
//                                     <Form.Item label="LinkedIn" name="linkedin">
//                                         <Input placeholder="Enter LinkedIn Profile" />
//                                     </Form.Item>
//                                 </div>
//                             )}

//                             {currentStep === 2 && (
//                                 <div className="grid grid-cols-2 gap-4">
//                                     <Form.Item label="Amount" name="amount" rules={[{ required: true }]}>
//                                         <Input placeholder="Enter Amount" />
//                                     </Form.Item>
//                                     <Form.Item label="Unit" name="unit" rules={[{ required: true }]}>
//                                         <Select>
//                                             <Select.Option value={0}>0</Select.Option>
//                                             <Select.Option value={1}>1</Select.Option>
//                                         </Select>
//                                     </Form.Item>
//                                     <Form.Item label="PAN" name="pan" rules={[{ required: true }]}>
//                                         <Input placeholder="Enter PAN" />
//                                     </Form.Item>
//                                     <Form.Item label="TDS (%)" name="tds" rules={[{ required: true }]}>
//                                         <Input placeholder="Enter TDS Percentage" />
//                                     </Form.Item>
//                                 </div>
//                             )}

//                             {currentStep === 3 && (
//                                 <div className="grid grid-cols-3 gap-4">
//                                     <Form.Item label="Branch Name" name="branchName" rules={[{ required: true }]}>
//                                         <Input placeholder="Enter Branch Name" />
//                                     </Form.Item>
//                                     <Form.Item label="Bank Name" name="bankName" rules={[{ required: true }]}>
//                                         <Input placeholder="Enter Bank Name" />
//                                     </Form.Item>
//                                     <Form.Item label="Bank Account Number" name="accountNumber" rules={[{ required: true }]}>
//                                         <Input placeholder="Enter Bank Account Number" />
//                                     </Form.Item>
//                                     <Form.Item label="IFSC Code" name="ifsc" rules={[{ required: true }]}>
//                                         <Input placeholder="Enter IFSC Code" />
//                                     </Form.Item>
//                                     <Form.Item label="Beneficiary Name" name="beneficiaryName" rules={[{ required: true }]}>
//                                         <Input placeholder="Enter Beneficiary Name" />
//                                     </Form.Item>
//                                 </div>
//                             )}

//                             <div className="flex gap-5 mt-4">
//                                 {currentStep > 0 && (
//                                     <button className="btn2" type="button" onClick={() => setCurrentStep(currentStep - 1)}>
//                                         Previous
//                                     </button>
//                                 )}
//                                 {currentStep < 3 ? (
//                                     <button className="btn" type="button" onClick={handleNext}>
//                                         Next
//                                     </button>
//                                 ) : (
//                                     <button className="btn" type="button" onClick={handleSave}>
//                                         Save
//                                     </button>
//                                 )}
//                             </div>
//                         </Form>
//                     </div>
//                 </div >
//             </Drawer >
//         </div >
//     );
// }








import { useEffect, useState } from "react";
import { Table, Button, Input, Dropdown, Menu, Switch, Drawer, Select, Form, Steps, notification, } from "antd";
import { SearchOutlined, EditOutlined, DeleteOutlined, EllipsisOutlined, PlusOutlined, UserOutlined, ShareAltOutlined, DollarOutlined, BankOutlined } from "@ant-design/icons";
import type { ColumnsType } from "antd/es/table";
import ReactQuill from "react-quill";
import { ApiResult } from "../../utils/api-common";
import featuredFetch from "../../utils/featured-fetch";
import { createQueryString } from "../../utils/helpers";

interface Writer {
    ID: Number;
    EnglishName: string;
    HindiName: string;
    firstName: string;
    firstNameLng: string;
    lastName: string;
    lastNameLng: string;
    newsItems: Number;
    status: "Active" | "Inactive";
    hindiName?: string;
    twitter?: string;
    facebook?: string;
    linkedin?: string;
    description?: string;
    amount?: string;
    unit?: Number;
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
    // const [debouncedSearch, setDebouncedSearch] = useState("");
    const [data, setData] = useState<Writer[]>([]);
    const [isDrawerOpen, setIsDrawerOpen] = useState(false);
    const [loading, setLoading] = useState(false);
    const [totalRecords, setTotalRecords] = useState(0);
    const [form] = Form.useForm();
    const [currentStep, setCurrentStep] = useState(0);

    const [pageSize, setPageSize] = useState(50);
    const [page, setPage] = useState(4);
    const [description, setDescription] = useState("");  // Local state to hold the description
    const [file, setFile] = useState<File | null>(null);
    const [imageUrl, setImageUrl] = useState<string | null>(null);

    const handleDescriptionChange = (value: string) => {
        setDescription(value);  // Update the local state with the content of ReactQuill
        form.setFieldsValue({ description: value });  // Update the form value
    };
    const [editInfo, setEditInfo] = useState<any>(null); // Store fetched data for editing

    // console.log("editInfo,", editInfo)


    const steps = [
        { title: "Basic Info", icon: <UserOutlined /> },
        { title: "Social Handle", icon: <ShareAltOutlined /> },
        { title: "Financial Details", icon: <DollarOutlined /> },
        { title: "Bank Details", icon: <BankOutlined /> }
    ];

    // const [completedSteps, setCompletedSteps] = useState<boolean[]>(Array(steps.length).fill(false));
    // // const [visitedSteps, setVisitedSteps] = useState<boolean[]>(Array(steps.length).fill(false));

    // const handleStepChange = (nextStep: number) => {
    //     const allCompleted = completedSteps.every((step) => step);

    //     // Pichle steps pe kabhi bhi ja sakein, but aage tabhi jaayein jab previous step complete ho
    //     if (nextStep <= currentStep || completedSteps[nextStep - 1] || allCompleted) {
    //         setCurrentStep(nextStep);
    //     }
    // };

    // const handleSaveStep = (stepIndex: number) => {
    //     const updatedCompletedSteps = [...completedSteps];
    //     updatedCompletedSteps[stepIndex] = true;
    //     setCompletedSteps(updatedCompletedSteps);

    //     // Mark step as visited
    //     const updatedVisitedSteps = [...visitedSteps];
    //     updatedVisitedSteps[stepIndex] = true;
    //     setVisitedSteps(updatedVisitedSteps);

    //     // Move to next step if available
    //     if (stepIndex + 1 < steps.length) {
    //         setCurrentStep(stepIndex + 1);
    //     }
    // };



    const [formData, setFormData] = useState({
        personalDetails: {},
        profileDetails: {},
        socialMedia: {},
        financialDetails: {},
    });


    // useEffect(() => {
    //     const handler = setTimeout(() => {
    //         setDebouncedSearch(searchTerm);
    //     }, 500);  // ✅ 500ms delay for better performance

    //     return () => clearTimeout(handler);
    // }, [searchTerm]);

    useEffect(() => {
        fetchWriters();
    }, [page, pageSize, searchTerm]);
    const fetchWriters = async () => {
        try {
            setLoading(true);

            const query = createQueryString({
                page,
                recPerPage: pageSize,
                q: searchTerm,
                orderBy: "asc",
            });

            //   console.log("Fetching data with query:", query);  // Debugging

            const response = await featuredFetch<ApiResult<any>>({
                input: `writer/list?${query}`,
                init: {
                    method: "GET",
                    headers: {
                        source: "web-admin",
                        "Content-Type": "application/json",
                        Authorization: `Bearer ${localStorage.getItem("CMS_TOKEN")}`,
                    },
                },
            });
            //     console.log("API Response:", response); // Debugging
            if (response && response.status === 1) {
                const fetchedData: Writer[] = response.payload.data.map((writer: any) => ({
                    ID: writer.ID.toString(),
                    EnglishName: `${writer.personalDetails.firstName} ${writer.personalDetails.lastName}`,
                    HindiName: `${writer.personalDetails.firstNameLng} ${writer.personalDetails.lastNameLng}`,
                    picture: writer.personalDetails.picture || "https://static.vecteezy.com/system/resources/thumbnails/000/439/863/small/Basic_Ui__28186_29.jpg",
                    description: writer.profileDetails.about,
                    status: writer.profileDetails.status === 1 ? "Active" : "Inactive",
                }));
                setData(fetchedData);

                // ✅ Set total records correctly
                const total = response.payload.paginationInfo?.total;
                if (total !== undefined) {
                    setTotalRecords(total);
                    //             console.log("Total Records Set:", total); // Debugging
                } else {
                    console.error("Error: `paginationInfo.total` is missing in API response");
                }
            } else {
                console.error("Failed to fetch writers.");
            }
        } catch (error) {
            console.error("Error fetching writers:", error);
        } finally {
            setLoading(false);
        }
    };

    const handleStatusChange = (ID: Number) => {
        setData((prevData) =>
            prevData.map((item) =>
                item.ID === ID ? { ...item, status: item.status === "Active" ? "Inactive" : "Active" } : item
            )
        );
    };

    const handleDrawerClose = () => {
        setIsDrawerOpen(false);
        setEditInfo(null);
        form.resetFields();
    };

    const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const selectedFile = e.target.files?.[0] || null;
        if (selectedFile) {
            setFile(selectedFile);
            await uploadImage(selectedFile);
        }
    };

    // Upload Image to API using featuredFetch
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


    const getStepData = (values: any) => ({
        ...(currentStep === 0 && {
            personalDetails: {
                firstName: values.firstName || editInfo?.personalDetails?.firstName || "",
                lastName: values.lastName || editInfo?.personalDetails?.lastName || "",
                firstNameLng: values.firstNameLng || editInfo?.personalDetails?.firstNameLng || "",
                lastNameLng: values.lastNameLng || editInfo?.personalDetails?.lastNameLng || "",
                email: values.email || editInfo?.personalDetails?.email || "",
                picture: imageUrl ? imageUrl : editInfo?.personalDetails?.picture || "https://static.vecteezy.com/system/resources/thumbnails/000/439/863/small/Basic_Ui__28186_29.jpg",
            },
            profileDetails: {
                about: values.description || editInfo?.profileDetails?.about || "",
            },
        }),
        ...(currentStep === 1 && {
            socialMedia: {
                twitter: values.twitter || editInfo?.socialMedia?.twitter || "",
                facebook: values.facebook || editInfo?.socialMedia?.facebook || "",
                linkedin: values.linkedin || editInfo?.socialMedia?.linkedin || "",
            },
        }),
        ...(currentStep === 2 && {
            financialDetails: {
                ...formData.financialDetails, // Keep existing financial data intact
                unit: typeof values.unit === "number" ? values.unit : Number(values.unit) || editInfo?.financialDetails?.unit || 0,
                amount: values.amount || editInfo?.financialDetails?.amount || "",
                PAN: values.pan || editInfo?.financialDetails?.PAN || "",
                tds: values.tds || editInfo?.financialDetails?.tds || "",
            },
        }),
        ...(currentStep === 3 && {
            bankDetails: {
                IFSC: values.ifsc || editInfo?.bankDetails?.IFSC || "",
                bankName: values.bankName || editInfo?.bankDetails?.bankName || "",
                branchName: values.branchName || editInfo?.bankDetails?.branchName || "",
                accountNumber: values.accountNumber || editInfo?.bankDetails?.accountNumber || "",
                beneficiary: values.beneficiaryName || editInfo?.bankDetails?.beneficiary || "",
            },
        }),
    });

    // const handleSave = async () => {
    //     try {
    //         const values = await form.validateFields(); // Validate form fields
    //         const finalData = { ...formData, ...getStepData(values) }; // Combine form data with any additional data

    //         console.log("✅ Final Saved Data:", finalData);

    //         setFormData(finalData); // Update the form data state
    //         form.setFieldsValue(finalData); // Prevent form reset on save

    //         const token = localStorage.getItem("CMS_TOKEN");
    //         let url = "";
    //         let method: "POST" | "PUT" = "POST";   // If editing an existing writer, use PUT
    //         console.log(editInfo, "editInfo");
    //         if (editInfo) {
    //             url = `writer/update/${editInfo.ID}`; // Use PUT for updating existing data
    //             method = "PUT";
    //         } else {
    //             url = "writer/add"; // Use POST for adding new data
    //         }

    //         const response = await featuredFetch<ApiResult<any>>({
    //             input: url,
    //             init: {
    //                 method,
    //                 headers: {
    //                     "Content-Type": "application/json",
    //                     Authorization: `Bearer ${token}`,
    //                     source: "web-admin",
    //                 },
    //                 body: JSON.stringify(finalData),
    //             },
    //         });

    //         if (response && response.status === 1) {
    //             fetchWriters(); // Refresh the list after saving
    //             handleDrawerClose(); // Close the drawer only on success
    //             setEditInfo(null); // Reset editInfo
    //         } else {
    //             notification.error({
    //                 message: "Failed to save writer data.",
    //                 placement: "top",
    //             });
    //         }
    //     } catch (error) {
    //         notification.error({
    //             message: "An error occurred while saving the writer.",
    //             placement: "top",
    //         });

    //         console.error("❌ Error saving writer:", error);
    //     }
    // };



    const handleSave = async () => {
        try {
            // Validate the form values before saving
            const values = await form.validateFields();
            const finalData = { ...formData, ...getStepData(values) }; // Combine existing formData with new values


            // Log the final data being sent to the server for better debugging
            console.log("✅ Final Data to Save:", finalData);

            // Update state to prevent form reset on save
            setFormData(finalData);
            form.setFieldsValue(finalData); // Prevent form reset

            // Get the authentication token
            const token = localStorage.getItem("CMS_TOKEN");
            if (!token) {
                notification.error({
                    message: "Missing authentication token. Please log in again.",
                    placement: "top",
                });
                return;
            }

            let url = "";
            let method: "POST" | "PUT" = "POST"; // Default to POST for adding new writer

            // Check if we're editing an existing writer
            if (editInfo && editInfo.ID) {
                url = `writer/update/${editInfo.ID}`; // Set the correct URL for PUT request
                method = "PUT"; // Use PUT for updating the existing writer
                console.log("Attempting to edit writer with ID:", editInfo.ID);
            } else {
                url = "writer/add"; // Use POST for adding new writer
                console.log("Adding new writer.");
            }

            // Log the final URL and HTTP method to make sure they are correct
            console.log("Sending request to URL:", url);
            console.log("Using method:", method);

            // Send the request to save the writer
            const response = await featuredFetch<ApiResult<any>>({
                input: url,
                init: {
                    method,
                    headers: {
                        "Content-Type": "application/json",
                        Authorization: `Bearer ${token}`, // Add token for authentication
                        source: "web-admin", // Custom header for web-admin
                    },
                    body: JSON.stringify(finalData), // Sending data as JSON
                },
            });

            // Handle the response from the API
            if (response && response.status === 1) {
                // If the response is successful, refresh the writers list and close the form
                notification.success({
                    message: `Writer ${method === "PUT" ? "updated" : "added"} successfully.`,
                    placement: "top",
                });
                fetchWriters(); // Refresh the list after saving
                handleDrawerClose(); // Close the form on success
                setEditInfo(null); // Clear edit info after saving
            } else {
                // Log the error response for debugging
                console.error("❌ Error response from API:", response);
                notification.error({
                    message: "Failed to save writer data. Please try again.",
                    description: response?.message || "Unknown error.",
                    placement: "top",
                });
            }
        } catch (error) {
            // Log and handle any errors that occur during the process
            console.error("❌ Error saving writer:", error);
            notification.error({
                message: "An error occurred while saving the writer.",
                placement: "top",
            });
        }
    };

    const handleNext = async () => {
        try {
            const values = await form.validateFields();
            setFormData((prevData) => ({
                ...prevData,
                ...getStepData(values),
            }));
            setCurrentStep((prev) => prev + 1);
        } catch (error) {
            console.error("Validation failed:", error);
        }
    };
    // const handleNext = async () => {
    //     try {
    //         // 1️⃣ Form Validation
    //         const values = await form.validateFields();

    //         // 2️⃣ Form Data Save
    //         setFormData((prevData) => ({
    //             ...prevData,
    //             ...getStepData(values),
    //         }));

    //         // 3️⃣ Current Step Complete Mark
    //         const updatedCompletedSteps = [...completedSteps];
    //         updatedCompletedSteps[currentStep] = true;
    //         setCompletedSteps(updatedCompletedSteps);

    //         // 4️⃣ Next Step Enable
    //         if (currentStep + 1 < steps.length) {
    //             setCurrentStep(currentStep + 1);
    //         }
    //     } catch (error) {
    //         console.error("Validation failed:", error);
    //     }
    // };


    const handleDelete = async (writerId: any) => {
        // Delete writer using the writerId
        console.log("✅ Deleting writer with ID:", writerId.ID);

        try {
            const token = localStorage.getItem("CMS_TOKEN");

            // Call the Delete API
            const response = await featuredFetch<ApiResult<any>>({
                input: `writer/delete/${writerId.ID}`, // Use writer's ID to delete
                init: {
                    method: "DELETE", // Use DELETE method
                    headers: {
                        "Content-Type": "application/json",
                        Authorization: `Bearer ${token}`,
                        source: "web-admin",
                    },
                },
            });

            if (response && response.status === 1) {
                // Successfully deleted, update the table data
                setData((prevData) => prevData.filter((item) => item.ID !== writerId.ID)); // Remove deleted writer from state
                notification.success({
                    message: "Writer deleted successfully.",
                    placement: "top",
                });
            } else {
                notification.error({
                    message: "Failed to delete writer.",
                    placement: "top",
                });
            }
        } catch (error) {
            console.error("❌ Error deleting writer:", error);
            notification.error({
                message: "An error occurred while deleting the writer.",
                placement: "top",
            });
        }
    };



    const handleEdit = async (writerId: any) => {
        // Fetch writer details using the ID
        console.log("✅ Editing writer with ID:", writerId);
        try {
            const token = localStorage.getItem("CMS_TOKEN");

            const response = await featuredFetch<ApiResult<any>>({
                input: `writer/details/${writerId.ID}`, // Fetch by ID
                init: {
                    method: "GET",
                    headers: {
                        "Content-Type": "application/json",
                        Authorization: `Bearer ${token}`,
                        source: "web-admin",
                    },
                },
            });

            if (response && response.status === 1) {
                console.log("✅ Fetched Writer Data:", response.payload);
                setEditInfo(response.payload); // Store fetched data into the state
                setCurrentStep(0); // Reset to the first step

                form.setFieldsValue({
                    // Pre-fill the form with the writer's data
                    firstName: response.payload.personalDetails.firstName,
                    lastName: response.payload.personalDetails.lastName,
                    firstNameLng: response.payload.personalDetails.firstNameLng,
                    lastNameLng: response.payload.personalDetails.lastNameLng,
                    email: response.payload.personalDetails.email,
                    picture: response.payload.personalDetails.picture || "default_picture_url",
                    description: response.payload.profileDetails.about,
                    twitter: response.payload.socialMedia.twitter,
                    facebook: response.payload.socialMedia.facebook,
                    linkedin: response.payload.socialMedia.linkedin,
                    unit: response.payload.financialDetails.unit,
                    amount: response.payload.financialDetails.amount,
                    pan: response.payload.financialDetails.PAN,
                    tds: response.payload.financialDetails.TDS,
                    ifsc: response.payload.bankDetails.IFSC,
                    bankName: response.payload.bankDetails.bankName,
                    branchName: response.payload.bankDetails.branchName,
                    accountNumber: response.payload.bankDetails.accountNumber,
                    beneficiaryName: response.payload.bankDetails.beneficiary,
                });
                setIsDrawerOpen(true); // Open the drawer for editing
            } else {
                notification.error({
                    message: "Failed to fetch writer data.",
                    placement: "top",
                });
            }
        } catch (error) {
            console.error("❌ Error fetching writer data:", error);
            notification.error({
                message: "An error occurred while fetching writer data.",
                placement: "top",
            });
        }
    };








    // In your `handleAddNew`, reset the form and open the drawer for a new writer
    const handleAddNew = () => {
        setEditInfo(null); // Reset the editing writer to null (creating a new one)
        form.resetFields(); // Reset the form fields
        setIsDrawerOpen(true); // Open the drawer
    };








    const columns: ColumnsType<Writer> = [
        {
            title: "S. No",
            dataIndex: "serial",
            key: "serial",
            width: 50,
            render: (_: any, __: Writer, index: number) => {
                return (page - 1) * pageSize + index + 1; // Adjust serial number based on current page and page size
            },
        }, {
            title: "Name",
            dataIndex: "name",
            key: "name",
            width: 250,
            render: (_, record) => (
                <div className="flex items-center gap-3">
                    <img
                        src={record.picture || "https://static.vecteezy.com/system/resources/thumbnails/000/439/863/small/Basic_Ui__28186_29.jpg"}
                        alt="User Avatar"
                        className="w-9 h-9 rounded-md"
                    />
                    <div>
                        <span className="">{record.HindiName}</span>
                        <br />
                        <span className="">{record.EnglishName}</span>
                    </div>
                </div>
            ),
        },
        { title: "News Items", dataIndex: "newsItems", key: "newsItems", width: 250 },
        {
            title: "Status", dataIndex: "status", key: "status", width: 100, render: (status, record) => (
                <Switch checked={status === "Active"} onChange={() => handleStatusChange(record.ID)} />


            ),
        },
        {
            title: "Action",
            key: "action",
            width: 100,
            render: (_, record) => (
                <Dropdown
                    overlay={
                        <Menu>
                            <Menu.Item key="edit" icon={<EditOutlined />} onClick={() => handleEdit(record)}>
                                Edit
                            </Menu.Item>
                            <Menu.Item key="delete" icon={<DeleteOutlined />} danger onClick={() => handleDelete(record)}>
                                Delete
                            </Menu.Item>

                        </Menu>
                    }
                    trigger={["click"]}
                    placement="bottomRight"
                >
                    <Button type="text" className="bg-gray-200" icon={<EllipsisOutlined rotate={90} />} />
                </Dropdown>
            ),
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
                />

            </div>

            {/* Writer Drawer */}
            <Drawer width="70%" onClose={handleDrawerClose} open={isDrawerOpen} maskClosable={false}>
                <div className="flex">
                    <div className="w-1/4 p-4 border-r">

                        <Steps direction="vertical" current={currentStep} onChange={setCurrentStep} >
                            {steps.map((step, index) => (
                                <Steps.Step key={index} title={step.title} icon={step.icon} />
                            ))}
                        </Steps>

                        {/* <Steps direction="vertical" current={currentStep} onChange={handleStepChange}>
                            {steps.map((step, index) => (
                                <Steps.Step
                                    key={index}
                                    title={step.title}
                                    icon={step.icon}
                                    disabled={!completedSteps[index - 1] && index > 0 && !completedSteps.every(step => step)}
                                />
                            ))}
                        </Steps>; */}



                    </div>

                    <div className="w-3/4 p-6">
                        <Form form={form} layout="vertical">
                            {currentStep === 0 && (
                                <div className="">
                                    <div className="flex gap-6">
                                        {/* Name In Hindi */}
                                        <div>
                                            <Form.Item
                                                label={<span className="text-sm font-medium text-gray-600"><span className="text-red-500 ">*</span> Name In Hindi </span>}
                                            >
                                                <div className="flex gap-4">
                                                    <Form.Item name="firstNameLng" rules={[{ required: true, message: "Please enter first name in Hindi" }]} noStyle>
                                                        <Input placeholder="First name" />
                                                    </Form.Item>
                                                    <Form.Item name="lastNameLng" rules={[{ required: true, message: "Please enter last name in Hindi" }]} noStyle>
                                                        <Input placeholder="Last name" />
                                                    </Form.Item>
                                                </div>
                                            </Form.Item>
                                        </div>

                                        {/* Name In English */}
                                        <div>
                                            <Form.Item
                                                label={<span className="text-sm font-medium text-gray-600"><span className="text-red-500">*</span> Name In English </span>}
                                            >
                                                <div className="flex gap-4">
                                                    <Form.Item name="firstName" rules={[{ required: true, message: "Please enter first name in English" }]} noStyle>
                                                        <Input placeholder="First name" />
                                                    </Form.Item>
                                                    <Form.Item name="lastName" rules={[{ required: true, message: "Please enter last name in English" }]} noStyle>
                                                        <Input placeholder="Last name" />
                                                    </Form.Item>
                                                </div>
                                            </Form.Item>
                                        </div>
                                    </div>


                                    <div className="flex gap-6 ">
                                        <div className=" w-1/2">

                                            <Form.Item label="Email" name="email" rules={[{ required: true, message: "Please enter the field" }]}>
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

                                    {/* <Form.Item label="Description" className="w-full h-[200px]">

                                        <ReactQuill
                                            theme="snow"
                                            placeholder="Enter text ..."
                                            className="h-[130px] w-full"
                                        />
                                    </Form.Item> */}

                                    <Form.Item
                                        label="Description"
                                        name="description"
                                        className="w-full h-[200px]"
                                        rules={[{ required: true, message: "Please enter a description" }]}
                                    >
                                        <ReactQuill
                                            theme="snow"
                                            placeholder="Enter text ..."
                                            className="h-[130px] w-full"
                                            value={description}
                                            onChange={handleDescriptionChange}  // Attach the handler to the onChange event
                                        />
                                    </Form.Item>
                                </div>
                            )}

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

                            {currentStep === 2 && (
                                <div className="grid grid-cols-2 gap-4">
                                    <Form.Item label="Amount" name="amount" rules={[{ required: true }]}>
                                        <Input placeholder="Enter Amount" />
                                    </Form.Item>
                                    <Form.Item label="Unit" name="unit" rules={[{ required: true }]}>
                                        <Select>
                                            <Select.Option value={0}>0</Select.Option>
                                            <Select.Option value={1}>1</Select.Option>
                                        </Select>
                                    </Form.Item>
                                    <Form.Item label="PAN" name="pan" rules={[{ required: true }]}>
                                        <Input placeholder="Enter PAN" />
                                    </Form.Item>
                                    <Form.Item label="TDS (%)" name="tds" rules={[{ required: true }]}>
                                        <Input placeholder="Enter TDS Percentage" />
                                    </Form.Item>
                                </div>
                            )}

                            {currentStep === 3 && (
                                <div className="grid grid-cols-3 gap-4">
                                    <Form.Item label="Branch Name" name="branchName" rules={[{ required: true }]}>
                                        <Input placeholder="Enter Branch Name" />
                                    </Form.Item>
                                    <Form.Item label="Bank Name" name="bankName" rules={[{ required: true }]}>
                                        <Input placeholder="Enter Bank Name" />
                                    </Form.Item>
                                    <Form.Item label="Bank Account Number" name="accountNumber" rules={[{ required: true }]}>
                                        <Input placeholder="Enter Bank Account Number" />
                                    </Form.Item>
                                    <Form.Item label="IFSC Code" name="ifsc" rules={[{ required: true }]}>
                                        <Input placeholder="Enter IFSC Code" />
                                    </Form.Item>
                                    <Form.Item label="Beneficiary Name" name="beneficiaryName" rules={[{ required: true }]}>
                                        <Input placeholder="Enter Beneficiary Name" />
                                    </Form.Item>
                                </div>
                            )}

                            <div className="flex gap-5 mt-4">
                                {/* Previous Button (Hamesha Allowed) */}
                                {currentStep > 0 && (
                                    <button className="btn2" type="button" onClick={() => setCurrentStep(currentStep - 1)}>
                                        Previous
                                    </button>
                                )}

                                {/* Next Button (Always Enabled, Validation ke through control hoga) */}
                                {currentStep < steps.length - 1 ? (
                                    <button className="btn" type="button" onClick={handleNext}>
                                        Next
                                    </button>
                                ) : (
                                    <button className="btn" type="button" onClick={handleSave}>
                                        Save
                                    </button>
                                )}
                            </div>

                        </Form>
                    </div>
                </div >
            </Drawer >
        </div >
    );
}

