import React, { useState } from 'react';
import { Checkbox, Form, Input, Select, Steps } from 'antd';
import { 
  UserOutlined, 
  FileTextOutlined, 
  InfoCircleOutlined 
} from '@ant-design/icons';
import ReactQuill from 'react-quill';
import TextArea from 'antd/es/input/TextArea';

const { Step } = Steps;

const AddBlock: React.FC = () => {
  const [form] = Form.useForm();
  const [currentStep, setCurrentStep] = useState(0);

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

  const steps = [
    {
      title: 'Basic Information',
      icon: <UserOutlined />,
    },
    {
      title: 'Data Source',
      icon: <FileTextOutlined />,
    },
    {
      title: 'Template & Preview',
      icon: <InfoCircleOutlined />,
    }
  ];

  const handleSave = (values: any) => {
    console.log('Saving writer:', values);
  };

  return (
    <div className="container mx-auto p-6">
      <div className="flex">
        {/* Step Navigation */}
        <div className="w-1/4 p-4 border-r">
          <Steps 
            direction="vertical" 
            current={currentStep} 
            onChange={setCurrentStep}
          >
            {steps.map((step, index) => (
              <Step 
                key={index} 
                title={step.title} 
                icon={step.icon} 
              />
            ))}
          </Steps>
        </div>

        {/* Form Content */}
        <div className="w-3/4 p-6">
          <Form 
            layout="vertical" 
            form={form} 
            onFinish={handleSave}
            initialValues={{ 
              status: "Active", 
              unit: "Per Article" 
            }}
          >
            {/* Step 1: Basic Information */}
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
                               <div className='grid grid-cols-2 gap-7'>
{/* //                     <Form.Item label="Description" name="description" className='font-semibold'>
//                         <div className="border rounded-md">
//                             <EditorToolbar />

//                             <TextArea
//                                 placeholder="Enter text (Optional)"
//                                 autoSize={{ minRows: 4 }}
//                                 className="border-0"
                                
//                             />
//                         </div> 
                    </Form.Item> */}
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

                               </div>
                               

                               
            )}

            {/* Step 2: Content Details */}
            {currentStep === 1 && (
              <div className="grid grid-cols-2 gap-4">
                <Form.Item 
                  label="Payment Unit" 
                  name="unit"
                >
                  <Select className="w-full">
                    <Select.Option value="Per Article">Per Article</Select.Option>
                    <Select.Option value="Per Word">Per Word</Select.Option>
                    <Select.Option value="Monthly">Monthly</Select.Option>
                  </Select>
                </Form.Item>
                
                <Form.Item 
                  label="Payment Rate" 
                  name="rate"
                  rules={[{ 
                    required: true, 
                    message: "Please enter payment rate" 
                  }]}
                >
                  <Input type="number" placeholder="Enter Rate" />
                </Form.Item>
              </div>
            )}

            {/* Step 3: Additional Information */}
            {currentStep === 2 && (
              <div className="grid grid-cols-2 gap-4">
                <Form.Item 
                  label="Contact Number" 
                  name="contactNumber"
                >
                  <Input placeholder="Enter Contact Number" />
                </Form.Item>
                
                <Form.Item 
                  label="Email" 
                  name="email"
                  rules={[{ 
                    type: 'email', 
                    message: "Please enter a valid email" 
                  }]}
                >
                  <Input placeholder="Enter Email" />
                </Form.Item>
              </div>
            )}

            {/* Navigation Buttons */}
            <div className="flex justify-between mt-6">
              {currentStep > 0 && (
                <button 
                  type="button" 
                  className="btn2" 
                  onClick={() => setCurrentStep(currentStep - 1)}
                >
                  Previous
                </button>
              )}
              
              {currentStep < steps.length - 1 ? (
                <button 
                  type="button" 
                  className="btn" 
                  onClick={() => setCurrentStep(currentStep + 1)}
                >
                  Next
                </button>
              ) : (
                <button 
                  type="submit" 
                  className="btn"
                >
                  Save Writer
                </button>
              )}
            </div>
          </Form>
        </div>
      </div>
    </div>
  );
};

export default AddBlock;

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