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

// const EditBlock: React.FC = () => {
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
//                         label="Block Name (in Hindi)"
//                         className='font-semibold'
//                         name="blockNameHindi"
//                         rules={[{ required: true, message: 'Please enter block name in Hindi' }]}
//                     >
//                         <Input placeholder="Enter block name in Hindi" className='font-normal' />
//                     </Form.Item>

//                     <Form.Item
//                         label="Block Name (in English)"
//                         name="blockNameEnglish"
//                         className='font-semibold'
//                         rules={[{ required: true, message: 'Please enter block name in English' }]}
//                     >
//                         <Input placeholder="Enter block name in English" className='font-normal' />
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

//                     <Form.Item label="Description" name="description"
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
//                     {/* <Form.Item label="Status" name="status">
//               <Select placeholder="Active">
//                 <Option value="active">Active</Option>
//                 <Option value="inactive">Inactive</Option>
//               </Select>
//             </Form.Item> */}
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

// export default EditBlock;


import { SetStateAction, useEffect, useState } from "react";
import { Input, Switch, Select, Form, Steps, notification, Checkbox, message } from "antd";
import { UserOutlined, ShareAltOutlined, TabletOutlined } from "@ant-design/icons";
import ReactQuill from "react-quill";
import { ApiResult } from "../../utils/api-common";
import featuredFetch from "../../utils/featured-fetch";
import TextArea from "antd/es/input/TextArea";
interface Category {
  ID: number;
  name: string;
  nameLng: string;
  slug: string;
  status: number;
}
interface AddUserProps {
    setOpen: (open: boolean) => void;
    Editdata: any;
    Index: any
  }
  const EditBlock: React.FC<AddUserProps> = ({ Editdata, Index, setOpen }) =>  {
    console.log("Editdata",Editdata)
    const [form] = Form.useForm();
    const [currentStep, setCurrentStep] = useState(0);
    const [editInfo, setEditInfo] = useState<any>(null);
    const [categories, setCategories] = useState<Category[]>([]);
    const [storyTypes, setStory] = useState<Category[]>([])
    const [templete, setTemplete] = useState<Category[]>([])
    // const [loading, setLoading] = useState(true);
    const steps = [
        { title: "Basic Info", icon: <UserOutlined /> },
        { title: "Data Source", icon: <ShareAltOutlined /> },
        { title: "Template & Preview", icon: <TabletOutlined /> },
    ];
    const Count =[1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20,21,22,23,24,25,
        26,27,28,29,30,31,32,33,34,35,36,37,38,39,40,41,42,43,44,45,46,47,48,49,50]

    useEffect(() => {
        fetchData('master-data/list/categories', setCategories);
        fetchData('master-data/list/story-type', setStory);
        fetchTemp();
    }, []);

    useEffect(() => {
        if (Editdata) {
            try {
                // Parse categories from JSON string
                const parsedCategories = Editdata.categories ? JSON.parse(Editdata.categories).map((cat: any) => cat.termTypeId) : [];
                const parsedStoryType = Editdata.storyType ? Editdata.storyType.split(',').map(Number) : [];
    
                form.setFieldsValue({
                    blockNameHindi: Editdata.blockNameHindi || "",
                    blockNameEnglish: Editdata.blockNameEnglish || "",
                    description: Editdata.description || "",
                    codeText: Editdata.codeText || "",
                    linkUrl: Editdata.linkURL || "",
                    visibility: Editdata.visibility,
                    status: Editdata.status==="Active" ? 1 :0,
                    storyType: parsedStoryType,
                    categories: parsedCategories,
                    template: Editdata.templateId || undefined,
                    contentCount: Editdata.contentCount || undefined,
                    displayLogic: Editdata.displayLogic || undefined,
                    paged: Editdata.isPaged || undefined,
                });
    
                setEditInfo(Editdata);
            } catch (error) {
                console.error("Error parsing Editdata:", error);
            }
        }
    }, [Editdata, form]);
    

    const fetchData = async (endpoint: string, setData: { (value: SetStateAction<Category[]>): void; (value: SetStateAction<Category[]>): void; (arg0: Category[]): void; }) => {
        // setLoading(true);
        try {
            const response = await featuredFetch<ApiResult<{ data: Category[] }>>({
                input: endpoint,
                init: {
                    method: 'GET',
                    headers: {
                        source: 'web-admin',
                        'Content-Type': 'application/json',
                        Authorization: `Bearer ${localStorage.getItem('CMS_TOKEN')}`,
                    },
                },
            });
            if (response?.status === 1 && response.payload.data) {
                setData(response.payload.data);
            } else {
                notification.error({
                    message: `Failed to fetch data from ${endpoint}`,
                    placement: "top",
                });
            }
        } catch (error) {
            console.error(`Error fetching data from ${endpoint}:`, error);
            notification.error({
                message: `An error occurred while fetching data from ${endpoint}`,
                placement: "top",
            });
        } finally {
            // setLoading(false);
        }
    };

    const fetchTemp = async () => {
        try {
          const response = await featuredFetch<ApiResult<{data:Category[]}> | null>({
            input: 'templates/list',
            init: {
              method: 'GET',
              headers: {
                source: 'web-admin',
                'Content-Type': 'application/json',
                Authorization: `Bearer ${localStorage.getItem('CMS_TOKEN')}`,
              },
            },
          });

          if (response && response.status === 1) {
            setTemplete(response.payload.data)
          } else {
            console.error('Failed to fetch pages or invalid status');
          }
        } catch (error) {
          console.error('Error fetching pages:', error);
        }
      };
      const [formData, setFormData] = useState({
        personalDetails: {},
        dataSource: {},
        template: {},
    });
    console.log("formData",formData)

    const getStepData = (values: any) => ({
        ...(currentStep === 0 && {
            personalDetails: {
                blockName: values.blockNameHindi || editInfo?.personalDetails?.blockNameHindi || "",
                blockNameLng: values.blockNameEnglish || editInfo?.personalDetails?.blockNameEnglish || "",
                description: values.description || editInfo?.personalDetails?.description || "",
                codeText: values.codeText || editInfo?.personalDetails?.codeText || "",
                linkURL: values.linkUrl || editInfo?.personalDetails?.linkUrl || "",
                visibility: values.visibility || editInfo?.personalDetails?.visibility || 0,
                status: values.status || editInfo?.personalDetails?.status || false,
                isForSideBar: 0,
                blockType:1,  
            },
        }),
        ...(currentStep === 1 && {
            dataSource: {
                storyType: values.storyType || editInfo?.dataSource?.storyType || [],
               
                categories: values.categories || editInfo?.dataSource?.categories || [],
            },
        }),
        ...(currentStep === 2 && {
            template: {
                templateId: values.template || editInfo?.template?.templateType || "",
                contentCount: values.contentCount || editInfo?.template?.contentCount || "",
                displayLogic: values.displayLogic || editInfo?.template?.displayLogic || 0,
                isPaged: values.paged || editInfo?.template?.paged || 0,
            },
        }),
    });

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

    const handleSave = async () => {
        try {
            const values = await form.validateFields();
            const finalData = {
                ...formData,
                ...getStepData(values),
            };

            console.log("🚀 Final Payload:", finalData);

            const response = await featuredFetch<ApiResult>({
                input: `block/update?uniqueId=${Editdata.uniqueId}`,
                init: {
                    method: "PUT",
                    headers: {
                        source: "web-admin",
                        "Content-Type": "application/json",
                        Authorization: `Bearer ${localStorage.getItem("CMS_TOKEN")}`,
                    },
                    body: JSON.stringify(finalData),
                },
            });

            if (response?.status === 1) {
                message.success('Block update successfully!');
                setOpen(false);
                Index();
               
            } else {
                message.error(response?.message || 'Failed to update user');
            }
        } catch (error) {
            console.error("Error saving block:", error);
             message.error('Error while adding block');
            // notification.error({ message: "⚠️ An error occurred while saving the block", placement: "top" });
        }
    };

    return (
        <div className="min-h-screen bg-gray-50">
            <div className="flex">
                <div className="w-1/4 p-4 border-r bg-white">
                    <Steps 
                        direction="vertical" 
                        current={currentStep} 
                        onChange={setCurrentStep}
                    >
                        {steps.map((step, index) => (
                            <Steps.Step key={index} title={step.title} icon={step.icon} />
                        ))}
                    </Steps>
                </div>

                <div className="w-3/4 p-6 bg-white">
                    <Form form={form} layout="vertical">
                        {currentStep === 0 && (
                            <div>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    <Form.Item
                                        label="Block Name (Hindi)"
                                        className="font-semibold"
                                        name="blockNameHindi"
                                        rules={[{ required: true, message: 'Please enter block name' }]}
                                    >
                                        <Input placeholder="Enter block name" className="font-normal" />
                                    </Form.Item>

                                    <Form.Item
                                        label="Block Name (English)"
                                        name="blockNameEnglish"
                                        className="font-semibold"
                                        rules={[{ required: true, message: 'Please enter block name' }]}
                                    >
                                        <Input placeholder="Enter block name" className="font-normal" />
                                    </Form.Item>
                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                                    <Form.Item 
                                        label="Description" 
                                        name="description"
                                        className="font-semibold text-gray-700"
                                        rules={[{ required: true, message: 'Please Enter Description' }]}
                                    >
                                        <ReactQuill 
                                            theme="snow" 
                                            style={{ height: '100px', marginBottom: '45px' }} 
                                            placeholder="Enter Details..." 
                                            className="font-normal"
                                        />
                                    </Form.Item>

                                    <Form.Item 
                                        label="Code Text (Ad Code)" 
                                        name="codeText" 
                                        className="font-semibold"
                                    >
                                        <TextArea
                                            placeholder="Enter code here (Optional)"
                                            autoSize={{ minRows: 6 }}
                                            className="font-normal"
                                        />
                                    </Form.Item>
                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    <Form.Item 
                                        label="Link URL" 
                                        name="linkUrl" 
                                        className="font-semibold"
                                    >
                                        <Input placeholder="Enter link URL" className="font-normal" />
                                    </Form.Item>

                                    <Form.Item 
                                        label="Visibility" 
                                        name="visibility" 
                                        className="font-semibold"
                                    >
                                        <Select placeholder="Visible">
                                            <Select.Option value={1}>Visible</Select.Option>
                                            <Select.Option value={0}>Hidden</Select.Option>
                                        </Select>
                                    </Form.Item>
                                </div>

                                <Form.Item
                                    name="status"
                                    label="Status"
                                    className="font-semibold text-grey-500"
                                    valuePropName="checked"
                                >
                                    <Switch />
                                </Form.Item>
                            </div>
                        )}

                        {currentStep === 1 && (
                         <div className="space-y-6">
                         {/* Story Type Selection */}
                         <Form.Item
                             label="Story Type"
                             name="storyType"
                             className="font-semibold"
                             rules={[{ required: true, message: 'Please select at least one story type' }]}
                         >
                             <Checkbox.Group>
                                 <div className="flex flex-wrap gap-6">
                                     {storyTypes.map(type => (
                                         <Checkbox key={type.ID} value={type.ID}>
                                             {type.name}
                                         </Checkbox>
                                     ))}
                                 </div>
                             </Checkbox.Group>
                         </Form.Item>
                     
                         {/* Categories Selection */}
                         <Form.Item
                             label="Categories"
                             name="categories"
                             className="font-semibold"
                             rules={[{ required: true, message: 'Please select at least one category' }]}
                         >
                             <Checkbox.Group>
                                 <div  className="grid grid-cols-1 md:grid-cols-4 gap-4">
                                     {categories.map(category => (
                                         <Checkbox key={category.ID} value={category.ID}>
                                             <div className="space-y-1">
                                                 <div className="font-medium">{category.nameLng}</div>
                                                 {category.nameLng && (
                                                     <div className="text-gray-500 text-sm">
                                                         {category.name.replace(/<br>/g, '')}
                                                     </div>
                                                 )}
                                             </div>
                                         </Checkbox>
                                     ))}
                                 </div>
                             </Checkbox.Group>
                         </Form.Item>
                     </div>
                        )}

                        {currentStep === 2 && (
                            <div className="space-y-6">
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <Form.Item 
    label="Template" 
    name="template" 
    className="font-semibold"
>
<Select placeholder="Select a template">
    {templete.map((temp) => (
        <Select.Option key={temp.ID} value={temp.ID}>
            {temp.name} ({temp.nameLng})
        </Select.Option>
    ))}
</Select>
</Form.Item>


                                    <Form.Item 
    label="Content Count" 
    name="contentCount" 
    className="font-semibold"
>
    <Select placeholder="Select count">
        {Count.map((count) => (
            <Select.Option key={count} value={count}>
                {count}
            </Select.Option>
        ))}
    </Select>
</Form.Item>
                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <Form.Item label="Display Logic" name="displayLogic" className="font-semibold">
    <Select placeholder="Manual">
        <Select.Option value={0}>Manual</Select.Option>
        <Select.Option value={1}>Automatic</Select.Option>
    </Select>
</Form.Item>

<Form.Item label="Paged" name="paged" className="font-semibold">
    <Select placeholder="Yes">
        <Select.Option value={1}>Yes</Select.Option>
        <Select.Option value={0}>No</Select.Option>
    </Select>
</Form.Item>

                                </div>
                            </div>
                        )}

                        <div className="flex gap-4 mt-6">
                            {currentStep > 0 && (
                                <button 
                                    className="px-4 py-2 text-gray-600 border border-gray-300 rounded-md hover:bg-gray-50"
                                    type="button" 
                                    onClick={() => setCurrentStep(currentStep - 1)}
                                >
                                    Previous
                                </button>
                            )}

                            {currentStep < steps.length - 1 ? (
                                <button 
                                    className="px-4 py-2 text-white bg-red-600 rounded-md hover:bg-red-700"
                                    type="button" 
                                    onClick={handleNext}
                                >
                                    Next
                                </button>
                            ) : (
                                <button 
                                    className="px-4 py-2 text-white bg-red-600 rounded-md hover:bg-red-700"
                                    type="button" 
                                    onClick={handleSave}
                                >
                                    Save
                                </button>
                            )}
                        </div>
                    </Form>
                </div>
            </div>
        </div>
    );
}

