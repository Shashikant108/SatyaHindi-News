
// import { useEffect, useState } from "react";
// import { Table, Button, Input, Dropdown, Menu, Switch, Drawer, Select, Form,  message, Popconfirm, Spin, } from "antd";
// import { SearchOutlined, EditOutlined, DeleteOutlined, EllipsisOutlined, PlusOutlined, UserOutlined, ShareAltOutlined, DollarOutlined, BankOutlined, LoadingOutlined } from "@ant-design/icons";
// import type { ColumnsType } from "antd/es/table";
// import ReactQuill from "react-quill";
// import { ApiResult } from "../../utils/api-common";
// import featuredFetch from "../../utils/featured-fetch";
// import { createQueryString, usePermissions } from "../../utils/helpers";
// import { useQueryState } from "nuqs";
// import { IoIosClose } from "react-icons/io";
// import Permissiondenied from "../notFound/Permissiondenied";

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
//     const [data, setData] = useState<Writer[]>([]);
//     const [isDrawerOpen, setIsDrawerOpen] = useState(false);

//     const [loading, setLoading] = useState(false);
//     const redLoaderIcon = <LoadingOutlined style={{ fontSize: 24, color: "red" }} spin />;

//     const [totalRecords, setTotalRecords] = useState(0);
//     const [form] = Form.useForm();
//     const [currentStep, setCurrentStep] = useState(0);
//     const [preview, setPreview] = useState<string | null>(null);
//     const [savedSteps, setSavedSteps] = useState(new Set()); // Track saved steps
//     const { checkPermission } = usePermissions();


//     // pagination url m dikhane ke liya
//     const [search, setSearch] = useQueryState("search", { history: "push", defaultValue: "" });
//     const [page, setPage] = useQueryState("page", { history: "push", defaultValue: 1, parse: Number });
//     const [pageSize, setPageSize] = useQueryState("pageSize", { history: "push", defaultValue: 50, parse: Number });
//     const [query, setQuery] = useState("");
//     const handleSearch = () => {
//         setSearch(query);
//     };


//     const handleClear = () => {
//         setQuery("");
//         setSearch("");
//     };

//     // Local state to hold the description
//     const [description, setDescription] = useState("");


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

//     const [formData, setFormData] = useState({
//         personalDetails: {},
//         profileDetails: {},
//         socialMedia: {},
//         financialDetails: {},
//         bankDetails: {}
//     });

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
//                 // orderBy: "asc",
//             });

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
//             if (response && response.status === 1) {
//                 const fetchedData: Writer[] = response.payload.data.map((writer: any) => ({
//                     ID: writer.ID.toString(),
//                     EnglishName: `${writer.personalDetails.firstName} ${writer.personalDetails.lastName}`,
//                     HindiName: `${writer.personalDetails.firstNameLng} ${writer.personalDetails.lastNameLng}`,
//                     picture: writer.personalDetails.picture || "https://cdn.pixabay.com/photo/2021/11/24/05/19/user-6820232_1280.png",
//                     description: writer.profileDetails.about,
//                     newsItems: writer.profileDetails.newsItems,
//                     status: writer.profileDetails.status,
//                 }));
//                 setData(fetchedData);
//                 // message.success(response.message)

//                 // ✅ Set total records correctly
//                 const total = response.payload.paginationInfo?.total;
//                 if (total !== undefined) {
//                     setTotalRecords(total);
//                 } else {
//                     console.error("Error: `paginationInfo.total` is missing in API response");
//                 }
//             } else {
//                 message.error(response?.message)
//             }
//         } catch (error: any) {
//             message.error(error)
//         } finally {
//             setLoading(false);
//         }
//     };





//     const handleDrawerClose = () => {
//         setIsDrawerOpen(false);
//         setEditInfo(null);
//         form.resetFields();
//         setPreview("");
//         setImageUrl("");
//         setCurrentStep(0);
//         setSavedSteps(new Set());
//     };


//     const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
//         const selectedFile = e.target.files?.[0] || null;

//         if (selectedFile) {
//             setPreview(URL.createObjectURL(selectedFile)); // Generate preview for UI

//             try {
//                 await uploadImage(selectedFile);

//                 e.target.value = "";
//             } catch (error) {
//                 console.error("Image upload failed:", error);
//             }
//         }
//     };

//     const uploadImage = async (file: File) => {
//         try {
//             setLoading(true);
//             const formData = new FormData();
//             formData.append("imageFile", file);

//             const response = await featuredFetch<ApiResult<any>>({
//                 input: "media/upload",
//                 init: {
//                     method: "POST",
//                     headers: {
//                         Authorization: `Bearer ${localStorage.getItem("CMS_TOKEN")}`,
//                     },
//                     body: formData,
//                 },
//             });

//             if (response && response.status === 1) {

//                 setImageUrl(response.payload.imageURL);
//             } else {
//                 console.error("Image upload failed.");
//             }
//         } catch (error) {
//             console.error("Error uploading image:", error);
//         } finally {
//             setLoading(false);
//         }
//     };


//     const handleImageRemove = () => {
//         setPreview(null);
//         setImageUrl(null);

//         // Update formData state to ensure picture is removed
//         setFormData((prev) => ({
//             ...prev,
//             personalDetails: {
//                 ...prev.personalDetails,
//                 picture: "", // Ensure picture is removed from formData
//             },
//         }));

//         // Also reset in form fields to prevent UI issues
//         form.setFieldsValue({
//             picture: "",
//         });
//     };


//     const getStepData = (values: any) => ({
//         ...(currentStep === 0 && {
//             personalDetails: {
//                 firstName: values.firstName || editInfo?.personalDetails?.firstName || "",
//                 lastName: values.lastName || editInfo?.personalDetails?.lastName || "",
//                 firstNameLng: values.firstNameLng || editInfo?.personalDetails?.firstNameLng || "",
//                 lastNameLng: values.lastNameLng || editInfo?.personalDetails?.lastNameLng || "",
//                 email: values.email || editInfo?.personalDetails?.email,
//                 picture: imageUrl || null,
//             },
//             profileDetails: {
//                 about: values.description || editInfo?.profileDetails?.about || "",
//             },
//         }),
//         ...(currentStep === 1 && {
//             socialMedia: {
//                 twitter: values.twitter || editInfo?.socialMedia?.twitter || null,
//                 facebook: values.facebook || editInfo?.socialMedia?.facebook || null,
//                 linkedin: values.linkedin || editInfo?.socialMedia?.linkedin || null,
//             },
//         }),
//         ...(currentStep === 2 && {
//             financialDetails: {
//                 ...formData.financialDetails, // Keep existing financial data intact
//                 unit: typeof values.unit === "number" ? values.unit : Number(values.unit) || editInfo?.financialDetails?.unit || 0,
//                 amount: values.amount || editInfo?.financialDetails?.amount || 0,
//                 PAN: values.pan || editInfo?.financialDetails?.PAN || null,
//                 tds: values.tds || editInfo?.financialDetails?.tds || 0,
//             },
//         }),
//         ...(currentStep === 3 && {
//             bankDetails: {
//                 IFSC: values.ifsc || editInfo?.bankDetails?.IFSC || null,
//                 bankName: values.bankName || editInfo?.bankDetails?.bankName || null,
//                 branchName: values.branchName || editInfo?.bankDetails?.branchName || null,
//                 accountNumber: values.accountNumber || editInfo?.bankDetails?.accountNumber || null,
//                 beneficiary: values.beneficiaryName || editInfo?.bankDetails?.beneficiary || null,
//             },
//         }),
//     });





//     useEffect(() => {
//         if (!isDrawerOpen) {
//             form.resetFields();
//             setPreview("");
//             setImageUrl("");
//             setCurrentStep(0);
//             setSavedSteps(new Set());

//             setFormData({
//                 personalDetails: {
//                     firstName: "",
//                     lastName: "",
//                     firstNameLng: "",
//                     lastNameLng: "",
//                     email: "",
//                     picture: "",
//                 },
//                 profileDetails: { about: "" },
//                 socialMedia: { twitter: "", facebook: "", linkedin: "" },
//                 financialDetails: { unit: "", amount: "", PAN: "", tds: "" },
//                 bankDetails: { IFSC: "", bankName: "", branchName: "", accountNumber: "", beneficiary: "" },
//             });

//             setEditInfo(null);
//         }
//     }, [isDrawerOpen]);


//     useEffect(() => {
//         if (!isDrawerOpen) {
//             setFormData({
//                 personalDetails: {},
//                 profileDetails: {},
//                 socialMedia: {},
//                 financialDetails: {},
//                 bankDetails: {},
//             });
//         }
//     }, [isDrawerOpen]);



