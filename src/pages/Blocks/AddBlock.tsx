import {  useState } from "react";
import { Input, Switch,Select, Form, Steps, notification, Checkbox, } from "antd";
import {  UserOutlined, ShareAltOutlined,  TabletOutlined } from "@ant-design/icons";
import ReactQuill from "react-quill";
import { ApiResult } from "../../utils/api-common";
import featuredFetch from "../../utils/featured-fetch";
import TextArea from "antd/es/input/TextArea";


export default function EditBlock() {
    // const [searchTerm, setSearchTerm] = useState<string>("");
    // const [debouncedSearch, setDebouncedSearch] = useState("");
    // const [data, setData] = useState<Writer[]>([]);
    // const [loading, setLoading] = useState(false);
    // const [totalRecords, setTotalRecords] = useState(0);
    const [form] = Form.useForm();
    const [currentStep, setCurrentStep] = useState(0);

    // const [pageSize, setPageSize] = useState(50);
    // const [page, setPage] = useState(4);
 // Local state to hold the description



    const [editInfo, setEditInfo] = useState<any>(null); // Store fetched data for editing

    // console.log("editInfo,", editInfo)


    const steps = [
        { title: "Basic Info", icon: <UserOutlined /> },
        { title: "Data Source", icon: <ShareAltOutlined /> },
        { title: "Template & Preview", icon: <TabletOutlined /> },
        // { title: "Bank Details", icon: <BankOutlined /> }
    ];

    const storyTypes = [
        { label: 'Regular', value: 'regular' },
        { label: 'Analysis', value: 'analysis' },
        { label: 'Article', value: 'article' },
        { label: 'Video', value: 'video' },
        { label: 'Photo', value: 'photo' },
        { label: 'Ticker', value: 'ticker' },
    ];

    const dataSources = [
        { hindi: 'अपनी बात', english: 'My World' },
        { hindi: 'अयोध्या विवाद', english: 'Ayodhya Special' },
        { hindi: 'अरुणाचल प्रदेश', english: 'Arunachal Pradesh' },
        { hindi: 'अर्थतंत्र', english: 'Indian Economy' },
        // { hindi: 'असत्य', english: 'Fake News Expose' },
    ];


    const [formData, setFormData] = useState({
        personalDetails: {},
        profileDetails: {},
        socialMedia: {},
        // financialDetails: {},
    });

    const handleDrawerClose = () => {
       
        setEditInfo(null);
        form.resetFields();
    };

    const getStepData = (values: any) => ({
        ...(currentStep === 0 && {
            personalDetails: {
                firstName: values.firstName || editInfo?.personalDetails?.firstName || "",
                lastName: values.lastName || editInfo?.personalDetails?.lastName || "",
                firstNameLng: values.firstNameLng || editInfo?.personalDetails?.firstNameLng || "",
                lastNameLng: values.lastNameLng || editInfo?.personalDetails?.lastNameLng || "",
                email: values.email || editInfo?.personalDetails?.email || "",
                // picture: imageUrl ? imageUrl : editInfo?.personalDetails?.picture || "https://static.vecteezy.com/system/resources/thumbnails/000/439/863/small/Basic_Ui__28186_29.jpg",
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
                 // Keep existing financial data intact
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

    return (
        <div className=" ">
            <div className="flex">
                <div className="w-1/4 p-4 border-r">

                    <Steps direction="vertical" current={currentStep} onChange={setCurrentStep} >
                        {steps.map((step, index) => (
                            <Steps.Step key={index} title={step.title} icon={step.icon} />
                        ))}
                    </Steps>


                </div>

                <div className="w-3/4 p-6">
                    <Form form={form} layout="vertical">
                        {currentStep === 0 && (
                            <div>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    <Form.Item
                                        label="Block Name ( Hindi)"
                                        className='font-semibold'
                                        name="blockNameHindi"
                                        rules={[{ required: true, message: 'Please enter block name ' }]}
                                    >
                                        <Input placeholder="Enter block name" className='font-normal' />
                                    </Form.Item>

                                    <Form.Item
                                        label="Block Name ( English)"
                                        name="blockNameEnglish"
                                        className='font-semibold'
                                        rules={[{ required: true, message: 'Please enter block name ' }]}
                                    >
                                        <Input placeholder="Enter block name" className='font-normal' />
                                    </Form.Item>

                                </div>

                                <div className='grid grid-cols-1 md:grid-cols-2 gap-5'>

                                    <Form.Item label="Description" name="description "
                                        className='font-semibold text-gray-700'
                                        rules={[{ required: true, message: 'Please Enter Bio' }]}>

                                        <ReactQuill theme="snow" style={{ height: '100px', marginBottom: '45px' }} placeholder="Enter Details..." />
                                    </Form.Item>

                                    <Form.Item label="Code Text (Ad Code)" name="codeText" className='font-semibold'>
                                        <TextArea
                                            placeholder="Enter code here (Optional)"
                                            autoSize={{ minRows: 6 }}
                                            className='font-normal'
                                        />
                                    </Form.Item>
                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                               
                                    <Form.Item label="Link URL" name="linkUrl" className='font-semibold'>
                                    <Input placeholder="Enter link URL" className='font-normal' />
                                </Form.Item>

                                    <Form.Item label="Visibility" name="visibility" className='font-semibold'>
                                        <Select placeholder="Visible">
                                            <option value="visible">Visible</option>
                                            <option value="hidden">Hidden</option>
                                        </Select>
                                    </Form.Item>
                                </div>

                                <Form.Item
                                        name="status"
                                        label="Status"
                                        className='font-semibold text-grey-500'
                                        valuePropName="checked"
                                    >
                                        <Switch />
                                    </Form.Item>
                            </div>

                        )}

                        {currentStep === 1 && (
                            <div className=" gap-4">

                                <div>
                                    <Form.Item
                                        label="Story Type"
                                        name="storyType"
                                        className='font-semibold'
                                        rules={[{ required: true, message: 'Please select at least one story type' }]}
                                    >
                                        <div className="flex items-center gap-14">
                                            {storyTypes.map(type => (
                                                <Checkbox key={type.value} value={type.value}>
                                                    {type.label}
                                                </Checkbox>
                                            ))}
                                        </div>
                                    </Form.Item>

                                    <Form.Item
                                        label="Data Source"
                                        name="dataSources"
                                        className='font-semibold'
                                        rules={[{ required: true, message: 'Please select at least one data source' }]}
                                    >
                                        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                                            {dataSources.map((source, index) => (
                                                <Checkbox key={index} value={source.hindi}>
                                                    <div className="space-y-1">
                                                        <div className="font-medium">{source.hindi}</div>
                                                        <div className="text-gray-500 text-sm">{source.english}</div>
                                                    </div>
                                                </Checkbox>
                                            ))}
                                        </div>
                                    </Form.Item>
                                </div>
                            </div>

                        )}

                        {currentStep === 2 && (
                            <div className="">

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    <Form.Item label="Template" name="template" className='font-semibold'>
                                        <Select placeholder="Choose one">
                                            <option value="template1">Template 1</option>
                                            <option value="template2">Template 2</option>
                                        </Select>
                                    </Form.Item>

                                    <Form.Item label="Content Count" name="contentCount" className='font-semibold'>
                                        <Select placeholder="1">
                                            <option value="1">1</option>
                                            <option value="2">2</option>
                                            <option value="3">3</option>
                                        </Select>
                                    </Form.Item>
                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    <Form.Item label="Display Logic" name="displayLogic" className='font-semibold'>
                                        <Select placeholder="Manual">
                                            <option value="manual">Manual</option>
                                            <option value="automatic">Automatic</option>
                                        </Select>
                                    </Form.Item>

                                    <Form.Item label="Paged" name="paged" className='font-semibold'>
                                        <Select placeholder="Yes">
                                            <option value="yes">Yes</option>
                                            <option value="no">No</option>
                                        </Select>
                                    </Form.Item>
                                </div>
                            </div>

                        )}

                        {/* {currentStep === 3 && (
                            <div className="grid grid-cols-3 gap-4">
                           
                            </div>
                        )} */}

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

        </div >
    );
}





// import React from 'react';
// import { Form, Input, Checkbox, Select, Switch } from 'antd';
// // import { BoldOutlined, ItalicOutlined, UnderlineOutlined, OrderedListOutlined, UnorderedListOutlined, LinkOutlined } from '@ant-design/icons';
// import ReactQuill from 'react-quill';
// import 'react-quill/dist/quill.snow.css';
// const { TextArea } = Input;
// const { Option } = Select;

// interface BlockFormData {
//     blockNameHindi: string;
//     blockNameEnglish: string;
//     storyType: string[];
//     dataSources: string[];
//     template: string;
//     contentCount: string;
//     displayLogic: string;
//     paged: string;
//     description: string;
//     codeText: string;
//     status: string;
//     visibility: string;
//     linkUrl: string;
// }

// const AddBlock: React.FC = () => {
//     const [form] = Form.useForm<BlockFormData>();

//     const storyTypes = [
//         { label: 'Regular', value: 'regular' },
//         { label: 'Video', value: 'video' },
//         { label: 'Photo', value: 'photo' },
//         { label: 'Ticker', value: 'ticker' },
//     ];

//     const dataSources = [
//         { hindi: 'अपनी बात', english: 'My World' },
//         { hindi: 'अयोध्या विवाद', english: 'Ayodhya Special' },
//         { hindi: 'अरुणाचल प्रदेश', english: 'Arunachal Pradesh' },
//         { hindi: 'अर्थतंत्र', english: 'Indian Economy' },
//         // { hindi: 'असत्य', english: 'Fake News Expose' },
//     ];

//     const onFinish = (values: BlockFormData) => {
//         console.log('Form values:', values);
//     };

//     // const EditorToolbar = () => (
//     //     <div className="flex items-center gap-4 p-2 border-b">
//     //         <Select defaultValue="normal" className="w-32">
//     //             <Option value="normal">A Normal text</Option>
//     //         </Select>
//     //         <div className="flex gap-2">
//     //             <button type="button" className="p-1 hover:bg-gray-100 rounded">
//     //                 <BoldOutlined />
//     //             </button>
//     //             <button type="button" className="p-1 hover:bg-gray-100 rounded">
//     //                 <ItalicOutlined />
//     //             </button>
//     //             <button type="button" className="p-1 hover:bg-gray-100 rounded">
//     //                 <UnderlineOutlined />
//     //             </button>
//     //         </div>
//     //         <div className="flex gap-2">
//     //             <button type="button" className="p-1 hover:bg-gray-100 rounded">
//     //                 <UnorderedListOutlined />
//     //             </button>
//     //             <button type="button" className="p-1 hover:bg-gray-100 rounded">
//     //                 <OrderedListOutlined />
//     //             </button>
//     //             <button type="button" className="p-1 hover:bg-gray-100 rounded">
//     //                 <LinkOutlined />
//     //             </button>
//     //         </div>
//     //     </div>
//     // );

//     return (
//         <div className=" mx-auto p-0">
//             {/* <Card className="shadow-lg"> */}
//             <Form
//                 form={form}
//                 layout="vertical"
//                 onFinish={onFinish}
//                 className="space-y-6"
//             >
//                 <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
//                     <Form.Item
//                         label="Block Name ( Hindi)"
//                         className='font-semibold'
//                         name="blockNameHindi"
//                         rules={[{ required: true, message: 'Please enter block name ' }]}
//                     >
//                         <Input placeholder="Enter block name" className='font-normal' />
//                     </Form.Item>

//                     <Form.Item
//                         label="Block Name ( English)"
//                         name="blockNameEnglish"
//                         className='font-semibold'
//                         rules={[{ required: true, message: 'Please enter block name ' }]}
//                     >
//                         <Input placeholder="Enter block name" className='font-normal' />
//                     </Form.Item>
//                 </div>



//                 <Form.Item
//                     label="Story Type"
//                     name="storyType"
//                     className='font-semibold'
//                     rules={[{ required: true, message: 'Please select at least one story type' }]}
//                 >
//                     <div className="flex items-center gap-14">
//                         {storyTypes.map(type => (
//                             <Checkbox key={type.value} value={type.value}>
//                                 {type.label}
//                             </Checkbox>
//                         ))}
//                     </div>
//                 </Form.Item>

//                 <Form.Item
//                     label="Data Source"
//                     name="dataSources"
//                     className='font-semibold'
//                     rules={[{ required: true, message: 'Please select at least one data source' }]}
//                 >
//                     <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
//                         {dataSources.map((source, index) => (
//                             <Checkbox key={index} value={source.hindi}>
//                                 <div className="space-y-1">
//                                     <div className="font-medium">{source.hindi}</div>
//                                     <div className="text-gray-500 text-sm">{source.english}</div>
//                                 </div>
//                             </Checkbox>
//                         ))}
//                     </div>
//                 </Form.Item>

//                 <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
//                     <Form.Item label="Template" name="template" className='font-semibold'>
//                         <Select placeholder="Choose one">
//                             <Option value="template1">Template 1</Option>
//                             <Option value="template2">Template 2</Option>
//                         </Select>
//                     </Form.Item>

//                     <Form.Item label="Content Count" name="contentCount" className='font-semibold'>
//                         <Select placeholder="1">
//                             <Option value="1">1</Option>
//                             <Option value="2">2</Option>
//                             <Option value="3">3</Option>
//                         </Select>
//                     </Form.Item>
//                 </div>

//                 <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
//                     <Form.Item label="Display Logic" name="displayLogic" className='font-semibold'>
//                         <Select placeholder="Manual">
//                             <Option value="manual">Manual</Option>
//                             <Option value="automatic">Automatic</Option>
//                         </Select>
//                     </Form.Item>

//                     <Form.Item label="Paged" name="paged" className='font-semibold'>
//                         <Select placeholder="Yes">
//                             <Option value="yes">Yes</Option>
//                             <Option value="no">No</Option>
//                         </Select>
//                     </Form.Item>
//                 </div>
//                 <div className='grid grid-cols-2 gap-7'>
//                     {/* <Form.Item label="Description" name="description" className='font-semibold'>
//                         <div className="border rounded-md">
//                             <EditorToolbar />

//                             <TextArea
//                                 placeholder="Enter text (Optional)"
//                                 autoSize={{ minRows: 4 }}
//                                 className="border-0"
                                
//                             />
//                         </div>
//                     </Form.Item> */}
//                     <Form.Item label="Description" name="description "
//                         className='font-semibold text-gray-700'
//                         rules={[{ required: true, message: 'Please Enter Bio' }]}>

//                         <ReactQuill theme="snow" style={{ height: '100px', marginBottom: '45px' }} placeholder="Enter Details..." />
//                     </Form.Item>

//                     <Form.Item label="Code Text (Ad Code)" name="codeText" className='font-semibold'>
//                         <TextArea
//                             placeholder="Enter code here (Optional)"
//                             autoSize={{ minRows: 6 }}
//                             className='font-normal'
//                         />
//                     </Form.Item>
//                 </div>

//                 <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
//                     <Form.Item
//                         name="status"
//                         label="Status"
//                         className='font-semibold text-grey-500'
//                         valuePropName="checked"
//                     >
//                         <Switch className='bg-red-600' />
//                     </Form.Item>

//                     <Form.Item label="Visibility" name="visibility" className='font-semibold'>
//                         <Select placeholder="Visible">
//                             <Option value="visible">Visible</Option>
//                             <Option value="hidden">Hidden</Option>
//                         </Select>
//                     </Form.Item>
//                 </div>

//                 <Form.Item label="Link URL" name="linkUrl" className='font-semibold'>
//                     <Input placeholder="Enter link URL" className='font-normal' />
//                 </Form.Item>

//                 <div className="flex justify-end gap-2 mt-4">
//                     <button
//                         className="btn"
//                     // onClick={handleSubmit}
//                     >
//                         Save
//                     </button>

//                     {/* <Button className=" h-10 font-semibold">Cancel</Button> */}
//                 </div>
//             </Form>
//             {/* </Card> */}
//         </div>
//     );
// };

// export default AddBlock;