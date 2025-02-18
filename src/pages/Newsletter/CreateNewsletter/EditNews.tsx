import React, { useEffect } from 'react';
import { Form, Input, DatePicker, message } from 'antd';

import dayjs from 'dayjs';
import { ApiResult } from '../../../utils/api-common';
import featuredFetch from '../../../utils/featured-fetch';

interface AddUserProps {
    setOpen: (open: boolean) => void;
    Index: any;
    editData: any
  }

  interface NewsletterData {
    titles: string[];
    storyids: string[];
  }
  
  interface NewsletterResponse {
    newsletterName: string;
    subjectLine: string;
    scheduledFor: number;
    newsletterData: NewsletterData;
  }

const EditNews: React.FC<AddUserProps> = ({ setOpen, Index, editData }) =>  {
  const [form] = Form.useForm();
  

  useEffect(()=>{
    fetchNews()
  }, [editData.id])

  const fetchNews = async () => {
    try {
      const response = await featuredFetch<ApiResult<NewsletterResponse[]> | null>({
        input: `newsletter/details-list?ID=${editData.id}`,
        init: {
          method: "GET",
          headers: {
            source: "web-admin",
            "Content-Type": "application/json",
            Authorization: `Bearer ${localStorage.getItem("CMS_TOKEN")}`,
          },
        },
      });

      if (response && response.status === 1 && Array.isArray(response.payload) && response.payload.length > 0) {
        const data = response.payload[0]; 

        form.setFieldsValue({
          newsletterName: data.newsletterName || "",
          subjectLine: data.subjectLine || "",
          scheduledFor: dayjs.unix(data.scheduledFor), // Convert timestamp to dayjs
          title1: data.newsletterData?.titles?.[0] || "",
          title2: data.newsletterData?.titles?.[1] || "",
          title3: data.newsletterData?.titles?.[2] || "",
          title4: data.newsletterData?.titles?.[3] || "",
          storyId1: data.newsletterData?.storyids?.[0] || "",
          storyId2: data.newsletterData?.storyids?.[1] || "",
          storyId3: data.newsletterData?.storyids?.[2] || "",
          storyId4: data.newsletterData?.storyids?.[3] || "",
          storyId5: data.newsletterData?.storyids?.[4] || "",
          storyId6: data.newsletterData?.storyids?.[5] || "",
        });
      } else {
        console.error("Failed to fetch newsletter details or invalid status");
      }
    } catch (error) {
      console.error("Error fetching newsletter details:", error);
    }}




const onFinish = async (values: any) => {
    const formattedData = {
      newsletterName: values.newsletterName,
      scheduledFor: dayjs(values.scheduledFor).format('YYYY-MM-DD'),
      subjectLine: values.subjectLine,
      newsletterData: {
        titles: [values.title1, values.title2, values.title3, values.title4].filter(Boolean),
        storyids: [values.storyId1, values.storyId2, values.storyId3, values.storyId4, values.storyId5, values.storyId6].filter(Boolean),
      },
    };
  
    try {
      const response:any = await featuredFetch<ApiResult<any>>({
        input: `newsletter/update?uniqueId=${editData.id}`, 
        init: {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${localStorage.getItem('CMS_TOKEN')}`,
          },
          body: JSON.stringify(formattedData),
        },
      });
  
      if (response.status === 1) {
        message.success('Newsletter added successfully');
        setOpen(false)
        Index()
      } else {
        message.error(response.message || 'Failed to add newsletter');
      }
    } catch (error:any) {
           error
                  ?.split(",")
                  .map((e: string) => e.trim())
                  .forEach((err: string) => message.error(err));
                  console.log(error)
          console.error('Error:', error);
        } 
  };
  

  return (
    <div className="p-4 " >
        {/* Header with Navigation */}
        {/* <div className="flex items-center gap-2 mb-6">
          <button 
            onClick={onClose}
            className="flex items-center text-blue-500 hover:text-blue-600"
          >
            <ArrowLeftOutlined className="mr-1" />
            <span>Newsletters</span>
          </button>
          <span className="text-gray-400 mx-2">»</span>
          <span>Add Newsletter</span>
        </div> */}
  
        <Form
          form={form}
          layout="vertical"
          onFinish={onFinish}
          className="max-w-4xl"
          
        >
          {/* Basic Details */}
          <div className="grid grid-cols-2 gap-6">
            <Form.Item
              label="Newsletter Name (In Hindi)"
              name="newsletterName"
              // rules={[{ required: true, message: 'Please enter newsletter name' }]}
            >
              <Input placeholder="Newsletter name " />
            </Form.Item>
  
            <Form.Item
              label="Subject Line (In Hindi)"
              name="subjectLine"
              // rules={[{ required: true, message: 'Please enter subject line' }]}
            >
              <Input placeholder="Subject line" />
            </Form.Item>
          </div>
  
          <Form.Item
            label="Scheduled For"
            name="scheduledFor"
            className='w-1/2'
          //   rules={[{ required: true, message: 'Please select schedule date & time' }]}
          >
            <DatePicker
              showTime
              placeholder="Schedule Date & Time"
              className="w-full"
            />
          </Form.Item>
  
          {/* Stories Section */}
          <div className='font-bold' style={{"color": 'gray'}}>Preview</div>
          <div className="mt-2 p-2" style={{border: '1px solid #aaa'}}>
            <div className="flex p-4 mb-6">
              <img 
                src="/images/logofull.png" 
                alt="Newsletter Logo" 
              />
             
            </div>
  
            {/* Story Fields */}
            {[1, 2, 3, 4].map((index) => (
              <div key={index} className="mb-6 grid grid-cols-2 gap-6">
                <Form.Item
                  label={`Title in Hindi ${index}`}
                  name={`title${index}`}
                  // rules={[{ required: true, message: 'Please enter title' }]}
                >
                  <Input placeholder="Title in Hindi" />
                </Form.Item>
                <Form.Item
                  label={`Story ID ${index}`}
                  name={`storyId${index}`}
                  // rules={[{ required: true, message: 'Please enter story ID' }]}
                >
                  <Input placeholder="Story ID" />
                </Form.Item>
              </div>
            ))}
  
            {/* Last Row with Two Story IDs */}
            <div className="grid grid-cols-2 gap-6">
              <Form.Item
                label="Story ID 5"
                name="storyId5"
              //   rules={[{ required: true, message: 'Please enter story ID' }]}
              >
                <Input placeholder="Story ID" />
              </Form.Item>
              <Form.Item
                label="Story ID 6"
                name="storyId6"
              //   rules={[{ required: true, message: 'Please enter story ID' }]}
              >
                <Input placeholder="Story ID" />
              </Form.Item>
            </div>
  
            {/* Disclaimer Text */}
            <div 
              className="rounded mt-6 text-sm"
              style={{ 
                padding: '10px',
                border: '1px solid rgba(101, 106, 109, 1)',
                backgroundColor: 'rgb(199 235 255)',
                color: '#000'
              }}
            >
              सत्य हिंदी का यह न्यूजलेटर आपको सत्य हिंदी सदस्यता योजना के तहत भेजा जा रहा है। यदि आप इसे नहीं पाना चाहते, तो कृपया नीचे दिया गया SafeUnsubscribe लिंक क्लिक कीजिए।
            </div>
          </div>
  
          {/* Form Actions */}
          <div className="flex justify-end gap-4 mt-6">
            {/* <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 border rounded-md hover:bg-gray-50"
            >
              Cancel
            </button> */}
            <button
              type="submit"
              className="btn"
            >
              Save
            </button>
          </div>
        </Form>
      </div>
  );
};

export default EditNews;


// import React from 'react';
// import { Form, Input, DatePicker } from 'antd';


// interface AddNewsProps {
//   onClose: () => void;
// }

// const EditNews: React.FC<AddNewsProps> = () => {
//   const [form] = Form.useForm();

//   const onFinish = (values: any) => {
//     console.log('Form values:', values);
//     // Handle form submission
//   };

//   return (

//     <div className="p-4 " >
//       {/* Header with Navigation */}
//       {/* <div className="flex items-center gap-2 mb-6">
//         <button 
//           onClick={onClose}
//           className="flex items-center text-blue-500 hover:text-blue-600"
//         >
//           <ArrowLeftOutlined className="mr-1" />
//           <span>Newsletters</span>
//         </button>
//         <span className="text-gray-400 mx-2">»</span>
//         <span>Add Newsletter</span>
//       </div> */}

//       <Form
//         form={form}
//         layout="vertical"
//         onFinish={onFinish}
//         className="max-w-4xl"
        
//       >
//         {/* Basic Details */}
//         <div className="grid grid-cols-2 gap-6">
//           <Form.Item
//             label="Newsletter Name (In Hindi)"
//             name="newsletterName"
//             // rules={[{ required: true, message: 'Please enter newsletter name' }]}
//           >
//             <Input placeholder="Newsletter name " />
//           </Form.Item>

//           <Form.Item
//             label="Subject Line (In Hindi)"
//             name="subjectLine"
//             // rules={[{ required: true, message: 'Please enter subject line' }]}
//           >
//             <Input placeholder="Subject line" />
//           </Form.Item>
//         </div>

//         <Form.Item
//           label="Scheduled For"
//           name="scheduledFor"
//           className='w-1/2'
//         //   rules={[{ required: true, message: 'Please select schedule date & time' }]}
//         >
//           <DatePicker
//             showTime
//             placeholder="Schedule Date & Time"
//             className="w-full"
//           />
//         </Form.Item>

//         {/* Stories Section */}
//         <div className='font-bold' style={{"color": 'gray'}}>Preview</div>
//         <div className="mt-2 p-2" style={{border: '1px solid #aaa'}}>
//           <div className="flex p-4 mb-6">
//             <img 
//               src="/images/logofull.png" 
//               alt="Newsletter Logo" 
//             />
           
//           </div>

//           {/* Story Fields */}
//           {[1, 2, 3, 4].map((index) => (
//             <div key={index} className="mb-6 grid grid-cols-2 gap-6">
//               <Form.Item
//                 label={`Title in Hindi ${index}`}
//                 name={`title${index}`}
//                 // rules={[{ required: true, message: 'Please enter title' }]}
//               >
//                 <Input placeholder="Title in Hindi" />
//               </Form.Item>
//               <Form.Item
//                 label={`Story ID ${index}`}
//                 name={`storyId${index}`}
//                 // rules={[{ required: true, message: 'Please enter story ID' }]}
//               >
//                 <Input placeholder="Story ID" />
//               </Form.Item>
//             </div>
//           ))}

//           {/* Last Row with Two Story IDs */}
//           <div className="grid grid-cols-2 gap-6">
//             <Form.Item
//               label="Story ID 5"
//               name="storyId5"
//             //   rules={[{ required: true, message: 'Please enter story ID' }]}
//             >
//               <Input placeholder="Story ID" />
//             </Form.Item>
//             <Form.Item
//               label="Story ID 6"
//               name="storyId6"
//             //   rules={[{ required: true, message: 'Please enter story ID' }]}
//             >
//               <Input placeholder="Story ID" />
//             </Form.Item>
//           </div>

//           {/* Disclaimer Text */}
//           <div 
//             className="rounded mt-6 text-sm"
//             style={{ 
//               padding: '10px',
//               border: '1px solid rgba(101, 106, 109, 1)',
//               backgroundColor: 'rgb(199 235 255)',
//               color: '#000'
//             }}
//           >
//             सत्य हिंदी का यह न्यूजलेटर आपको सत्य हिंदी सदस्यता योजना के तहत भेजा जा रहा है। यदि आप इसे नहीं पाना चाहते, तो कृपया नीचे दिया गया SafeUnsubscribe लिंक क्लिक कीजिए।
//           </div>
//         </div>

//         {/* Form Actions */}
//         <div className="flex justify-end gap-4 mt-6">
//           {/* <button
//             type="button"
//             onClick={onClose}
//             className="px-4 py-2 border rounded-md hover:bg-gray-50"
//           >
//             Cancel
//           </button> */}
//           <button
//             type="submit"
//             className="btn"
//           >
//             Save
//           </button>
//         </div>
//       </Form>
//     </div>
//   );
// };

// export default EditNews;

