// import React, { useState } from 'react';
// import {
//   Form,
//   Upload,
//   message,
//   Card,
//   Table,
// } from 'antd';
// import { InboxOutlined } from '@ant-design/icons';
// import type { UploadFile, UploadProps } from 'antd/es/upload/interface';
// import type { RcFile } from 'antd/es/upload';
// import dayjs from 'dayjs';

// const { Dragger } = Upload;

// const Index: React.FC = () => {
//   const [form] = Form.useForm();
//   const [fileList, setFileList] = useState<UploadFile[]>([]);
//   const [uploadHistory, setUploadHistory] = useState<{ key: number; sno?: number; name: string; filename: string; date: string }[]>([
//     { key: 1, sno: 1, name: 'Sumit', filename: 'Sample.xlsx', date: '2024-01-01 12:00:00' }, // Static entry
//   ]);

//   const beforeUpload = (file: RcFile) => {
//     const isExcel = file.type === 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' || 
//                     file.type === 'application/vnd.ms-excel';

//     if (!isExcel) {
//       message.error('You can only upload Excel files!');
//       return false;
//     }

//     const isLt2M = file.size / 1024 / 1024 < 2;
//     if (!isLt2M) {
//       message.error('File must be smaller than 2MB!');
//       return false;
//     }

//     setFileList([file]);
//     return false;
//   };

//   const uploadProps: UploadProps = {
//     fileList,
//     beforeUpload,
//     onRemove: () => {
//       setFileList([]);
//     }
//   };

//   const handleSubmit = async () => {
//     if (fileList.length === 0) {
//       message.error('Please upload a payment file!');
//       return;
//     }

//     try {
//       const uploadedFileName = fileList[0].name;
//       const newEntry = {
//         key: uploadHistory.length + 1,
//         sno: uploadHistory.length + 1,
//         name: 'New User',  // You can modify this field dynamically
//         filename: uploadedFileName,
//         date: dayjs().format('YYYY-MM-DD HH:mm:ss'),
//       };
//       setUploadHistory([...uploadHistory, newEntry]);

//       message.success('Payment details uploaded successfully!');
//       form.resetFields();
//       setFileList([]);
//     } catch (error) {
//       message.error('Failed to upload payment details.');
//     }
//   };

//   const columns = [
//     {
//       title: 'S.No.',
//       dataIndex: 'sno',
//       key: 'sno',
//       render: (_: any, __: any, index: number) => index + 1, // Dynamically generate S.No.
//     },
//     {
//       title: 'Name',
//       dataIndex: 'name',
//       key: 'name',
//     },
//     {
//       title: 'File Name',
//       dataIndex: 'filename',
//       key: 'filename',
//     },
//     {
//       title: 'Upload Date',
//       dataIndex: 'date',
//       key: 'date',
//     },
//   ];

//   return (
//     <div>
//       <h2 className="text-xl font-semibold text-gray-700 mb-5">Payment Details</h2>
//     <Card style={{ padding: '4px', maxWidth: '100%', margin: '0 auto', height: '100%' }}>
//       <Card title="Upload Payment" className='w-96'>
//         <Form
//           form={form}
//           layout="vertical"
//           onFinish={handleSubmit}
//         >
//           <Form.Item
//             name="paymentFile"
//             label="Payment File"
//             className='font-semibold'
//             required
//             tooltip="Upload Excel file with payment details"
//           >
//             <Dragger {...uploadProps}>
//               <p className="ant-upload-drag-icon">
//                 <InboxOutlined />
//               </p>
//               <p className="ant-upload-text">Click or drag payment file to upload</p>
//               <p className="ant-upload-hint">
//                 Support for Excel files only. Max file size: 2MB
//               </p>
//             </Dragger>
//           </Form.Item>

//           <Form.Item>
//             <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '8px' }}>
//               <button className='btn'>
//                 Upload Details
//               </button>
//             </div>
//           </Form.Item>
//         </Form>
//       </Card>

//       <div title="Upload History" className='w-100 mt-4'>
//         <div className='flex justify-center'> <h3 style={{ fontSize: '16px', fontWeight: 'bold', marginBottom: '8px' }}>Upload History</h3></div>

//         <Table columns={columns} dataSource={uploadHistory} pagination={false} rowKey="key" />
//       </div>
//     </Card>
//     </div>
//   );
// };

// export default Index;

import React, { useEffect, useState } from 'react';
import { Form, Upload, message, Table } from 'antd';
import { InboxOutlined } from '@ant-design/icons';
import type { UploadFile, UploadProps } from 'antd/es/upload/interface';
import type { RcFile } from 'antd/es/upload';
import dayjs from 'dayjs';
import featuredFetch from '../../../utils/featured-fetch';
import { ApiResult } from '../../../utils/api-common';
import { parseAsInteger, useQueryState } from 'nuqs';
import { usePermissions } from '../../../utils/helpers';
import Permissiondenied from '../../notFound/Permissiondenied';
import { MdPayment } from 'react-icons/md';

