import React, { useEffect } from 'react';
import { Form, Input, Col, Row, message } from 'antd';
import ReactQuill from 'react-quill';
import 'react-quill/dist/quill.snow.css';
import featuredFetch from '../../../utils/featured-fetch';

interface AddUserProps {
  setOpen: (open: boolean) => void;
  fetchPages: () => void;
  open: boolean;
  editdata: any;
}

const ManageSeo: React.FC<AddUserProps> = ({ fetchPages, setOpen, open,editdata }) =>  {
  const [form] = Form.useForm();

  useEffect(() => {
    if (open) {
      form.resetFields();
    }
  }, [open]);

  useEffect(()=>{
    pagesdetails();
  },[editdata.key])

  const pagesdetails = async () => {
    const response = await featuredFetch<{
    }>({
      input: `page/${editdata.key}/seo`,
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
    const record= response.payload[0]
    const metaKeyword = record.metaKeyword?.join(', ') || '';
        form.setFieldsValue({
          seoMetaTitle: record.metaTitle,
          seoKeywords: metaKeyword,
          // metaKeyword: record.metaKeyword?.length ? record.metaKeyword.join(', ') : '',
          seoMetaDescription: record.metaDesc,
          pageUrl: record.shortenURL ,
          pageID: record.pageID,
        });
      }
  };

  const onFinish = async (values: any) => {
    try {
      const token = localStorage.getItem("CMS_TOKEN");
      const payload = {
        metaTitle: values.seoMetaTitle,
        metaKeyword: values.seoKeywords.split(',').map((keyword: string) => keyword.trim()),
        // metaKeyword: values.seoKeywords,
        metaDesc: values.seoMetaDescription,
      };

      const response = await featuredFetch({
        input: `/page/${editdata.key}/manage/seo`,
        init: {
          method: "PUT",
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
            source: "web-admin",
          },
          body: JSON.stringify(payload),
        },
      });

      if (response.status === 1) {
        message.success("SEO details saved successfully");
        fetchPages();
        setOpen(false);
      } else {
        message.error(response.message || "Failed to save SEO details.");
      }
    } 
   catch (error: any) {
            error
              ?.split(",")
              .map((e: string) => e.trim())
              .forEach((err: string) => message.error(err));
            console.log(error);
          }
  };

  return (
    <div className="mx-auto">
      <Form
        form={form}
        layout="vertical"
        onFinish={onFinish}
      >
        <Row gutter={16}>
          <Col span={12}>
            <Form.Item
              label="Page URL"
              name="pageUrl"
            >
              <Input placeholder="page URL" disabled />
            </Form.Item>
          </Col>
          <Col span={12}>
            <Form.Item
              label="Meta Title"
              name="seoMetaTitle"
              rules={[{ required: true, message: 'Please enter the meta title' }]}
            >
              <Input placeholder="Enter meta title" />
            </Form.Item>
          </Col>
        </Row>

        <Form.Item
          label="Keywords"
          name="seoKeywords"
          rules={[{ required: true, message: 'Please enter keywords' }]}
        >
          <Input placeholder="Comma-separated keywords" />
        </Form.Item>

        <Form.Item
          label="Meta Description"
          name="seoMetaDescription"
          rules={[{ required: true, message: 'Please enter the meta description' }]}
        >
          <ReactQuill theme="snow" placeholder="Enter meta description..." className='h-72' />
        </Form.Item>

        <Form.Item className="flex justify-end">
          <button type="submit" className='btn mt-10'>
            Save
          </button>
        </Form.Item>
      </Form>
    </div>
  );
};

export default ManageSeo;



// import React, { useState } from 'react';
// import { Input, Select, Switch, Tabs } from 'antd';
// import ReactQuill from 'react-quill';
// import 'react-quill/dist/quill.snow.css';

// const { Option } = Select;
// const { TabPane } = Tabs;

// const ManageSeo: React.FC = () => {
//   const [formData, setFormData] = useState({
//     pageNameHindi: '',
//     pageNameEnglish: '',
//     description: '',
//     status: true,
//     visibility: 'Visible',
//     redirectionUrl: '',
//     seoMetaTitle: '',
//     seoMetaDescription: '',
//     seoKeywords: '',
//   });

//   // Set the default active tab to 'seoPage'
//   const [activeTabKey, setActiveTabKey] = useState('seoPage'); // Manage active tab state

//   const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
//     const { name, value } = e.target;
//     setFormData({ ...formData, [name]: value });
//   };

//   const handleSelectChange = (name: string, value: string) => {
//     setFormData({ ...formData, [name]: value });
//   };

//   const handleDescriptionChange = (value: string) => {
//     setFormData({ ...formData, description: value });
//   };

//   const handleStatusToggle = (checked: boolean) => {
//     setFormData({ ...formData, status: checked });
//   };

//   const handleTabChange = (key: string) => {
//     setActiveTabKey(key); // Change active tab state
//   };

//   const handleSubmit = () => {
//     // Here you can add your logic for submitting the form data
//     // Example: sending data to an API or saving it locally
//     console.log('Form Submitted:', formData);