//     const PinnedToggleStatus = async (writerId: number, currentStatus: number) => {
//         try {
//             // Optimistically update UI
//             setData((prev) =>
//                 prev.map((user) =>
//                     user.ID === writerId ? { ...user, userStatus: currentStatus === 1 ? 0 : 1 } : user
//                 )
//             );

//             const response = await featuredFetch<ApiResult<{ message: string }>>({
//                 input: `writer/${writerId}/update/status`,
//                 init: {
//                     method: 'PUT',
//                     headers: {
//                         source: 'web-admin',
//                         'Content-Type': 'application/json',
//                         Authorization: `Bearer ${localStorage.getItem('CMS_TOKEN')}`,
//                     },
//                     body: JSON.stringify({
//                         status: currentStatus === 1 ? 0 : 1,
//                     }),
//                 },
//             });

//             if (response?.status === 1) {
//                 message.success(response.message);
//             } else {
//                 message.error(response?.payload?.message || 'Failed to update writer status.');
//                 // Revert local state on failure
//                 setData((prev) =>
//                     prev.map((user) =>
//                         user.ID === writerId ? { ...user, userStatus: currentStatus } : user
//                     )
//                 );
//             }
//         } catch (error) {
//             message.error('Failed to update writer status.');

//             // Revert local state on error
//             setData((prev) =>
//                 prev.map((user) =>
//                     user.ID === writerId ? { ...user, userStatus: currentStatus } : user
//                 )
//             );
//         }
//         fetchWriters()
//     };


//     // const handleNext = async () => {

//     //     try {
//     //         const values = await form.validateFields();
//     //         const stepData = getStepData(values);

//     //         setFormData((prevData) => ({
//     //             ...prevData,
//     //             ...stepData,
//     //         }));

//     //         let saveSuccess = false;

//     //         if (!editInfo) {
//     //             // ✅ 1st Step: Add New Writer
//     //             const newWriter = await handleSave(true);

//     //             if (newWriter?.ID) {
//     //                 setEditInfo(newWriter);
//     //                 await handleEdit(newWriter.ID);
//     //                 setCurrentStep(1);  // ✅ Ensure Next S
//     //                 saveSuccess = true;

//     //                 return;
//     //             }
//     //         } else {
//     //             saveSuccess = await handleSave(false);

//     //             // await handleSave(false);
//     //         }

//     //         // 🛑 Agar saveSuccess false hai to next step pe mat jao

//     //         if (!saveSuccess) {
//     //             console.warn("❌ Save failed! Staying on the current step.");
//     //             return;
//     //         }

//     //         // ✅ Step Save aur Next pe move

//     //         setSavedSteps((prev) => new Set([...prev, currentStep]));
//     //         setCurrentStep((prev) => prev + 1);
//     //     } catch (error) {
//     //         console.error("Validation failed:", error);
//     //     }
//     // };









//     const handleNext = async () => {
//         try {
//             const values = await form.validateFields();
//             const stepData = getStepData(values);

//             setFormData((prevData) => ({
//                 ...prevData,
//                 ...stepData,
//             }));

//             let saveSuccess = false;

//             if (!editInfo) {
//                 // ✅ 1st Step: Add New Writer
//                 const newWriter = await handleSave(true);

//                 if (newWriter?.ID) {
//                     setEditInfo(newWriter);
//                     await handleEdit(newWriter.ID);
//                     setCurrentStep(1);  // ✅ Ensure Next Step
//                     saveSuccess = true;

//                     return;
//                 }
//             } else {
//                 saveSuccess = await handleSave(false);
//             }

//             // 🛑 Agar saveSuccess false hai to next step pe mat jao
//             if (!saveSuccess) {
//                 console.warn("❌ Save failed! Staying on the current step.");
//                 return;
//             }

//             // ✅ Step Save aur Next pe move
//             setSavedSteps((prev) => new Set([...prev, currentStep]));
//             setCurrentStep((prev) => prev + 1);
//         } catch (error) {
//             console.error("Validation failed:", error);
//         }
//     };

//     // const handleSave = async (isFirstStep = false) => {
//     //     try {

//     //         console.log("🚀 Saving Data...");
//     //         const values = await form.validateFields();
//     //         const finalData = {
//     //             ...formData,
//     //             ...getStepData(values),
//     //         };

//     //         // console.log("✅ Final Data Before Save:", finalData);

//     //         setFormData(finalData);
//     //         form.setFieldsValue(finalData);

//     //         const token = localStorage.getItem("CMS_TOKEN");
//     //         if (!token) {
//     //             message.error("Missing authentication token. Please log in again");
//     //             return;
//     //         }

//     //         let url = "writer/add";
//     //         let method: "POST" | "PUT" = "POST";

//     //         if (editInfo?.ID) {
//     //             if (isFirstStep) {
//     //                 console.warn("❌ First step ke baad direct PUT nahi chalega!");
//     //                 return;
//     //             }

//     //             url = `writer/${editInfo.ID}/update`;
//     //             method = "PUT";
//     //         }

//     //         // console.log(`🔗 Sending ${method} request to:`, url);

//     //         const response = await featuredFetch<ApiResult<any>>({
//     //             input: url,
//     //             init: {
//     //                 method,
//     //                 headers: {
//     //                     "Content-Type": "application/json",
//     //                     Authorization: `Bearer ${token}`,
//     //                     source: "web-admin",
//     //                 },
//     //                 body: JSON.stringify(finalData),
//     //             },
//     //         });

//     //         // console.log("📩 API Response:", response);

//     //         if (response?.status === 1) {
//     //             message.success(response.message);

//     //             if (!editInfo) fetchWriters();

//     //             if (response.payload?.ID) {
//     //                 // console.log("✅ Successfully Saved! Writer ID:", response.payload.ID);
//     //                 return response.payload; // ✅ 1st Step pe ID return karni zaroori hai
//     //             }

//     //             // else {
//     //             //     // 🛑 Stop execution if API returns an error
//     //             //     message.error(response.message || "An error occurred!");
//     //             //     return false;
//     //             // }
//     //         }
//     //     } catch (error: any) {

//     //         message.error(error);
//     //     }

//     // };

//     const handleSave = async (isFirstStep = false) => {
//         try {
//             const values = await form.validateFields();
//             const finalData = {
//                 ...formData,
//                 ...getStepData(values),
//             };

//             setFormData(finalData);
//             form.setFieldsValue(finalData);

//             const token = localStorage.getItem("CMS_TOKEN");
//             if (!token) {
//                 message.error("Missing authentication token. Please log in again");
//                 return false; // 🛑 Stop execution
//             }

//             let url = "writer/add";
//             let method: "POST" | "PUT" = "POST";

//             if (editInfo?.ID) {
//                 if (isFirstStep) {
//                     console.warn("❌ First step ke baad direct PUT nahi chalega!");
//                     return false;
//                 }

//                 url = `writer/${editInfo.ID}/update`;
//                 method = "PUT";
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


//             if (response?.status === 1) {
//                 message.success(response.message);

//                 if (!editInfo) fetchWriters();

//                 if (response.payload?.ID) {
//                     return response.payload; // ✅ 1st Step pe ID return karni zaroori hai
//                 }

//                 return true; // ✅ API Success
//             } else {
//                 message.error(response.message || "An error occurred!");
//                 return false; // 🛑 Stop execution if API returns an error
//             }
//         } catch (error: any) {
//             message.error(error || "Something went wrong!");

//             return false; // 🛑 Ensure function returns false on error
//         }
//     };

//     const handleEdit = async (writerId: any) => {

//         try {
//             const token = localStorage.getItem("CMS_TOKEN");

//             const response = await featuredFetch<ApiResult<any>>({
//                 input: `writer/${writerId}/details`,  // ✅ Nayi ID se details fetch karna
//                 init: {
//                     method: "GET",
//                     headers: {
//                         "Content-Type": "application/json",
//                         Authorization: `Bearer ${token}`,
//                         source: "web-admin",
//                     },
//                 },
//             });

//             if (response?.status === 1) {
//                 setEditInfo(response.payload);
//                 setCurrentStep(1); // ✅ 1st step ke baad 2nd step pe move

//                 form.setFieldsValue({
//                     firstName: response.payload.personalDetails.firstName,
//                     lastName: response.payload.personalDetails.lastName,
//                     firstNameLng: response.payload.personalDetails.firstNameLng,
//                     lastNameLng: response.payload.personalDetails.lastNameLng,
//                     email: response.payload.personalDetails.email,
//                     picture: response.payload.personalDetails.picture,
//                     description: response.payload.profileDetails.about,
//                     status: response.payload.profileDetails.status,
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

