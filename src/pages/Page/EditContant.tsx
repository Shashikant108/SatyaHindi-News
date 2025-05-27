import React, { useEffect} from 'react';
import { Form, Input, Select, Switch,  Row, Col, message } from 'antd';
import ReactQuill from 'react-quill';
import 'react-quill/dist/quill.snow.css';
import featuredFetch from '../../utils/featured-fetch';
import { ApiResult } from '../../utils/api-common';

const { Option } = Select;
// const { TabPane } = Tabs;



interface EditContentProps {
  Editdata: any;
  setOpen: (open: boolean) => void;
  fetchPages: any;
}

interface pages {
  pageNameLng?: string;
  pageName?: string;
  description?: string;
  redirectURL?: string;
  status?: boolean;
  visibility?: number;
  pageurl?: string;
  seoMetaTitle?: string;
  seoMetaDescription?: string;
  seoKeywords?: string;
}


  const EditContant: React.FC<EditContentProps> = ({ Editdata, setOpen, fetchPages }) => {

  // const [activeTabKey, setActiveTabKey] = useState('editPage');
  // console.log(activeTabKey)
  const [form] = Form.useForm(); 

  useEffect(()=>{
    fetchNews()
  }, [Editdata.key])

  const fetchNews = async () => {
    try {
      const response = await featuredFetch<ApiResult<pages[]> | null>({
        input: `page/details-list?pageId=${Editdata.key}`,
        init: {
          method: "GET",
          headers: {
            source: "web-admin",
            "Content-Type": "application/json",
            Authorization: `Bearer ${localStorage.getItem("CMS_TOKEN")}`,
          },
        },
      });

      if (response && response.status === 1 && Array.isArray(response.payload) && response.payload.length > 0) {
        const data = response.payload[0]; 
        form.setFieldsValue({
          pageNameHindi: data.pageNameLng || '',
          pageNameEnglish: data.pageName || '',
          description: data.description || '',
          redirectionUrl: data.redirectURL || '',
          // status: Editdata.status=== 1 ? 'Active' : 'Inactive',
          status: data.status ,
          visibility: data.visibility === 1 ? 'Visible' : 'Hidden', 
          pageurl: data.pageurl || '',
          seoMetaTitle: data.seoMetaTitle || '',
          seoMetaDescription: data.seoMetaDescription || '',
          seoKeywords: data.seoKeywords || '', 
        });
      } else {
        message.error(response.error)
      }
    }
   catch (error: any) {
      error
        ?.split(",")
        .map((e: string) => e.trim())
        .forEach((err: string) => message.error(err,2));
    }
  }

  // const handleTabChange = (key: string) => {
  //   setActiveTabKey(key);
  // };

  const handleSubmit = async (values: any) => {
    const payload = {
      pageNameLng: values.pageNameHindi,
      pageName: values.pageNameEnglish,
      description: values.description,
      redirectURL: values.redirectionUrl,
      // isFrontPage: values.status ? 1 : 0,
      isFrontPage: 0,
      status: values.status ? 1 : 0,
      visibility: values.visibility === 'Visible' ? 1 : 0,
    };

    try {
      const response: any = await featuredFetch<ApiResult>({
        input: `page/update?uniqueId=${Editdata.key}`,
        init: {
          method: 'PUT',
          headers: {
            source: 'web-admin',
            'Content-Type': 'application/json',
            Authorization: `Bearer ${localStorage.getItem('CMS_TOKEN')}`,
          },
          body: JSON.stringify(payload),
        },
      });

      if (response.status === 1) {
        message.success('Page updated successfully!');
        fetchPages();
        setOpen(false);
      } else {
        message.error(response.message || 'Failed to update page.');
      }
    }catch (error: any) {
              error
                ?.split(",")
                .map((e: string) => e.trim())
                .forEach((err: string) => message.error(err));
                console.log(error)
                
            }
  };

  return (
    <div className="py-0 bg-white rounded">
      <Form form={form} onFinish={handleSubmit} layout="vertical">
        {/* <Tabs activeKey={activeTabKey} onChange={handleTabChange}>
          <TabPane
            tab={<span className={activeTabKey === 'editPage' ? 'text-red-600 font-semibold' : 'text-gray-700'}>Edit Page</span>}
            key="editPage"
          > */}
            <Row gutter={12}>
              <Col span={12}>
                <Form.Item label="Page Name (In Hindi)" name="pageNameHindi" rules={[{ required: true, message: 'Please enter the page name in Hindi!' }]}>
                  <Input placeholder="Enter page name" />
                </Form.Item>
              </Col>
              <Col span={12}>
                <Form.Item label="Page Name (In English)" name="pageNameEnglish" rules={[{ required: true, message: 'Please enter the page name in English!' }]}>
                  <Input placeholder="Enter page name" />
                </Form.Item>
              </Col>
            </Row>

            <Form.Item label="Description" name="description" rules={[{ required: true, message: 'Please enter the page description!' }]}>
              <ReactQuill theme="snow" placeholder="Enter page description..." className='h-52' />
            </Form.Item>

            <Row gutter={12} className="mt-14">
              <Col span={12}>
                <Form.Item label="Status" name="status" valuePropName="checked">
                  <Switch  />
                </Form.Item>
              </Col>
              <Col span={12}>
                <Form.Item label="Visibility" name="visibility"     
                          rules={[{ required: true, message: "Please select visibility" }]}
 >
                  <Select>
                    <Option value="Visible">Visible</Option>
                    <Option value="Hidden">Hidden</Option>
                  </Select>
                </Form.Item>
              </Col>
            </Row>

            <Form.Item label="Redirection URL" name="redirectionUrl">
              <Input placeholder="Enter redirection URL if making the page inactive/hidden" />
            </Form.Item>
          {/* </TabPane> */}

          {/* <TabPane
            tab={<span className={activeTabKey === 'seoPage' ? 'text-red-600 font-semibold' : 'text-gray-700'}>Manage SEO</span>}
            key="seoPage"
          >
            <Form.Item label="Page URL" name="pageurl">
              <Input placeholder="Enter page URL" />
            </Form.Item>
            <Form.Item label="Meta Title" name="seoMetaTitle">
              <Input placeholder="Enter meta title" />
            </Form.Item>
            <Form.Item label="Description" name="seoMetaDescription">
              <ReactQuill theme="snow" placeholder="Enter meta description..." style={{ height: '100px' }} />
            </Form.Item>
            <Form.Item label="Keywords" name="seoKeywords" className="mt-14">
              <Input placeholder="Comma-separated keywords" />
            </Form.Item>
          </TabPane> */}
        {/* </Tabs> */}

        <div className="flex justify-start mt-4">
          <button className="btn" type="submit">
            Update
          </button>
        </div>
      </Form>
    </div>
  );
};

export default EditContant;



