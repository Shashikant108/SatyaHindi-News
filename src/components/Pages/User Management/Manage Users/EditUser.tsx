import React, { useState } from 'react';
import { Button, Dropdown, Form, Input, Switch, Upload, Row, Col } from 'antd';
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
    <Form 
      onFinish={onFinish} 
      layout="vertical"
    >
      <Upload.Dragger name="file" maxCount={1} beforeUpload={() => false}>
        <p className="ant-upload-drag-icon">
          <UploadOutlined />
        </p>
        <p className="ant-upload-text">JPG, GIF or PNG. Max size of 800K</p>
      </Upload.Dragger>

      <Row gutter={16}>
        <Col span={12}>
          <Form.Item
            name="name"
            label="Name"
            rules={[{ required: true, message: 'Please input your name!' }]}
          >
            <Input />
          </Form.Item>
        </Col>
        <Col span={12}>
          <Form.Item
            name="userName"
            label="User Name"
            rules={[{ required: true, message: 'Please input your username!' }]}
          >
            <Input />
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
            <Input />
          </Form.Item>
        </Col>
        <Col span={12}>
          <Form.Item name="emailOptOut" label="Email Opt Out" valuePropName="checked">
            <Switch />
          </Form.Item>
        </Col>
      </Row>

      <Row gutter={16}>
        <Col span={12}>
          <Form.Item
            name="role"
            label="Role"
            rules={[{ required: true, message: 'Please input your role!' }]}
          >
            <Input />
          </Form.Item>
        </Col>
        <Col span={12}>
          <Form.Item
            name="phone1"
            label="Phone 1"
            rules={[{ required: true, message: 'Please input your phone number!' }]}
          >
            <Input />
          </Form.Item>
        </Col>
      </Row>

      <Row gutter={16}>
        <Col span={12}>
          <Form.Item name="phone2" label="Phone 2">
            <Input />
          </Form.Item>
        </Col>
        <Col span={12}>
          <Form.Item
            name="password"
            label="Password"
            rules={[{ required: true, message: 'Please input your password!' }]}
          >
            <Input.Password />
          </Form.Item>
        </Col>
      </Row>

      <Row gutter={16}>
        <Col span={12}>
          <Form.Item
            name="repeatPassword"
            label="Repeat Password"
            rules={[{ required: true, message: 'Please repeat your password!' }]}
          >
            <Input.Password />
          </Form.Item>
        </Col>
        <Col span={12}>
          <Form.Item
            name="location"
            label="Location"
            rules={[{ required: true, message: 'Please input your location!' }]}
          >
            <Input />
          </Form.Item>
        </Col>
      </Row>
      <Row gutter={16}>
        <Col xs={24} sm={24} md={24} lg={24} xl={24}>
                <Form.Item name="status" label="Status" valuePropName="checked">
                  <Switch />
                </Form.Item>
              </Col>
        </Row>
      <Row gutter={16}>
        {/* <Col span={12}>  <Form.Item name="status" label="Status" rules={[{ required: true }]}>
        <Switch 
          checkedChildren="Active" 
          unCheckedChildren="Inactive" 
          defaultChecked 
        />
      </Form.Item></Col> */}
      </Row>

   


        {/* Actions */}
        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
          <Button
            type="primary"
            // icon={<PlusOutlined />}
            // onClick={handleSubmit}
            style={{ backgroundColor: '#F01806', borderColor: '#F01806' }}
          >
            Update
          </Button>
          <Button >Cancel</Button>
        </div>

    

   
    </Form>
  );
};

export default EditUser;