//                 setPreview(response.payload.personalDetails.picture);
//                 setIsDrawerOpen(true);

//                 // ✅ Unlock all steps
//                 const totalSteps = 5;
//                 const allSteps = new Set([...Array(totalSteps).keys()]);
//                 setSavedSteps(allSteps);
//                 setCurrentStep(0)

//             } else {
//                 message.error(response?.message || "Failed to fetch writer data.");
//             }
//         } catch (error: any) {
//             error
//                 ?.split(",")
//                 .map((e: string) => e.trim())
//                 .forEach((err: string) => message.error(err));
//             console.error('Error:', error);
//         }
//     };


//     // const handleStepChange = async (step: any) => {
//     //     try {
//     //         // Pehle current step ka data validate aur save karein
//     //         const values = await form.validateFields();
//     //         setFormData((prevData) => ({
//     //             ...prevData,
//     //             ...getStepData(values),
//     //         }));

//     //         // ✅ Edit mode me saare steps unlock hone chahiye
//     //         if (editInfo) {
//     //             const totalSteps = 5; // Total steps set karein
//     //             setSavedSteps(new Set([...Array(totalSteps).keys()])); // Unlock all steps
//     //         } else {
//     //             // ✅ Normal mode: Jo steps user ne complete kiye hain sirf wahi access ho
//     //             setSavedSteps((prev) => new Set([...prev, currentStep]));
//     //         }

//     //         // ✅ Agar step unlocked hai ya previous step hai toh allow karein
//     //         if (savedSteps.has(step) || step < currentStep) {
//     //             setCurrentStep(step);
//     //         }
//     //     } catch (error) {
//     //         console.error("Validation failed:", error);
//     //         message.error("Please complete the information before moving .");
//     //     }
//     // };


//     const handleStepChange = async (step: number) => {
//         try {
//             // ✅ Validate current step before proceeding
//             const values = await form.validateFields();
//             setFormData((prevData) => ({
//                 ...prevData,
//                 ...getStepData(values),
//             }));

//             // ✅ Unlock all steps in edit mode
//             if (editInfo) {
//                 const totalSteps = steps.length;
//                 setSavedSteps(new Set([...Array(totalSteps).keys()])); // Unlock all steps
//             } else {
//                 // ✅ Normal mode: Only allow completed steps
//                 setSavedSteps((prev) => new Set([...prev, currentStep]));
//             }

//             // ✅ Allow navigation only if step is unlocked or going backward
//             if (savedSteps.has(step) || step < currentStep) {
//                 setCurrentStep(step);
//             } else {
//                 message.error("Please complete the current step before moving.");
//             }
//         } catch (error) {
//             console.error("Validation failed:", error);
//             message.error("Please complete the information before moving.");
//         }
//     };



//     const handleDelete = async (writerId: any) => {
//         // Delete writer using the writerId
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
//                 message.success("Writer deleted successfully.");
//             } else {
//                 message.error("Failed to delete writer.");
//             }
//         } catch (error: any) {
//             error
//                 ?.split(",")
//                 .map((e: string) => e.trim())
//                 .forEach((err: string) => message.error(err));
//             console.error('Error:', error);
//         }
//         fetchWriters()
//     };



//     const handleAddNew = () => {
//         setEditInfo(null); // Reset the editing writer to null (creating a new one)
//         setPreview("");
//         form.resetFields(); // Reset the form fields
//         setIsDrawerOpen(true); // Open the drawer
//         setCurrentStep(0); // Reset step to start from first step
//     };


//     const validateHindi = (_: any, value: any) => {
//         const hindiRegex = /^[\u0900-\u097F\s.]+$/;
//         if (!value) {
//             return Promise.reject("fields are required");
//         }
//         if (!hindiRegex.test(value)) {
//             return Promise.reject("Please enter valid Hindi characters");

//         }
//         return Promise.resolve();
//     };

//     const validateEnglish = (_: any, value: any) => {
//         const englishRegex = /^[A-Za-z\s.]+$/;
//         if (!value) {
//             return Promise.reject("fields are required");
//         }
//         if (!englishRegex.test(value)) {
//             return Promise.reject("Please enter only English letters");
//         }
//         return Promise.resolve();
//     };

//     const validateEmail = (_: any, value: any) => {
//         const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
//         if (!value) {
//             return Promise.reject("This field is required");
//         }
//         if (!emailRegex.test(value)) {
//             return Promise.reject("Please enter a valid email address");
//         }
//         return Promise.resolve();
//     };



//     const columns: ColumnsType<Writer> = [
//         {
//             title: "S. No",
//             dataIndex: "serial",
//             key: "serial",
//             width: "7%",
//             render: (_: any, __: Writer, index: number) => {
//                 return (page - 1) * pageSize + index + 1; // Adjust serial number based on current page and page size
//             },
//         }, {
//             title: "Name",
//             dataIndex: "name",
//             key: "name",
//             width: "30%",

//             render: (_, record) => {
//                 // Ensure full image URL
//                 // const imageUrl = record.picture?.startsWith("http")
//                 //     ? record.picture
//                 //     : `https://stagev2cmsapi.satyahindi.com${record.picture}`;

//                 return (
//                     <div className="flex items-center gap-3">
//                         <img
//                             key={imageUrl} // Force re-rendering in React
//                             src={record.picture}
//                             alt="User Avatar"
//                             className="w-10 h-10 rounded-md object-cover"
//                             loading="lazy"
//                             onError={(e) => {
//                                 console.error("Image failed to load:", imageUrl);
//                                 e.currentTarget.src = "https://cdn.pixabay.com/photo/2021/11/24/05/19/user-6820232_1280.png"; // Fallback image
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
//         { title: "News Items", dataIndex: "newsItems", key: "newsItems", width: "20%", align: "center" },


//         {
//             title: <span className='font-semibold text-grey-500'>Status</span>,
//             dataIndex: "status",
//             key: "status",
//             width: "20%",
//             render: (value: number, record) => (
//                 <Popconfirm
//                     title={`Are you sure you want to ${value === 1 ? 'deactivate' : 'activate'} this writer?`}
//                     okText="Yes"
//                     cancelText="No"
//                     onConfirm={() => PinnedToggleStatus(record.ID as number, value)}
//                     okButtonProps={{ danger: true }}

//                 >
//                     <Switch checked={value === 1} />
//                 </Popconfirm>
//             ),
//         },
//         {
//             title: "Action",
//             key: "action",
//             width: 100,
//             render: (_, record) => {

//                 const canEdit = checkPermission(1000032, "aEdit");
//                 const canDelete = checkPermission(1000032, "aDelete");


//                 const menu = (
//                     <Menu>

//                         {canEdit && (
//                             // <Menu.Item key="edit" icon={<EditOutlined />} onClick={() => handleEdit(record.ID)}>
//                             //     Edit
//                             // </Menu.Item>

//                             <Menu.Item
//                                 key="edit"
//                                 icon={<EditOutlined />}
//                                 onClick={() => {

//                                     handleEdit(record.ID);
//                                 }}
//                             >
//                                 Edit
//                             </Menu.Item>
//                         )}
//                         {canDelete && (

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
//                         )}
//                     </Menu>
//                 )



//                 return (
//                     <Dropdown overlay={menu} trigger={["click"]} placement="bottomLeft">
//                         <Button type="text" icon={<EllipsisOutlined rotate={90} />} className="bg-gray-100 hover:bg-gray-200" />
//                     </Dropdown>
//                 );
//             }
//         },
//     ];
//     return (

//         <>
//             {checkPermission(1000032, "aView") ? (
//                 <div className="bg-gray-100 ">
//                     <h1 className="text-lg font-bold mb-4">Writers</h1>
//                     <div className="bg-white p-5 rounded-md shadow-md">

//                         {/* Search & Add Button */}
//                         <div className="flex justify-between items-center mb-4">
//                             <Input
//                                 placeholder="Search here"
//                                 className="w-full lg:w-1/4 rounded-md"
//                                 prefix={<SearchOutlined />}
//                                 value={query}
//                                 onChange={(e) => setQuery(e.target.value.toLowerCase())}
//                                 onPressEnter={handleSearch}
//                                 onClear={handleClear}
//                                 allowClear
//                             />
//                             {checkPermission(1000032, "aAdd") && (

