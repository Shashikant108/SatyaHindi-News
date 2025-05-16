
import React, { useEffect, useState } from "react";
import { Form, Input, Col, Row, message, Button, Upload } from "antd";
import "react-quill/dist/quill.snow.css";
import {
  DeleteOutlined,
  PictureOutlined,
  UploadOutlined,
} from "@ant-design/icons";
import featuredFetch from "../../../../utils/featured-fetch";
import { ApiResult } from "../../../../utils/api-common";
import { createQueryString } from "../../../../utils/helpers";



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
  const [ogimage, setOgImage] = useState<string>("");
  const [twitterimage, setTwitterImage] = useState<string>("");
  const [loading, setLoading] = useState<boolean>(false);
  console.log(loading)
  const [ogid, setOgId] = useState<any>("");
  const [twitterid, setTwitterId] = useState<any>("");
  // OG Tags Image Upload
  const handleUploadOG = async (info: any) => {
    try {
      const token = localStorage.getItem("CMS_TOKEN");
      const { file } = info;
      const formData = new FormData();
      formData.append("file", file);
      formData.append("imageType", "profile");

      const response = await featuredFetch<ApiResult<any>>({
        input: `media/upload/image`,
        init: {
          method: "POST",
          headers: {
            Authorization: `Bearer ${token}`,
            source: "web-admin",
          },
          body: formData,
        },
      });
      if (response.status === 1 && response.payload?.filePath) {
        const uploadedImageUrl = response.payload.filePath;
        setOgImage(uploadedImageUrl);
        form.setFieldsValue({ ogimage: uploadedImageUrl });

        message.success(response.message);
      } else {
        message.error(response.message);
      }
    } catch (error: any) {
      error
        ?.split(",")
        .map((e: string) => e.trim())
        .forEach((err: string) => message.error(err, 3));
    }
  };

  // Twitter Image Upload
  const handleUploadTwitter = async (info: any) => {
    try {
      const token = localStorage.getItem("CMS_TOKEN");
      const { file } = info;
      const formData = new FormData();
      formData.append("file", file);
      formData.append("imageType", "profile");

      const response = await featuredFetch<ApiResult<any>>({
        input: `media/upload/image`,
        init: {
          method: "POST",
          headers: {
            Authorization: `Bearer ${token}`,
            source: "web-admin",
          },
          body: formData,
        },
      });
      if (response.status === 1 && response.payload?.filePath) {
        const uploadedImageUrl = response.payload.filePath;
        setTwitterImage(uploadedImageUrl);
        form.setFieldsValue({ twitterimage: uploadedImageUrl });

        message.success(response.message);
      } else {
        message.error(response.message );
      }
    } catch (error: any) {
      error
        ?.split(",")
        .map((e: string) => e.trim())
        .forEach((err: string) => message.error(err, 3));
    }
  };

  useEffect(() => {
    if (open) {
      form.resetFields();
      pagesdetails();
      setTwitterImage('');
      setOgImage('');
    }
  }, [open]);

  useEffect(() => {
    if (editdata && editdata.key) {
      pagesdetails();
    }
  }, [editdata.key]);

