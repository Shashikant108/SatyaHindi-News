import { Input, Form, Row, Col, message } from "antd";
import ReactQuill from "react-quill";
import "react-quill/dist/quill.snow.css";
import featuredFetch from "../../../utils/featured-fetch";
import React, { useEffect } from "react";

interface AddStaticProps {
  setOpen: (open: boolean) => void;
  fetchStatic: () => void; 
  open: boolean;
}

const AddStatic: React.FC<AddStaticProps> = ({ setOpen, fetchStatic, open }) => {
  const [form] = Form.useForm();

  useEffect(()=>{
    if(open){
      form.resetFields();
    }
  },[form, open])

  const onFinish = async (values: any) => {
   
    const payload = {
      title: values.titleNameEnglish,
      titleLng: values.titleNameHindi,
      body: values.pagecontent,
    };

    try {
      const response = await featuredFetch({
        input: "static/pages/add",
        init: {
          method: "POST",
          headers: {
            source: "web-admin",
            "Content-Type": "application/json",
            Authorization: `Bearer ${localStorage.getItem("CMS_TOKEN")}`,
          },
          body: JSON.stringify(payload),
        },
      });

      if (response?.status === 1) {
        message.success("Page added successfully!");
        form.resetFields();
        fetchStatic(); 
        setOpen(false); 
      } else {
        message.error(response.message || "Failed to add the page.");
      }
    } catch (error:any) {
      console.error("Error adding page:", error);
      // message.error("An error occurred while adding the page.");
      error.map((e:any)=>{
        console.log(e)
        message.error(e.trim())
      })
    }
  };

  return (
    <div className="bg-white rounded p-4">
      <Form
        form={form}
        layout="vertical"
        onFinish={onFinish}
        initialValues={{
          titleNameHindi: "",
          titleNameEnglish: "",
          pagecontent: "",
        }}
      >
        <Row gutter={16}>
          <Col span={12}>
            <Form.Item
              name="titleNameHindi"
              label="Title (In Hindi)"
              rules={[{ required: true, message: "Please enter page name in Hindi" }]}
            >
              <Input placeholder="Enter here" />
            </Form.Item>
          </Col>
          <Col span={12}>
            <Form.Item
              name="titleNameEnglish"
              label="Title (In English)"
              rules={[{ required: true, message: "Please enter page name in English" }]}
            >
              <Input placeholder="Enter here" />
            </Form.Item>
          </Col>
        </Row>

        <Form.Item
          name="pagecontent"
          label="Content"
          rules={[{ required: true, message: "Please enter page content" }]}
        >
          <ReactQuill theme="snow" placeholder="Enter page description..." className="h-32" />
        </Form.Item>

        <div className="flex justify-end">
          <button type="submit" className="btn mt-10">Save</button>
        </div>
      </Form>
    </div>
  );
};

export default AddStatic;