//                                 <button className="btn" onClick={handleAddNew}>
//                                     <PlusOutlined />
//                                     Add
//                                 </button>
//                             )}
//                         </div>

//                         {/* Writers Table */}
//                         <Table
//                             className="border rounded-md"
//                             columns={columns}
//                             dataSource={data}
//                             // loading={loading}
//                             loading={{
//                                 spinning: loading,
//                                 indicator: <Spin indicator={redLoaderIcon} />,
//                             }}

//                             rowKey="ID" // ✅ Yahan `ID` specify karein taaki unique key ka issue solve ho

//                             pagination={{
//                                 current: page,
//                                 pageSize: pageSize,
//                                 total: totalRecords,  // ✅ Fix: Use `paginationInfo.total`
//                                 showSizeChanger: true,
//                                 pageSizeOptions: ["10", "20", "50", "100"],
//                                 showTotal: (total, range) => `Showing ${range[0]}-${range[1]} of ${total} records`,  // ✅ Add this line

//                                 onChange: (newPage, newSize) => {
//                                     setData([]); // ✅ Pehle data clear kar do taaki extra rows flash na ho

//                                     setPage(newPage);
//                                     setPageSize(newSize);
//                                 },
//                             }}
//                             rowClassName={(_, index) => (index % 2 !== 0 ? "bg-gray-100" : "bg-white")}

//                         />

//                     </div>

//                     {/* Writer Drawer */}
//                     <Drawer width="70%" onClose={handleDrawerClose} open={isDrawerOpen} maskClosable={false}>
//                         <div className="flex">
//                             <div className="w-1/4 p-4 border-r">
//                                 {/* <Steps direction="vertical" current={currentStep} onChange={handleStepChange}>
//                                     {steps.map((step, index) => (
//                                         <Steps.Step key={index} title={step.title} icon={step.icon} />
//                                     ))}
//                                 </Steps> */}

//                                 {/* <Steps
//                                     direction="vertical"
//                                     current={currentStep}
//                                     onChange={handleStepChange}
//                                     className="custom-steps"
//                                 >
//                                     {steps.map((step, index) => (
//                                         <Steps.Step
//                                             key={index}
//                                             title={step.title}
//                                             icon={step.icon}    
//                                             className={currentStep === index ? "active-step" : ""}
//                                         />
//                                     ))}
//                                 </Steps> */}


//                                 {/* {steps.map((step, index) => (
//                                     <div key={index} className="flex items-center">
//                                         <div
//                                             className={`w-full flex items-center mb-2  gap-2 px-4 py-2 rounded-lg transition-all duration-300 cursor-pointer  ${currentStep === index
//                                                 ? "bg-secondary text-white " // Active step styling
//                                                 : " text-gray-600  hover:bg-gray-200"
//                                                 }`}
//                                             onClick={() => handleStepChange(index)}
//                                         >
//                                             <div className={`flex items-center justify-center  rounded-full  ${currentStep === index ? "text-white" : "text-red-500"
//                                                 }`}>
//                                                 {step.icon}
//                                             </div>

//                                             <div>
//                                                 <p className={` font-semibold mb ${currentStep === index ? "text-white" : "text-gray-700"}`}>
//                                                     {step.title}
//                                                 </p>
//                                             </div>
//                                         </div>

//                                         {index !== steps.length - 1 && <div className="w-full h-0.5 bg-gray-300 my-2"></div>}
//                                     </div>
//                                 ))} */}


//                                 {steps.map((step, index) => (
//                                     <div key={index} className="flex flex-col w-full">
//                                         {/* Step Item */}
//                                         <div
//                                             className={`flex items-center gap-4 px-4 py-2 rounded-lg transition-all duration-300 cursor-pointer ${currentStep === index
//                                                 ? "bg-tertiary text-tertiary" // Active step styling
//                                                 : "text-gray-600 hover:bg-gray-200"
//                                                 }`}
//                                             onClick={() => handleStepChange(index)}
//                                         >
//                                             {/* Step Icon */}
//                                             <div
//                                                 className={`flex items-center justify-center rounded-full ${currentStep === index ? "text-white" : "text-red-500"
//                                                     }`}
//                                             >
//                                                 {step.icon}
//                                             </div>

//                                             {/* Step Title */}
//                                             <div>
//                                                 <p
//                                                     className={`font-semibold ${currentStep === index ? "text-white" : "text-gray-700"
//                                                         }`}
//                                                 >
//                                                     {step.title}
//                                                 </p>
//                                             </div>
//                                         </div>

//                                         {/* Separator (Not added after the last step) */}
//                                         {index !== steps.length - 1 && (
//                                             <div className="w-full h-[1px]  my-2 bg-gray-300"></div>
//                                         )}
//                                     </div>
//                                 ))}

//                             </div>

//                             <div className="w-3/4 p-6">
//                                 <Form form={form} layout="vertical">
//                                     {currentStep === 0 && (
//                                         <div className="">
//                                             <div className="flex gap-6">
//                                                 {/* Name In Hindi */}
//                                                 <div>
//                                                     <Form.Item
//                                                         label={<span className="text-sm font-medium text-gray-600"><span className="text-red-500 ">*</span> Name (In Hindi) </span>}
//                                                     >
//                                                         <div className="flex gap-4">
//                                                             <Form.Item name="firstNameLng" rules={[{ validator: validateHindi }]}
//                                                             >
//                                                                 <Input placeholder="First name" />
//                                                             </Form.Item>
//                                                             <Form.Item name="lastNameLng" rules={[{ validator: validateHindi }]}
//                                                             >
//                                                                 <Input placeholder="Last name" />
//                                                             </Form.Item>
//                                                         </div>
//                                                     </Form.Item>
//                                                 </div>

//                                                 {/* Name In English */}
//                                                 <div>
//                                                     <Form.Item
//                                                         label={<span className="text-sm font-medium text-gray-600"><span className="text-red-500">*</span> Name (In English) </span>}
//                                                     >
//                                                         <div className="flex gap-4">
//                                                             <Form.Item name="firstName" rules={[{ validator: validateEnglish }]} >
//                                                                 <Input placeholder="First name" />
//                                                             </Form.Item>
//                                                             <Form.Item name="lastName" rules={[{ validator: validateEnglish }]} >
//                                                                 <Input placeholder="Last name" />
//                                                             </Form.Item>
//                                                         </div>
//                                                     </Form.Item>
//                                                 </div>
//                                             </div>


//                                             <div className="flex gap-6 ">
//                                                 <div className=" w-1/2">

//                                                     <Form.Item label="Email Address" name="email" required
//                                                         rules={[{ validator: validateEmail }]}>
//                                                         <Input placeholder="Enter here" />
//                                                     </Form.Item>
//                                                     {/* <Form.Item label="Status" name="status" valuePropName="checked">
//                                                 <Switch defaultChecked />
//                                             </Form.Item> */}
//                                                 </div>


//                                                 <Form.Item className="h-32 w-1/2 border-dashed border flex items-center justify-center flex-col gap-3 p-4">
//                                                     {/* Hidden File Input */}
//                                                     <input
//                                                         type="file"
//                                                         id="writer-image"
//                                                         accept="image/*"
//                                                         style={{ display: "none" }}
//                                                         onChange={handleFileChange}
//                                                         className="relative"
//                                                     />

//                                                     {preview ? (
//                                                         // Image Preview with Remove Button
//                                                         <div >
//                                                             <img

//                                                                 src={preview}
//                                                                 // alt=""
//                                                                 className="h-28 w-full object-cover rounded-md shadow-md"
//                                                             />

//                                                             <button onClick={handleImageRemove} className='absolute -top-4 -right-6  text-red-500  rounded-full p-1' >
//                                                                 <IoIosClose size={25} />
//                                                             </button>
//                                                         </div>
//                                                     ) : (
//                                                         // Upload Prompt
//                                                         <label
//                                                             htmlFor="writer-image"
//                                                             className="cursor-pointer flex flex-col justify-center items-center gap-y-3 text-gray-500 hover:text-red-700"
//                                                         >
//                                                             <PlusOutlined />
//                                                             <span>Add Image</span>
//                                                         </label>
//                                                     )}
//                                                 </Form.Item>


//                                             </div>


//                                             <Form.Item
//                                                 label="Description"
//                                                 name="description"
//                                                 className="w-full h-[200px]"
//                                             >
//                                                 <ReactQuill
//                                                     theme="snow"
//                                                     placeholder="Enter text ..."
//                                                     className="h-[130px] w-full"
//                                                     value={description}
//                                                     onChange={handleDescriptionChange}  // Attach the handler to the onChange event
//                                                 />
//                                             </Form.Item>
//                                         </div>
//                                     )}

