import React, { useState, useEffect } from "react";
import {
  Form,
  Input,
  Switch,
  Upload,
  Row,
  Col,
  Select,
  Drawer,
  message,
  Button,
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
  
  
  useEffect(() => {
    if (Editdata.userId && selectedRoleIds.length > 0) {
      fetchPermissions();
    }
  }, [selectedRoleIds, Editdata.userId]);

  const storedData = localStorage.getItem("modulePermissions");
  const modulePermissions = storedData ? JSON.parse(storedData) : [];
  console.log("shashi",modulePermissions)
  const [fileList, setFileList] = useState<any[]>([]);
  console.log(fileList);
  const [image, setImage] = useState<string>("");

  const [form] = Form.useForm();

  const fetchPermissions = async () => {
    try {
      // Check if we have any selected roles
      if (!selectedRoleIds || selectedRoleIds.length === 0) {
        localStorage.removeItem("modulePermissions");
        return;
      }
  
      const queryString = selectedRoleIds.map((id) => `roleIds[]=${id}`).join("&") + `&userId=${Editdata.userId}`;
      console.log("queryString", queryString);
      
      const response = await featuredFetch<{ status: number; payload: { modules: Module[] }[] }>({
        input: `user/role/modules?${queryString}`,
        init: {
          method: 'GET',
          headers: {
            source: 'web-admin',
            'Content-Type': 'application/json',
            Authorization: `Bearer ${localStorage.getItem('CMS_TOKEN')}`,
          },
        },
      });
  
      if (response && response.status === 1 && response.payload.length > 0) {
        const modulesData = response.payload.flatMap((item:any) => item.modules);
        
        // Transform the data as you were doing before
        const transformedModules = modulesData.map((module:any) => ({
          moduleId: module.moduleId.toString(),
          moduleName: module.moduleName.trim(),
          aView: module.aView === 1 ? 1 : 0,
          aAdd: module.aAdd === 1 ? 1 : 0,
          aEdit: module.aEdit === 1 ? 1 : 0,
          aDelete: module.aDelete === 1 ? 1 : 0,
          priority: module.priority || 10,
        }));
        
        // Filter out modules without any permissions
        const modulesWithPermissions = transformedModules.filter((module:any) => 
          module.aView === 1 || module.aAdd === 1 || module.aEdit === 1 || module.aDelete === 1
        );
        
        console.log("Saving modules with permissions:", modulesWithPermissions);
        
        // Save directly as an array to localStorage
        localStorage.setItem("modulePermissions", JSON.stringify(modulesWithPermissions));
      } else {
        localStorage.removeItem("modulePermissions");
      }
    } catch (error) {
      console.error('Error fetching permissions:', error);
    }
  };
  
  // Make sure to call this when roles change


  useEffect(() => {
    fetchDetails();
  }, [Editdata.userId]);

  const fetchDetails = async () => {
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

      console.log("respon12", response);

      if (
        response &&
        response.status === 1 &&
        Array.isArray(response.payload) &&
        response.payload.length > 0
      ) {
        const data = response.payload[0];
        form.setFieldsValue({
          firstName: data.fullName?.split(" ")[0] || "",
          lastName: data.fullName?.split(" ")[1] || "",
          firstNameLng: Editdata.fullName?.split(" ")[0] || "",
          lastNameLng: Editdata.fullName?.split(" ")[1] || "",
          email: Editdata.userName || "",
          phone: Editdata.phone || "",
          roleNames: Editdata.roleNames,
          userImage: Editdata.userImage || "",
          status: Editdata.userStatus === 1,
          roleIds: Editdata.roleIds || [],
          role: Editdata.roleIds || [],
        });

        // Set the image preview
        setImage(Editdata.userImage || "");
        setFileList([
          {
            uid: "-1",
            name: "Uploaded Image",
            status: "done",
            url: Editdata.userImage,
            crossOrigin: "anonymous",
          },
        ]);

        // if (Editdata.role) {
        //   setSelectedRoleIds([Editdata.role]);
        // }
        setSelectedRoleIds(
          Array.isArray(Editdata.roleIds)
            ? Editdata.roleIds
            : Editdata.roleIds
            ? [Editdata.roleIds]
            : []
        );
      } else {
        console.error("Failed to fetch Roles details or invalid status");
      }
    } catch (error) {
      console.error("Error fetching Roles details:", error);
    }
  };

  // Set initial data in the form based on Editdata
  // useEffect(() => {
  //   if (Editdata) {
  //     console.log('Editdata', Editdata);
  //     form.setFieldsValue({
  //       firstName: Editdata.name?.split(' ')[0] || '',
  //       lastName: Editdata.name?.split(' ')[1] || '',
  //       firstNameLng: Editdata.fullName?.split(' ')[0] || '',
  //       lastNameLng: Editdata.fullName?.split(' ')[1] || '',
  //       email: Editdata.userName || '',
  //       phone: Editdata.phone || '',
  //       roleNames: Editdata.roleNames,
  //       userImage: Editdata.userImage || '',
  //       status: Editdata.userStatus === 1,
  //       roleIds: Editdata.roleIds || [],
  //       role: Editdata.roleIds || []
  //     });

  //     // Set the image preview
  //     setImage(Editdata.userImage || '');
  //     setFileList([{ uid: '-1', name: 'Uploaded Image', status: 'done', url: Editdata.userImage, crossOrigin: 'anonymous', }]);

  //     // if (Editdata.role) {
  //     //   setSelectedRoleIds([Editdata.role]);
  //     // }
  //     setSelectedRoleIds(
  //       Array.isArray(Editdata.roleIds) ? Editdata.roleIds : Editdata.roleIds ? [Editdata.roleIds] : []
  //     );

  //   }
  // }, [Editdata, form]);

  // useEffect(()=>{
  //   fetchPermissions()
  // },[selectedRoleIds])

  // const fetchPermissions = async () => {
  //   try {
  //     // setLoading(true);
  //     // if (!Array.isArray(roleIdsInput) || roleIdsInput.length === 0) {
  //     //   setLoading(false);
  //     //   return;
  //     // }

  //     const queryString = selectedRoleIds.map((id) => `roleIds[]=${id}`).join("&") + `&userId=${Editdata.userId}`;
  //     // const queryString = roleIdsInput.map((id) => `roleIds[]=${id}`).join("&") + `&userId=${Editdata.userId}`;
  //     console.log("queryString",queryString)
  //     const response = await featuredFetch<{ status: number; payload: { modules: Module[] }[] }>({
  //       input: `user/role/modules?${queryString}`,
  //       init: {
  //         method: 'GET',
  //         headers: {
  //           source: 'web-admin',
  //           'Content-Type': 'application/json',
  //           Authorization: `Bearer ${localStorage.getItem('CMS_TOKEN')}`,
  //         },
  //       },
  //     });

  //     if (response && response.status === 1 && response.payload.length > 0) {
  //       const modulesData = response.payload.flatMap((item) => item.modules);
  //       const transformedModules = modulesData.map((module) => ({
  //         key: module.moduleId.toString(),
  //         name: module.moduleName.trim(),
  //         permissions: {
  //           View: module.aView ?? 0,
  //           Add: module.aAdd,
  //           Edit: module.aEdit,
  //           Delete: module.aDelete,
  //         },
  //         priority: module.priority || 10,
  //       }));

  //       const preSelectedPermissions: any = {};
  //       transformedModules.forEach((module) => {
  //         const hasPermission = Object.values(module.permissions).some((value) => value === 1);
  //         if (hasPermission) {
  //           preSelectedPermissions[module.key] = module.permissions;
  //         }
  //       });
  //        console.log("preSelectedPermissions",preSelectedPermissions)
  //       // setSelectedPermissions(preSelectedPermissions);
  //       localStorage.setItem("modulePermissions", JSON.stringify(preSelectedPermissions));
  //     }
  //   } catch (error) {
  //     console.error('Error fetching permissions:', error);
  //   }
  // };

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
          console.error("Failed to fetch roles or invalid status");
        }
      } catch (error) {
        console.error("Error fetching roles:", error);
      }
    };

    fetchRoles();
  }, []);
  const defaultImage =
    "https://upload.wikimedia.org/wikipedia/commons/9/99/Sample_User_Icon.png";

  const onFinish = async (values: any) => {
    console.log("values", values);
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
        .forEach((err: string) => message.error(err));
      console.log(error);
      console.error("Error:", error);
    }
  };

  const showDrawer = () => {
    setIsDrawerVisible(true);
  };

  const closeDrawer = () => {
    setIsDrawerVisible(false);
  };

  const handleUpload = async (info: any) => {
    const { file } = info;
    const formData = new FormData();
    formData.append("imageFile", file);

    try {
      const token = localStorage.getItem("CMS_TOKEN");
      if (!token) {
        message.error("User not authenticated. Please log in.");
        return;
      }

      const response: any = await featuredFetch({
        input: "upload/media/local",
        init: {
          method: "POST",
          headers: {
            Authorization: `Bearer ${localStorage.getItem("CMS_TOKEN")}`,
            // source: 'web-admin',
          },
          body: formData,
        },
      });
      if (response.status === 1 && response.payload?.length > 0) {
        const uploadedImageUrl = response.payload[0].url; // Extract correct image URL

        setImage(uploadedImageUrl);
        setFileList([
          {
            uid: "-1",
            name: file.name,
            status: "done",
            url: uploadedImageUrl,
            crossOrigin: "anonymous",
          },
        ]);
        form.setFieldsValue({ userImage: uploadedImageUrl });

        message.success("Image uploaded successfully.");
      } else {
        message.error(response.message || "Failed to upload image.");
      }
    } catch (error) {
      console.error("Upload error:", error);
      message.error("Failed to upload the image.");
    }
  };

  return (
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
                <img
                  src={image}
                  alt="uploaded"
                  style={{
                    width: "100%",
                    height: "100%",
                    objectFit: "cover",
                    borderRadius: "4px",
                  }}
                  crossOrigin=""
                />
                {/* Delete button with inline function */}
                <Button
                  shape="circle"
                  icon={<DeleteOutlined />}
                  size="small"
                  onClick={() => setImage("")}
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
            <Upload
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
            </Upload>
            <p style={{ marginTop: "8px", color: "black" }}>
              JPG, GIF, or PNG. Max size of 800K
            </p>
          </div>
        </div>

        {/* <Col span={24}>
          <Upload
            name="file"
            customRequest={({ file }) => handleUpload({ file })}
            fileList={fileList}
            onRemove={() => {
              setImage('');
              setFileList([]);
              form.setFieldsValue({ userImage: '' });
            }}
            showUploadList={{ showPreviewIcon: false }}
            listType="picture-card"
          >
            {image ? null : (
              <div>
                <PictureOutlined style={{ fontSize: '32px', color: '#8c8c8c' }} />
                <div>Upload</div>
              </div>
            )}
          </Upload>
          <Form.Item name="userImage" hidden>
            <Input />
          </Form.Item>
        </Col> */}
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
              onChange={(e) => {
                const onlyNums = e.target.value.replace(/\D/g, ""); // Removes non-numeric characters
                e.target.value = onlyNums;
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
              onChange={(value) => setSelectedRoleIds(value)}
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
          <button
            onClick={showDrawer}
            type="button"
            style={{
              marginTop: "30px",
              color: "blueviolet",
              backgroundColor: "#F3EDFF",
            }}
            className="text-slate-500 px-2 rounded-md py-2 font-semibold"
          >
            <KeyOutlined /> Permission
          </button>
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

      <div className="flex justify-end gap-2 mt-4">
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
  );
};

export default EditUser;

// import React, { useState } from 'react';
// import { Form, Input, Switch, Upload, Row, Col, Select, Drawer } from 'antd';
// import { KeyOutlined, PictureOutlined, UploadOutlined } from '@ant-design/icons';
// import Module from './Module';

// const EditUser: React.FC = () => {
//   const [isDrawerVisible, setIsDrawerVisible] = useState(false);
//   const onFinish = (values: any) => {
//     console.log('Form Values:', values);
//   };
//   const showDrawer = () => {
//     setIsDrawerVisible(true);
//   };

//   const closeDrawer = () => {
//     setIsDrawerVisible(false);
//   };
//   return (

//     <Form onFinish={onFinish} layout="vertical">

//       <Row gutter={16}>
//         <Col span={24}>
//           <div style={{ display: "flex", alignItems: "center", gap: "16px" }}>
//             <Upload.Dragger
//               name="file"
//               maxCount={1}
//               // beforeUpload={beforeUpload}
//               style={{
//                 height: '101px',
//                 width: '106px',
//                 border: "1px dashed #d9d9d9",
//                 borderRadius: "4px",
//                 display: "flex",
//                 alignItems: "center",
//                 justifyContent: "center",
//                 backgroundColor: "#fafafa",
//               }}
//             >
//               <PictureOutlined style={{ fontSize: "32px", color: "#8c8c8c", height: "67px" }} />
//             </Upload.Dragger>

//             <div>
//               <button
//                 // type="primary"
//                 // icon={<UploadOutlined />}
//                 style={{
//                   backgroundColor: "#F3EDFF",
//                   borderColor: "#722ed1",
//                   fontWeight: "bold",
//                   color: "blueviolet"
//                 }}
//                 className="bg-#F3EDFF px-4 py-2 rounded-md text-slate-500"
//               >
//                 <UploadOutlined /> Upload File
//               </button>
//               <p style={{ marginTop: "8px", color: "black" }}>
//                 JPG, GIF or PNG. Max size of 800K
//               </p>
//             </div>
//           </div>
//         </Col>

//       </Row>

//       <Row gutter={16} className="mt-3">
//         <Col span={12}>
//           <Form.Item
//             name="name"
//             label="Name (Hindi)"
//             className='font-semibold text-grey-500 '
//             rules={[{ required: true, message: 'Please input your name!' }]}
//           >
//             <div className="flex gap-2">
//               <Input placeholder="First name" className="flex-1 font-normal " />
//               <Input placeholder="Last name" className="flex-1 font-normal" />
//             </div>
//           </Form.Item>
//         </Col>

//         <Col span={12}>
//           <Form.Item
//             name="nameEnglish"
//             label="Name (English)"
//             className='font-semibold text-grey-500'
//             rules={[{ required: true, message: 'Please input your name!' }]}
//           >
//             <div className="flex gap-2">
//               <Input placeholder="First name" className="flex-1 font-normal" />
//               <Input placeholder="Last name" className="flex-1 font-normal" />
//             </div>
//           </Form.Item>
//         </Col>
//       </Row>

//       <Row gutter={16}>
//         <Col span={12}>
//           <Form.Item
//             name="email"
//             label="Email"
//             className='font-semibold text-grey-500'
//             rules={[{ required: true, message: 'Please input your email!' }]}
//           >
//             <Input placeholder="Email" className=" font-normal" />
//           </Form.Item>
//         </Col>
//         <Col span={12}>
//           <Form.Item name="phone" label="Phone" className='font-semibold text-grey-500'>
//             <Input placeholder="Phone" className="font-normal " />
//           </Form.Item>
//         </Col>
//       </Row>

//       <Row gutter={16}>
//         <Col span={12}>
//           <Form.Item
//             name="password"
//             label="Password"
//             className='font-semibold text-grey-500'
//             rules={[{ required: true, message: 'Please input your password!' }]}
//           >
//             <Input.Password placeholder="Password" className="font-normal" />
//           </Form.Item>
//         </Col>
//         <Col span={12}>
//           <Form.Item
//             name="repeatPassword"
//             label="Confirm Password"
//             className='font-semibold text-grey-500'
//             rules={[{ required: true, message: 'Please confirm your password!' }]}
//           >
//             <Input.Password placeholder="Confirm Password" className="font-normal" />
//           </Form.Item>
//         </Col>
//       </Row>

//       <Row gutter={16}>

//         <Col span={12}>
//           <Form.Item
//             name="role"
//             label="Role"
//             className='font-semibold text-grey-500'
//             rules={[{ required: true, message: 'Please select at least one role!' }]}
//           >
//             <Select
//               className=" "
//               mode="multiple"
//               placeholder="Select Roles"
//               allowClear
//             >
//               <Select.Option value="admin">Admin</Select.Option>
//               <Select.Option value="editor">Editor</Select.Option>
//               <Select.Option value="viewer">Viewer</Select.Option>
//             </Select>
//           </Form.Item>
//         </Col>

//         <Col span={12}>
//           <button onClick={showDrawer} style={{ marginTop: '30px', color: "blueviolet", backgroundColor: "#F3EDFF", }} className='text-slate-500 px-2 rounded-md py-2 font-semibold'>
//             <KeyOutlined />  Permission
//           </button>
//         </Col>
//       </Row>

//       <Row gutter={16}>
//         <Col span={12}>
//           <Form.Item
//             name="status"
//             label="Status"
//             className='font-semibold text-grey-500'
//             valuePropName="checked"
//           >
//             <Switch className='bg-red-600' />
//           </Form.Item>
//         </Col>
//       </Row>

//       <div className="flex justify-end gap-2 mt-4">
//         <button
//           //   htmlType="submit"
//           className=" bg-red-700 text-white hover:bg-red-800 focus:bg-red-800 py-2 px-4 rounded-md font-semibold"
//         >
//           Update
//         </button>

//         {/* <Button className=" h-10 font-semibold">Cancel</Button> */}
//       </div>

//       <Drawer
//         // title="Module Permissions"
//         maskClosable={false}
//         width={800}
//         onClose={closeDrawer}
//         visible={isDrawerVisible}
//       >
//         <Module />
//       </Drawer>
//     </Form>
//   );
// };

// export default EditUser;
