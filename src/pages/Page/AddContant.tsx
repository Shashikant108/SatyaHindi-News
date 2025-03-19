import React, { useEffect } from "react";
import { Input, Select, Switch, Form, Row, Col, message } from "antd";
import ReactQuill from "react-quill";
import "react-quill/dist/quill.snow.css";
import featuredFetch from "../../utils/featured-fetch";
import { ApiResult } from "../../utils/api-common";

const { Option } = Select;

interface AddUserProps {
  setOpen: (open: boolean) => void;
  fetchPages: () => void;
  open: boolean;
}

const AddContent: React.FC<AddUserProps> = ({ fetchPages, setOpen, open }) => {
  const [form] = Form.useForm();

  useEffect(() => {
    if (open) {
      form.resetFields();
    }
  }, [open]);

  const handleSubmit = async (values: any) => {
    const payload = {
      pageName: values.pageNameEnglish,
      pageNameLng: values.pageNameHindi,
      description: values.description,
      redirectURL: values.redirectionUrl,
      isFrontPage: values.status ? 1 : 0,
      status: values.status ? 1 : 0,
      visibility: values.visibility === "Visible" ? 1 : 0,
    };

    try {
      const response: any = await featuredFetch<ApiResult>({
        input: "page/add",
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

      if (response && response.status === 1) {
        message.success("Page added successfully!");
        form.resetFields();
        setOpen(false);
        fetchPages();
      } else {
        message.error(response.message || "Failed to add page.");
      }
    } catch (error: any) {
          error
            ?.split(",")
            .map((e: string) => e.trim())
            .forEach((err: string) => message.error(err));
          console.log(error);
        }
  };

  return (
    <div className="bg-white rounded p-4">
      <Form
        form={form}
        name="addContentForm"
        layout="vertical"
        initialValues={{
          pageNameHindi: "",
          pageNameEnglish: "",
          description: "",
          status: false,
          visibility: "Visible",
          redirectionUrl: "",
        }}
        onFinish={handleSubmit}
      >
        <Row gutter={16}>
          <Col span={12}>
            <Form.Item
              name="pageNameHindi"
              label="Page Name (In Hindi)"
              rules={[{ required: true, message: "Please enter page name" }]}
            >
              <Input placeholder="Enter here" />
            </Form.Item>
          </Col>
          <Col span={12}>
            <Form.Item
              name="pageNameEnglish"
              label="Page Name (In English)"
              rules={[{ required: true, message: "Please enter page name" }]}
            >
              <Input placeholder="Enter here" />
            </Form.Item>
          </Col>
        </Row>

        <Form.Item
          name="description"
          label="Description"
          rules={[{ required: true, message: "Please enter a description" }]}
        >
          <ReactQuill theme="snow" placeholder="Enter page description..." className="h-32"/>
        </Form.Item>

        <Row gutter={16} className="mt-14">
          <Col span={12}>
            <Form.Item name="status" label="Status" valuePropName="checked">
              <Switch />
            </Form.Item>
          </Col>
          <Col span={12}>
            <Form.Item
              name="visibility"
              label="Visibility"
              rules={[{ required: true, message: "Please select visibility" }]}
            >
              <Select>
                <Option value="Visible">Visible</Option>
                <Option value="Hidden">Hidden</Option>
              </Select>
            </Form.Item>
          </Col>
        </Row>

        <Form.Item
          name="redirectionUrl"
          label="Redirection URL"
          rules={[{ type: "url", message: "Please enter a valid URL" }]}
        >
          <Input placeholder="Enter redirection URL" />
        </Form.Item>

        <Form.Item>
          <div className="flex justify-end">
            <button  className="btn">
              Save
            </button>
          </div>
        </Form.Item>
      </Form>
    </div>
  );
};

export default AddContent;

