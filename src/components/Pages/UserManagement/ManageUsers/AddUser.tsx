import React, { useState } from 'react';
import { Button, Form, Input, Switch, Upload, Row, Col, Checkbox, Table, Select } from 'antd';
import { UploadOutlined } from '@ant-design/icons';

const AddUser: React.FC = () => {
  const [formData, setFormData] = useState({});

  const onFinish = (values: any) => {
    console.log('Form Values:', values);
  };

  const columns = [
    {
      title: 'Name',
      dataIndex: 'name',
      key: 'name',
    },
    {
      title: 'Permission',
      dataIndex: 'permission',
      key: 'permission',
      render: () => (
        <div>
          <Checkbox>Upload</Checkbox>
          <Checkbox>Download</Checkbox>
          <Checkbox>Delete</Checkbox>
          <Checkbox>Update</Checkbox>
          <Checkbox>Create</Checkbox>
          <Checkbox>Read</Checkbox>
        </div>
      ),
    },
  ];

  const data = [
    {
      key: '1',
      name: 'Website Content',
      permission: '',
      children: [
        {
          key: '1-1',
          name: 'Dashboard',
          permission: '',
        },
        {
          key: '1-2',
          name: 'Roles',
          permission: '',
        },
        {
          key: '1-3',
          name: 'Pages',
          permission: '',
        },
      ],
    },
    // {
    //   key: '2',
    //   name: 'User Management',
    //   permission: '',
    //   children: [
    //     {
    //       key: '2-1',
    //       name: 'Add User',
    //       permission: '',
    //     },
    //     {
    //       key: '2-2',
    //       name: 'Manage Users',
    //       permission: '',
    //     },
    //   ],
    // },
  ];

  // const data = [
  //   {
  //     key: '1',
  //     name: 'Website Content',
  //     permission: '',
  //   },
  // ];

  return (
    <Form onFinish={onFinish} layout="vertical">
      <Upload.Dragger name="file" maxCount={1} beforeUpload={() => false} className="mb-5">
        <p className="ant-upload-drag-icon">
          <UploadOutlined />
        </p>
        <p className="ant-upload-text">JPG, GIF or PNG. Max size of 800K</p>
      </Upload.Dragger>

      <Row gutter={16} className="mt-3">
        <Col span={6}>
          <Form.Item
            name="name"
            label="First Name (Hindi)"
            rules={[{ required: true, message: 'Please input your name!' }]}
          >
            <Input placeholder="First name" />
          </Form.Item>
        </Col>
        <Col span={6}>
          <Form.Item
            name="lastname"
            label="Last Name (Hindi)"
            rules={[{ required: true, message: 'Please input your last name!' }]}
          >
            <Input placeholder="Last name" />
          </Form.Item>
        </Col>
        <Col span={6}>
          <Form.Item
            name="nameEnglish"
            label="First Name (English)"
            rules={[{ required: true, message: 'Please input your name!' }]}
          >
            <Input placeholder="First name" />
          </Form.Item>
        </Col>
        <Col span={6}>
          <Form.Item
            name="lastnameEnglish"
            label="Last Name (English)"
            rules={[{ required: true, message: 'Please input your last name!' }]}
          >
            <Input placeholder="Last name" />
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
            name="status"
            label="Status"
            valuePropName="checked"
          >
            <Switch />
          </Form.Item>
        </Col>
        <Col span={12}>
          <Form.Item
            name="role"
            label="Role"
            rules={[{ required: true, message: 'Please select a role!' }]}
          >
            <Select placeholder="Select Role">
              <option value="admin">Admin</option>
              <option value="editor">Editor</option>
              <option value="viewer">Viewer</option>
            </Select>
          </Form.Item>
        </Col>
      </Row>

      {/* <div className="mt-5">
        <h3>Module Permissions</h3>
        <Table
          columns={columns}
          dataSource={data}
          pagination={false}
          bordered
        />
      </div> */}
          <div className="mt-5">
        <h3>Module Permissions</h3>
        <Table
          columns={columns}
          dataSource={data}
          pagination={false}
          bordered
        />
      </div>

      <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
        <Button type="primary" htmlType="submit">
          Save
        </Button>
        <Button>Cancel</Button>
      </div>
    </Form>
  );
};

export default AddUser;
