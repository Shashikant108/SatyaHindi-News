import React, { useState } from 'react';
import { Input, Select, Switch, Form, Row, Col } from 'antd';
import ReactQuill from 'react-quill';
import 'react-quill/dist/quill.snow.css'; // Import styles for React Quill

const { Option } = Select;

const AddContent: React.FC = () => {
  const [formData, setFormData] = useState({
    pageNameHindi: '',
    pageNameEnglish: '',
    description: '',
    status: true, // true for Active, false for Inactive
    visibility: 'Visible',
    redirectionUrl: '',
  });

  const handleDescriptionChange = (value: string) => {
    setFormData({ ...formData, description: value });
  };

  const handleSubmit = (values: any) => {
    console.log('Form Submitted:', values);
    // Add your submit logic here
  };

  return (
    <div className=" bg-white rounded ">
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
          className='font-semibold'
          rules={[{ required: true, message: 'Please enter page name' }]}
        >
          <Input placeholder="Enter page name in Hindi" className=' hover:border-red-600' />
        </Form.Item>
          </Col>
          <Col span={12}>
              

          <Form.Item
          name="pageNameEnglish"
          label="Page Name (In English)"
          className='font-semibold'
          rules={[{ required: true, message: 'Please enter page name' }]}
        >
          <Input placeholder="Enter page name in English" className=' hover:border-red-600' />
        </Form.Item>
          </Col>
        </Row>


        {/* Description Field */}
        <Form.Item
          name="description"
          label="Description"
          className='font-semibold'
          rules={[{ required: true, message: 'Please enter a description' }]}
        >
          <ReactQuill
            theme="snow"
            value={formData.description}
            onChange={handleDescriptionChange}
            placeholder="Enter page description..."
            className=""
            style={{ height: '100px', marginBottom: '60px' }}
          />
        </Form.Item>

        <Row gutter={16}>
          <Col span={12}> <Form.Item label="Status" className='font-semibold'>
          <Switch
            checked={formData.status}
            onChange={(checked) => setFormData({ ...formData, status: checked })}
          />
        </Form.Item></Col>
          <Col span={12}>
          <Form.Item
          name="visibility"
          label="Visibility"
          className='font-semibold'
          rules={[{ required: true, message: 'Please select visibility' }]}
        >
          <Select
         className=' hover:border-red-600' 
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
          className='font-semibold'
          rules={[
            { type: 'url', message: 'Please enter a valid URL' },
            { required: false, message: 'Enter redirection URL if applicable' },
          ]}
        >
          <Input placeholder="Enter redirection URL" className=' hover:border-red-600'  />
        </Form.Item>

        {/* Save Button */}
        <Form.Item>
        <div className="flex justify-end mt-4">
        <button
          className="hover:bg-red-600 text-white px-4 py-2 btn rounded-md "
          onClick={handleSubmit}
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
