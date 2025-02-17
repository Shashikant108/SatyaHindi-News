import React, { useState } from 'react';
import { Input, Select, Switch, Form, Row, Col, message } from 'antd';
import ReactQuill from 'react-quill';
import 'react-quill/dist/quill.snow.css'; 
import featuredFetch from '../../utils/featured-fetch'; 
import { ApiResult } from '../../utils/api-common';

const { Option } = Select;

interface AddUserProps {
  setOpen: (open: boolean) => void;
  fetchPages: any;
}

const AddContent: React.FC<AddUserProps> = ({fetchPages, setOpen}) => {
  const [formData, setFormData] = useState({
    pageNameHindi: '',
    pageNameEnglish: '',
    description: '',
    status: 0,
    visibility: 'Visible',
    redirectionUrl: '',
  });

  const handleDescriptionChange = (value: string) => {
    setFormData({ ...formData, description: value });
  };

  const handleSubmit = async (values: any) => {
    const payload = {
      pageName: values.pageNameEnglish, 
      pageNameLng: values.pageNameHindi,
      description: values.description,
      redirectURL: values.redirectionUrl,
      isFrontPage: values.status ? 1 : 0, 
      status: values.status ? 1 : 0, 
      visibility: values.visibility === 'Visible' ? 1 : 0,
    };

    try {
      const response: any = await featuredFetch<ApiResult>({
        input: 'page/add',  
        init: {
          method: 'POST',
          headers: {
            source: 'web-admin',
            'Content-Type': 'application/json',
            // Authorization: token ? `Bearer ${token}` : '',
            Authorization: `Bearer ${localStorage.getItem('CMS_TOKEN')}`,
          },
          body: JSON.stringify(payload),  // Send payload as JSON
        },
      });

      if (response && response.status === 1) {
        message.success('Page added successfully!');
        setOpen(false);
        fetchPages();
      } else {
        message.error(response.message || 'Failed to add blog.');
      }
    } catch (error: any) {
              error
                ?.split(",")
                .map((e: string) => e.trim())
                .forEach((err: string) => message.error(err));
                console.log(error)
                
            }
  };

  return (
    <div className="bg-white rounded">
      <Form
        name="addContentForm"
        layout="vertical"
        initialValues={formData}
        onFinish={handleSubmit}
      >
        {/* Page Name Fields */}
        <Row gutter={16}>
          <Col span={12}>
            <Form.Item
              name="pageNameHindi"
              label="Page Name (In Hindi)"
              className="font-semibold"
              rules={[{ required: true, message: 'Please enter page name' }]}
            >
              <Input placeholder="Enter here" className="hover:border-red-600 font-normal" />
            </Form.Item>
          </Col>
          <Col span={12}>
            <Form.Item
              name="pageNameEnglish"
              label="Page Name (In English)"
              className="font-semibold"
              rules={[{ required: true, message: 'Please enter page name' }]}
            >
              <Input placeholder="Enter here" className="hover:border-red-600 font-normal" />
            </Form.Item>
          </Col>
        </Row>

        {/* Description Field */}
        <Form.Item
          name="description"
          label="Description"
          className="font-semibold"
          rules={[{ required: true, message: 'Please enter a description' }]}
        >
          <ReactQuill
            theme="snow"
            value={formData.description}
            onChange={handleDescriptionChange}
            placeholder="Enter page description..."
            style={{ height: '100px', marginBottom: '60px' }}
            className='font-normal'
          />
        </Form.Item>

        <Row gutter={16}>
          <Col span={12}>
             <Form.Item name="status" label="Status" valuePropName="checked">
                  <Switch />
                </Form.Item>
          </Col>
          <Col span={12}>
            <Form.Item
              name="visibility"
              label="Visibility"
              className="font-semibold"
              rules={[{ required: true, message: 'Please select visibility' }]}
            >
              <Select
                className="hover:border-red-600"
                value={formData.visibility}
                onChange={(value) => setFormData({ ...formData, visibility: value })}
              >
                <Option value="Visible">Visible</Option>
                <Option value="Hidden">Hidden</Option>
              </Select>
            </Form.Item>
          </Col>
        </Row>

        {/* Redirection URL Field */}
        <Form.Item
          name="redirectionUrl"
          label="Redirection URL"
          className="font-semibold"
          rules={[
            { type: 'url', message: 'Please enter a valid URL' },
            { required: false, message: 'Enter redirection URL if applicable' },
          ]}
        >
          <Input placeholder="Enter redirection URL" className="hover:border-red-600 font-normal" />
        </Form.Item>

        {/* Save Button */}
        <Form.Item>
          <div className="flex justify-end mt-4">
            <button
              type="submit"
              className="hover:bg-red-600 text-white px-4 py-2 btn rounded-md"
            >
              Save
            </button>
          </div>
        </Form.Item>
      </Form>
    </div>
  );
};

export default AddContent;
