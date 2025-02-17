

// import { useEffect, useState } from "react";
// import { Table, Button, Input, Dropdown, Menu, Switch, Drawer, Select, Form, Steps, notification, Popconfirm, Spin, } from "antd";
// import { SearchOutlined, EditOutlined, DeleteOutlined, EllipsisOutlined, PlusOutlined, UserOutlined, ShareAltOutlined, DollarOutlined, BankOutlined, LoadingOutlined } from "@ant-design/icons";
// import type { ColumnsType } from "antd/es/table";
// import ReactQuill from "react-quill";
// import { ApiResult } from "../../utils/api-common";
// import featuredFetch from "../../utils/featured-fetch";
// import { createQueryString } from "../../utils/helpers";
// import { useQueryState } from "nuqs";
// import { IoIosClose } from "react-icons/io";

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
//     // const [debouncedSearch, setDebouncedSearch] = useState("");
//     const [data, setData] = useState<Writer[]>([]);
//     const [isDrawerOpen, setIsDrawerOpen] = useState(false);

//     const [loading, setLoading] = useState(false);
//     const redLoaderIcon = <LoadingOutlined style={{ fontSize: 24, color: "red" }} spin />;

//     const [totalRecords, setTotalRecords] = useState(0);
//     const [form] = Form.useForm();
//     const [currentStep, setCurrentStep] = useState(0);
//     const [preview, setPreview] = useState<string | null>(null);


//     // pagination url m dikhane ke liya
//     const [search, setSearch] = useQueryState("search", { history: "push", defaultValue: "" });
//     const [page, setPage] = useQueryState("page", { history: "push", defaultValue: 1, parse: Number });
//     const [pageSize, setPageSize] = useQueryState("pageSize", { history: "push", defaultValue: 50, parse: Number });


//     // Local state to hold the description
//     const [description, setDescription] = useState("");

//     const [file, setFile] = useState<File | null>(null);
//     console.log("file", file);

//     const [imageUrl, setImageUrl] = useState<string | null>(null);

//     const handleDescriptionChange = (value: string) => {
//         setDescription(value);  // Update the local state with the content of ReactQuill
//         form.setFieldsValue({ description: value });  // Update the form value
//     };
//     const [editInfo, setEditInfo] = useState<any>(null); // Store fetched data for editing






//     const steps = [
//         { title: "Basic Info", icon: <UserOutlined /> },
//         { title: "Social Handle", icon: <ShareAltOutlined /> },
//         { title: "Financial Details", icon: <DollarOutlined /> },
//         { title: "Bank Details", icon: <BankOutlined /> }
//     ];

//     // const [completedSteps, setCompletedSteps] = useState<boolean[]>(Array(steps.length).fill(false));
//     // // const [visitedSteps, setVisitedSteps] = useState<boolean[]>(Array(steps.length).fill(false));

//     // const handleStepChange = (nextStep: number) => {
//     //     const allCompleted = completedSteps.every((step) => step);

//     //     // Pichle steps pe kabhi bhi ja sakein, but aage tabhi jaayein jab previous step complete ho
//     //     if (nextStep <= currentStep || completedSteps[nextStep - 1] || allCompleted) {
//     //         setCurrentStep(nextStep);
//     //     }
//     // };

//     // const handleSaveStep = (stepIndex: number) => {
//     //     const updatedCompletedSteps = [...completedSteps];
//     //     updatedCompletedSteps[stepIndex] = true;
//     //     setCompletedSteps(updatedCompletedSteps);

//     //     // Mark step as visited
//     //     const updatedVisitedSteps = [...visitedSteps];
//     //     updatedVisitedSteps[stepIndex] = true;
//     //     setVisitedSteps(updatedVisitedSteps);

//     //     // Move to next step if available
//     //     if (stepIndex + 1 < steps.length) {
//     //         setCurrentStep(stepIndex + 1);
//     //     }
//     // };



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
//     }, [page, pageSize, search]);
//     const fetchWriters = async () => {
//         try {
//             setLoading(true);
//             setData([]); // ✅ Pehle data clear kar do taaki extra rows flash na ho