export default EditBlock;


// import { SetStateAction, useEffect, useState } from "react";
// import { Input, Switch, Select, Form, Steps, notification, Checkbox } from "antd";
// import { UserOutlined, ShareAltOutlined, TabletOutlined } from "@ant-design/icons";
// import ReactQuill from "react-quill";
// import { ApiResult } from "../../utils/api-common";
// import featuredFetch from "../../utils/featured-fetch";
// import TextArea from "antd/es/input/TextArea";
// interface Category {
//   ID: number;
//   name: string;
//   nameLng: string;
//   slug: string;
//   status: number;
// }
// export default function EditBlock() {
//     const [form] = Form.useForm();
//     const [currentStep, setCurrentStep] = useState(0);
//     const [editInfo, setEditInfo] = useState<any>(null);
//     const [categories, setCategories] = useState<Category[]>([]);
//     const [storyTypes, setStory] = useState<Category[]>([])
//     const [loading, setLoading] = useState(true);

//     const steps = [
//         { title: "Basic Info", icon: <UserOutlined /> },
//         { title: "Data Source", icon: <ShareAltOutlined /> },
//         { title: "Template & Preview", icon: <TabletOutlined /> },
//     ];
//     const Count =[1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20,21,22,23,24,25,26,27,28,29,30,31,32,33,34,35,36,37,38,39,40,41,42,43,44,45,46,47,48,49,50]

