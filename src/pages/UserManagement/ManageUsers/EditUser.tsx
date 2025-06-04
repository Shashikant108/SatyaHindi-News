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
import { ImageWithFallback } from "../../../components/ImageWithFallback";
import ImageSelectorDrawer from "../../../components/ImageSelectorDrawer"    //  for upload new code

interface AddUserProps {
  setOpen: (open: boolean) => void;
  Editdata: any;
  fetchUsers: any;
}

const EditUser: React.FC<AddUserProps> = ({
  setOpen,
  Editdata,
  fetchUsers,
}) => {
  const [isDrawerVisible, setIsDrawerVisible] = useState(false);
  const [rolesList, setRolesList] = useState<
    { roleId: string; roleFullName: string }[]
  >([]);
  const [selectedRoleIds, setSelectedRoleIds] = useState<number[]>([]);
  //  ...for Upload image..
  const [imageSelectorOpen, setImageSelectorOpen] = useState(false);    //  for upload new code

  useEffect(() => {
    fetchDetails();
  }, [Editdata.userId]);

  // useEffect(() => {
  //   if (Editdata.userId) {
  //     fetchPermissions();
  //   }
  // }, [Editdata, selectedRoleIds]);

  useEffect(() => {
    if (Editdata.userId) {
      const timer = setTimeout(() => {
        fetchPermissions();
      }, 500);
      return () => clearTimeout(timer);
    }
  }, [Editdata, selectedRoleIds]);

  const [fileList, setFileList] = useState<any[]>([]);
  console.log(fileList);
  const [image, setImage] = useState<string>("");

  const [form] = Form.useForm();

  const fetchPermissions = async () => {
    try {
      const queryString =
        selectedRoleIds.map((id) => `roleIds[]=${id}`).join("&") +
        `&userId=${Editdata.userId}`;
      const response = await featuredFetch<{
        status: number;
        payload: { modules: Module[] }[];
      }>({
        input: `user/role/modules?${queryString}`,
        init: {
          method: "GET",
          headers: {
            source: "web-admin",
            "Content-Type": "application/json",
            Authorization: `Bearer ${localStorage.getItem("CMS_TOKEN")}`,
          },
        },
      });

      if (response && response.status === 1 && response.payload.length > 0) {
        const modulesData = response.payload.flatMap(
          (item: any) => item.modules
        );

        // Transform the data as you were doing before
        const transformedModules = modulesData.map((module: any) => ({
          moduleId: module.moduleId.toString(),
          moduleName: module.moduleName.trim(),
          aView: module.aView === 1 ? 1 : 0,
          aAdd: module.aAdd === 1 ? 1 : 0,
          aEdit: module.aEdit === 1 ? 1 : 0,
          aDelete: module.aDelete === 1 ? 1 : 0,
          priority: module.priority || 10,
        }));

        // Filter out modules without any permissions
        const modulesWithPermissions = transformedModules.filter(
          (module: any) =>
            module.aView === 1 ||
            module.aAdd === 1 ||
            module.aEdit === 1 ||
            module.aDelete === 1
        );

        // Save directly as an array to localStorage
        localStorage.setItem(
          "modulePermissions",
          JSON.stringify(modulesWithPermissions)
        );
      } else {
        localStorage.removeItem("modulePermissions");
      }
    } catch (error: any) {
      // error
      //   ?.split(",")
      //   .map((e: string) => e.trim())
      //   .forEach((err: string) => message.error(err, 2));
    }
  };

  const fetchDetails = async () => {
    // try {
    //   const response = await featuredFetch<ApiResult<any> | null>({
    //     input: `user/details-list?userId=${Editdata.userId}`,
    //     init: {
    //       method: "GET",
    //       headers: {
    //         source: "web-admin",
    //         "Content-Type": "application/json",
    //         Authorization: `Bearer ${localStorage.getItem("CMS_TOKEN")}`,
    //       },
    //     },
    //   });

    //   if (
    //     response &&
    //     response.status === 1 &&
    //     Array.isArray(response.payload) &&
    //     response.payload.length > 0
    //   ) {
    //     const data = response.payload[0];
    //     form.setFieldsValue({
    //       firstName: data.fullName?.split(" ")[0] || "",
    //       lastName: data.fullName?.split(" ")[1] || "",
    //       firstNameLng: Editdata.fullName?.split(" ")[0] || "",
    //       lastNameLng: Editdata.fullName?.split(" ")[1] || "",
    //       email: Editdata.userName || "",
    //       phone: Editdata.phone || "",
    //       roleNames: Editdata.roleNames,
    //       userImage: Editdata.userImage || "",
    //       status: Editdata.userStatus === 1,
    //       roleIds: Editdata.roleIds || [],
    //       role: Editdata.roleIds || [],
    //     });
    //     // Set the image preview
    //     setImage(Editdata.userImage || "");
    //     setFileList([
    //       {
    //         uid: "-1",
    //         name: "Uploaded Image",
    //         status: "done",
    //         url: Editdata.userImage,
    //         crossOrigin: "anonymous",
    //       },
    //     ]);
    //     setSelectedRoleIds(
    //       Array.isArray(Editdata.roleIds)
    //         ? Editdata.roleIds
    //         : Editdata.roleIds
    //         ? [Editdata.roleIds]
    //         : []
    //     );
    //   } else {
    //     message.error(response.message);
    //   }
    // } catch (error: any) {
    //   error
    //     ?.split(",")
    //     .map((e: string) => e.trim())
    //     .forEach((err: string) => message.error(err, 2));
    // }
    try {
      const response = await featuredFetch<ApiResult<any> | null>({
        input: `user/details-list?userId=${Editdata.userId}`,
        init: {
          method: "GET",
          headers: {
            source: "web-admin",
            "Content-Type": "application/json",
            Authorization: `Bearer ${localStorage.getItem("CMS_TOKEN")}`,
          },
        },
      });

      if (
        response &&
        response.status === 1 &&
        Array.isArray(response.payload) &&
        response.payload.length > 0
      ) {
        const data = response.payload[0];

        // Extract roleIds and roleNames from the roles array
        const roleIds = data.roles?.map((role: any) => role.roleId) || [];
        const roleNames = data.roles?.map((role: any) => role.roleName) || [];

        form.setFieldsValue({
          firstName: data.firstName || "",
          lastName: data.lastName || "",
          firstNameLng: data.firstNameLng || "",
          lastNameLng: data.lastNameLng || "",
          email: data.userName || "",
          phone: data.phone || "",
          roleNames: roleNames,
          userImage: data.userImage || "",
          status: data.userStatus === 1,
          roleIds: roleIds,
          role: roleIds,
        });

        // Set the image preview
        setImage(data.userImage || "");
        setFileList(
          data.userImage
            ? [
              {
                uid: "-1",
                name: "Uploaded Image",
                status: "done",
                url: data.userImage,
                crossOrigin: "anonymous",
              },
            ]
            : []
        );
        setSelectedRoleIds(roleIds);
      } else {
        message.error(response?.message || "Failed to fetch user details");
      }
    } catch (error: any) {
      message.error("Error fetching user details:", error);
      message.error("An error occurred while fetching user details");
    }
  };

  useEffect(() => {
    const fetchRoles = async () => {
      try {
        const response = await featuredFetch<ApiResult<any> | null>({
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
          message.error("Failed to fetch roles or invalid status");
        }
      } catch (error: any) {
        error
          ?.split(",")
          .map((e: string) => e.trim())
          .forEach((err: string) => message.error(err, 2));
      }
    };
    fetchRoles();
  }, []);

  const defaultImage = "/images/fallback-user.png";
  const onFinish = async (values: any) => {
    const storedPermissions = localStorage.getItem("modulePermissions");
    const modulePermissions = storedPermissions
      ? JSON.parse(storedPermissions)
      : [];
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
      const response: any = await featuredFetch<ApiResult<any>>({
        input: `user/update/${Editdata.userId}`,
        init: {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${localStorage.getItem("CMS_TOKEN")}`,
          },
          body: JSON.stringify(requestData),
        },
      });

      if (response && response.status === 1) {
        message.success("User update successfully!");
        // form.resetFields();
        localStorage.removeItem("modulePermissions");
        fetchUsers();
        setOpen(false);
      } else {
        message.error(response?.message || "Failed to update user");
      }
    } catch (error: any) {
      error
        ?.split(",")
        .map((e: string) => e.trim())
        .forEach((err: string) => message.error(err, 3));
    }
  };

  const showDrawer = () => {
    setIsDrawerVisible(true);
  };

  const closeDrawer = () => {
    setIsDrawerVisible(false);
  };

  //  functions added                                       //  for upload new code
  const handleImageSelect = (imageUrl: string) => {
    setImage(imageUrl);
    form.setFieldsValue({ userImage: imageUrl });
    message.success("Image selected successfully!");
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
  //      formData.append("fileType", "1");

  //     const response = await featuredFetch<ApiResult<any>>({
  //       input: `media/upload/image`,
  //       init: {
  //         method: "POST",
  //         headers: {
  //           Authorization: `Bearer ${token}`, // ✅ Content-Type header HATA diya
  //           source: "web-admin",
  //         },
  //         body: formData, // ✅ FormData pass kiya
  //       },
  //     });
  //     // if (response.status === 1 && response.payload?.length > 0) {
  //     //   const uploadedImageUrl = response.payload[0].url; // Extract correct image URL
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
  //   } catch (error: any) {
  //     error
  //       ?.split(",")
  //       .map((e: string) => e.trim())
  //       .forEach((err: string) => message.error(err));
  //   }
  // };


  return (
    <>
      <Form
        onFinish={onFinish}
        layout="vertical"
        form={form}
        name="addArtistForm"
      >
        <Row gutter={16}>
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
                  {/* <img
                  src={image}
                  alt="uploaded"
                  style={{
                    width: "100%",
                    height: "100%",
                    objectFit: "cover",
                    borderRadius: "4px",
                  }}
                  // crossOrigin=""
                /> */}
                  <ImageWithFallback src={image} alt={'user'} className="w-full object-cover rounded-sm" />
                  {/* Delete button with inline function */}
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

            {/* Upload Button */}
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
              {/* <Upload
              customRequest={handleUpload}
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
              label={
                <span className="text-sm font-medium text-gray-600">
                  <span className="text-red-500 ">*</span>Name (Hindi){" "}
                </span>
              }
              className="font-semibold"
            // rules={[{ required: true, message: 'Please input your name!' }]}
            >
              <div className="flex gap-2">
                <Form.Item name="firstNameLng" noStyle>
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
                  <span className="text-red-500 ">*</span>English (Hindi){" "}
                </span>
              }
              className="font-semibold text-grey-500"
              rules={[{ required: true, message: "Please input your name!" }]}
            >
              <div className="flex gap-2">
                <Form.Item name="firstName" noStyle>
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
              rules={[{ required: true, message: "Please input your email!" }]}
            >
              <Input
                placeholder="Email"
                className="hover:border-red-600 font-normal"
              />
            </Form.Item>
          </Col>
          <Col span={12}>
            {/* <Form.Item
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
              onChange={(e) => {
                const onlyNums = e.target.value.replace(/\D/g, ""); // Removes non-numeric characters
                e.target.value = onlyNums;
              }}
            />
          </Form.Item> */}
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
            //  rules={[{ required: true, message: "Please input User password!" }]}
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
                //  { required: true, message: "Please confirm your password!" },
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
                    String(option.children)
                      .toLowerCase()
                      .includes(input.toLowerCase()) ||
                    String(option.value)
                      .toLowerCase()
                      .includes(input.toLowerCase())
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
            <Tooltip
              title={
                selectedRoleIds.length === 0
                  ? "Please select at least one role"
                  : ""
              }
            >
              <button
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
                  cursor:
                    selectedRoleIds.length === 0 ? "not-allowed" : "pointer",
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
            Userid={Editdata.userId}
          />
        </Drawer>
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

export default EditUser;