//             const query = createQueryString({
//                 page,
//                 recPerPage: pageSize,
//                 q: search,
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
//                     newsItems: writer.profileDetails.newsItems,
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
//         setPreview("")

//     };

//     // const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
//     //     const selectedFile = e.target.files?.[0] || null;
//     //     if (selectedFile) {
//     //         setFile(selectedFile);
//     //         await uploadImage(selectedFile);
//     //     }
//     // };



//     const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
//         const selectedFile = e.target.files?.[0] || null;

//         if (selectedFile) {
//             setFile(selectedFile);
//             setPreview(URL.createObjectURL(selectedFile)); // Generate preview for UI

//             try {
//                 await uploadImage(selectedFile);
//             } catch (error) {
//                 console.error("Image upload failed:", error);
//             }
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
//                 picture: imageUrl  ? imageUrl : editInfo?.personalDetails?.picture || "https://static.vecteezy.com/system/resources/thumbnails/000/439/863/small/Basic_Ui__28186_29.jpg",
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


//     const handleRemove = () => {
//         setFile(null);
//         setPreview(null);
//         setImageUrl(null)
//     };



//     const handleSave = async () => {
//         try {
//             // Validate the form values before saving
//             const values = await form.validateFields();

//             const finalData = { ...formData, ...getStepData(values), }; // Combine existing formData with new values



//             // Log the final data being sent to the server for better debugging
//             console.log("✅ Final Data to Save:", finalData);

//             // Update state to prevent form reset on save
//             setFormData(finalData);
//             form.setFieldsValue(finalData); // Prevent form reset

//             // Get the authentication token
//             const token = localStorage.getItem("CMS_TOKEN");
//             if (!token) {
//                 notification.error({
//                     message: "Missing authentication token. Please log in again.",
//                     placement: "top",
//                 });
//                 return;
//             }

//             let url = "";
//             let method: "POST" | "PUT" = "POST"; // Default to POST for adding new writer

//             // Check if we're editing an existing writer
//             if (editInfo && editInfo.ID) {
//                 url = `writer/${editInfo.ID}/update`; // Set the correct URL for PUT request
//                 method = "PUT"; // Use PUT for updating the existing writer
//                 console.log("Attempting to edit writer with ID:", editInfo.ID);
//             } else {
//                 url = "writer/add"; // Use POST for adding new writer
//                 console.log("Adding new writer.");
//             }


//             // Send the request to save the writer
//             const response = await featuredFetch<ApiResult<any>>({
//                 input: url,
//                 init: {
//                     method,
//                     headers: {
//                         "Content-Type": "application/json",
//                         Authorization: `Bearer ${token}`, // Add token for authentication
//                         source: "web-admin", // Custom header for web-admin
//                     },
//                     body: JSON.stringify(finalData), // Sending data as JSON
//                 },
//             });

//             // Handle the response from the API
//             if (response && response.status === 1) {
//                 // If the response is successful, refresh the writers list and close the form
//                 notification.success({
//                     message: `Writer ${method === "PUT" ? "updated" : "added"} successfully.`,
//                     placement: "top",
//                 });

//                 fetchWriters(); // Refresh the list after saving
//                 setPreview("")

//                 handleDrawerClose(); // Close the form on success
//                 setEditInfo(null); // Clear edit info after saving
//             } else {
//                 // Log the error response for debugging
//                 console.error("❌ Error response from API:", response);
//                 notification.error({
//                     message: "Failed to save writer data. Please try again.",
//                     description: response?.message || "Unknown error.",
//                     placement: "top",
//                 });
//             }
//         } catch (error) {
//             // Log and handle any errors that occur during the process
//             console.error("❌ Error saving writer:", error);
//             notification.error({
//                 message: "An error occurred while saving the writer.",
//                 placement: "top",
//             });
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
//     // const handleNext = async () => {
//     //     try {
//     //         // 1️⃣ Form Validation
//     //         const values = await form.validateFields();

