import { useEffect, useState } from "react";
import { Input, Form, Row, Col, Button, message, Select } from "antd";
import ReactQuill from "react-quill";
import "react-quill/dist/quill.snow.css";
import { DeleteOutlined, PictureOutlined, UploadOutlined } from "@ant-design/icons";
import featuredFetch from "../../../utils/featured-fetch";
import { ApiResult } from "../../../utils/api-common";
import { ImageWithFallback } from "../../../components/ImageWithFallback";
import React from "react";
import ImageSelectorDrawer from "../../../components/ImageSelectorDrawer";
// import React from "react";

interface EditBoardProps{
  setOpen: (open: boolean) => void;
  fetchData: () => void; 
  editTagData: any;
}


const EditBoard: React.FC<EditBoardProps> = ({editTagData, setOpen, fetchData}) => {
  const [image, setImage] = useState<string>("");
  const [form] = Form.useForm();
  const [imageSelectorOpen, setImageSelectorOpen] = useState(false);  

  useEffect(()=>{
    fetchDetails();
  },[editTagData])

  const count = [0,1,2,3,4,5,6,7,8,9,10]

  const fetchDetails = async () => {
    try {
      const response = await featuredFetch({
        input: `static/bod/details/${editTagData.id}`,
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
          titleNameHindi: data.nameLng,
          titleNameEnglish: data.name,
          pagecontent: data.body,
          designation: data.designation,
          shortExperience: data.shortExperience,
          image: data.media,
          slug: data.slug,
          priority: data.priority,
        });

        setImage(data.media || "");

      } else {
        message.error("Failed to fetch static pages");
      }
    } 
    catch (error: any) {
      error
        ?.split(",")
        .map((e: string) => e.trim())
        .forEach((err: string) => message.error(err));
    }
  };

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
  //   } 
  //   catch (error: any) {
  //        error
  //          ?.split(",")
  //          .map((e: string) => e.trim())
  //          .forEach((err: string) => message.error(err));
  //      }
  // };

const defaultImage ='/images/fallback-user.png'
  
  const onFinish = async (values: any) => {
    try {
      const token = localStorage.getItem("CMS_TOKEN");
      const payload = {
        name: values.titleNameEnglish,
        nameLng: values.titleNameHindi,
        designation: values.designation,
        shortExperience: values.shortExperience,
        media: image || defaultImage, 
        body: values.pagecontent, 
        slug: values.slug,
        priority: values.priority || null,
      };

      const response = await featuredFetch<ApiResult<any>>({
        input: `static/bod/update/${editTagData.id}`, 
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
        message.success("Board member Update successfully!");
        form.resetFields();
        fetchData();
        setOpen(false);
        setImage(""); 
      } else {
        message.error(response.message || "Failed to add board member.");
      }
    }
    catch (error: any) {
      error
        .map((e: string) => e.trim())
        .forEach((err: string) => message.error(err));
    }
  };

  return (
    <div className="bg-white rounded">
      <Form
        form={form}
        name="addContentForm"
        layout="vertical"
        onFinish={onFinish}
        initialValues={{
          titleNameHindi: "",
          titleNameEnglish: "",
          designation: "",
          shortExperience: "",
          pagecontent: "",
        }}
      >
        <Row gutter={16}>
          <Col span={12}>
            <Form.Item
              name="titleNameHindi"
              label="Title (In Hindi)"
              rules={[{ required: true, message: "Please enter title name" }]}
            >
              <Input placeholder="Enter here" />
            </Form.Item>
          </Col>
          <Col span={12}>
            <Form.Item
              name="titleNameEnglish"
              label="Title (In English)"
              rules={[{ required: true, message: "Please enter title name" }]}
            >
              <Input placeholder="Enter here" />
            </Form.Item>
          </Col>
        </Row>

        <Row gutter={16}>
          <Col span={12}>
            <Form.Item name="designation" label="Designation">
              <Input placeholder="Enter here" />
            </Form.Item>
          </Col>
          <Col span={12}>
            <Form.Item name="shortExperience" label="Short Experience">
              <Input placeholder="Enter here" />
            </Form.Item>
          </Col>
        </Row>

                <Row gutter={16}>
                <Col span={24}>
                    <Form.Item
                      name="slug"
                      label="Slug "
                      rules={[{ required: true, message: "Please enter page name in English" }]}
                    >
                      <Input placeholder="Enter here" />
                    </Form.Item>
                  </Col>
                  </Row>

        <Row gutter={16}>
          <Col span={12}>   <Form.Item
                    label="Priority"
                    name="priority"
                    className="font-semibold"
                  >
                    <Select placeholder="Select priority">
                      {count.map((count) => (
                        <Select.Option key={count} value={count}>
                          {count}
                        </Select.Option>
                      ))}
                    </Select>
           </Form.Item></Col>
        <Col span={12}>
            <div style={{ display: "flex", alignItems: "center", gap: "16px" }} >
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
                    {/* <img
                      src={image}
                      alt="uploaded"
                      style={{
                        width: "100%",
                        height: "100%",
                        objectFit: "cover",
                        borderRadius: "4px",
                      }}
                    /> */}
                     <ImageWithFallback src={image} alt={'user'} className="w-full object-cover rounded-sm" />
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
                  <PictureOutlined style={{ fontSize: "32px", color: "#8c8c8c" }} />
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
                {/* <Upload customRequest={handleUpload} showUploadList={false} accept="image/png, image/jpeg, image/gif">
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
                </Upload> */}
                <p style={{ marginTop: "8px", color: "black" }}>JPG, GIF, or PNG. Max size of 800K</p>
              </div>
            </div>
          </Col>
        </Row>

        <Row gutter={16}>
          <Col span={24}>
            <Form.Item
              label="Content"
              name="pagecontent"
              className="font-semibold text-gray-700 mt-3"
            >
              <ReactQuill
                theme="snow"
                className="font-normal h-52"
                style={{marginBottom: "20px" }}
                placeholder="Enter Details..."
              />
            </Form.Item>
          </Col>

        </Row>

        <div className="flex justify-start">
          <button type="submit" className="btn mt-2">Update</button>
        </div>
      </Form>
            {/* Image Selector Drawer */}            
      <ImageSelectorDrawer                   //  for upload new code
        open={imageSelectorOpen}
        onClose={closeImageSelector}
        onImageSelect={handleImageSelect}
        imageType="profile"
      />
    </div>
  );
};

export default EditBoard;
