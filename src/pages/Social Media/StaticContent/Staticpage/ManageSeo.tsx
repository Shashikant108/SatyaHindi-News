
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
  console.log(loading,editdata)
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
      formData.append("fileType", "1");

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
      formData.append("fileType", "1");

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
      fetchGloble();
      setOgId('');
      setTwitterId('');
    }
  }, [open]);

  useEffect(() => {
    if (editdata && editdata.key) {
      pagesdetails();
    }
  }, [editdata.key]);

  const fetchGloble = async () => {
  try {
    const response = await featuredFetch<ApiResult<any[]>>({
      input: `/global/details-list`,
      init: {
        method: "GET",
        headers: {
          source: "web-admin",
          "Content-Type": "application/json",
          Authorization: `Bearer ${localStorage.getItem("CMS_TOKEN")}`,
        },
      },
    });

    console.log('response', response);

    if (response && response.status === 1) {
      const payload = response.payload; // This is an array

      form.setFieldsValue({
        site: payload.find((item: any) => item.key_name === "og-sitename")?.key_value || "",
        type: payload.find((item: any) => item.key_name === "og-type")?.key_value || "",
        card: payload.find((item: any) => item.key_name === "twitter-card")?.key_value || "summary_large_image",
        Site: payload.find((item: any) => item.key_name === "twitter-site")?.key_value || "@SatyaHindi",
      });
    } else {
      message.error(response.message);
    }
  } catch (error: any) {
    // The error handling logic you had was trying to split error as a string,
    // but usually error is an object, so let's simplify
    message.error(error.message || "Error fetching data");
  }
};