//     //         // 2️⃣ Form Data Save
//     //         setFormData((prevData) => ({
//     //             ...prevData,
//     //             ...getStepData(values),
//     //         }));

//     //         // 3️⃣ Current Step Complete Mark
//     //         const updatedCompletedSteps = [...completedSteps];
//     //         updatedCompletedSteps[currentStep] = true;
//     //         setCompletedSteps(updatedCompletedSteps);

//     //         // 4️⃣ Next Step Enable
//     //         if (currentStep + 1 < steps.length) {
//     //             setCurrentStep(currentStep + 1);
//     //         }
//     //     } catch (error) {
//     //         console.error("Validation failed:", error);
//     //     }
//     // };


//     const handleDelete = async (writerId: any) => {
//         // Delete writer using the writerId
//         console.log("✅ Deleting writer with ID:", writerId.ID);

//         try {
//             const token = localStorage.getItem("CMS_TOKEN");

//             // Call the Delete API
//             const response = await featuredFetch<ApiResult<any>>({
//                 input: `writer/${writerId.ID}/delete`, // Use writer's ID to delete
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
//             fetchWriters()
//         }
//     };



//     const handleEdit = async (writerId: any) => {
//         // Fetch writer details using the ID
//         console.log("✅ Editing writer with ID:", writerId);
//         try {
//             const token = localStorage.getItem("CMS_TOKEN");

//             const response = await featuredFetch<ApiResult<any>>({
//                 input: `writer/${writerId.ID}/details`, // Fetch by ID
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
//                 setCurrentStep(0); // Reset to the first step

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

//                 setPreview(response.payload.personalDetails.picture || "");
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
//         setPreview("");
//         form.resetFields(); // Reset the form fields
//         setIsDrawerOpen(true); // Open the drawer
// setCurrentStep(0);
//     };


//     const columns: ColumnsType<Writer> = [
//         {
//             title: "S. No",
//             dataIndex: "serial",
//             key: "serial",
//             width: 50,
//             render: (_: any, __: Writer, index: number) => {
//                 return (page - 1) * pageSize + index + 1; // Adjust serial number based on current page and page size
//             },
//         }, {
//             title: "Name",
//             dataIndex: "name",
//             key: "name",
//             width: 250,

//             render: (_, record) => {
//                 // Ensure full image URL
//                 const imageUrl = record.picture?.startsWith("http")
//                     ? record.picture
//                     : `https://stagev2cmsapi.satyahindi.com${record.picture}`;

//                 return (
//                     <div className="flex items-center gap-3">
//                         <img
//                             key={imageUrl} // Force re-rendering in React
//                             src={imageUrl}
//                             crossOrigin="anonymous"
//                             alt="User Avatar"
//                             className="w-10 h-10 rounded-md object-cover"
//                             loading="lazy"
//                             onError={(e) => {
//                                 console.error("Image failed to load:", imageUrl);
//                                 e.currentTarget.src = "https://static.vecteezy.com/system/resources/thumbnails/000/439/863/small/Basic_Ui__28186_29.jpg"; // Fallback image
//                             }}
//                         />
//                         <div>
//                             <div className=" font-semibold text-gray-600">{record.HindiName}</div>
//                             <div className="  text-gray-600">{record.EnglishName}</div>
//                         </div>
//                     </div>
//                 );
//             },

//         },
//         { title: "News Items", dataIndex: "newsItems", key: "newsItems", width: 250 },
//         {
//             title: "Status", dataIndex: "status", key: "status", width: 100, render: (status, record) => (
//                 <Switch checked={status === "Active"} onChange={() => handleStatusChange(record.ID)} />
//             ),
//         },
//         {
//             title: "Action",
//             key: "action",
//             width: 100,
//             render: (_, record) => (
//                 <Dropdown
//                     overlay={
//                         <Menu>
//                             <Menu.Item key="edit" icon={<EditOutlined />} onClick={() => handleEdit(record)}>
//                                 Edit
//                             </Menu.Item>
//                             {/* <Menu.Item key="delete" icon={<DeleteOutlined />} danger onClick={() => handleDelete(record)}>
//                                 Delete
//                             </Menu.Item> */}