//     useEffect(() => {
//         fetchData('master-data/list/categories', setCategories);
//         fetchData('master-data/list/story-type', setStory);
//     }, []);

//     const fetchData = async (endpoint: string, setData: { (value: SetStateAction<Category[]>): void; (value: SetStateAction<Category[]>): void; (arg0: Category[]): void; }) => {
//         setLoading(true);
//         try {
//             const response = await featuredFetch<ApiResult<{ data: Category[] }>>({
//                 input: endpoint,
//                 init: {
//                     method: 'GET',
//                     headers: {
//                         source: 'web-admin',
//                         'Content-Type': 'application/json',
//                         Authorization: `Bearer ${localStorage.getItem('CMS_TOKEN')}`,
//                     },
//                 },
//             });
//             if (response?.status === 1 && response.payload.data) {
//                 setData(response.payload.data);
//             } else {
//                 notification.error({
//                     message: `Failed to fetch data from ${endpoint}`,
//                     placement: "top",
//                 });
//             }
//         } catch (error) {
//             console.error(`Error fetching data from ${endpoint}:`, error);
//             notification.error({
//                 message: `An error occurred while fetching data from ${endpoint}`,
//                 placement: "top",
//             });
//         } finally {
//             setLoading(false);
//         }
//     };
//     const [formData, setFormData] = useState({
//         personalDetails: {},
//         profileDetails: {},
//         socialMedia: {},
//     });

