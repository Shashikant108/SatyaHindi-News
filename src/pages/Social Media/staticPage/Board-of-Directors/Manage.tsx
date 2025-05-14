import React, { useEffect } from "react";
import { Form, Input, Col, Row, message, Button, Upload } from "antd";
// import ReactQuill from 'react-quill';
import "react-quill/dist/quill.snow.css";

import {
  DeleteOutlined,
  UploadOutlined,
} from "@ant-design/icons";
import featuredFetch from "../../../../utils/featured-fetch";

interface AddUserProps {
  setOpen: (open: boolean) => void;
  fetchPages: () => void;
  open: boolean;
  editdata: any;
}

const Manage: React.FC<AddUserProps> = ({
  fetchPages,
  setOpen,
  open,
  editdata,
}) => {
  const [form] = Form.useForm();

  useEffect(() => {
    if (open) {
      form.resetFields();
      pagesdetails();
    }
  }, [open]);

  useEffect(() => {
    pagesdetails();
  }, [editdata.key]);

  const pagesdetails = async () => {
    const response = await featuredFetch<{}>({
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
      const record = response.payload[0];
      // const metaKeyword = record.metaKeyword?.join(', ') || '';
      const metaKeyword = record.metaKeyword || [];
      form.setFieldsValue({
        seoMetaTitle: record.metaTitle,
        seoKeywords: metaKeyword,
        // metaKeyword: record.metaKeyword?.length ? record.metaKeyword.join(', ') : '',
        description: record.metaDesc,
        pageUrl: record.slug,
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
        message.error(response.message || "Failed to save SEO details.", 2);
      }
    } catch (error: any) {
      error
        ?.split(",")
        .map((e: string) => e.trim())
        .forEach((err: string) => message.error(err));
    }
  };

  return (
    <div className="mx-auto">
      <div className="text-red-600 mb-2 font-semibold">Manage OG Tags</div>
      <Form form={form} layout="vertical" onFinish={onFinish}>
        <Row gutter={16}>
          <Col span={24}>
            <Form.Item label="Page URL" name="pageUrl">
              <Input placeholder="Page URL" disabled />
            </Form.Item>
          </Col>
        </Row>

        <Row gutter={16}>
          <Col span={12}>
            <Form.Item label="Site Name" name="site">
              <Input placeholder="Site Name" disabled />
            </Form.Item>
          </Col>
          <Col span={12}>
            <Form.Item label="Type" name="type">
              <Input placeholder="Type" disabled />
            </Form.Item>
          </Col>
        </Row>

        <Row gutter={16}>
          <Col span={12}>
            <Form.Item
              label="Title"
              name="title"
              // rules={[{ required: true, message: 'Please enter the meta title' }]}
            >
              <Input placeholder="Enter Title" />
            </Form.Item>
          </Col>

          <Col span={12}>
            <Form.Item
              label="Description"
              name="description"
              // rules={[{ required: true, message: 'Please enter the meta title' }]}
            >
              <Input placeholder="Enter Description" />
            </Form.Item>
          </Col>
        </Row>

        <div className="grid grid-cols-2 gap-4">
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "16px",
              marginBottom: "20px",
            }}
          >
            {/* Image Preview Div */}
            <div
              style={{
                height: "101px",
                width: "106px",
                border: "1px dashed #d9d9d9",
                borderRadius: "4px",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                backgroundColor: "#fafafa",
                overflow: "hidden",
                position: "relative",
              }}
            >
              {/* {image ? ( */}
              <>
                <img
                  src={
                    "https://upload.wikimedia.org/wikipedia/commons/9/99/Sample_User_Icon.png"
                  }
                  alt="uploaded"
                  style={{
                    width: "100%",
                    height: "100%",
                    objectFit: "cover",
                    borderRadius: "4px",
                  }}
                  // crossOrigin=""
                  crossOrigin="anonymous"
                />
                {/* Delete button with inline function */}
                <Button
                  shape="circle"
                  icon={<DeleteOutlined />}
                  size="small"
                  //   onClick={() => setImage("")} // Inline function to remove image
                  style={{
                    position: "absolute",
                    top: "5px",
                    right: "5px",
                    backgroundColor: "rgba(0, 0, 0, 0.5)",
                    color: "white",
                    border: "none",
                  }}
                />
              </>
              {/* ) : (
              <PictureOutlined style={{ fontSize: "32px", color: "#8c8c8c" }} />
            )} */}
            </div>

            {/* Upload Button */}
            <div>
              <Upload
                //   customRequest={handleUpload}
                showUploadList={false}
                accept="image/png, image/jpeg, image/gif"
              >
                <Button
                  icon={<UploadOutlined />}
                  style={{
                    backgroundColor: "#F3EDFF",
                    borderColor: "#722ed1",
                    fontWeight: "bold",
                    color: "blueviolet",
                  }}
                >
                  Upload File
                </Button>
              </Upload>
              <p style={{ marginTop: "8px", color: "black" }}>
                JPG, GIF, or PNG. Max size of 800K
              </p>
            </div>
          </div>

          {/* Two inputs side-by-side */}
          <div className="grid grid-cols-2 gap-2 ">
            <Form.Item label="Image Width (px)" name="width">
              <Input placeholder="Enter Width" />
            </Form.Item>

            <Form.Item label="Image Height (px)" name="height">
              <Input placeholder="Enter Height" />
            </Form.Item>
          </div>
        </div>

        {/* Manage Twitter Card */}
        <div className="h-[1.6px] bg-red-700"></div>

        <div className="text-red-600 mb-2 font-semibold mt-4">
          Manage Twitter Card
        </div>

        <Row gutter={16}>
          <Col span={12}>
            <Form.Item
              label="Card"
              name="card"
              // rules={[{ required: true, message: 'Please enter the meta title' }]}
            >
              <Input placeholder="Card" disabled />
            </Form.Item>
          </Col>

          <Col span={12}>
            <Form.Item
              label="Site"
              name="Site"
              // rules={[{ required: true, message: 'Please enter the meta title' }]}
            >
              <Input placeholder="Site" disabled />
            </Form.Item>
          </Col>
        </Row>

        <Row gutter={16}>
          <Col span={12}>
            <Form.Item
              label="Title"
              name="title"
              // rules={[{ required: true, message: 'Please enter the meta title' }]}
            >
              <Input placeholder="Enter Title" />
            </Form.Item>
          </Col>

          <Col span={12}>
            <Form.Item
              label="Description"
              name="description"
              // rules={[{ required: true, message: 'Please enter the meta title' }]}
            >
              <Input placeholder="Enter Description" />
            </Form.Item>
          </Col>
        </Row>

        <div className="grid grid-cols-2 gap-4">
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "16px",
              marginBottom: "20px",
            }}
          >
            {/* Image Preview Div */}
            <div
              style={{
                height: "101px",
                width: "106px",
                border: "1px dashed #d9d9d9",
                borderRadius: "4px",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                backgroundColor: "#fafafa",
                overflow: "hidden",
                position: "relative",
              }}
            >
              {/* {image ? ( */}
              <>
                <img
                  src={
                    "https://upload.wikimedia.org/wikipedia/commons/9/99/Sample_User_Icon.png"
                  }
                  alt="uploaded"
                  style={{
                    width: "100%",
                    height: "100%",
                    objectFit: "cover",
                    borderRadius: "4px",
                  }}
                  // crossOrigin=""
                  crossOrigin="anonymous"
                />
                {/* Delete button with inline function */}
                <Button
                  shape="circle"
                  icon={<DeleteOutlined />}
                  size="small"
                  //   onClick={() => setImage("")} // Inline function to remove image
                  style={{
                    position: "absolute",
                    top: "5px",
                    right: "5px",
                    backgroundColor: "rgba(0, 0, 0, 0.5)",
                    color: "white",
                    border: "none",
                  }}
                />
              </>
              {/* ) : (
              <PictureOutlined style={{ fontSize: "32px", color: "#8c8c8c" }} />
            )} */}
            </div>

            {/* Upload Button */}
            <div>
              <Upload
                //   customRequest={handleUpload}
                showUploadList={false}
                accept="image/png, image/jpeg, image/gif"
              >
                <Button
                  icon={<UploadOutlined />}
                  style={{
                    backgroundColor: "#F3EDFF",
                    borderColor: "#722ed1",
                    fontWeight: "bold",
                    color: "blueviolet",
                  }}
                >
                  Upload File
                </Button>
              </Upload>
              <p style={{ marginTop: "8px", color: "black" }}>
                JPG, GIF, or PNG. Max size of 800K
              </p>
            </div>
          </div>
        </div>

        <Form.Item className="flex justify-start">
          <button type="submit" className="btn mt-0">
            Save
          </button>
        </Form.Item>
      </Form>
    </div>
  );
};

export default Manage;

