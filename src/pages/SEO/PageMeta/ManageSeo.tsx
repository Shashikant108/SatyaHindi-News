import React, { useEffect } from 'react';
import { Form, Input, Col, Row, message, Select } from 'antd';
// import ReactQuill from 'react-quill';
import 'react-quill/dist/quill.snow.css';
import featuredFetch from '../../../utils/featured-fetch';

interface AddUserProps {
  setOpen: (open: boolean) => void;
  fetchPages: () => void;
  open: boolean;
  editdata: any;
}

const ManageSeo: React.FC<AddUserProps> = ({ fetchPages, setOpen, open,editdata }) =>  {
  const [form] = Form.useForm();

  useEffect(() => {
    if (open) {
      form.resetFields();
    }
  }, [open]);

  useEffect(()=>{
    pagesdetails();
  },[editdata.key])

  const pagesdetails = async () => {
    const response = await featuredFetch<{
    }>({
      input: `page/${editdata.key}/seo`,
      init: {
        method: "GET",
        headers: {
          source: "web-admin",
          "Content-Type": "application/json",
          Authorization: `Bearer ${localStorage.getItem("CMS_TOKEN")}`,
        },
      },
    });
    if (response?.status === 1) {
    const record= response.payload[0]
    const metaKeyword = record.metaKeyword?.join(', ') || '';
        form.setFieldsValue({
          metaTitle: record.metaTitle,
          metaKeyword: metaKeyword,
          // metaKeyword: record.metaKeyword?.length ? record.metaKeyword.join(', ') : '',
          description: record.metaDesc,
          pageUrl: record.shortenURL ,
          pageID: record.pageID,
        });
      }
  };

  const onFinish = async (values: any) => {
    try {
      const token = localStorage.getItem("CMS_TOKEN");
      const payload = {
        metaTitle: values.seoMetaTitle,
        // metaKeyword: values.seoKeywords.split(',').map((keyword: string) => keyword.trim()),
        metaKeyword: values.seoKeywords,
        metaDesc: values.description,
      };

      const response = await featuredFetch({
        input: `/page/${editdata.key}/manage/seo`,
        init: {
          method: "PUT",
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
            source: "web-admin",
          },
          body: JSON.stringify(payload),
        },
      });

      if (response.status === 1) {
        message.success("SEO details saved successfully");
        fetchPages();
        setOpen(false);
      } else {
        message.error(response.message || "Failed to save SEO details.",2);
      }
    } 
   catch (error: any) 
   {
            error
              ?.split(",")
              .map((e: string) => e.trim())
              .forEach((err: string) => message.error(err));
          }
  };

  return (
    <div className="mx-auto">
         <div
              className={`py-2 rounded-md text-red-600`} >
              Manage SEO
            </div>
      <Form
        form={form}
        layout="vertical"
        onFinish={onFinish}
      >
        <Row gutter={16}>
          <Col span={24}>
            <Form.Item
              label="Page URL"
              name="pageUrl"
            >
              <Input placeholder="page URL" disabled />
            </Form.Item>
          </Col>
        </Row>
        

        <Row gutter={16}>
          <Col span={24}>
            <Form.Item
              label="Meta Title"
              name="seoMetaTitle"
              // rules={[{ required: true, message: 'Please enter the meta title' }]}
            >
              <Input placeholder="Enter meta title" />
            </Form.Item>
          </Col>
        </Row>

        <Row gutter={16}>
          <Col span={24}>
            <Form.Item
              label="Description"
              name="description"
              // rules={[{ required: true, message: 'Please enter the meta title' }]}
            >
              <Input placeholder="Enter description" />
            </Form.Item>
          </Col>
        </Row>

        <Form.Item
          label="Keywords"
          name="seoKeywords"
          // rules={[{ required: true, message: 'Please enter keywords' }]}
        >
          {/* <Input placeholder="Comma-separated keywords" /> */}
          <Select
                                        mode="tags"
                                        tokenSeparators={[","]}
                                        placeholder="Enter keywords and type Comma to make tag"
                                        showSearch
                                        onInputKeyDown={(e) => {
                                            if (e.key === "Enter" ) {
                                                // ✅ Block Enter only if input is empty
                                                e.preventDefault();
                                                e.stopPropagation();
                                            }
                                        }}
                                    />
        </Form.Item>

        <Form.Item className="flex justify-end">
          <button type="submit" className='btn mt-10'>
            Save
          </button>
        </Form.Item>
      </Form>
    </div>
  );
};

export default ManageSeo;