//     const getStepData = (values: any) => ({
//         ...(currentStep === 0 && {
//             personalDetails: {
//                 blockNameHindi: values.blockNameHindi || editInfo?.personalDetails?.blockNameHindi || "",
//                 blockNameEnglish: values.blockNameEnglish || editInfo?.personalDetails?.blockNameEnglish || "",
//                 description: values.description || editInfo?.personalDetails?.description || "",
//                 codeText: values.codeText || editInfo?.personalDetails?.codeText || "",
//                 linkUrl: values.linkUrl || editInfo?.personalDetails?.linkUrl || "",
//                 visibility: values.visibility || editInfo?.personalDetails?.visibility || "",
//                 status: values.status || editInfo?.personalDetails?.status || false,
//             },
//         }),
//         ...(currentStep === 1 && {
//             dataSource: {
//                 storyType: values.storyType || editInfo?.dataSource?.storyType || [],
//                 categories: values.categories || editInfo?.dataSource?.categories || [],
//             },
//         }),
//         ...(currentStep === 2 && {
//             template: {
//                 templateType: values.template || editInfo?.template?.templateType || "",
//                 contentCount: values.contentCount || editInfo?.template?.contentCount || "",
//                 displayLogic: values.displayLogic || editInfo?.template?.displayLogic || "",
//                 paged: values.paged || editInfo?.template?.paged || "",
//             },
//         }),
//     });