//                             <Popconfirm
//                                 title="Are you sure you want to delete this writer?"
//                                 onConfirm={() => handleDelete(record)} // Corrected parameter
//                                 okText="Yes"
//                                 cancelText="No"
//                                 okButtonProps={{ danger: true }}
//                             >
//                                 <button className=" w-full flex gap-2 text-[#dc2626]  hover:border-[#dc2626] hover:border pl-3 p-1 rounded-[4px] mt-1" >
//                                     <DeleteOutlined />   Delete
//                                 </button>
//                             </Popconfirm>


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
//                         value={search}
//                         onChange={(e) => setSearch(e.target.value.toLowerCase())}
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
//                     // loading={loading}
//                     loading={{
//                         spinning: loading,
//                         indicator: <Spin indicator={redLoaderIcon} />,
//                     }}

//                     rowKey="ID" // ✅ Yahan `ID` specify karein taaki unique key ka issue solve ho

//                     pagination={{
//                         current: page,
//                         pageSize: pageSize,
//                         total: totalRecords,  // ✅ Fix: Use `paginationInfo.total`
//                         showSizeChanger: true,
//                         pageSizeOptions: ["10", "20", "50", "100"],
//                         showTotal: (total, range) => `Showing ${range[0]}-${range[1]} of ${total} records`,  // ✅ Add this line

//                         onChange: (newPage, newSize) => {
//                             setData([]); // ✅ Pehle data clear kar do taaki extra rows flash na ho

//                             setPage(newPage);
//                             setPageSize(newSize);
//                         },
//                     }}
//                     rowClassName={(_, index) => (index % 2 !== 0 ? "bg-gray-100" : "bg-white")}



//                 />

//             </div>

//             {/* Writer Drawer */}
//             <Drawer width="70%" onClose={handleDrawerClose} open={isDrawerOpen} maskClosable={false}>
//                 <div className="flex">
//                     <div className="w-1/4 p-4 border-r">

//                         <Steps direction="vertical" current={currentStep} onChange={setCurrentStep} >
//                             {steps.map((step, index) => (
//                                 <Steps.Step key={index} title={step.title} icon={step.icon} />
//                             ))}
//                         </Steps>

//                         {/* <Steps direction="vertical" current={currentStep} onChange={handleStepChange}>
//                             {steps.map((step, index) => (
//                                 <Steps.Step
//                                     key={index}
//                                     title={step.title}
//                                     icon={step.icon}
//                                     disabled={!completedSteps[index - 1] && index > 0 && !completedSteps.every(step => step)}
//                                 />
//                             ))}
//                         </Steps>; */}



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
//                                         {/* <Form.Item className="w-1/2 border flex items-center justify-center ">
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
//                                                     <span className="text-red-600 text-center">File Uploaded: {file.name}</span>
//                                                 ) : (
//                                                     "Add  Image (Optional)"
//                                                 )}
//                                             </label>
//                                         </Form.Item> */}


//                                         <Form.Item className="h-32 w-1/2 border-dashed border flex items-center justify-center flex-col gap-3 p-4">
//                                             {/* Hidden File Input */}
//                                             <input
//                                                 type="file"
//                                                 id="writer-image"
//                                                 accept="image/*"
//                                                 style={{ display: "none" }}
//                                                 onChange={handleFileChange}
//                                                 className="relative"
//                                             />

//                                             {preview ? (
//                                                 // Image Preview with Remove Button
//                                                 <div >
//                                                     <img

//                                                         src={preview}
//                                                         alt="Preview"
//                                                         className="h-28 w-full object-cover rounded-md shadow-md"
//                                                         crossOrigin="anonymous"
//                                                     />

