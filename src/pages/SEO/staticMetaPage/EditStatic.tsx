import { Input, Form, Row, Col, message } from "antd";
import ReactQuill from "react-quill";
import "react-quill/dist/quill.snow.css";
import featuredFetch from "../../../utils/featured-fetch";
import React, { useEffect } from "react";

interface EditStaticProps {
  setOpen: (open: boolean) => void;
  fetchStatic: () => void;
  open: boolean;
  editdata: any
}

const EditStatic: React.FC<EditStaticProps> = ({ setOpen, fetchStatic, open, editdata }) => {
  const [form] = Form.useForm();

  useEffect(() => {
    if (open) {
      // form.resetFields();
    }
  }, [form, open]);

  useEffect(()=>{
    fetchDetails()
  },[editdata])

  const fetchDetails = async () => {
    try {
      const response = await featuredFetch({
        input: `static/pages/details/${editdata.id}`,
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
        const data = response.payload;
        form.setFieldsValue({
          titleNameHindi: data.titleLng,
          titleNameEnglish: data.title,
          pagecontent: data.body,
        });

      } else {
      message.error(response.message)
      }
    }
   catch (error: any) {
      error
        ?.split(",")
        .map((e: string) => e.trim())
        .forEach((err: string) => message.error(err,2));
    }
  };

  const onFinish = async (values: any) => {
    console.log("Submitting Data:", values);

    const payload = {
      title: values.titleNameEnglish,
      titleLng: values.titleNameHindi,
      body: values.pagecontent,
    };

    try {
      const response = await featuredFetch({
        input: `static/pages/update/${editdata.id}`, 
        init: {
          method: "PUT", 
          headers: {
            source: "web-admin",
            "Content-Type": "application/json",
            Authorization: `Bearer ${localStorage.getItem("CMS_TOKEN")}`,
          },
          body: JSON.stringify(payload),
        },
      });

      if (response?.status === 1) {
        message.success(" Static Page updated successfully!");
        form.resetFields();
        fetchStatic(); 
        setOpen(false);
      } else {
        message.error(response.message || "Failed to update the page.");
      }
    } 
   catch (error: any) {
      error
        ?.split(",")
        .map((e: string) => e.trim())
        .forEach((err: string) => message.error(err,2));
    }
  };

  return (
    <div className="bg-white rounded">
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
          <ReactQuill theme="snow" placeholder="Enter page description..." className="h-[375px]" />
        </Form.Item>

        <div className="flex justify-end">
          <button type="submit" className="btn mt-10">Update</button>
        </div>
      </Form>
    </div>
  );
};

export default EditStatic;