//     const handleSave = async () => {
//         try {
//             const values = await form.validateFields();
//             const finalData = { ...formData, ...getStepData(values) };
//             setFormData(finalData);
//             notification.success({
//                 message: "Block saved successfully",
//                 placement: "top",
//             });
//         } catch (error) {
//             console.error("Error saving block:", error);
//             notification.error({
//                 message: "An error occurred while saving the block",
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

//     return (
//         <div className="min-h-screen bg-gray-50">
//             <div className="flex">
//                 <div className="w-1/4 p-4 border-r bg-white">
//                     <Steps 
//                         direction="vertical" 
//                         current={currentStep} 
//                         onChange={setCurrentStep}
//                     >
//                         {steps.map((step, index) => (
//                             <Steps.Step key={index} title={step.title} icon={step.icon} />
//                         ))}
//                     </Steps>
//                 </div>

//                 <div className="w-3/4 p-6 bg-white">
//                     <Form form={form} layout="vertical">
//                         {currentStep === 0 && (
//                             <div>
//                                 <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
//                                     <Form.Item
//                                         label="Block Name (Hindi)"
//                                         className="font-semibold"
//                                         name="blockNameHindi"
//                                         rules={[{ required: true, message: 'Please enter block name' }]}
//                                     >
//                                         <Input placeholder="Enter block name" className="font-normal" />
//                                     </Form.Item>

//                                     <Form.Item
//                                         label="Block Name (English)"
//                                         name="blockNameEnglish"
//                                         className="font-semibold"
//                                         rules={[{ required: true, message: 'Please enter block name' }]}
//                                     >
//                                         <Input placeholder="Enter block name" className="font-normal" />
//                                     </Form.Item>
//                                 </div>

//                                 <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
//                                     <Form.Item 
//                                         label="Description" 
//                                         name="description"
//                                         className="font-semibold text-gray-700"
//                                         rules={[{ required: true, message: 'Please Enter Description' }]}
//                                     >
//                                         <ReactQuill 
//                                             theme="snow" 
//                                             style={{ height: '100px', marginBottom: '45px' }} 
//                                             placeholder="Enter Details..." 
//                                         />
//                                     </Form.Item>

//                                     <Form.Item 
//                                         label="Code Text (Ad Code)" 
//                                         name="codeText" 
//                                         className="font-semibold"
//                                     >
//                                         <TextArea
//                                             placeholder="Enter code here (Optional)"
//                                             autoSize={{ minRows: 6 }}
//                                             className="font-normal"
//                                         />
//                                     </Form.Item>
//                                 </div>

//                                 <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
//                                     <Form.Item 
//                                         label="Link URL" 
//                                         name="linkUrl" 
//                                         className="font-semibold"
//                                     >
//                                         <Input placeholder="Enter link URL" className="font-normal" />
//                                     </Form.Item>

//                                     <Form.Item 
//                                         label="Visibility" 
//                                         name="visibility" 
//                                         className="font-semibold"
//                                     >
//                                         <Select placeholder="Visible">
//                                             <Select.Option value="visible">Visible</Select.Option>
//                                             <Select.Option value="hidden">Hidden</Select.Option>
//                                         </Select>
//                                     </Form.Item>
//                                 </div>

