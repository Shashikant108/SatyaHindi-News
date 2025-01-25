import React, { useState } from 'react';
import { Button, Form, Input, Switch, Upload, Row, Col, Checkbox, Table, Select, Drawer } from 'antd';
import { KeyOutlined, PictureOutlined, UploadOutlined } from '@ant-design/icons';
import Module from './module';

const AddUser: React.FC = () => {
  const [formData, setFormData] = useState({});
  const [isDrawerVisible, setIsDrawerVisible] = useState(false);
  const onFinish = (values: any) => {
    console.log('Form Values:', values);
  };
  const showDrawer = () => {
    setIsDrawerVisible(true);
  };

  const closeDrawer = () => {
    setIsDrawerVisible(false);
  };
  return (

    <Form onFinish={onFinish} layout="vertical">

<Row gutter={16}>
      <Col span={12}>
      <Upload.Dragger
      name="file"
      maxCount={1}
      // beforeUpload={onbeforeunload}
      className="upload-dragger mb-5"
    >
      <p className="ant-upload-drag-icon">
        <PictureOutlined style={{ fontSize: "48px", color: "#8c8c8c" }} />
      </p>
      <p className="ant-upload-text">
        <button className="ant-btn ant-btn-link" style={{ color: "#722ed1" }}>
          <UploadOutlined /> Upload File
        </button>
      </p>
      <p className="ant-upload-hint">JPG, GIF or PNG. Max size of 800K</p>
    </Upload.Dragger>
      </Col>

    </Row>


      <Row gutter={16} className="mt-3">
        <Col span={12}>
          <Form.Item
            name="name"
            label="Name (Hindi)"
            rules={[{ required: true, message: 'Please input your name!' }]}
          >
            <div className="flex gap-2">
              <Input placeholder="First name" className="flex-1" />
              <Input placeholder="Last name" className="flex-1" />
            </div>
          </Form.Item>
        </Col>

        <Col span={12}>
          <Form.Item
            name="nameEnglish"
            label="Name (English)"
            rules={[{ required: true, message: 'Please input your name!' }]}
          >
            <div className="flex gap-2">
              <Input placeholder="First name" className="flex-1" />
              <Input placeholder="Last name" className="flex-1" />
            </div>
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
          <Form.Item name="phone" label="Phone">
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
            <Input.Password placeholder="Password" />
          </Form.Item>
        </Col>
        <Col span={12}>
          <Form.Item
            name="repeatPassword"
            label="Confirm Password"
            rules={[{ required: true, message: 'Please confirm your password!' }]}
          >
            <Input.Password placeholder="Confirm Password" />
          </Form.Item>
        </Col>
      </Row>

      <Row gutter={16}>

        <Col span={12}>
          <Form.Item
            name="role"
            label="Role"
            rules={[{ required: true, message: 'Please select at least one role!' }]}
          >
            <Select
              mode="multiple"
              placeholder="Select Roles"
              allowClear
            >
              <Select.Option value="admin">Admin</Select.Option>
              <Select.Option value="editor">Editor</Select.Option>
              <Select.Option value="viewer">Viewer</Select.Option>
            </Select>
          </Form.Item>
        </Col>

        <Col span={12}>
          <Button type="primary" onClick={showDrawer} style={{ marginTop: '30px' }} icon={<KeyOutlined />}>
            Permission
          </Button>
        </Col>



      </Row>

      <Row gutter={16}>
        <Col span={12}>
          <Form.Item
            name="status"
            label="Status"
            valuePropName="checked"
          >
            <Switch />
          </Form.Item>
        </Col>
      </Row>

      <div className="flex justify-end gap-2 mt-4">
        <Button type="primary" htmlType="submit">
          Save
        </Button>
        <Button>Cancel</Button>
      </div>

      <Drawer
        title="Module Permissions"
        width={800}
        onClose={closeDrawer}
        visible={isDrawerVisible}
      >
        <Module />
      </Drawer>
    </Form>
  );
};

export default AddUser;
