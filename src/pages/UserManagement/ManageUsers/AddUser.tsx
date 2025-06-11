import React, { useState, useEffect } from "react";
import {
  Form,
  Input,
  Switch,
  Row,
  Col,
  Select,
  Drawer,
  message,
  Button,
  Tooltip,
} from "antd";
import {
  DeleteOutlined,
  KeyOutlined,
  PictureOutlined,
  UploadOutlined,
} from "@ant-design/icons";
import Module from "./Module";
import featuredFetch from "../../../utils/featured-fetch";
import { ApiResult } from "../../../utils/api-common";
import ImageSelectorDrawer from "../../../components/ImageSelectorDrawer"

interface Role {
  roleId: string;
  roleFullName: string;
}

interface AddUserProps {
  setOpen: (open: boolean) => void;
  fetchUsers: any;
  open: boolean;
}

interface FormValues {
  firstName: string;
  lastName: string;
  firstNameLng: string;
  lastNameLng: string;
  email: string;
  phone: string;
  password: string;
  status: boolean;
  role: string[];
  userImage: string;
  repeatPassword: string;
}

const AddUser: React.FC<AddUserProps> = ({ setOpen, fetchUsers, open }) => {
  const [isDrawerVisible, setIsDrawerVisible] = useState(false);
  const [rolesList, setRolesList] = useState<
    { roleId: string; roleFullName: string }[]
  >([]);
  const [selectedRoleIds, setSelectedRoleIds] = useState<number[]>([]);
  const storedData = localStorage.getItem("modulePermissions");
  const modulePermissions = storedData ? JSON.parse(storedData) : [];
  const [fileList, setFileList] = useState<any[]>([]);
  console.log(fileList)
  const [image, setImage] = useState<string>("");
  const [imageSelectorOpen, setImageSelectorOpen] = useState(false);

  const [form] = Form.useForm();

  useEffect(() => {
    if (open) {
      form.resetFields();
      setImage("");
      setFileList([]);
    }
  }, [open, form]);

  useEffect(() => {
    const fetchRoles = async () => {
      try {
        const response = await featuredFetch<ApiResult<{
          data: Role[];
        }> | null>({
          input: "role/list",
          init: {
            method: "GET",
            headers: {
              source: "web-admin",
              "Content-Type": "application/json",
              Authorization: `Bearer ${localStorage.getItem("CMS_TOKEN")}`,
            },
          },
        });

        if (response && response.status === 1) {
          const ListRole = response.payload.data.map((role: any) => ({
            roleId: role.roleId,
            roleFullName: role.roleFullName,
          }));
          setRolesList(ListRole);
        } else {
          message.error(response.message);
        }
      }
    catch (error: any) {
      error
        ?.split(",")
        .map((e: string) => e.trim())
        .forEach((err: string) => message.error(err, 2));
    }
    };

    fetchRoles();
  }, []);
  const defaultImage ='/images/fallback-user.png'

  const onFinish = async (values: FormValues) => {
    const {
      firstName,
      lastName,
      firstNameLng,
      lastNameLng,
      email,
      phone,
      password,
      status,
      role,
      userImage,
    } = values;

    const requestData = {
      userName: email,
      password: password,
      firstName: firstName,
      lastName: lastName || null,
      firstNameLng: firstNameLng,
      lastNameLng: lastNameLng || null,
      phone: phone,
      userStatus: status ? 1 : 0,
      userImage: image ? image : userImage || defaultImage,
      roleIds: role,
      module: modulePermissions.map((module: any) => ({
        moduleId: parseInt(module.moduleId, 10),
        aAdd: module.aAdd ? 1 : 0,
        aEdit: module.aEdit ? 1 : 0,
        aDelete: module.aDelete ? 1 : 0,
        aView: module.aView ? 1 : 0,

        priority: module.priority || 10,
      })),
    };

    try {
      const response = await featuredFetch<ApiResult<any>>({
        input: "user/add",
        init: {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${localStorage.getItem("CMS_TOKEN")}`,
          },
          body: JSON.stringify(requestData),
        },
      });
      if (response.status === 1) {
        message.success("User added successfully!");
        form.resetFields();
        localStorage.removeItem("modulePermissions");
        form.setFieldsValue({
          firstName: "",
          lastName: "",
          firstNameLng: "",
          lastNameLng: "",
          email: "",
          phone: "",
          password: "",
          repeatPassword: "",
          status: false,
          role: [],
          userImage: "",
        });
        setImage("");
        setFileList([]);

        setOpen(false);
        fetchUsers();
      } else {
        message.error(response?.message || "Failed to add user");
      }
    } 
    catch (error: any) {
      error
        ?.split(",")
        .map((e: string) => e.trim())
        .forEach((err: string) => message.error(err,2));
    }
  };

  const showDrawer = () => {
    if (!selectedRoleIds || selectedRoleIds.length === 0) {
      setSelectedRoleIds([]); 
    }
    setIsDrawerVisible(true);

  };

  const closeDrawer = () => {
    setIsDrawerVisible(false);
  };

    // const handleUpload = async (info: any) => {
    //   // const { file } = info;
    //   // const formData = new FormData();
    //   // formData.append("imageFile", file);

    //   try {
    //     const token = localStorage.getItem("CMS_TOKEN");
    //     const { file } = info;
    //     const formData = new FormData();
    //     formData.append("file", file);
    //     formData.append("imageType", "profile");
    //      formData.append("fileType", "1");

    //     const response = await featuredFetch<ApiResult<any>>({
    //         input: `media/upload/image`, 
    //         init: {
    //             method: "POST",
    //             headers: {
    //                 Authorization: `Bearer ${token}`, 
    //                 source: "web-admin",
    //             },
    //             body: formData, 
    //         },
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
    //       form.setFieldsValue({ userImage: uploadedImageUrl });

    //       message.success("Image uploaded successfully.");
    //     } else {
    //       message.error(response.message || "Failed to upload image.");
    //     }
    //   } 
    //   catch (error: any) {
    //     error
    //       ?.split(",")
    //       .map((e: string) => e.trim())
    //       .forEach((err: string) => message.error(err,3));
    //   }
    // };
    

<<<<<<< HEAD
// ? ?? functions added
=======
// ✅ नए functions added
>>>>>>> 54f82ea13cb3a8082e33e3c54a4ae8da7c28ef99
const handleImageSelect = (imageUrl: string) => {
  setImage(imageUrl);
  form.setFieldsValue({ userImage: imageUrl });
  // message.success("Image selected successfully!");
};

const openImageSelector = () => {
  setImageSelectorOpen(true);
};

const closeImageSelector = () => {
  setImageSelectorOpen(false);
};


  return (
      <>
    <Form onFinish={onFinish} form={form} layout="vertical">
      <Row gutter={16}>
        <Col span={24}></Col>
        <div style={{ display: "flex", alignItems: "center", gap: "16px" }}>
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
                  // crossOrigin=""
                  // crossOrigin= "anonymous"
                />
                {/* Delete button with inline function */}
                <Button
                  shape="circle"
                  icon={<DeleteOutlined />}
                  size="small"
                  // onClick={() => setImage("")} 
                  onClick={() => {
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

          {/* Upload Button */}
          <div>
            {/* <Upload
              // customRequest={handleUpload}
              onClick={openImageSelector}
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
            </Upload> */}
            <Button
  icon={<UploadOutlined />}
  onClick={openImageSelector} 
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
      </Row>

      <Row gutter={16} className="mt-3">
        <Col span={12}>
          <Form.Item
            // label="Name (Hindi)"
            className="font-semibold"
            // rules={[{ required: true, message: "Please input User name!" }]}
            label={
              <span className="text-sm font-medium text-gray-600">
                <span className="text-red-500 ">*</span>Name (Hindi){" "}
              </span>
            }
          >
            <div className="flex gap-2">
              <Form.Item
                name="firstNameLng"
                rules={[{ required: true, message: "Please input User name!" }]}
                noStyle
              >
                <Input
                  placeholder="First name"
                  className="flex-1 hover:border-red-600 font-normal"
                />
              </Form.Item>
              <Form.Item name="lastNameLng" noStyle>
                <Input
                  placeholder="Last name"
                  className="flex-1 hover:border-red-600 font-normal"
                />
              </Form.Item>
            </div>
          </Form.Item>
        </Col>

        <Col span={12}>
          <Form.Item
            // label="Name (English)"
            label={
              <span className="text-sm font-medium text-gray-600">
                <span className="text-red-500 ">*</span>Name (English){" "}
              </span>
            }
            className="font-semibold text-grey-500"
            rules={[{ required: true, message: "Please input User name!" }]}
          >
            <div className="flex gap-2">
              <Form.Item
                name="firstName"
                rules={[{ required: true, message: "Please input User name!" }]}
                noStyle
              >
                <Input
                  placeholder="First name"
                  className="flex-1 hover:border-red-600 font-normal"
                />
              </Form.Item>
              <Form.Item name="lastName" noStyle>
                <Input
                  placeholder="Last name"
                  className="flex-1 hover:border-red-600 font-normal"
                />
              </Form.Item>
            </div>
          </Form.Item>
        </Col>
      </Row>

      <Row gutter={16}>
        <Col span={12}>
          <Form.Item
            name="email"
            label="Email"
            className="font-semibold text-grey-500"
            rules={[{ required: true, message: "Please input User email!" }]}
          >
            <Input
              placeholder="Email"
              className="hover:border-red-600 font-normal"
            />
          </Form.Item>
        </Col>
        <Col span={12}>
          <Form.Item
            name="phone"
            label="Phone"
            className="font-semibold"
            rules={[
              { required: true, message: "Please input User Phone" },
              {
                pattern: /^[0-9]{10}$/,
                message: "Phone must be exactly 10 digits",
              },
            ]}
          >
            <Input
              placeholder="Phone"
              className="hover:border-red-600 text-grey-500 font-normal"
              maxLength={10} // Prevents more than 10 digits
              onKeyPress={(e) => {
                // Only allow number keys (0-9)
                const charCode = e.which ? e.which : e.keyCode;
                if (charCode < 48 || charCode > 57) {
                  e.preventDefault();
                }
              }}
              onChange={(e) => {
                // Remove any non-numeric characters that might have been pasted
                const value = e.target.value.replace(/\D/g, "");
                form.setFieldsValue({ phone: value });
              }}
            />
          </Form.Item>
        </Col>
      </Row>

      <Row gutter={16}>
        <Col span={12}>
          <Form.Item
            name="password"
            label="Password"
            className="font-semibold text-grey-500"
            rules={[{ required: true, message: "Please input User password!" }]}
          >
            <Input.Password
              placeholder="Password"
              className="hover:border-red-600 font-normal"
            />
          </Form.Item>
        </Col>

        <Col span={12}>
          <Form.Item
            name="repeatPassword"
            label="Confirm Password"
            className="font-semibold text-grey-500"
            dependencies={["password"]}
            rules={[
              { required: true, message: "Please confirm your password!" },
              ({ getFieldValue }) => ({
                validator(_, value) {
                  if (!value || getFieldValue("password") === value) {
                    return Promise.resolve();
                  }
                  return Promise.reject(new Error("Passwords do not match!"));
                },
              }),
            ]}
          >
            <Input.Password
              placeholder="Confirm Password"
              className="hover:border-red-600 font-normal"
            />
          </Form.Item>
        </Col>
      </Row>

      <Row gutter={16}>
        {/* <Col span={12}>
          <Form.Item
            name="role"
            label="Role"
            className="font-semibold text-grey-500"
            rules={[
              { required: true, message: "Please select at least one role!" },
            ]}
          >
            <Select
              placeholder="Select Roles"
              mode="multiple"
              allowClear
              onChange={(value) => setSelectedRoleIds(value)}
            >
              {rolesList.map((role) => (
                <Select.Option key={role.roleId} value={role.roleId}>
                  {role.roleFullName}
                </Select.Option>
              ))}
            </Select>
          </Form.Item>
        </Col> */}

        <Col span={12}>
          <Form.Item
            name="role"
            label="Role"
            className="font-semibold text-grey-500"
            rules={[
              { required: true, message: "Please select at least one role!" },
            ]}
          >
            <Select
              placeholder="Select Roles"
              mode="multiple"
              allowClear
              showSearch
              optionFilterProp="children"
              filterOption={(input, option) => {
                if (!option || !option.children) return false;
                return (
                  String(option.children).toLowerCase().includes(input.toLowerCase()) ||
                  String(option.value).toLowerCase().includes(input.toLowerCase())
                );
              }}
              onChange={(value: number[]) => setSelectedRoleIds(value)}
            >
              {rolesList.map((role) => (
                <Select.Option key={role.roleId} value={role.roleId}>
                  {role.roleFullName}
                </Select.Option>
              ))}
            </Select>
          </Form.Item>
        </Col>

        <Col span={12}>
          {/* <button
            onClick={showDrawer}
            type="button"
            // style={{
            //   marginTop: "30px",
            //   color: "blueviolet",
            //   backgroundColor: "#F3EDFF",
            // }}
            style={{
              marginTop: "30px",
              color: "blueviolet",
              backgroundColor: "#F3EDFF",
              cursor: selectedRoleIds.length === 0 ? 'not-allowed' : 'pointer',
              opacity: selectedRoleIds.length === 0 ? 0.5 : 1,
            }}
            className="text-slate-500 px-2 rounded-md py-2 font-semibold"
            disabled={selectedRoleIds.length === 0}
          >
            <KeyOutlined /> Permission
          </button> */}
          <Tooltip
  title={selectedRoleIds.length === 0 ? "Please select at least one role" : ""}
>
  <button
    onClick={showDrawer}
    type="button"
    style={{
      marginTop: "30px",
      color: "blueviolet",
      backgroundColor: "#F3EDFF",
      cursor: selectedRoleIds.length === 0 ? 'not-allowed' : 'pointer',
      opacity: selectedRoleIds.length === 0 ? 0.5 : 1,
    }}
    className="text-slate-500 px-2 rounded-md py-2 font-semibold"
    disabled={selectedRoleIds.length === 0}
  >
    <KeyOutlined /> Permission
  </button>
</Tooltip>
        </Col>
      </Row>

      <Row gutter={16}>
        <Col span={12}>
          <Form.Item
            name="status"
            label="Status"
            className="font-semibold text-grey-500"
            valuePropName="checked"
          >
            <Switch />
          </Form.Item>
        </Col>
      </Row>

      <div className="flex justify-start gap-2 mt-4">
        <button className="hover:bg-red-600 text-white px-4 py-2 btn rounded-md">
          Save
        </button>
      </div>

      <Drawer
        maskClosable={false}
        width={800}
        onClose={closeDrawer}
        visible={isDrawerVisible}
      >
        <Module
          roleIds={selectedRoleIds}
          setIsOpen={setIsDrawerVisible}
          Userid={0}
          // open={open}
        />
      </Drawer>
    </Form>
         {/* Image Selector Drawer */}
      <ImageSelectorDrawer
        open={imageSelectorOpen}
        onClose={closeImageSelector}
        onImageSelect={handleImageSelect}
        imageType="profile"
      />
    </>
  );
};

export default AddUser;