//                                 <Form.Item
//                                     name="status"
//                                     label="Status"
//                                     className="font-semibold text-grey-500"
//                                     valuePropName="checked"
//                                 >
//                                     <Switch />
//                                 </Form.Item>
//                             </div>
//                         )}

//                         {currentStep === 1 && (
//                             <div className="space-y-6">
//                                 <Form.Item
//                                     label="Story Type"
//                                     name="storyType"
//                                     className="font-semibold"
//                                     rules={[{ required: true, message: 'Please select at least one story type' }]}
//                                 >
//                                     <div className="flex flex-wrap gap-6">
//                                         {storyTypes.map(type => (
//                                             <Checkbox key={type.name} value={type.name}>
//                                                 {type.name}
//                                             </Checkbox>
//                                         ))}
//                                     </div>
//                                 </Form.Item>

//                                 <Form.Item
//                                     label="Categories"
//                                     name="categories"
//                                     className="font-semibold"
//                                     rules={[{ required: true, message: 'Please select at least one category' }]}
//                                 >
//                                     <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
//                                         {categories.map((category) => (
//                                             <Checkbox key={category.ID} value={category.ID}>
//                                                 <div className="space-y-1">
//                                                     <div className="font-medium">{category.name}</div>
//                                                     {category.nameLng && (
//                                                         <div className="text-gray-500 text-sm">
//                                                             {category.nameLng.replace(/<br>/g, '')}
//                                                         </div>
//                                                     )}
//                                                 </div>
//                                             </Checkbox>
//                                         ))}
//                                     </div>
//                                 </Form.Item>
//                             </div>
//                         )}

//                         {currentStep === 2 && (
//                             <div className="space-y-6">
//                                 <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
//                                     <Form.Item 
//                                         label="Template" 
//                                         name="template" 
//                                         className="font-semibold"
//                                     >
//                                         <Select placeholder="Choose one">
//                                             <Select.Option value="template1">Template 1</Select.Option>
//                                             <Select.Option value="template2">Template 2</Select.Option>
//                                         </Select>
//                                     </Form.Item>

//                                     <Form.Item 
//     label="Content Count" 
//     name="contentCount" 
//     className="font-semibold"
// >
//     <Select placeholder="Select count">
//         {Count.map((count) => (
//             <Select.Option key={count} value={count}>
//                 {count}
//             </Select.Option>
//         ))}
//     </Select>
// </Form.Item>
//                                 </div>

//                                 <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
//                                     <Form.Item 
//                                         label="Display Logic" 
//                                         name="displayLogic" 
//                                         className="font-semibold"
//                                     >
//                                         <Select placeholder="Manual">
//                                             <Select.Option value="manual">Manual</Select.Option>
//                                             <Select.Option value="automatic">Automatic</Select.Option>
//                                         </Select>
//                                     </Form.Item>

//                                     <Form.Item 
//                                         label="Paged" 
//                                         name="paged" 
//                                         className="font-semibold"
//                                     >
//                                         <Select placeholder="Yes">
//                                             <Select.Option value="yes">Yes</Select.Option>
//                                             <Select.Option value="no">No</Select.Option>
//                                         </Select>
//                                     </Form.Item>
//                                 </div>
//                             </div>
//                         )}

//                         <div className="flex gap-4 mt-6">
//                             {currentStep > 0 && (
//                                 <button 
//                                     className="px-4 py-2 text-gray-600 border border-gray-300 rounded-md hover:bg-gray-50"
//                                     type="button" 
//                                     onClick={() => setCurrentStep(currentStep - 1)}
//                                 >
//                                     Previous
//                                 </button>
//                             )}

//                             {currentStep < steps.length - 1 ? (
//                                 <button 
//                                     className="px-4 py-2 text-white bg-red-600 rounded-md hover:bg-red-700"
//                                     type="button" 
//                                     onClick={handleNext}
//                                 >
//                                     Next
//                                 </button>
//                             ) : (
//                                 <button 
//                                     className="px-4 py-2 text-white bg-red-600 rounded-md hover:bg-red-700"
//                                     type="button" 
//                                     onClick={handleSave}
//                                 >
//                                     Save
//                                 </button>
//                             )}
//                         </div>
//                     </Form>
//                 </div>
//             </div>
//         </div>
//     );
// }