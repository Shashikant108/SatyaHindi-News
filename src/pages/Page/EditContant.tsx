import React, { useState } from 'react';
import { Input, Select, Switch, Tabs } from 'antd';
import ReactQuill from 'react-quill';
import 'react-quill/dist/quill.snow.css';

const { Option } = Select;
const { TabPane } = Tabs;

const EditContant: React.FC = () => {
  const [formData, setFormData] = useState({
    pageNameHindi: '',
    pageNameEnglish: '',
    description: '',
    status: true,
    visibility: 'Visible',
    redirectionUrl: '',
    seoMetaTitle: '',
    seoMetaDescription: '',
    seoKeywords: '',
  });

  const [activeTabKey, setActiveTabKey] = useState('editPage'); // Manage active tab state

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
  };

  const handleSelectChange = (name: string, value: string) => {
    setFormData({ ...formData, [name]: value });
  };

  const handleDescriptionChange = (value: string) => {
    setFormData({ ...formData, description: value });
  };

  const handleStatusToggle = (checked: boolean) => {
    setFormData({ ...formData, status: checked });
  };

  const handleTabChange = (key: string) => {
    setActiveTabKey(key); // Change active tab state
  };

  const handleSubmit = () => {
    console.log('Form Submitted:', formData);
    // Add your submit logic here
  };

  return (
    <div className="p-6 bg-white rounded shadow-md max-w-3xl mx-auto">
      <Tabs
        activeKey={activeTabKey} // Set the active tab
        onChange={handleTabChange} // Handle tab change
      >
        {/* Edit Page Tab */}
        <TabPane
          tab={
            <span
              className={`${activeTabKey === "editPage" ? "text-red-600 font-semibold" : "text-gray-700"
                }`}
            >
              Edit Page
            </span>
          }
          key="editPage"
        >
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Page Name (In Hindi)
              </label>
              <Input
                name="pageNameHindi"
                value={formData.pageNameHindi}
                onChange={handleInputChange}
                placeholder="Enter page name "
                className="h-10"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Page Name (In English)
              </label>
              <Input
                name="pageNameEnglish"
                value={formData.pageNameEnglish}
                onChange={handleInputChange}
                placeholder="Enter page name "
                className="h-10"
              />
            </div>
          </div>

          <div className="mb-4">
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Description
            </label>
            <ReactQuill
              theme="snow"
              value={formData.description}
              onChange={handleDescriptionChange}
              placeholder="Enter page description..."
              style={{ height: '100px', marginBottom: '60px' }}
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Status
              </label>
              <Switch checked={formData.status} onChange={handleStatusToggle} />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Visibility
              </label>
              <Select
                value={formData.visibility}
                onChange={(value) => handleSelectChange('visibility', value)}
                className="w-full h-10"
              >
                <Option value="Visible">Visible</Option>
                <Option value="Hidden">Hidden</Option>
              </Select>
            </div>
          </div>

          <div className="mb-4">
            <label className="block text-sm font-semibold text-gray-700 mb-1">
              Redirection URL
            </label>
            <Input
              name="redirectionUrl"
              value={formData.redirectionUrl}
              onChange={handleInputChange}
              placeholder="Enter redirection URL in case of making a page inactive/hidden"
              className="h-10"
            />
          </div>
        </TabPane>

        {/* SEO Page Tab */}
        {/* <TabPane tab=" Mannage SEO" key="seoPage"> */}
        <TabPane
          tab={
            <span
              className={`${activeTabKey === "seoPage" ? "text-red-600 font-semibold" : "text-gray-700"
                }`}
            >
              Mannage SEO
            </span>
          }
          key="seoPage"
        >

          <div className="mb-4">
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Page URL
            </label>
            <Input
              name="pageurl"
              value={formData.seoMetaTitle}
              onChange={handleInputChange}
              placeholder="Enter meta title"
              className="h-10"
            />
          </div>
          <div className="mb-4">
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Meta Title
            </label>
            <Input
              name="seoMetaTitle"
              value={formData.seoMetaTitle}
              onChange={handleInputChange}
              placeholder="Enter meta title"
              className="h-10"
            />
          </div>

          {/* <div className="mb-4">
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Meta Description
            </label>
            <Input
              name="seoMetaDescription"
              value={formData.seoMetaDescription}
              onChange={handleInputChange}
              placeholder="Enter meta description"
              className="h-10"
            />
          </div> */}

          <div className="mb-4">
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Description
            </label>
            <ReactQuill
              theme="snow"
              value={formData.description}
              onChange={handleDescriptionChange}
              placeholder="Enter page description..."
              className="h-35"
              style={{ height: '100px', marginBottom: '60px' }}
            />
          </div>

          <div className="mb-4">
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Keywords
            </label>
            <Input
              name="seoKeywords"
              value={formData.seoKeywords}
              onChange={handleInputChange}
              placeholder="Comma-separated keywords"
              className="h-10"
            />
          </div>
        </TabPane>
      </Tabs>

      <div className="flex justify-end mt-4">
        <button
          className="hover:bg-red-600 text-white px-4 py-2 btn rounded-md h-10"
          onClick={handleSubmit}
        >
          Update
        </button>
      </div>
    </div>
  );
};

export default EditContant;
