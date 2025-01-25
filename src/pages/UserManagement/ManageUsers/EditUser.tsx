import React, { useState } from 'react';
import { Button, Dropdown, Form, Input, Switch, Upload, Row, Col, Select } from 'antd';
import { UploadOutlined } from '@ant-design/icons';

interface FormData {
  name: string;
  userName: string;
  email: string;
  emailOptOut: boolean;
  role: string;
  phone1: string;
  phone2: string;
  password: string;
  repeatPassword: string;
  location: string;
  status: boolean;
}

const EditUser: React.FC = () => {
  const [formData, setFormData] = useState<FormData>({
    name: '',
    userName: '',
    email: '',
    emailOptOut: false,
    role: '',
    phone1: '',
    phone2: '',
    password: '',
    repeatPassword: '',
    location: 'Choose',
    status: true,
  });

  const onFinish = (values: FormData) => {
    console.log('Received values of form:', values);
  };

  return (
    <Form onFinish={onFinish} layout="vertical">
    <Upload.Dragger name="file" maxCount={1} beforeUpload={() => false} className='mb-5'>
      <p className="ant-upload-drag-icon">
        <UploadOutlined />
      </p>
      <p className="ant-upload-text">JPG, GIF or PNG. Max size of 800K</p>
    </Upload.Dragger>
  
    <Row gutter={16} className='mt-3'>
      <Col span={12}>
        <Form.Item
          name="name"
           label="First Name (Hindi)"
           
          rules={[{ required: true, message: 'Please input your name!' }]}
        >
         <Input placeholder="First name in Hindi" />
        </Form.Item>
      </Col>
      <Col span={12}>
        <Form.Item
          name="lastname"
           label="Last Name (Hindi)"
          rules={[{ required: true, message: 'Please input your username!' }]}
        >
         <Input placeholder="Last name in Hindi" />
        </Form.Item>
      </Col>
    </Row>
    <Row gutter={16} className='mt-3'>
      <Col span={12}>
        <Form.Item
          name="name"
           label="First Name (English)"
          rules={[{ required: true, message: 'Please input your name!' }]}
        >
         <Input placeholder="First name in English" />
        </Form.Item>
      </Col>
      <Col span={12}>
        <Form.Item
          name="lastname"
           label="Last Name (English)"
          rules={[{ required: true, message: 'Please input your username!' }]}
        >
           <Input placeholder="Last name in English" />
        </Form.Item>
      </Col>
    </Row>
  
    <Row gutter={16}>
      <Col span={12}>
        <Form.Item
          name="email"
          label="Email"
          rules={[{ required: true, message: 'Please input your email!' }]}
        >
           <Input placeholder="Email" />
        </Form.Item>
      </Col>
      <Col span={12}>
        <Form.Item name="phone" 
       label="Phone"
        >
          <Input placeholder="Phone" />
        </Form.Item>
      </Col>
    </Row>
  
    <Row gutter={16}>
  <Col span={12}>
    <Form.Item
      name="password"
      label="Password"
      rules={[{ required: true, message: 'Please input your password!' }]}
    >
      <Input placeholder="Password" />
    </Form.Item>
  </Col>
  <Col span={12}>
    <Form.Item
      name="repeatPassword"
      label="Confirm Password"
      rules={[{ required: true, message: 'Please repeat your password!' }]}
    >
      <Input placeholder="Confirm Password" />
    </Form.Item>
  </Col>
</Row>

  
    <Row gutter={16}>
      <Col span={12}>
        <Form.Item
          name="role"
          label="Role" 
          rules={[{ required: true, message: 'Please select your role!' }]}
        >
          <Select mode="multiple" placeholder="Select roles">
            <option value="admin">Admin</option>
            <option value="company_owner">Company Owner</option>
            <option value="deal_owner">Deal Owner</option>
            <option value="project_manager">Project Manager</option>
            <option value="client">Client</option>
            <option value="lead">Lead</option>
          </Select>
        </Form.Item>
      </Col>
      <Col span={12}>
        <Form.Item name="status" label="Status" valuePropName="checked">
          <Switch />
        </Form.Item>
      </Col>
    </Row>
  
    {/* Actions */}
    <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
      <Button
        type="primary"
        style={{ backgroundColor: '#F01806', borderColor: '#F01806' }}
      >
        Update
      </Button>
      <Button>Cancel</Button>
    </div>
  </Form>
  
  );
};

export default EditUser;