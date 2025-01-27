import React, { useState } from 'react';
import { Button, Form, Input, Switch, Upload, Row, Col, Checkbox, Table, Select, Drawer } from 'antd';
import { KeyOutlined, PictureOutlined, UploadOutlined } from '@ant-design/icons';
import Module from './Module';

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
        <Col span={24}>
          <div style={{ display: "flex", alignItems: "center", gap: "16px" }}>
            <Upload.Dragger
              name="file"
              maxCount={1}
              // beforeUpload={beforeUpload}
              style={{
                height: '101px',
                width: '106px',
                border: "1px dashed #d9d9d9",
                borderRadius: "4px",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                backgroundColor: "#fafafa",
              }}
            >
              <PictureOutlined style={{ fontSize: "32px", color: "#8c8c8c", height: "67px" }} />
            </Upload.Dragger>


            <div>
              <button
                // type="primary"
                // icon={<UploadOutlined />}
                style={{
                  backgroundColor: "#F3EDFF",
                  borderColor: "#722ed1",
                  fontWeight: "bold",
                  color: "blueviolet"
                }}
                className="h-10 bg-#F3EDFF px-4 py-2 rounded-md text-slate-500"
              >
                <UploadOutlined /> Upload File
              </button>
              <p style={{ marginTop: "8px", color: "black" }}>
                JPG, GIF or PNG. Max size of 800K
              </p>
            </div>
          </div>
        </Col>

      </Row>


      <Row gutter={16} className="mt-3">
        <Col span={12}>
          <Form.Item
            name="name"
            label="Name (Hindi)"
            className='font-semibold text-grey-500'
            rules={[{ required: true, message: 'Please input your name!' }]}
          >
            <div className="flex gap-2">
              <Input placeholder="First name" className="flex-1 h-10  hover:border-red-600 " />
              <Input placeholder="Last name" className="flex-1 h-10  hover:border-red-600" />
            </div>
          </Form.Item>
        </Col>

        <Col span={12}>
          <Form.Item
            name="nameEnglish"
            label="Name (English)"
            className='font-semibold text-grey-500 '
            rules={[{ required: true, message: 'Please input your name!' }]}
          >
            <div className="flex gap-2">
              <Input placeholder="First name" className="flex-1 h-10  hover:border-red-600" />
              <Input placeholder="Last name" className="flex-1 h-10  hover:border-red-600" />
            </div>
          </Form.Item>
        </Col>
      </Row>

      <Row gutter={16}>
        <Col span={12}>
          <Form.Item
            name="email"
            label="Email"
            className='font-semibold text-grey-500'
            rules={[{ required: true, message: 'Please input your email!' }]}
          >
            <Input placeholder="Email" className=" h-10  hover:border-red-600" />
          </Form.Item>
        </Col>
        <Col span={12}>
          <Form.Item name="phone" label="Phone" className='font-semibold text-grey-500'>
            <Input placeholder="Phone" className=" h-10  hover:border-red-600" />
          </Form.Item>
        </Col>
      </Row>

      <Row gutter={16}>
        <Col span={12}>
          <Form.Item
            name="password"
            label="Password"
            className='font-semibold text-grey-500'
            rules={[{ required: true, message: 'Please input your password!' }]}
          >
            <Input.Password placeholder="Password" className=" h-10  hover:border-red-600" />
          </Form.Item>
        </Col>
        <Col span={12}>
          <Form.Item
            name="repeatPassword"
            label="Confirm Password"
            className='font-semibold text-grey-500'
            rules={[{ required: true, message: 'Please confirm your password!' }]}
          >
            <Input.Password placeholder="Confirm Password" className=" h-10  hover:border-red-600" />
          </Form.Item>
        </Col>
      </Row>

      <Row gutter={16}>

        <Col span={12}>
          <Form.Item
            name="role"
            label="Role"
            className='font-semibold text-grey-500'
            rules={[{ required: true, message: 'Please select at least one role!' }]}
          >
            <Select
              className=" h-10"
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
          <Button type="primary" onClick={showDrawer} style={{ marginTop: '30px', background: 'red' }} icon={<KeyOutlined />}>
            Permission
          </Button>
        </Col>
      </Row>

      <Row gutter={16}>
        <Col span={12}>
          <Form.Item
            name="status"
            label="Status"
            className='font-semibold text-grey-500'
            valuePropName="checked"
          >
            <Switch className='bg-red-600' />
          </Form.Item>
        </Col>
      </Row>

      {/* <div className="flex justify-end gap-2 mt-4">
        <Button type="primary" htmlType="submit" className=" h-10">
          Save
        </Button>
        <Button className=" h-10">Cancel</Button>
      </div> */}

      <div className="flex justify-end gap-2 mt-4">
        <button
          className="hover:bg-red-600 text-white px-4 py-2 btn rounded-md h-10"
        // onClick={handleSubmit}
        >
          Save
        </button>

        <Button className=" h-10 font-semibold">Cancel</Button>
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
