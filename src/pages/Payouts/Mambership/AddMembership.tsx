import React, { useEffect, useState } from "react";
import {
  Form,
  Input,
  InputNumber,
  Switch,
  Row,
  Col,
  message,
  Button,
  // Upload,
} from "antd";
import featuredFetch from "../../../utils/featured-fetch";
import { ApiResult } from "../../../utils/api-common";
import ReactQuill from "react-quill";
import {
  DeleteOutlined,
  PictureOutlined,
  UploadOutlined,
} from "@ant-design/icons";
import ImageSelectorDrawer from "../../../components/ImageSelectorDrawer";

interface MembershipFormValues {
  name: string;
  nameLng: string;
  type: string;
  descriptionTitle: string;
  descriptionPoints: string;
  price: number;
  status: boolean;
}

interface AddMembershipProps {
  setOpen: (open: boolean) => void;
  fetchMemberships: any;
  open: boolean;
}

const AddMembership: React.FC<AddMembershipProps> = ({
  setOpen,
  fetchMemberships,
  open,
}) => {
  const [fileList, setFileList] = useState<any[]>([]);
  console.log(fileList);
  const [image, setImage] = useState<string>("");
  const [form] = Form.useForm();
  useEffect(() => {
    if (open) {
      form.resetFields();
    }
  }, [open, form]);
  const [imageSelectorOpen, setImageSelectorOpen] = useState(false);

  const handleImageSelect = (imageUrl: string) => {
    setImage(imageUrl);
    form.setFieldsValue({ userImage: imageUrl });
    // message.success("Image selected successfully!");
  };

  const openImageSelector = () => {    //  for upload new code
    setImageSelectorOpen(true);
  };

  const closeImageSelector = () => {   //  for upload new code
    setImageSelectorOpen(false);
  };

  // const handleUpload = async (info: any) => {
  //   try {
  //     const token = localStorage.getItem("CMS_TOKEN");
  //     const { file } = info;
  //     const formData = new FormData();
  //     formData.append("file", file);
  //     formData.append("imageType", "profile");
  //     formData.append("fileType", "1");

  //     const response = await featuredFetch<ApiResult<any>>({
  //       input: `media/upload/image`,
  //       init: {
  //         method: "POST",
  //         headers: {
  //           Authorization: `Bearer ${token}`,
  //           source: "web-admin",
  //         },
  //         body: formData,
  //       },
  //     });

  //     if (response.status === 1 && response.payload?.filePath) {
  //       const uploadedImageUrl = response.payload.filePath;
  //       setImage(uploadedImageUrl);
  //       setFileList([
  //         {
  //           uid: "-1",
  //           name: file.name,
  //           status: "done",
  //           url: uploadedImageUrl,
  //           crossOrigin: "anonymous",
  //         },
  //       ]);
  //       form.setFieldsValue({ media: uploadedImageUrl });

  //       message.success("Image uploaded successfully.");
  //     } else {
  //       message.error(response.message || "Failed to upload image.");
  //     }
  //   } catch (error: any) {
  //     error
  //       ?.split(",")
  //       .map((e: string) => e.trim())
  //       .forEach((err: string) => message.error(err));
  //   }
  // };

  const defaultImage =
    "https://www.shutterstock.com/image-vector/vector-illustration-ayushman-bharat-diwas-600nw-2269896795.jpg";

  const handleFinish = async (values: MembershipFormValues) => {
    const payload = {
      name: values.name,
      nameLng: values.nameLng,
      // type: values.type,
      type: "सदस्यता",
      description: {
        title: values.descriptionTitle,
        points: values.descriptionPoints.split("\n"),
      },
      price: values.price,
      status: values.status ? 1 : 0,
      icon: image || defaultImage,
    };

    try {
      const response = await featuredFetch<ApiResult<any> | null>({
        input: "membership/add",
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

      if (response.status === 1) {
        message.success("Membership added successfully");
        setOpen(false);
        fetchMemberships();
        setImage("");
        setFileList([]);
        form.resetFields();
      } else {
        message.error(response.message || "Failed to add membership");
      }
    } catch (error: any) {
      error
        ?.split(",")
        .map((e: string) => e.trim())
        .forEach((err: string) => message.error(err));
    }
  };

  return (
    <>
      <Form form={form} layout="vertical" onFinish={handleFinish}>
        <Row gutter={24}>
          <Col span={12}>
            <Form.Item
              label="Name (Hindi)"
              name="nameLng"
              rules={[{ required: true, message: "Please enter name" }]}
            >
              <Input />
            </Form.Item>
          </Col>
          <Col span={12}>
            <Form.Item
              label="Name (English)"
              name="name"
              rules={[{ required: true, message: "Please enter localized name" }]}
            >
              <Input />
            </Form.Item>
          </Col>
        </Row>

        <Row gutter={24}>
          {/* <Col span={12}>
          <Form.Item label="Type (Hindi)" name="type" rules={[{ required: true, message: "Please enter type" }]}> 
            <Input />
          </Form.Item>
        </Col> */}
          <Col span={12}>
            <Form.Item
              label="Description Title (Hindi)"
              name="descriptionTitle"
              rules={[
                { required: true, message: "Please enter description title" },
              ]}
            >
              <Input />
            </Form.Item>
          </Col>
          <Col span={12}>
            <Form.Item
              label="Price"
              name="price"
              rules={[{ required: true, message: "Please enter price" }]}
            >
              <InputNumber min={0} style={{ width: "100%" }} />
            </Form.Item>
          </Col>
        </Row>

        <div className="grid grid-cols-1 md:grid-cols-1">
          <Form.Item
            label="Description Points (one per line in hindi)"
            name="descriptionPoints"
            className="font-semibold text-gray-700"
            rules={[{ required: true, message: "Please Enter Description" }]}
          >
            <ReactQuill
              theme="snow"
              className="font-normal"
              style={{ height: "190px", marginBottom: "45px " }}
              placeholder="Enter Details..."
            />
          </Form.Item>
        </div>

        <Row gutter={24}>
          <Col span={12}>
            <div
              style={{ display: "flex", alignItems: "center", gap: "16px" }}
              className="mt-0"
            >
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
                {image ? (
                  <>
                    <img
                      src={image}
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
                      // onClick={() => setImage("")}
                      onClick={() => {               //  for upload new code
                        setImage("");
                        form.setFieldsValue({ userImage: "" });
                      }}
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
                  <PictureOutlined
                    style={{ fontSize: "32px", color: "#8c8c8c" }}
                  />
                )}
              </div>

              <div>
                <Button                           //  for upload new code
                  icon={<UploadOutlined />}
                  onClick={openImageSelector} //  onClick handler
                  style={{
                    backgroundColor: "#F3EDFF",
                    borderColor: "#722ed1",
                    fontWeight: "bold",
                    color: "blueviolet",
                  }}
                >
                  Upload File
                </Button>
                <p style={{ marginTop: "8px", color: "black" }}>
                  JPG, GIF, or PNG. Max size of 800K
                </p>
              </div>
            </div>
          </Col>

          <Col span={12}>
            <Form.Item label="Status" name="status" valuePropName="checked">
              <Switch />
            </Form.Item>
          </Col>
        </Row>

        <div className="flex justify-start gap-2 mt-4">
          <button className="hover:bg-red-600 text-white px-4 py-2 btn rounded-md">
            Save
          </button>
        </div>
      </Form>
      {/* Image Selector Drawer */}
      <ImageSelectorDrawer                   //  for upload new code
        open={imageSelectorOpen}
        onClose={closeImageSelector}
        onImageSelect={handleImageSelect}
        imageType="profile"
      />
    </>
  );
};

export default AddMembership;
