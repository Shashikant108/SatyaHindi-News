import { Input, Form, Row, Col, message } from "antd";
import React, { useEffect } from "react";
import featuredFetch from "../../utils/featured-fetch";

interface AddStaticProps {
  setOpen: (open: boolean) => void;
  fetchStatic: () => void; 
  open: boolean;
}

const AddGlobal: React.FC<AddStaticProps> = ({ setOpen, fetchStatic, open }) => {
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
              name="keyname"
              label="Key Name"
              rules={[{ required: true, message: "Please enter key name" }]}
            >
              <Input placeholder="Enter here" />
            </Form.Item>
          </Col>
          <Col span={12}>
            <Form.Item
              name="keyvalue"
              label="Key Value"
              rules={[{ required: true, message: "Please enter value" }]}
            >
              <Input placeholder="Enter here" />
            </Form.Item>
          </Col>
        </Row>


        <div className="flex justify-end">
          <button type="submit" className="btn mt-10">Save</button>
        </div>
      </Form>
    </div>
  );
};

export default AddGlobal;