//                                     {currentStep === 1 && (
//                                         <div className="grid grid-cols-3 gap-4">
//                                             <Form.Item label="Twitter Handle" name="twitter">
//                                                 <Input placeholder="Enter Twitter Handle" />
//                                             </Form.Item>
//                                             <Form.Item label="Facebook Page" name="facebook">
//                                                 <Input placeholder="Enter Facebook URL" />
//                                             </Form.Item>
//                                             <Form.Item label="LinkedIn" name="linkedin">
//                                                 <Input placeholder="Enter LinkedIn Profile" />
//                                             </Form.Item>
//                                         </div>
//                                     )}

//                                     {currentStep === 2 && (
//                                         <div className="grid grid-cols-2 gap-4">
//                                             <Form.Item
//                                                 label="Amount"
//                                                 name="amount"
//                                                 rules={[
//                                                     {
//                                                         pattern: /^[0-9]{1,5}$/, // ✅ Sirf 1-5 digits allow
//                                                         message: "Enter amount in digits (max 5 digits)",
//                                                     },
//                                                 ]}
//                                             >
//                                                 <Input
//                                                     placeholder="Enter Amount"
//                                                     maxLength={5}
//                                                     onChange={(e) => {
//                                                         const value = e.target.value.replace(/[^0-9]/g, "");
//                                                         if (value.length <= 5) {
//                                                             e.target.value = value;
//                                                         }
//                                                     }}
//                                                 />
//                                             </Form.Item>


//                                             <Form.Item label="Unit" name="unit" >
//                                                 <Select>
//                                                     <Select.Option value={0}>0</Select.Option>
//                                                     <Select.Option value={1}>1</Select.Option>
//                                                 </Select>
//                                             </Form.Item>



//                                             <Form.Item
//                                                 label="PAN"
//                                                 name="pan"
//                                                 rules={[
//                                                     {
//                                                         pattern: /^[A-Z]{5}[0-9]{4}[A-Z]{1}$/,
//                                                         message: "Enter a valid PAN (e.g., ABCDE1234F)",
//                                                     },
//                                                 ]}
//                                             >
//                                                 <Input placeholder="Enter PAN" maxLength={10} />
//                                             </Form.Item>

//                                             <Form.Item label="TDS (%)" name="tds" >
//                                                 <Input placeholder="Enter TDS Percentage" />
//                                             </Form.Item>
//                                         </div>
//                                     )}

//                                     {currentStep === 3 && (
//                                         <div className="grid grid-cols-3 gap-4">

//                                             <Form.Item label="Beneficiary Name" name="beneficiaryName" rules={[
//                                                 {
//                                                     pattern: /^[A-Za-z\s.]+$/,
//                                                     message: "Only alphabets  are allowed",
//                                                 },
//                                             ]} >
//                                                 <Input placeholder="Enter Beneficiary Name" />
//                                             </Form.Item>
//                                             <Form.Item label="Bank Account Number" name="accountNumber" rules={[
//                                                 {
//                                                     pattern: /^[0-9]{6,18}$/,
//                                                     message: "Enter a valid account number (9-18 digits)",
//                                                 },
//                                             ]} >
//                                                 <Input placeholder="Enter Bank Account Number" />
//                                             </Form.Item>
//                                             <Form.Item label="IFSC Code" name="ifsc" rules={[
//                                                 {
//                                                     pattern: /^[A-Z]{4}0[A-Z0-9]{6}$/,
//                                                     message: "Enter a valid IFSC code (e.g., SBIN0001234)",
//                                                 },
//                                             ]} >
//                                                 <Input placeholder="Enter IFSC Code" />
//                                             </Form.Item>

//                                             <Form.Item label="Branch Name" name="branchName" rules={[
//                                                 {
//                                                     pattern: /^[A-Za-z\s.]+$/,
//                                                     message: "Only alphabets  are allowed",
//                                                 },
//                                             ]} >
//                                                 <Input placeholder="Enter Branch Name" />
//                                             </Form.Item>
//                                             <Form.Item label="Bank Name" name="bankName" rules={[
//                                                 {
//                                                     pattern: /^[A-Za-z\s.]+$/,
//                                                     message: "Only alphabets  are allowed",
//                                                 },
//                                             ]} >
//                                                 <Input placeholder="Enter Bank Name" />
//                                             </Form.Item>

//                                         </div>
//                                     )}

//                                     <div className="flex gap-5 mt-4">
//                                         {currentStep > 0 && (
//                                             <button className="btn2" type="button" onClick={() => setCurrentStep(currentStep - 1)}>
//                                                 Previous
//                                             </button>
//                                         )}

//                                         {currentStep < steps.length - 1 ? (
//                                             <button className="btn" type="button" onClick={handleNext}
//                                             >
//                                                 Save & Next
//                                             </button>

//                                         ) : (
//                                             <button className="btn" type="button"


//                                                 onClick={async () => {

//                                                     const result = await handleSave(false);
//                                                     if (result) {
//                                                         setIsDrawerOpen(false);
//                                                     }
//                                                 }}
//                                             >
//                                                 Save
//                                             </button>

//                                         )}
//                                     </div>

//                                 </Form>
//                             </div>
//                         </div >
//                     </Drawer >
//                 </div >

//             ) : (
//                 <div className="h-full flex justify-center items-center">
//                     <Permissiondenied />
//                 </div>
//             )}
//         </>



//     );
// }






import { useEffect, useState } from "react";
import { Table, Button, Input, Dropdown, Menu, Switch, Drawer, Select, Form, message, Popconfirm, Spin, } from "antd";
import { SearchOutlined, EditOutlined, DeleteOutlined, EllipsisOutlined, PlusOutlined, UserOutlined, ShareAltOutlined, DollarOutlined, BankOutlined, LoadingOutlined } from "@ant-design/icons";
import type { ColumnsType } from "antd/es/table";
import ReactQuill from "react-quill";
import { createQueryString, usePermissions } from "../../../utils/helpers";
import featuredFetch from "../../../utils/featured-fetch";
import { ApiResult } from "../../../utils/api-common";
import Permissiondenied from "../../notFound/Permissiondenied";