const { Dragger } = Upload;

interface list {
  map(arg0: (list: list, index: number) => { key: number; sno: number; name: string; filename: string; date: string; }): unknown;
  fileName: string;
  userName: string;
  createdOn: number;
  sno: string;
}

const Index: React.FC = () => {
   const { checkPermission } = usePermissions();
  const [totalRecords, setTotalRecords] = useState(0);
  const [pageSize, setPageSize] = useQueryState(
    "pageSize",
    parseAsInteger.withDefault(10)
  );
  const [page, setPage] = useQueryState("page", parseAsInteger.withDefault(1));
  const [form] = Form.useForm();
  const [fileList, setFileList] = useState<UploadFile[]>([]);
  console.log("fileList", fileList)
  const [uploadHistory, setUploadHistory] = useState([])

  // Validate file before upload
  const beforeUpload = (file: RcFile) => {
    const isExcel = file.type === 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' ||
      file.type === 'application/vnd.ms-excel';

    if (!isExcel) {
      message.error('You can only upload Excel files!');
      return false;
    }

    const isLt2M = file.size / 1024 / 1024 < 2;
    if (!isLt2M) {
      message.error('File must be smaller than 2MB!');
      return false;
    }

    setFileList([file]);
    return false;
  };

  const uploadProps: UploadProps = {
    fileList,
    beforeUpload,
    onRemove: () => {
      setFileList([]);
    }
  };

  // Upload Image First
  // const handleUploadImage = async (info: any) => {
  //   const { file } = info;
  //   const formData = new FormData();
  //   formData.append('imageFile', file);

  //   try {
  //     const token = localStorage.getItem('CMS_TOKEN');
  //     if (!token) {
  //       message.error('User not authenticated. Please log in.');
  //       return;
  //     }

  //     const response: any = await featuredFetch({
  //       input: 'media/upload',
  //       init: {
  //         method: 'POST',
  //         headers: {
  //           Authorization: `Bearer ${token}`,
  //         },
  //         body: formData,
  //       },
  //     });

  //     if (response.status === 1 && response.payload?.length > 0) {
  //       const uploadedImageUrl = response.payload[0].url;
  //       setImage(uploadedImageUrl);
  //       setFileList([{ uid: '-1', name: file.name, status: 'done', url: uploadedImageUrl, crossOrigin: 'anonymous' }]);
  //       form.setFieldsValue({ userImage: uploadedImageUrl });

  //       message.success('Image uploaded successfully.');
  //     } else {
  //       message.error(response.message || 'Failed to upload image.');
  //     }
  //   } catch (error) {
  //     console.error('Upload error:', error);
  //     message.error('Failed to upload the image.');
  //   }
  // };

  // Upload XLSX file and send URL to API
  const handleSubmit = async () => {
    if (fileList.length === 0) {
      message.error('Please upload a payment file!');
      return;
    }

    try {
      const token = localStorage.getItem('CMS_TOKEN');
      if (!token) {
        message.error('User not authenticated. Please log in.');
        return;
      }

      const file = fileList[0] as RcFile;
      const formData = new FormData();
      formData.append('file', file);
      formData.append('fileName', file.name);

      // Step 1: Upload the file and get the URL
      const uploadResponse: any = await featuredFetch({
        input: 'media/upload/document',
        init: {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${token}`,
            source: "web-admin",
          },
          body: formData,
        },
      });

      console.log(uploadResponse)

      if (uploadResponse.status !== 1) {
        message.error(uploadResponse.message || 'Failed to upload file.');
        return;
      }

      const fileUrl = uploadResponse.payload.filePath;
      console.log("fileUrl",fileUrl)

      // Step 2: Send the file URL to the payment API
      const paymentResponse: any = await featuredFetch({
        input: 'contributor/payment/upload-payment',
        init: {
          method: 'PUT',
          headers: {
            Authorization: `Bearer ${localStorage.getItem('CMS_TOKEN')}`,
            'Content-Type': 'application/json',
          },
          // body: JSON.stringify({fileUrl, fileName: "peyment list "} ),
          body: JSON.stringify({ fileUrl, fileName: file.name, uploadDate: dayjs().toISOString(), }),
        },
      });

      if (paymentResponse) {
        message.success(paymentResponse.message);
        fetchlist()
        setFileList([]);
        form.resetFields();

        return;
      }

      // Step 3: Update upload history
      // const uploadedFileName = fileList[0].name;
      // const newEntry = {
      //   key: uploadHistory.length + 1,
      //   sno: uploadHistory.length + 1,
      //   name: 'New User',
      //   filename: uploadedFileName,
      //   date: dayjs().format('YYYY-MM-DD HH:mm:ss'),
      // };

      // setUploadHistory([...uploadHistory, newEntry]);

      message.success('Payment details uploaded successfully!');
      form.resetFields();
      setFileList([]);
      // } catch (error) {
      //   console.log(error)
      //   console.error('Upload error:', error);
      //   message.error('Failed to upload payment details.');
      // }
    } catch (error: any) {
      error
        ?.split(",")
        .map((e: string) => e.trim())
        .forEach((err: string) => message.error(err));
      console.log(error)

    }
  };

  useEffect(() => {
    fetchlist()
  }, [])

  const fetchlist = async () => {
    try {
      const response = await featuredFetch<ApiResult<{ data: list }> | null>({
        input: `contributor/payment/logs`,
        init: {
          method: 'GET',
          headers: {
            source: 'web-admin',
            'Content-Type': 'application/json',
            Authorization: `Bearer ${localStorage.getItem('CMS_TOKEN')}`,
          },
        },
      });

      if (response?.status === 1) {
        const formdata: any = response.payload.data.map((list: list, index: number) => ({
          key: index + 1,
          sno: index + 1,
          name: list.userName,
          filename: list.fileName,
          date: new Date(list.createdOn * 1000).toLocaleDateString() || "-",
          // date: dayjs(list.date).format('YYYY-MM-DD'),
          // date: list.date ? dayjs(list.date).format('YYYY-MM-DD HH:mm:ss') : dayjs().format('YYYY-MM-DD HH:mm:ss'),
        }));
        setTotalRecords(response.payload.paginationInfo.total);
        setUploadHistory(formdata);
      } else {
        message.error(response?.message || 'Failed to fetch data.');
      }
    } catch (error) {
      console.error('Fetch error:', error);
      message.error('Failed to fetch data. Please try again.');
    }
  };

  const columns = [
    {
      title: 'S.No.',
      dataIndex: 'sno',
      key: 'sno',
      width: "7%",
      render: (_: any, __:any, index: number) => {
        return (page - 1) * pageSize + index + 1; // Adjust serial number based on current page and page size
      },
    },
    {
      title: 'Name',
      dataIndex: 'name',
      key: 'name',
    },
    {
      title: 'File Name',
      dataIndex: 'filename',
      key: 'filename',
    },
    {
      title: 'Upload Date',
      dataIndex: 'date',
      key: 'date',
    },
  ];

  return (
    <>
     {checkPermission(
"make-payment  ", "aView") ? (
    <div className="bg-gray-100">
      <h1 className="text-lg font-bold mb-4 flex"><MdPayment className='mr-1 mt-[5px] text-[19px]'/>Payment Details</h1>
      <div className="bg-white p-5 rounded-md shadow-md">
        <div className='flex gap-6'>
          <div className=''>
        <div title="Upload Payment" style={{ width: '350px' }}>
          <Form form={form} layout="vertical" onFinish={handleSubmit}>
            <Form.Item
              name="paymentFile"
              // label="Payment File"
              className='font-semibold'
              required
              tooltip="Upload Excel file with payment details"
            >
              <Dragger {...uploadProps}>
                <p className="ant-upload-drag-icon">
                  <InboxOutlined />
                </p>
                <p className="ant-upload-text">Click or drag payment file to upload</p>
                <p className="ant-upload-hint">
                  Support for Excel files only. Max file size: 2MB
                </p>
              </Dragger>
            </Form.Item>

            <Form.Item>
              <div style={{ display: 'flex', justifyContent: 'center', gap: '8px' }}>
                <button className='btn'>
                  Upload
                </button>
              </div>
            </Form.Item>
          </Form>
        </div>
        </div>

        <div title="Upload History" className='w-full'>
          {/* <div className='flex justify-center'>
            <h3 style={{ fontSize: '16px', fontWeight: 'bold', marginBottom: '8px' }}>Upload History</h3>
          </div> */}
          <Table columns={columns} dataSource={uploadHistory}    pagination={{
                current: page,
                pageSize: pageSize,
                total: totalRecords,
                showSizeChanger: true,
                pageSizeOptions: ["10", "20", "50", "100"],
                showTotal: (total, range) =>
                  `Showing ${range[0]}-${range[1]} of ${total} records`,

                onChange: (newPage, newSize) => {
                  setPage(newPage);
                  setPageSize(newSize);
                },
              }} rowKey="key" className="border rounded-md " />
        </div>
        </div>
      </div>
    </div>
      ) :  (
                // <p>You do not have permission to view this page.</p>
                <div className="h-full flex justify-center items-center">
                <Permissiondenied/>
                </div>
              )}
    </>
  );
};

export default Index;