//     // Simulating a save action, e.g., API call could go here
//     // For example: 
//     // api.saveSeoData(formData).then(response => {
//     //   console.log('Saved Successfully:', response);
//     // }).catch(error => {
//     //   console.error('Error saving data:', error);
//     // });
//   };

//   return (
//     <div className="p-6 bg-white rounded shadow-md max-w-3xl mx-auto">
//       <Tabs
//         activeKey={activeTabKey} // Set the active tab
//         onChange={handleTabChange} // Handle tab change
//       >
//         {/* Edit Page Tab */}
//         {/* <TabPane tab="Edit Page" key="editPage"> */}
//         <TabPane
//           tab={
//             <span
//               className={`${activeTabKey === "editPage" ? "text-red-600 font-semibold" : "text-gray-700"
//                 }`}
//             >
//               Edit Page
//             </span>
//           }
//           key="editPage"
//         >
//           <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
//             <div>
//               <label className="block text-sm font-medium text-gray-700 mb-1">
//                 Page Name (In Hindi)
//               </label>
//               <Input
//                 name="pageNameHindi"
//                 value={formData.pageNameHindi}
//                 onChange={handleInputChange}
//                 placeholder="Enter page name in Hindi"
//               />
//             </div>
//             <div>
//               <label className="block text-sm font-medium text-gray-700 mb-1">
//                 Page Name (In English)
//               </label>
//               <Input
//                 name="pageNameEnglish"
//                 value={formData.pageNameEnglish}
//                 onChange={handleInputChange}
//                 placeholder="Enter page name in English"
               
//               />
//             </div>
//           </div>

//           <div className="mb-4">
//             <label className="block text-sm font-medium text-gray-700 mb-1">
//               Description
//             </label>
//             <ReactQuill
//               theme="snow"
//               value={formData.description}
//               onChange={handleDescriptionChange}
//               placeholder="Enter page description..."
//               style={{ height: '100px', marginBottom: '60px' }}
//             />
//           </div>

//           <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
//             <div>
//               <label className="block text-sm font-medium text-gray-700 mb-1">
//                 Status
//               </label>
//               <Switch checked={formData.status} onChange={handleStatusToggle} />
//             </div>
//             <div>
//               <label className="block text-sm font-medium text-gray-700 mb-1">
//                 Visibility
//               </label>
//               <Select
//                 value={formData.visibility}
//                 onChange={(value) => handleSelectChange('visibility', value)}
//                 className="w-full h-10"
//               >
//                 <Option value="Visible">Visible</Option>
//                 <Option value="Hidden">Hidden</Option>
//               </Select>
//             </div>
//           </div>

//           <div className="mb-4">
//             <label className="block text-sm font-semibold text-gray-700 mb-1">
//               Redirection URL
//             </label>
//             <Input
//               name="redirectionUrl"
//               value={formData.redirectionUrl}
//               onChange={handleInputChange}
//               placeholder="Enter redirection URL in case of making a page inactive/hidden"
//               className="h-10"
//             />
//           </div>
//         </TabPane>

//         {/* SEO Page Tab */}
//         <TabPane
//           tab={
//             <span
//               className={`${activeTabKey === "seoPage" ? "text-red-600 font-semibold" : "text-gray-700"
//                 }`}
//             >
//               Manage SEO
//             </span>
//           }
//           key="seoPage"
//         >
//           <div className="mb-4">
//             <label className="block text-sm font-medium text-gray-700 mb-1">
//               Page URL
//             </label>
//             <Input
//               name="pageurl"
//               value={formData.seoMetaTitle}
//               onChange={handleInputChange}
//               placeholder="Enter meta title"
//               className="h-10"
//             />
//           </div>
//           <div className="mb-4">
//             <label className="block text-sm font-medium text-gray-700 mb-1">
//               Meta Title
//             </label>
//             <Input
//               name="seoMetaTitle"
//               value={formData.seoMetaTitle}
//               onChange={handleInputChange}
//               placeholder="Enter meta title"
//               className="h-10"
//             />
//           </div>

//           <div className="mb-4">
//             <label className="block text-sm font-medium text-gray-700 mb-1">
//               Description
//             </label>
//             <ReactQuill
//               theme="snow"
//               value={formData.description}
//               onChange={handleDescriptionChange}
//               placeholder="Enter page description..."
//               className="h-35"
//               style={{ height: '100px', marginBottom: '60px' }}
//             />
//           </div>

//           <div className="mb-4">
//             <label className="block text-sm font-medium text-gray-700 mb-1">
//               Keywords
//             </label>
//             <Input
//               name="seoKeywords"
//               value={formData.seoKeywords}
//               onChange={handleInputChange}
//               placeholder="Comma-separated keywords"
//               className="h-10"
//             />
//           </div>
//         </TabPane>
//       </Tabs>

//       <div className="flex justify-end mt-4">
//         <button
//           className="hover:bg-red-600 text-white px-4 py-2 btn rounded-md h-10"
//           onClick={handleSubmit}
//         >
//           Save
//         </button>
//       </div>
//     </div>
//   );
// };

// export default ManageSeo;