import { useQueryState } from "nuqs";
import { IoIosClose } from "react-icons/io";
import { debounce } from "lodash";
import { TfiWrite } from "react-icons/tfi";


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
    const [savedSteps, setSavedSteps] = useState(new Set()); // Track saved steps
    const { checkPermission } = usePermissions();


    // pagination url m dikhane ke liya
    const [search, setSearch] = useQueryState("search", { history: "push", defaultValue: "" });
    const [page, setPage] = useQueryState("page", { history: "push", defaultValue: 1, parse: Number });
    const [pageSize, setPageSize] = useQueryState("pageSize", { history: "push", defaultValue: 50, parse: Number });
    const [query, setQuery] = useState("");
    const handleSearch = () => {
        setSearch(query);
    };


    const handleClear = () => {
        setQuery("");
        setSearch("");
    };

    // Local state to hold the description
    const [description, setDescription] = useState("");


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

    const [formData, setFormData] = useState({
        personalDetails: {},
        profileDetails: {},
        socialMedia: {},
        financialDetails: {},
        bankDetails: {}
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
                // orderBy: "asc",
            });

            const response = await featuredFetch<ApiResult<any>>({
                input: `writer/list?${query}`,
                init: {
                    method: "GET",
                    headers: {
                        source: "web-admin",
                        "Content-Type": "application/json",
                    },
                },
            });
            if (response && response.status === 1) {
                const fetchedData: Writer[] = response.payload.data.map((writer: any) => ({
                    ID: writer.ID.toString(),
                    EnglishName: `${writer.personalDetails.firstName} ${writer.personalDetails.lastName}`,
                    HindiName: `${writer.personalDetails.firstNameLng} ${writer.personalDetails.lastNameLng}`,
                    picture: writer.personalDetails.picture || "https://cdn.pixabay.com/photo/2021/11/24/05/19/user-6820232_1280.png",
                    description: writer.profileDetails.about,
                    newsItems: writer.profileDetails.newsItems,
                    status: writer.profileDetails.status,
                }));
                setData(fetchedData);
                // message.success(response.message)

                // ✅ Set total records correctly
                const total = response.payload.paginationInfo?.total;
                if (total !== undefined) {
                    setTotalRecords(total);
                } else {
                    console.error("Error: `paginationInfo.total` is missing in API response");
                }
            } else {
                message.error(response?.message)
            }
        } catch (error: any) {
            message.error(error)
        } finally {
            setLoading(false);
        }
    };





    const handleDrawerClose = () => {
        setIsDrawerOpen(false);
        setEditInfo(null);
        form.resetFields();
        setPreview("");
        setImageUrl("");
        setCurrentStep(0);
        setSavedSteps(new Set());
    };


    const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const selectedFile = e.target.files?.[0] || null;

        if (selectedFile) {
            setPreview(URL.createObjectURL(selectedFile)); // Generate preview for UI

            try {
                await uploadImage(selectedFile);

                e.target.value = "";
            } catch (error) {
                console.error("Image upload failed:", error);
            }
        }
    };
    const uploadImage = async (file: File) => {
        try {
            const token = localStorage.getItem("CMS_TOKEN");
            const formData = new FormData();
            formData.append("imageFile", file);

            const response = await featuredFetch<ApiResult<any>>({
                input: `media/upload`, // API URL
                init: {
                    method: "POST",
                    headers: {
                        Authorization: `Bearer ${token}`,  // ✅ Content-Type header HATA diya
                        source: "web-admin",
                    },
                    body: formData,  // ✅ FormData pass kiya
                },
            });

            if (response && response.status === 1) {
                setImageUrl(response.payload.imageURL);
            } else {
                message.error(response?.message || "File upload failed.");
            }
        } catch (error: any) {
            message.error("Error uploading file: " + error.message);
        }
    };



    const handleImageRemove = () => {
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


    const getStepData = (values: any) => ({
        ...(currentStep === 0 && {
            personalDetails: {
                firstName: values.firstName || editInfo?.personalDetails?.firstName || "",
                lastName: values.lastName || editInfo?.personalDetails?.lastName || "",
                firstNameLng: values.firstNameLng || editInfo?.personalDetails?.firstNameLng || "",
                lastNameLng: values.lastNameLng || editInfo?.personalDetails?.lastNameLng || "",
                email: values.email || editInfo?.personalDetails?.email,
                picture: imageUrl || null,
            },
            profileDetails: {
                about: values.description || editInfo?.profileDetails?.about || "",
            },
        }),
        ...(currentStep === 1 && {
            socialMedia: {
                twitter: values.twitter || editInfo?.socialMedia?.twitter || null,
                facebook: values.facebook || editInfo?.socialMedia?.facebook || null,
                linkedin: values.linkedin || editInfo?.socialMedia?.linkedin || null,
                instagram: values.instagram || editInfo?.socialMedia?.instagram || null,
            },
        }),
        ...(currentStep === 2 && {
            financialDetails: {
                ...formData.financialDetails, // Keep existing financial data intact
                unit: typeof values.unit === "number" ? values.unit : Number(values.unit) || editInfo?.financialDetails?.unit || 0,
                amount: values.amount || editInfo?.financialDetails?.amount || 0,
                PAN: values.pan || editInfo?.financialDetails?.PAN || null,
                tds: values.tds || editInfo?.financialDetails?.tds || 0,
            },
        }),
        ...(currentStep === 3 && {
            bankDetails: {
                IFSC: values.ifsc || editInfo?.bankDetails?.IFSC || null,
                bankName: values.bankName || editInfo?.bankDetails?.bankName || null,
                branchName: values.branchName || editInfo?.bankDetails?.branchName || null,
                accountNumber: values.accountNumber || editInfo?.bankDetails?.accountNumber || null,
                beneficiary: values.beneficiaryName || editInfo?.bankDetails?.beneficiary || null,
            },
        }),
    });

    useEffect(() => {
        if (!isDrawerOpen) {
            form.resetFields();
            setPreview("");
            setImageUrl("");
            setCurrentStep(0);
            setSavedSteps(new Set());

            setFormData({
                personalDetails: {
                    firstName: "",
                    lastName: "",
                    firstNameLng: "",
                    lastNameLng: "",
                    email: "",
                    picture: "",
                },
                profileDetails: { about: "" },
                socialMedia: { twitter: "", facebook: "", linkedin: "",instagram :"" },
                financialDetails: { unit: "", amount: "", PAN: "", tds: "" },
                bankDetails: { IFSC: "", bankName: "", branchName: "", accountNumber: "", beneficiary: "" },
            });

            setEditInfo(null);
        }
    }, [isDrawerOpen]);


    useEffect(() => {
        if (!isDrawerOpen) {
            setFormData({
                personalDetails: {},
                profileDetails: {},
                socialMedia: {},
                financialDetails: {},
                bankDetails: {},
            });
        }
    }, [isDrawerOpen]);



    const PinnedToggleStatus = async (writerId: number, currentStatus: number) => {
        try {
            // Optimistically update UI
            setData((prev) =>
                prev.map((user) =>
                    user.ID === writerId ? { ...user, userStatus: currentStatus === 1 ? 0 : 1 } : user
                )
            );

            const response = await featuredFetch<ApiResult<{ message: string }>>({
                input: `writer/${writerId}/update/status`,
                init: {
                    method: 'PUT',
                    headers: {
                        source: 'web-admin',
                        'Content-Type': 'application/json',
                    },
                    body: JSON.stringify({
                        status: currentStatus === 1 ? 0 : 1,
                    }),
                },
            });

            if (response?.status === 1) {
                message.success(response.message);
            } else {
                message.error(response?.payload?.message || 'Failed to update writer status.');
                // Revert local state on failure
                setData((prev) =>
                    prev.map((user) =>
                        user.ID === writerId ? { ...user, userStatus: currentStatus } : user
                    )
                );
            }
        } catch (error) {
            message.error('Failed to update writer status.');

            // Revert local state on error
            setData((prev) =>
                prev.map((user) =>
                    user.ID === writerId ? { ...user, userStatus: currentStatus } : user
                )
            );
        }
        fetchWriters()
    };

    const handleNext = async () => {
        try {
            const values = await form.validateFields();
            const stepData = getStepData(values);

            setFormData((prevData) => ({
                ...prevData,
                ...stepData,
            }));

            let saveSuccess = false;

            if (!editInfo) {
                // ✅ 1st Step: Add New Writer
                const newWriter = await handleSave(true);

                if (newWriter?.ID) {
                    setEditInfo(newWriter);
                    await handleEdit(newWriter.ID);
                    setCurrentStep(1);  // ✅ Ensure Next Step
                    saveSuccess = true;

                    return;
                }
            } else {
                saveSuccess = await handleSave(false);
            }

            // 🛑 Agar saveSuccess false hai to next step pe mat jao
            if (!saveSuccess) {
                console.warn("❌ Save failed! Staying on the current step.");
                return;
            }

            // ✅ Step Save aur Next pe move
            setSavedSteps((prev) => new Set([...prev, currentStep]));
            setCurrentStep((prev) => prev + 1);
        } catch (error) {
            console.error("Validation failed:", error);
        }
    };



    const handleSave = async (isFirstStep = false) => {
        try {
            const values = await form.validateFields();
            const finalData = {
                ...formData,
                ...getStepData(values),
            };

            setFormData(finalData);
            form.setFieldsValue(finalData);



            let url = "writer/add";
            let method: "POST" | "PUT" = "POST";

            if (editInfo?.ID) {
                if (isFirstStep) {
                    console.warn("❌ First step ke baad direct PUT nahi chalega!");
                    return false;
                }

                url = `writer/${editInfo.ID}/update`;
                method = "PUT";
            }

            const response = await featuredFetch<ApiResult<any>>({
                input: url,
                init: {
                    method,
                    headers: {
                        "Content-Type": "application/json",
                        source: "web-admin",
                    },
                    body: JSON.stringify(finalData),
                },
            });


            if (response?.status === 1) {
                message.success(response.message);

                if (!editInfo) fetchWriters();

                if (response.payload?.ID) {
                    return response.payload; // ✅ 1st Step pe ID return karni zaroori hai
                }

                return true; // ✅ API Success
            } else {
                message.error(response.message || "An error occurred!");
                return false; // 🛑 Stop execution if API returns an error
            }
        } catch (error: any) {
            message.error(error || "Something went wrong!");

            return false; // 🛑 Ensure function returns false on error
        }
    };

    const handleEdit = async (writerId: any) => {

        try {

            const response = await featuredFetch<ApiResult<any>>({
                input: `writer/${writerId}/details`,  // ✅ Nayi ID se details fetch karna
                init: {
                    method: "GET",
                    headers: {
                        "Content-Type": "application/json",
                        source: "web-admin",
                    },
                },
            });

            if (response?.status === 1) {
                setEditInfo(response.payload);
                setCurrentStep(1); // ✅ 1st step ke baad 2nd step pe move

                form.setFieldsValue({
                    firstName: response.payload.personalDetails.firstName,
                    lastName: response.payload.personalDetails.lastName,
                    firstNameLng: response.payload.personalDetails.firstNameLng,
                    lastNameLng: response.payload.personalDetails.lastNameLng,
                    email: response.payload.personalDetails.email,
                    picture: response.payload.personalDetails.picture,
                    description: response.payload.profileDetails.about,
                    status: response.payload.profileDetails.status,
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

                setPreview(response.payload.personalDetails.picture);
                setIsDrawerOpen(true);

                // ✅ Unlock all steps
                const totalSteps = 5;
                const allSteps = new Set([...Array(totalSteps).keys()]);
                setSavedSteps(allSteps);
                setCurrentStep(0)

            } else {
                message.error(response?.message || "Failed to fetch writer data.");
            }
        } catch (error: any) {
            error
                ?.split(",")
                .map((e: string) => e.trim())
                .forEach((err: string) => message.error(err));
            console.error('Error:', error);
        }
    };

    const handleStepChange = async (step: number) => {
        try {
            // ✅ Validate current step before proceeding
            const values = await form.validateFields();
            setFormData((prevData) => ({
                ...prevData,
                ...getStepData(values),
            }));

            // ✅ Unlock all steps in edit mode
            if (editInfo) {
                const totalSteps = steps.length;
                setSavedSteps(new Set([...Array(totalSteps).keys()])); // Unlock all steps
            } else {
                // ✅ Normal mode: Only allow completed steps
                setSavedSteps((prev) => new Set([...prev, currentStep]));
            }

            // ✅ Allow navigation only if step is unlocked or going backward
            if (savedSteps.has(step) || step < currentStep) {
                setCurrentStep(step);
            } else {
                message.error("Please complete the current step before moving.");
            }
        } catch (error) {
            console.error("Validation failed:", error);
            message.error("Please complete the information before moving.");
        }
    };

    const handleDelete = async (writerId: any) => {
        // Delete writer using the writerId
        try {

            // Call the Delete API
            const response = await featuredFetch<ApiResult<any>>({
                input: `writer/${writerId.ID}/delete`, // Use writer's ID to delete
                init: {
                    method: "DELETE", // Use DELETE method
                    headers: {
                        "Content-Type": "application/json",
                        source: "web-admin",
                    },
                },
            });

            if (response && response.status === 1) {
                // Successfully deleted, update the table data
                setData((prevData) => prevData.filter((item) => item.ID !== writerId.ID)); // Remove deleted writer from state
                message.success("Writer deleted successfully.");
            } else {
                message.error("Failed to delete writer.");
            }
        } catch (error: any) {
            error
                ?.split(",")
                .map((e: string) => e.trim())
                .forEach((err: string) => message.error(err));
            console.error('Error:', error);
        }
        fetchWriters()
    };

    const handleAddNew = () => {
        setEditInfo(null); // Reset the editing writer to null (creating a new one)
        setPreview("");
        form.resetFields(); // Reset the form fields
        setIsDrawerOpen(true); // Open the drawer
        setCurrentStep(0); // Reset step to start from first step
    };


    const validateHindi = (_: any, value: any) => {
        const hindiRegex = /^[\u0900-\u097F\s.]+$/;
        if (!value) {
            return Promise.reject("fields are required");
        }
        if (!hindiRegex.test(value)) {
            return Promise.reject("Please enter valid Hindi characters");

        }
        return Promise.resolve();
    };

    const validateEnglish = (_: any, value: any) => {
        const englishRegex = /^[A-Za-z\s.]+$/;
        if (!value) {
            return Promise.reject("fields are required");
        }
        if (!englishRegex.test(value)) {
            return Promise.reject("Please enter only English letters");
        }
        return Promise.resolve();
    };

    const validateEmail = (_: any, value: any) => {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!value) {
            return Promise.reject("This field is required");
        }
        if (!emailRegex.test(value)) {
            return Promise.reject("Please enter a valid email address");
        }
        return Promise.resolve();
    };



    const fetchBankDetails = async (ifsc: string) => {


        try {
            const token = localStorage.getItem("CMS_TOKEN");
            if (!token) {
                message.error("Authentication failed. Please log in again.");
                return;
            }
            const response = await featuredFetch<ApiResult<any>>({
                input: `writer/${ifsc}/bank-details`,
                init: {
                    method: "GET",
                    headers: {
                        "Content-Type": "application/json",
                        Authorization: `Bearer ${token}`,
                        source: "web-admin",
                    },
                },
            });

            if (response?.status === 1 && response?.payload) {
                const data = response.payload;

                form.setFieldsValue({
                    bankName: data.BANK,
                    branchName: data.BRANCH
                });

            } else {
                message.error("Invalid IFSC Code");
                form.setFieldsValue({
                    bankName: "",
                    branchName: ""
                });
            }
        } catch (error: any) {
            message.error(error);
        }

    };

    const handleIfscEnter = debounce((e: React.ChangeEvent<HTMLInputElement>) => {
        const ifsc = e.target.value.toUpperCase();
        form.setFieldsValue({ ifsc });

        fetchBankDetails(ifsc);
    }, 500);


    const columns: ColumnsType<Writer> = [
        {
            title: "S. No",
            dataIndex: "serial",
            key: "serial",
            width: "7%",
            render: (_: any, __: Writer, index: number) => {
                return (page - 1) * pageSize + index + 1; // Adjust serial number based on current page and page size
            },
        }, {
            title: "Name",
            dataIndex: "name",
            key: "name",
            width: "30%",

            render: (_, record) => {
                // Ensure full image URL
                // const imageUrl = record.picture?.startsWith("http")
                //     ? record.picture
                //     : `https://stagev2cmsapi.satyahindi.com${record.picture}`;

                return (
                    <div className="flex items-center gap-3">
                        <img
                            key={imageUrl} // Force re-rendering in React
                            src={record.picture}
                            alt="User Avatar"
                            className="w-10 h-10 rounded-md object-cover"
                            loading="lazy"
                            onError={(e) => {
                                console.error("Image failed to load:", imageUrl);
                                e.currentTarget.src = "https://cdn.pixabay.com/photo/2021/11/24/05/19/user-6820232_1280.png"; // Fallback image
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
        { title: "News Items", dataIndex: "newsItems", key: "newsItems", width: "20%", align: "center" },


        {
            title: <span className='font-semibold text-grey-500'>Status</span>,
            dataIndex: "status",
            key: "status",
            width: "20%",
            render: (value: number, record) => (
                <Popconfirm
                    title={`Are you sure you want to ${value === 1 ? 'deactivate' : 'activate'} this writer?`}
                    okText="Yes"
                    cancelText="No"
                    onConfirm={() => PinnedToggleStatus(record.ID as number, value)}
                    okButtonProps={{ danger: true }}

                >
                    <Switch checked={value === 1} />
                </Popconfirm>
            ),
        },
        {
            title: "Action",
            key: "action",
            width: 100,
            render: (_, record) => {

                const canEdit = checkPermission(1000032, "aEdit");
                const canDelete = checkPermission(1000032, "aDelete");


                const menu = (
                    <Menu>

                        {canEdit && (


                            <Menu.Item
                                key="edit"
                                icon={<EditOutlined />}
                                onClick={() => {

                                    handleEdit(record.ID);
                                }}
                            >
                                Edit
                            </Menu.Item>
                        )}
                        {canDelete && (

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
                        )}
                    </Menu>
                )



                return (
                    <Dropdown overlay={menu} trigger={["click"]} placement="bottomLeft">
                        <Button type="text" icon={<EllipsisOutlined rotate={90} />} className="bg-gray-100 hover:bg-gray-200" />
                    </Dropdown>
                );
            }
        },
    ];
    return (
        
        <>
            {checkPermission(1000032, "aView") ? (
                <div className="bg-gray-100 ">
                    <h1 className="text-lg font-bold mb-4 flex items-center gap-2 "> <TfiWrite /> Writers</h1>
                    <div className="bg-white p-5 rounded-md shadow-md">

                        {/* Search & Add Button */}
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
                            {checkPermission(1000032, "aAdd") && (

                                <button className="btn" onClick={handleAddNew}>
                                    <PlusOutlined />
                                    Add
                                </button>
                            )}
                        </div>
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

                                {steps.map((step, index) => (
                                    <div key={index} className="flex flex-col w-full">
                                        {/* Step Item */}
                                        <div
                                            className={`flex items-center gap-4 group px-4 py-2 rounded-lg transition-all duration-300 cursor-pointer ${currentStep === index
                                                ? "bg-[#FCE9E6] !text-red-500"
                                                : "text-gray-600 hover:bg-[#FCE9E6]"
                                                }`}
                                            onClick={() => handleStepChange(index)}
                                        >
                                            {/* Step Icon */}
                                            <div
                                                className={`flex items-center justify-center rounded-full ${currentStep === index ? "text-red-500" : "text-gray-700 group-hover:text-red-500"
                                                    }`}
                                            >
                                                {step.icon}
                                            </div>

                                            {/* Step Title */}
                                            <div>
                                                <p
                                                    className={`font-semibold ${currentStep === index ? "text-red-500" : "text-gray-700 group-hover:text-red-500"
                                                        }`}
                                                >
                                                    {step.title}
                                                </p>
                                            </div>
                                        </div>

                                        {index !== steps.length - 1 && (
                                            <div className="w-full h-[1px]  my-2 bg-gray-300"></div>
                                        )}
                                    </div>
                                ))}

                            </div>

                            <div className="w-3/4 p-6">
                                <Form form={form} layout="vertical">
                                    {currentStep === 0 && (
                                        <div className="">
                                            <div className="flex gap-6">
                                                {/* Name In Hindi */}
                                                <div>
                                                    <Form.Item
                                                        label={<span className="text-sm font-medium text-gray-600"><span className="text-red-500 ">*</span> Name (In Hindi) </span>}
                                                    >
                                                        <div className="flex gap-4">
                                                            <Form.Item name="firstNameLng" rules={[{ validator: validateHindi }]}
                                                            >
                                                                <Input placeholder="First name" />
                                                            </Form.Item>
                                                            <Form.Item name="lastNameLng"
                                                            >
                                                                <Input placeholder="Last name" />
                                                            </Form.Item>
                                                        </div>
                                                    </Form.Item>
                                                </div>

                                                {/* Name In English */}
                                                <div>
                                                    <Form.Item
                                                        label={<span className="text-sm font-medium text-gray-600"><span className="text-red-500">*</span> Name (In English) </span>}
                                                    >
                                                        <div className="flex gap-4">
                                                            <Form.Item name="firstName" rules={[{ validator: validateEnglish }]} >
                                                                <Input placeholder="First name" />
                                                            </Form.Item>
                                                            <Form.Item name="lastName"  >
                                                                <Input placeholder="Last name" />
                                                            </Form.Item>
                                                        </div>
                                                    </Form.Item>
                                                </div>
                                            </div>


                                            <div className="flex gap-6 ">
                                                <div className=" w-1/2">

                                                    <Form.Item label="Email Address" name="email" required
                                                        rules={[{ validator: validateEmail }]}>
                                                        <Input placeholder="Enter here" />
                                                    </Form.Item>
                                                    {/* <Form.Item label="Status" name="status" valuePropName="checked">
                                                <Switch defaultChecked />
                                            </Form.Item> */}
                                                </div>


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
                                                                // alt=""
                                                                className="h-28 w-full object-cover rounded-md shadow-md"
                                                            />

                                                            <button onClick={handleImageRemove} className='absolute -top-4 -right-6  text-red-500  rounded-full p-1' >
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


                                            <Form.Item
                                                label="Description"
                                                name="description"
                                                className="w-full h-[200px]"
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
                                        <div className="grid grid-cols-2 gap-x-4">
                                            <Form.Item label="Twitter Handle" name="twitter">
                                                <Input placeholder="Enter Twitter URL" />
                                            </Form.Item>
                                            <Form.Item label="Facebook Page" name="facebook">
                                                <Input placeholder="Enter Facebook URL" />
                                            </Form.Item>
                                            <Form.Item label="LinkedIn" name="linkedin">
                                                <Input placeholder="Enter LinkedIn URL" />
                                            </Form.Item>
                                            <Form.Item label="Instagram" name="instagram">
                                                <Input placeholder="Enter Instagram URL" />
                                            </Form.Item>
                                        </div>
                                    )}

                                    {currentStep === 2 && (
                                        <div className="grid grid-cols-2 gap-4">
                                            <Form.Item
                                                label="Amount"
                                                name="amount"
                                                rules={[
                                                    {
                                                        pattern: /^[0-9]{1,5}$/, // ✅ Sirf 1-5 digits allow
                                                        message: "Enter amount in digits (max 5 digits)",
                                                    },
                                                ]}
                                            >
                                                <Input
                                                    placeholder="Enter Amount"
                                                    maxLength={5}
                                                    onChange={(e) => {
                                                        const value = e.target.value.replace(/[^0-9]/g, "");
                                                        if (value.length <= 5) {
                                                            e.target.value = value;
                                                        }
                                                    }}
                                                />
                                            </Form.Item>


                                            <Form.Item label="Unit" name="unit" >
                                                <Select>
                                                    <Select.Option value={0}>0</Select.Option>
                                                    <Select.Option value={1}>1</Select.Option>
                                                </Select>
                                            </Form.Item>



                                            <Form.Item
                                                label="PAN"
                                                name="pan"
                                                rules={[
                                                    {
                                                        pattern: /^[A-Z]{5}[0-9]{4}[A-Z]{1}$/,
                                                        message: "Enter a valid PAN (e.g., ABCDE1234F)",
                                                    },
                                                ]}
                                            >
                                                <Input placeholder="Enter PAN" maxLength={10} />
                                            </Form.Item>

                                            <Form.Item label="TDS (%)" name="tds" >
                                                <Input placeholder="Enter TDS Percentage" />
                                            </Form.Item>
                                        </div>
                                    )}

                                    {currentStep === 3 && (
                                        <>
                                            <div className="grid grid-cols-2 gap-4">
                                                <Form.Item label="Beneficiary Name" name="beneficiaryName" rules={[
                                                    {
                                                        pattern: /^[A-Za-z\s.]+$/,
                                                        message: "Only alphabets  are allowed",
                                                    },
                                                ]} >
                                                    <Input placeholder="Enter Beneficiary Name" />
                                                </Form.Item>
                                                <Form.Item label="Bank Account Number" name="accountNumber" rules={[
                                                    {
                                                        pattern: /^[0-9]{6,18}$/,
                                                        message: "Enter a valid account number (9-18 digits)",
                                                    },
                                                ]} >
                                                    <Input placeholder="Enter Bank Account Number" />
                                                </Form.Item>


                                            </div>

                                            <div className="grid grid-cols-3 gap-4">

                                                <Form.Item
                                                    label="IFSC Code"
                                                    name="ifsc"
                                                    rules={[
                                                        {
                                                            pattern: /^[A-Z]{4}0[A-Z0-9]{6}$/,
                                                            message: "Enter a valid IFSC code (e.g., SBIN0001234)",
                                                        },
                                                    ]}
                                                >
                                                    <Input placeholder="Enter IFSC Code" onPressEnter={(e: any) => handleIfscEnter(e)}
                                                    />
                                                </Form.Item>


                                                <Form.Item label="Branch Name" name="branchName">
                                                    <Input placeholder="Enter Branch Name" disabled />
                                                </Form.Item>

                                                <Form.Item label="Bank Name" name="bankName">
                                                    <Input placeholder="Enter Bank Name" disabled />
                                                </Form.Item>

                                            </div>

                                        </>

                                    )}

                                    <div className="flex gap-5 mt-4">
                                        {currentStep > 0 && (
                                            <button className="border-gray-200 border font-semibold rounded-md px-6 py-1 hover:text-red-600  hover:border-red-600 " type="button" onClick={() => setCurrentStep(currentStep - 1)}>
                                                Previous
                                            </button>
                                        )}

                                        {currentStep < steps.length - 1 ? (
                                            <button className="btn" type="button" onClick={handleNext}
                                            >
                                                Save & Next
                                            </button>

                                        ) : (
                                            <button className="bg-red-700 border font-semibold text-white rounded-md px-9 py-1   hover:bg-red-800" type="button"


                                                onClick={async () => {

                                                    const result = await handleSave(false);
                                                    if (result) {
                                                        setIsDrawerOpen(false);
                                                    }
                                                }}
                                            >
                                                Save
                                            </button>

                                        )}
                                    </div>

                                </Form>
                            </div>
                        </div >
                    </Drawer >
                </div >

            ) : (
                <div className="h-full flex justify-center items-center">
                    <Permissiondenied />
                </div>
            )}
        </>



    );
}