const pagesdetails = async () => {
  const ogquery = createQueryString({
    ID: editdata.key,
    type: 'static-page',
    typeSlug: 1
  });

  const twitterquery = createQueryString({
    ID: editdata.key,
    type: 'static-page',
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
    if (ogResponse?.status === 1 ) {
      const ogRecord = ogResponse.payload[0];
      setOgId(ogRecord.uniqueId);
      
      // Set OG Tags data
      form.setFieldsValue({
        ogtitle: ogRecord.title || "",
        ogdescription: ogRecord.description || "",
        width: ogRecord.width || "",
        height: ogRecord.height || "",
      });
      
      if (ogRecord.image) {
        setOgImage(ogRecord.image);
      }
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
    if (twResponse?.status === 1 ) {
      const twitterRecord = twResponse.payload[0];
      setTwitterId(twitterRecord.uniqueId);
      
      form.setFieldsValue({
        title: twitterRecord.title || "",
        description: twitterRecord.description || "",
      });
      
      if (twitterRecord.image) {
        setTwitterImage(twitterRecord.image);
      }
    }
  } catch (error) {
    // message.error(error instanceof Error ? error.message : String(error));
  }
};

  // for slug data 

const generateSlug = (text: string): string => {
  if (!text) return '';
    const portalUrl = import.meta.env.VITE_BASE_PORTAL_URL; 
    return portalUrl+ '/' + text
    .toLowerCase()
    .replace(/[^\w\s-]/g, '') 
    .replace(/\s+/g, '-')   
    .replace(/-+/g, '-')   
    .trim(); 
};

useEffect(() => {
  if (open && editdata) {
    const pageNameToUse = editdata.title || "";
    const generatedSlug = generateSlug(pageNameToUse);

    form.setFieldsValue({
      pageUrl: generatedSlug,
    });
  }
}, [open, editdata]);

const onFinish = async (values: any) => {
  try {
    setLoading(true);
    const token = localStorage.getItem("CMS_TOKEN"); 
    
    // Create payload for OG Tags
    const ogPayload = {
      title: values.ogtitle || "",
      description: values.ogdescription || "",
      image: ogimage || '',
      width: values.width ? Number(values.width) : 0,
      height: values.height ? Number(values.height) : 0,
        typeSlug: 1,
        type: 'static-page',
        objectId: editdata.key
    };
    
    // Create payload for Twitter Card
    const twitterPayload = {
      title: values.title || "",
      description: values.description || "",
      image: twitterimage || '',
        typeSlug: 2,
        type: 'static-page',
        objectId: editdata.key
    };

    // Determine API endpoints based on whether IDs exist (THE KEY CHANGE)
    const ogEndpoint = `/social-meida/manage${ogid ? `?ID=${ogid}` : ''}`;
    const twitterEndpoint = `/social-meida/manage${twitterid ? `?ID=${twitterid}` : ''}`;

    // Make both API calls in parallel
    const [ogResponse, twitterResponse] = await Promise.all([
      // OG Tags API call
      featuredFetch({
        input: ogEndpoint,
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
        input: twitterEndpoint,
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
      setOgImage('');
      setOgId('');  // Reset IDs after saving
      setTwitterId('');
    } else {
      // Handle partial success or failures
      if (ogResponse.status !== 1) {
        message.error(ogResponse.message || "Failed to save OG tags");
      }
      
      if (twitterResponse.status !== 1) {
        message.error(twitterResponse.message || "Failed to save Twitter card");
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
      message.error(error.message || "An error occurred while saving");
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
               rules={[{ required: true, message: 'Please enter the title' }]}
            >
              <Input placeholder="Enter Title" />
            </Form.Item>
          </Col>

          <Col span={12}>
            <Form.Item
              label="Description"
              name="ogdescription"
               rules={[{ required: true, message: 'Please enter the description' }]}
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
          Manage X Card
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
               rules={[{ required: true, message: 'Please enter the title' }]}
            >
              <Input placeholder="Enter Title" />
            </Form.Item>
          </Col>

          <Col span={12}>
            <Form.Item
              label="Description"
              name="description"
               rules={[{ required: true, message: 'Please enter the description' }]}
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


// .................ye code ek image  upload kene pe ek form open hota hai aur title name likhna pdta hai wo wala code hai........

// import React, { useEffect, useState } from "react";
// import { Form, Input, Col, Row, message, Button, Upload, Modal } from "antd";
// import "react-quill/dist/quill.snow.css";
// import {
//   DeleteOutlined,
//   PictureOutlined,
//   UploadOutlined,
// } from "@ant-design/icons";
// import featuredFetch from "../../../../utils/featured-fetch";
// import { ApiResult } from "../../../../utils/api-common";
// import { createQueryString } from "../../../../utils/helpers";



// interface AddUserProps {
//   setOpen: (open: boolean) => void;
//   fetchPages: () => void;
//   open: boolean;
//   editdata: any;
// }

// const Manage: React.FC<AddUserProps> = ({
//   fetchPages,
//   setOpen,
//   open,
//   editdata,
// }) => {
//   const [form] = Form.useForm();
//   const [ogimage, setOgImage] = useState<string>("");
//   const [twitterimage, setTwitterImage] = useState<string>("");
//   const [loading, setLoading] = useState<boolean>(false);
//   console.log(loading,editdata)
//   const [ogid, setOgId] = useState<any>("");
//   const [twitterid, setTwitterId] = useState<any>("");
//   const [uploadModalVisible, setUploadModalVisible] = useState<boolean>(false);
//   const [currentUploadType, setCurrentUploadType] = useState<"og" | "twitter">("og");
//   const [selectedFile, setSelectedFile] = useState<File | null>(null);
//   const [uploadForm] = Form.useForm<any>();


//     const validateImage = (file: File): Promise<boolean> => {
//   return new Promise((resolve) => {
//     const img = new Image();
//     img.src = URL.createObjectURL(file);
    
//     img.onload = () => {
//       const width = img.width;
//       const height = img.height;
//       const aspectRatio = width / height;
      
//       // Check dimensions and aspect ratio
//       const isValid = width >= 300 && height >= 300 && aspectRatio >= 0.95 && aspectRatio <= 1.05;
//       resolve(isValid);
//     };
    
//     img.onerror = () => {
//       resolve(false);
//     };
//   });
// };

//   const beforeUpload = async (file: File, type: "og" | "twitter") => {
//         const isValid = await validateImage(file);
//     if (!isValid) {
//       message.error('Image must be at least 300x300px and have a 1:1 aspect ratio');
//       return false; 
//     }
//     setSelectedFile(file);
//     setCurrentUploadType(type);
//     setUploadModalVisible(true);
//     return false;
//   };

//   const handleImageUpload = async (values: any) => {
//     try {
//       if (!selectedFile) return;
//           const isValid = await validateImage(selectedFile);
//     if (!isValid) {
//       message.error('Image must be at least 300x300px and have a 1:1 aspect ratio');
//       return;
//     }

//       setLoading(true);
//       const token = localStorage.getItem("CMS_TOKEN");
//       const formData = new FormData();
//       formData.append("file", selectedFile);
//       formData.append("imageType", "profile");
//       formData.append("fileType", "1");
//       formData.append("mediaTitle", values.title);
//       formData.append("mediaTitleLng", values.titleLng);
//       formData.append("altText", values.altText || "");

//       const response = await featuredFetch<ApiResult<any>>({
//         input: `media/upload/image`,
//         init: {
//           method: "POST",
//           headers: {
//             Authorization: `Bearer ${token}`,
//             source: "web-admin",
//           },
//           body: formData,
//         },
//       });

//       if (response.status === 1 && response.payload?.filePath) {
//         const uploadedImageUrl = response.payload.filePath;

//         if (currentUploadType === "og") {
//           setOgImage(uploadedImageUrl);
//           form.setFieldsValue({ ogimage: uploadedImageUrl });
//         } else {
//           setTwitterImage(uploadedImageUrl);
//           form.setFieldsValue({ twitterimage: uploadedImageUrl });
//         }

//         message.success(response.message);
//         setUploadModalVisible(false);
//         uploadForm.resetFields();
//         setSelectedFile(null);
//       } else {
//         message.error(response.message);
//       }
//     } catch (error: any) {
//       error
//         ?.split(",")
//         .map((e: string) => e.trim())
//         .forEach((err: string) => message.error(err, 3));
//     } finally {
//       setLoading(false);
//     }
//   };

// const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
//   const file = e.target.files?.[0];
//   if (!file) return;

//   const isValid = await validateImage(file);
//   if (!isValid) {
//     message.error('Image must be at least 300x300px and have a 1:1 aspect ratio');
//     e.target.value = ""; 
//     return;
//   }

//   setSelectedFile(file);
// };

//   useEffect(() => {
//     if (open) {
//       form.resetFields();
//       pagesdetails();
//       setTwitterImage('');
//       setOgImage('');
//       fetchGloble();
//       setOgId('');
//       setTwitterId('');
//     }
//   }, [open]);

//   useEffect(() => {
//     if (editdata && editdata.key) {
//       pagesdetails();
//     }
//   }, [editdata.key]);

//   const fetchGloble = async () => {
//   try {
//     const response = await featuredFetch<ApiResult<any[]>>({
//       input: `/global/details-list`,
//       init: {
//         method: "GET",
//         headers: {
//           source: "web-admin",
//           "Content-Type": "application/json",
//           Authorization: `Bearer ${localStorage.getItem("CMS_TOKEN")}`,
//         },
//       },
//     });

//     console.log('response', response);

//     if (response && response.status === 1) {
//       const payload = response.payload; // This is an array

//       form.setFieldsValue({
//         site: payload.find((item: any) => item.key_name === "og-sitename")?.key_value || "",
//         type: payload.find((item: any) => item.key_name === "og-type")?.key_value || "",
//         card: payload.find((item: any) => item.key_name === "twitter-card")?.key_value || "summary_large_image",
//         Site: payload.find((item: any) => item.key_name === "twitter-site")?.key_value || "@SatyaHindi",
//       });
//     } else {
//       message.error(response.message);
//     }
//   } catch (error: any) {
//     // The error handling logic you had was trying to split error as a string,
//     // but usually error is an object, so let's simplify
//     message.error(error.message || "Error fetching data");
//   }
// };

// const pagesdetails = async () => {
//   const ogquery = createQueryString({
//     ID: editdata.key,
//     type: 'static-page',
//     typeSlug: 1
//   });

//   const twitterquery = createQueryString({
//     ID: editdata.key,
//     type: 'static-page',
//     typeSlug: 2
//   });

//   try {
//     // Fetch OG Tags data
//     const ogResponse = await featuredFetch<ApiResult<any>>({
//       input: `social-meida/details-list?${ogquery}`,
//       init: {
//         method: "GET",
//         headers: {
//           source: "web-admin",
//           "Content-Type": "application/json",
//           Authorization: `Bearer ${localStorage.getItem("CMS_TOKEN")}`,
//         },
//       },
//     });

//     // Handle OG Tags data
//     if (ogResponse?.status === 1 ) {
//       const ogRecord = ogResponse.payload[0];
//       setOgId(ogRecord.uniqueId);
      
//       // Set OG Tags data
//       form.setFieldsValue({
//         ogtitle: ogRecord.title || "",
//         ogdescription: ogRecord.description || "",
//         width: ogRecord.width || "",
//         height: ogRecord.height || "",
//       });
      
//       if (ogRecord.image) {
//         setOgImage(ogRecord.image);
//       }
//     } 

//     // Fetch Twitter Tags data
//     const twResponse = await featuredFetch<ApiResult<any>>({
//       input: `social-meida/details-list?${twitterquery}`,
//       init: {
//         method: "GET",
//         headers: {
//           source: "web-admin",
//           "Content-Type": "application/json",
//           Authorization: `Bearer ${localStorage.getItem("CMS_TOKEN")}`,
//         },
//       },
//     });

//     // Handle Twitter Tags data
//     if (twResponse?.status === 1 ) {
//       const twitterRecord = twResponse.payload[0];
//       setTwitterId(twitterRecord.uniqueId);
      
//       form.setFieldsValue({
//         title: twitterRecord.title || "",
//         description: twitterRecord.description || "",
//       });
      
//       if (twitterRecord.image) {
//         setTwitterImage(twitterRecord.image);
//       }
//     }
//   } catch (error) {
//     // message.error(error instanceof Error ? error.message : String(error));
//   }
// };

//   // for slug data 

// const generateSlug = (text: string): string => {
//   if (!text) return '';
//     const portalUrl = import.meta.env.VITE_BASE_PORTAL_URL; 
//     return portalUrl+ '/' + text
//     .toLowerCase()
//     .replace(/[^\w\s-]/g, '') 
//     .replace(/\s+/g, '-')   
//     .replace(/-+/g, '-')   
//     .trim(); 
// };

// useEffect(() => {
//   if (open && editdata) {
//     const pageNameToUse = editdata.title || "";
//     const generatedSlug = generateSlug(pageNameToUse);

//     form.setFieldsValue({
//       pageUrl: generatedSlug,
//     });
//   }
// }, [open, editdata]);

// const onFinish = async (values: any) => {
//   try {
//     setLoading(true);
//     const token = localStorage.getItem("CMS_TOKEN"); 
    
//     // Create payload for OG Tags
//     const ogPayload = {
//       title: values.ogtitle || "",
//       description: values.ogdescription || "",
//       image: ogimage || '',
//       width: values.width ? Number(values.width) : 0,
//       height: values.height ? Number(values.height) : 0,
//         typeSlug: 1,
//         type: 'static-page',
//         objectId: editdata.key
//     };
    
//     // Create payload for Twitter Card
//     const twitterPayload = {
//       title: values.title || "",
//       description: values.description || "",
//       image: twitterimage || '',
//         typeSlug: 2,
//         type: 'static-page',
//         objectId: editdata.key
//     };

//     // Determine API endpoints based on whether IDs exist (THE KEY CHANGE)
//     const ogEndpoint = `/social-meida/manage${ogid ? `?ID=${ogid}` : ''}`;
//     const twitterEndpoint = `/social-meida/manage${twitterid ? `?ID=${twitterid}` : ''}`;

//     // Make both API calls in parallel
//     const [ogResponse, twitterResponse] = await Promise.all([
//       // OG Tags API call
//       featuredFetch({
//         input: ogEndpoint,
//         init: {
//           method: "POST",
//           headers: {
//             Authorization: `Bearer ${token}`,
//             "Content-Type": "application/json",
//             source: "web-admin",
//           },
//           body: JSON.stringify(ogPayload),
//         },
//       }),
      
//       // Twitter Card API call
//       featuredFetch({
//         input: twitterEndpoint,
//         init: {
//           method: "POST",
//           headers: {
//             Authorization: `Bearer ${token}`,
//             "Content-Type": "application/json",
//             source: "web-admin",
//           },
//           body: JSON.stringify(twitterPayload),
//         },
//       })
//     ]);

//     // Check if both API calls were successful
//     if (ogResponse.status === 1 && twitterResponse.status === 1) {
//       message.success("Social media details saved successfully");
//         fetchPages();
//         setOpen(false);
//       setTwitterImage('');
//       setOgImage('');
//       setOgId('');  // Reset IDs after saving
//       setTwitterId('');
//     } else {
//       // Handle partial success or failures
//       if (ogResponse.status !== 1) {
//         message.error(ogResponse.message || "Failed to save OG tags");
//       }
      
//       if (twitterResponse.status !== 1) {
//         message.error(twitterResponse.message || "Failed to save Twitter card");
//       }
//     }
//   } catch (error: any) {
//     if (typeof error === 'string') {
//       error
//         ?.split(",")
//         .map((e: string) => e.trim())
//         .forEach((err: string) => message.error(err));
//     }
//     else {
//       message.error(error.message || "An error occurred while saving");
//     }
//   } finally {
//     setLoading(false);
//   }
// };

//   return (
//     <div className="mx-auto">

//             <Modal
//               title="Upload Image"
//               visible={uploadModalVisible}
//               width={800}
//               onCancel={() => {
//                 setUploadModalVisible(false);
//                 uploadForm.resetFields();
//                 setSelectedFile(null);
//               }}
//               footer={null}
      
//             >
//               <div className="flex gap-6">
//                 <div className="w-1/2">
      
//                   {selectedFile && (
//                     <div className="border rounded-md p-2 relative">
//                       <img
//                         src={URL.createObjectURL(selectedFile)}
//                         alt="Preview"
//                         className="w-full h-auto max-h-64 object-contain"
//                       />
//                       <div className="mt-2 text-sm text-gray-500">
//                         {selectedFile?.name}
//                       </div>
                      
      
//                       <div className="mt-4">
//                         <label
//                           htmlFor="modalFileInput"
//                           className="flex justify-center  px-4 py-1 border border-gray-400 text-gray-800  rounded cursor-pointer hover:border-gray-700"
//                         >
//                           Change Image
//                         </label>
//                         <input
//                           id="modalFileInput"
//                           type="file"
//                           accept="image/*"
//                           className="hidden"
//                           onChange={handleFileChange}
//                         />
//                       </div>
//                     </div>
//                   )}
      
//                 </div>
//                 <div className="w-1/2">
//                   <Form form={uploadForm} layout="vertical">
//                     <Form.Item
//                       label="Title (English)"
//                       name="title"
//                       rules={[{ required: true, message: "Please enter title in English" }]}
//                     >
//                       <Input placeholder="Enter title in English" />
//                     </Form.Item>
      
//                     <Form.Item
//                       label="Title (Hindi)"
//                       name="titleLng"
//                       rules={[{ required: true, message: "Please enter title in Hindi" }]}
//                     >
//                       <Input placeholder="हिंदी में शीर्षक दर्ज करें" />
//                     </Form.Item>
      
//                     <Form.Item
//                       label="Alt Text"
//                       name="altText"
//                       rules={[{ required: true, message: "Please enter alt Text" }]}
      
//                     >
//                       <Input placeholder="Enter alt text for image" />
//                     </Form.Item>
      
//                   </Form>
      
//                   <div className="flex  gap-3">
      
//                     <button
//                       onClick={() => uploadForm.validateFields().then(handleImageUpload)}
//                       className="btn"
//                     >
//                       Save
//                     </button>
      
//                   </div>
      
//                 </div>
//               </div>
//             </Modal>

//       <div className="text-red-600 mb-2 font-semibold">Manage OG Tags</div>
//       <Form form={form} layout="vertical" onFinish={onFinish}>
//         <Row gutter={16}>
//           <Col span={24}>
//             <Form.Item label="Page URL" name="pageUrl">
//               <Input placeholder="Page URL" disabled />
//             </Form.Item>
//           </Col>
//         </Row>

//         <Row gutter={16}>
//           <Col span={12}>
//             <Form.Item label="Site Name" name="site">
//               <Input placeholder="Site Name" disabled />
//             </Form.Item>
//           </Col>
//           <Col span={12}>
//             <Form.Item label="Type" name="type">
//               <Input placeholder="Type" disabled />
//             </Form.Item>
//           </Col>
//         </Row>

//         <Row gutter={16}>
//           <Col span={12}>
//             <Form.Item
//               label="Title"
//               name="ogtitle"
//                rules={[{ required: true, message: 'Please enter the title' }]}
//             >
//               <Input placeholder="Enter Title" />
//             </Form.Item>
//           </Col>

//           <Col span={12}>
//             <Form.Item
//               label="Description"
//               name="ogdescription"
//                rules={[{ required: true, message: 'Please enter the description' }]}
//             >
//               <Input placeholder="Enter Description" />
//             </Form.Item>
//           </Col>
//         </Row>

//         <div className="grid grid-cols-2 gap-4">
//           <div style={{ display: "flex", alignItems: "center", gap: "16px" }} className="mb-6">
//             <div
//               style={{
//                 height: "101px",
//                 width: "106px",
//                 border: "1px dashed #d9d9d9",
//                 borderRadius: "4px",
//                 display: "flex",
//                 alignItems: "center",
//                 justifyContent: "center",
//                 backgroundColor: "#fafafa",
//                 overflow: "hidden",
//                 position: "relative",
//               }}
//             >
//               {ogimage ? (
//                 <>
//                   <img
//                     src={ogimage}
//                     alt="uploaded"
//                     style={{
//                       width: "100%",
//                       height: "100%",
//                       objectFit: "cover",
//                       borderRadius: "4px",
//                     }}
//                   />
//                   <Button
//                     shape="circle"
//                     icon={<DeleteOutlined />}
//                     size="small"
//                     onClick={() => setOgImage("")}
//                     style={{
//                       position: "absolute",
//                       top: "5px",
//                       right: "5px",
//                       backgroundColor: "rgba(0, 0, 0, 0.5)",
//                       color: "white",
//                       border: "none",
//                     }}
//                   />
//                 </>
//               ) : (
//                 <PictureOutlined style={{ fontSize: "32px", color: "#8c8c8c" }} />
//               )}
//             </div>

//             <div>
//                             <Upload
//                               beforeUpload={(file) => beforeUpload(file, "og")}
//                               showUploadList={false}
//                               accept="image/png, image/jpeg, image/gif"
//                             >
//                 <Button
//                   icon={<UploadOutlined />}
//                   style={{
//                     backgroundColor: "#F3EDFF",
//                     borderColor: "#722ed1",
//                     fontWeight: "bold",
//                     color: "blueviolet",
//                   }}
//                 >
//                   Upload File
//                 </Button>
//               </Upload>
//               <p style={{ marginTop: "8px", color: "black" }}>JPG, GIF, or PNG. Max size of 800K</p>
//             </div>
//           </div>

//           {/* Two inputs side-by-side */}
//           <div className="grid grid-cols-2 gap-2 ">
//             <Form.Item label="Image Width (px)" name="width">
//               <Input placeholder="Enter Width" />
//             </Form.Item>

//             <Form.Item label="Image Height (px)" name="height">
//               <Input placeholder="Enter Height" />
//             </Form.Item>
//           </div>
//         </div>

//         {/* Manage Twitter Card */}
//         <div className="h-[1.6px] bg-red-700"></div>

//         <div className="text-red-600 mb-2 font-semibold mt-4">
//           Manage X Card
//         </div>

//         <Row gutter={16}>
//           <Col span={12}>
//             <Form.Item
//               label="Card"
//               name="card"
//               initialValue="summary_large_image"
//             >
//               <Input placeholder="Card" disabled />
//             </Form.Item>
//           </Col>

//           <Col span={12}>
//             <Form.Item
//               label="Site"
//               name="Site"
//               initialValue="@SatyaHindi"
//             >
//               <Input placeholder="Site" disabled />
//             </Form.Item>
//           </Col>
//         </Row>

//         <Row gutter={16}>
//           <Col span={12}>
//             <Form.Item
//               label="Title"
//               name="title"
//                rules={[{ required: true, message: 'Please enter the title' }]}
//             >
//               <Input placeholder="Enter Title" />
//             </Form.Item>
//           </Col>

//           <Col span={12}>
//             <Form.Item
//               label="Description"
//               name="description"
//                rules={[{ required: true, message: 'Please enter the description' }]}
//             >
//               <Input placeholder="Enter Description" />
//             </Form.Item>
//           </Col>
//         </Row>

//         <div className="grid grid-cols-2 gap-4">
//           <div style={{ display: "flex", alignItems: "center", gap: "16px" }} className="mb-6">
//             <div
//               style={{
//                 height: "101px",
//                 width: "106px",
//                 border: "1px dashed #d9d9d9",
//                 borderRadius: "4px",
//                 display: "flex",
//                 alignItems: "center",
//                 justifyContent: "center",
//                 backgroundColor: "#fafafa",
//                 overflow: "hidden",
//                 position: "relative",
//               }}
//             >
//               {twitterimage ? (
//                 <>
//                   <img
//                     src={twitterimage}
//                     alt="uploaded"
//                     style={{
//                       width: "100%",
//                       height: "100%",
//                       objectFit: "cover",
//                       borderRadius: "4px",
//                     }}
//                   />
//                   <Button
//                     shape="circle"
//                     icon={<DeleteOutlined />}
//                     size="small"
//                     onClick={() => setTwitterImage("")}
//                     style={{
//                       position: "absolute",
//                       top: "5px",
//                       right: "5px",
//                       backgroundColor: "rgba(0, 0, 0, 0.5)",
//                       color: "white",
//                       border: "none",
//                     }}
//                   />
//                 </>
//               ) : (
//                 <PictureOutlined style={{ fontSize: "32px", color: "#8c8c8c" }} />
//               )}
//             </div>

//             <div>
//                             <Upload
//                               beforeUpload={(file) => beforeUpload(file, "twitter")}
//                               showUploadList={false}
//                               accept="image/png, image/jpeg, image/gif"
//                             >
//                 <Button
//                   icon={<UploadOutlined />}
//                   style={{
//                     backgroundColor: "#F3EDFF",
//                     borderColor: "#722ed1",
//                     fontWeight: "bold",
//                     color: "blueviolet",
//                   }}
//                 >
//                   Upload File
//                 </Button>
//               </Upload>
//               <p style={{ marginTop: "8px", color: "black" }}>JPG, GIF, or PNG. Max size of 800K</p>
//             </div>
//           </div>
//         </div>

//         <Form.Item className="flex justify-start">
//           <button type="submit" className="btn mt-0">
//             Save
//           </button>
//         </Form.Item>
//       </Form>
//     </div>
//   );
// };

// export default Manage;