//                                                     <button onClick={handleRemove} className='absolute -top-4 -right-6  text-red-500  rounded-full p-1' >
//                                                         <IoIosClose size={25} />
//                                                     </button>
//                                                 </div>
//                                             ) : (
//                                                 // Upload Prompt
//                                                 <label
//                                                     htmlFor="writer-image"
//                                                     className="cursor-pointer flex flex-col justify-center items-center gap-y-3 text-gray-500 hover:text-red-700"
//                                                 >
//                                                     <PlusOutlined />
//                                                     <span>Add Image</span>
//                                                 </label>
//                                             )}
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
//                                 {/* Previous Button (Hamesha Allowed) */}
//                                 {currentStep > 0 && (
//                                     <button className="btn2" type="button" onClick={() => setCurrentStep(currentStep - 1)}>
//                                         Previous
//                                     </button>
//                                 )}

//                                 {/* Next Button (Always Enabled, Validation ke through control hoga) */}
//                                 {currentStep < steps.length - 1 ? (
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
import { Table, Button, Input, Dropdown, Menu, Switch, Drawer, Select, Form, Steps, notification, Popconfirm, Spin, } from "antd";
import { SearchOutlined, EditOutlined, DeleteOutlined, EllipsisOutlined, PlusOutlined, UserOutlined, ShareAltOutlined, DollarOutlined, BankOutlined, LoadingOutlined } from "@ant-design/icons";
import type { ColumnsType } from "antd/es/table";
import ReactQuill from "react-quill";
import { ApiResult } from "../../utils/api-common";
import featuredFetch from "../../utils/featured-fetch";
import { createQueryString } from "../../utils/helpers";
import { useQueryState } from "nuqs";
import { IoIosClose } from "react-icons/io";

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
    const [data, setData] = useState<Writer[]>([]);
    const [isDrawerOpen, setIsDrawerOpen] = useState(false);

    const [loading, setLoading] = useState(false);
    const redLoaderIcon = <LoadingOutlined style={{ fontSize: 24, color: "red" }} spin />;

    const [totalRecords, setTotalRecords] = useState(0);
    const [form] = Form.useForm();
    const [currentStep, setCurrentStep] = useState(0);
    const [preview, setPreview] = useState<string | null>(null);


    // pagination url m dikhane ke liya
    const [search, setSearch] = useQueryState("search", { history: "push", defaultValue: "" });
    const [page, setPage] = useQueryState("page", { history: "push", defaultValue: 1, parse: Number });
    const [pageSize, setPageSize] = useQueryState("pageSize", { history: "push", defaultValue: 50, parse: Number });


    // Local state to hold the description
    const [description, setDescription] = useState("");

    const [file, setFile] = useState<File | null>(null);
    console.log("file", file);

    const [imageUrl, setImageUrl] = useState<string | null>(null);

    const handleDescriptionChange = (value: string) => {
        setDescription(value);  // Update the local state with the content of ReactQuill
        form.setFieldsValue({ description: value });  // Update the form value
    };
    const [editInfo, setEditInfo] = useState<any>(null); // Store fetched data for editing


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



    useEffect(() => {
        fetchWriters();
    }, [page, pageSize, search]);

    const fetchWriters = async () => {
        try {
            setLoading(true);
            setData([]); // ✅ Pehle data clear kar do taaki extra rows flash na ho

            const query = createQueryString({
                page,
                recPerPage: pageSize,
                q: search,
                orderBy: "asc",
            });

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
                    newsItems: writer.profileDetails.newsItems,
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
        setPreview("")

    };

    // const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    //     const selectedFile = e.target.files?.[0] || null;
    //     if (selectedFile) {
    //         setFile(selectedFile);
    //         await uploadImage(selectedFile);
    //     }
    // };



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
                picture: imageUrl === null ? "" : imageUrl || editInfo?.personalDetails?.picture || "",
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


    const handleRemove = () => {
        setFile(null);
        setPreview(null);
        setImageUrl(null);

        // Update formData state to ensure picture is removed
        setFormData((prev) => ({
            ...prev,
            personalDetails: {
                ...prev.personalDetails,
                picture: "", // Ensure picture is removed from formData
            },
        }));

        // Also reset in form fields to prevent UI issues
        form.setFieldsValue({
            picture: "",
        });
    };




    const handleSave = async () => {
        try {
            // Validate the form values before saving
            const values = await form.validateFields();

            const finalData = {
                ...formData,
                ...getStepData(values),
            };

            // Ensure picture is removed from finalData before saving
            if (imageUrl === null && finalData.personalDetails && 'picture' in finalData.personalDetails) {
                finalData.personalDetails.picture = null;
            }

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
                url = `writer/${editInfo.ID}/update`; // Set the correct URL for PUT request
                method = "PUT"; // Use PUT for updating the existing writer
                console.log("Attempting to edit writer with ID:", editInfo.ID);
            } else {
                url = "writer/add"; // Use POST for adding new writer
                console.log("Adding new writer.");
            }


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
                setPreview("")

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
                input: `writer/${writerId.ID}/delete`, // Use writer's ID to delete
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
            fetchWriters()
        }
    };



    const handleEdit = async (writerId: any) => {
        // Fetch writer details using the ID
        console.log("✅ Editing writer with ID:", writerId);
        try {
            const token = localStorage.getItem("CMS_TOKEN");

            const response = await featuredFetch<ApiResult<any>>({
                input: `writer/${writerId.ID}/details`, // Fetch by ID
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

                setPreview(response.payload.personalDetails.picture || "");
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
        setPreview("");
        form.resetFields(); // Reset the form fields
        setIsDrawerOpen(true); // Open the drawer
        setCurrentStep(0); // Reset step to start from first step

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

            render: (_, record) => {
                // Ensure full image URL
                const imageUrl = record.picture?.startsWith("http")
                    ? record.picture
                    : `https://stagev2cmsapi.satyahindi.com${record.picture}`;

                return (
                    <div className="flex items-center gap-3">
                        <img
                            key={imageUrl} // Force re-rendering in React
                            src={imageUrl}
                            crossOrigin="anonymous"
                            alt="User Avatar"
                            className="w-10 h-10 rounded-md object-cover"
                            loading="lazy"
                            onError={(e) => {
                                console.error("Image failed to load:", imageUrl);
                                e.currentTarget.src = "https://static.vecteezy.com/system/resources/thumbnails/000/439/863/small/Basic_Ui__28186_29.jpg"; // Fallback image
                            }}
                        />
                        <div>
                            <div className=" font-semibold text-gray-600">{record.HindiName}</div>
                            <div className="  text-gray-600">{record.EnglishName}</div>
                        </div>
                    </div>
                );
            },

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
                            {/* <Menu.Item key="delete" icon={<DeleteOutlined />} danger onClick={() => handleDelete(record)}>
                                Delete
                            </Menu.Item> */}

                            <Popconfirm
                                title="Are you sure you want to delete this writer?"
                                onConfirm={() => handleDelete(record)} // Corrected parameter
                                okText="Yes"
                                cancelText="No"
                                okButtonProps={{ danger: true }}
                            >
                                <button className=" w-full flex gap-2 text-[#dc2626]  hover:border-[#dc2626] hover:border pl-3 p-1 rounded-[4px] mt-1" >
                                    <DeleteOutlined />   Delete
                                </button>
                            </Popconfirm>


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
                        value={search}
                        onChange={(e) => setSearch(e.target.value.toLowerCase())}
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
                    // loading={loading}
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
                                        {/* <Form.Item className="w-1/2 border flex items-center justify-center ">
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
                                                    "Add  Image (Optional)"
                                                )}
                                            </label>
                                        </Form.Item> */}


                                        <Form.Item className="h-32 w-1/2 border-dashed border flex items-center justify-center flex-col gap-3 p-4">
                                            {/* Hidden File Input */}
                                            <input
                                                type="file"
                                                id="writer-image"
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
                                                    htmlFor="writer-image"
                                                    className="cursor-pointer flex flex-col justify-center items-center gap-y-3 text-gray-500 hover:text-red-700"
                                                >
                                                    <PlusOutlined />
                                                    <span>Add Image</span>
                                                </label>
                                            )}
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

