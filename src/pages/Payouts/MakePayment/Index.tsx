import React, { useState } from 'react';
import {
  Form,
  Upload,
  message,
  Card,
  Table,
} from 'antd';
import { InboxOutlined } from '@ant-design/icons';
import type { UploadFile, UploadProps } from 'antd/es/upload/interface';
import type { RcFile } from 'antd/es/upload';
import dayjs from 'dayjs';

const { Dragger } = Upload;

const Index: React.FC = () => {
  const [form] = Form.useForm();
  const [fileList, setFileList] = useState<UploadFile[]>([]);
  const [uploadHistory, setUploadHistory] = useState<{ key: number; sno?: number; name: string; filename: string; date: string }[]>([
    { key: 1, sno: 1, name: 'Sumit', filename: 'Sample.xlsx', date: '2024-01-01 12:00:00' }, // Static entry
  ]);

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

  const handleSubmit = async () => {
    if (fileList.length === 0) {
      message.error('Please upload a payment file!');
      return;
    }

    try {
      const uploadedFileName = fileList[0].name;
      const newEntry = {
        key: uploadHistory.length + 1,
        sno: uploadHistory.length + 1,
        name: 'New User',  // You can modify this field dynamically
        filename: uploadedFileName,
        date: dayjs().format('YYYY-MM-DD HH:mm:ss'),
      };
      setUploadHistory([...uploadHistory, newEntry]);
      
      message.success('Payment details uploaded successfully!');
      form.resetFields();
      setFileList([]);
    } catch (error) {
      message.error('Failed to upload payment details.');
    }
  };

  const columns = [
    {
      title: 'S.No.',
      dataIndex: 'sno',
      key: 'sno',
      render: (_: any, __: any, index: number) => index + 1, // Dynamically generate S.No.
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
    <div>
      <h2 className="text-xl font-semibold text-gray-700 mb-5">Payment Details</h2>
    <Card style={{ padding: '4px', maxWidth: '100%', margin: '0 auto', height: '100%' }}>
      <Card title="Upload Payment" className='w-96'>
        <Form
          form={form}
          layout="vertical"
          onFinish={handleSubmit}
        >
          <Form.Item
            name="paymentFile"
            label="Payment File"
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
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '8px' }}>
              <button className='btn'>
                Upload Details
              </button>
            </div>
          </Form.Item>
        </Form>
      </Card>
      
      <div title="Upload History" className='w-100 mt-4'>
        <div className='flex justify-center'> <h3 style={{ fontSize: '16px', fontWeight: 'bold', marginBottom: '8px' }}>Upload History</h3></div>
     
        <Table columns={columns} dataSource={uploadHistory} pagination={false} rowKey="key" />
      </div>
    </Card>
    </div>
  );
};

export default Index;