const pagesdetails = async () => {
  const ogquery = createQueryString({
    ID: editdata.key,
    type: 'editorial-board',
    typeSlug: 1
  });

  const twitterquery = createQueryString({
    ID: editdata.key,
    type: 'editorial-board',
    typeSlug: 2
  });

  try {
    // Fetch OG Tags data
    const ogResponse = await featuredFetch<ApiResult<any>>({
      input: `social-meida/details-list?${ogquery}`,
      init: {
        method: "GET",
        headers: {
          source: "web-admin",
          "Content-Type": "application/json",
          Authorization: `Bearer ${localStorage.getItem("CMS_TOKEN")}`,
        },
      },
    });

    // Handle OG Tags data
    if (ogResponse?.status === 1 && ogResponse.payload && ogResponse.payload.list && ogResponse.payload.list.length > 0) {
      const ogRecord = ogResponse.payload.list[0];
      setOgId(ogRecord.uniqueId);
      
      // Set OG Tags data
      form.setFieldsValue({
        pageUrl: editdata.name || "", 
        site: ogResponse.payload.global?.find((item:any) => item.key_name === "og-sitename")?.key_value ,
        type: ogResponse.payload.global?.find((item:any) => item.key_name === "og-type")?.key_value ,
        ogtitle: ogRecord.title || "",
        ogdescription: ogRecord.description || "",
        width: ogRecord.width || "",
        height: ogRecord.height || "",
      });
      
      if (ogRecord.image) {
        setOgImage(ogRecord.image);
      }
    } else {
      // Set default values if no OG data
      form.setFieldsValue({
        pageUrl: editdata.name || "",
        site: "Satya Hindi",
        type: "website"
      });
    }

    // Fetch Twitter Tags data
    const twResponse = await featuredFetch<ApiResult<any>>({
      input: `social-meida/details-list?${twitterquery}`,
      init: {
        method: "GET",
        headers: {
          source: "web-admin",
          "Content-Type": "application/json",
          Authorization: `Bearer ${localStorage.getItem("CMS_TOKEN")}`,
        },
      },
    });

    // Handle Twitter Tags data
    if (twResponse?.status === 1 && twResponse.payload && twResponse.payload.list && twResponse.payload.list.length > 0) {
      const twitterRecord = twResponse.payload.list[0];
      setTwitterId(twitterRecord.uniqueId);
      
      form.setFieldsValue({
        card: twResponse.payload.global?.find((item:any) => item.key_name === "twitter-card")?.key_value || "summary_large_image",
        Site: twResponse.payload.global?.find((item:any) => item.key_name === "twitter-site")?.key_value || "@SatyaHindi",
        title: twitterRecord.title || "",
        description: twitterRecord.description || "",
      });
      
      if (twitterRecord.image) {
        setTwitterImage(twitterRecord.image);
      }
    } else {
      // Set default values if no Twitter data
      form.setFieldsValue({
        card: "summary_large_image",
        Site: "@SatyaHindi"
      });
    }
  } catch (error) {
    // message.error(error instanceof Error ? error.message : String(error));
  }
};

  const onFinish = async (values: any) => {
    try {
      setLoading(true);
      const token = localStorage.getItem("CMS_TOKEN");
      
      // Create payload for OG Tags
      const ogPayload = {
        title: values.ogtitle,
        description: values.ogdescription,
        image: ogimage || '/images/Default.png',
        width: Number(values.width),
        height: Number(values.height),
        typeSlug: 1,
        type: 'editorial-board',
        objectId: editdata.key
      };
      
      // Create payload for Twitter Card
      const twitterPayload = {
        title: values.title,
        description: values.description,
        image: twitterimage || 'null',
        typeSlug: 2,
        type: 'editorial-board',
        objectId: editdata.key
      };

      // Make both API calls in parallel
      const [ogResponse, twitterResponse] = await Promise.all([
        // OG Tags API call
        featuredFetch({
          input: `/social-meida/manage?ID=${ogid}`,
          init: {
            method: "POST",
            headers: {
              Authorization: `Bearer ${token}`,
              "Content-Type": "application/json",
              source: "web-admin",
            },
            body: JSON.stringify(ogPayload),
          },
        }),
        
        // Twitter Card API call
        featuredFetch({
          input: `/social-meida/manage?ID=${twitterid}`,
          init: {
            method: "POST",
            headers: {
              Authorization: `Bearer ${token}`,
              "Content-Type": "application/json",
              source: "web-admin",
            },
            body: JSON.stringify(twitterPayload),
          },
        })
      ]);

      // Check if both API calls were successful
      if (ogResponse.status === 1 && twitterResponse.status === 1) {
        message.success("Social media details saved successfully");
        fetchPages();
        setOpen(false);
        setTwitterImage('');
        setOgImage('')
      } else {
        // Handle partial success or failures
        if (ogResponse.status !== 1) {
          message.error(ogResponse.message);
        }
        
        if (twitterResponse.status !== 1) {
          message.error(twitterResponse.message );
        }
      }
    } catch (error: any) {
      if (typeof error === 'string') {
        error
          ?.split(",")
          .map((e: string) => e.trim())
          .forEach((err: string) => message.error(err));
      }
       else {
        message.error(error);
      }
    } finally {
      setLoading(false);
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
              name="ogtitle"
            >
              <Input placeholder="Enter Title" />
            </Form.Item>
          </Col>

          <Col span={12}>
            <Form.Item
              label="Description"
              name="ogdescription"
            >
              <Input placeholder="Enter Description" />
            </Form.Item>
          </Col>
        </Row>

        <div className="grid grid-cols-2 gap-4">
          <div style={{ display: "flex", alignItems: "center", gap: "16px" }} className="mb-6">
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
              {ogimage ? (
                <>
                  <img
                    src={ogimage}
                    alt="uploaded"
                    style={{
                      width: "100%",
                      height: "100%",
                      objectFit: "cover",
                      borderRadius: "4px",
                    }}
                  />
                  <Button
                    shape="circle"
                    icon={<DeleteOutlined />}
                    size="small"
                    onClick={() => setOgImage("")}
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
              ) : (
                <PictureOutlined style={{ fontSize: "32px", color: "#8c8c8c" }} />
              )}
            </div>

            <div>
              <Upload customRequest={handleUploadOG} showUploadList={false} accept="image/png, image/jpeg, image/gif">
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
              <p style={{ marginTop: "8px", color: "black" }}>JPG, GIF, or PNG. Max size of 800K</p>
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
              initialValue="summary_large_image"
            >
              <Input placeholder="Card" disabled />
            </Form.Item>
          </Col>

          <Col span={12}>
            <Form.Item
              label="Site"
              name="Site"
              initialValue="@SatyaHindi"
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
            >
              <Input placeholder="Enter Title" />
            </Form.Item>
          </Col>

          <Col span={12}>
            <Form.Item
              label="Description"
              name="description"
            >
              <Input placeholder="Enter Description" />
            </Form.Item>
          </Col>
        </Row>

        <div className="grid grid-cols-2 gap-4">
          <div style={{ display: "flex", alignItems: "center", gap: "16px" }} className="mb-6">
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
              {twitterimage ? (
                <>
                  <img
                    src={twitterimage}
                    alt="uploaded"
                    style={{
                      width: "100%",
                      height: "100%",
                      objectFit: "cover",
                      borderRadius: "4px",
                    }}
                  />
                  <Button
                    shape="circle"
                    icon={<DeleteOutlined />}
                    size="small"
                    onClick={() => setTwitterImage("")}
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
              ) : (
                <PictureOutlined style={{ fontSize: "32px", color: "#8c8c8c" }} />
              )}
            </div>

            <div>
              <Upload customRequest={handleUploadTwitter} showUploadList={false} accept="image/png, image/jpeg, image/gif">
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
              <p style={{ marginTop: "8px", color: "black" }}>JPG, GIF, or PNG. Max size of 800K</p>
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

