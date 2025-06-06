
import { useEffect, useRef, useState } from "react";
import { Button, Dropdown, Form, Input, Modal, message } from "antd";
import {
  UserOutlined,
  LogoutOutlined,
  EditOutlined,
  DeleteOutlined,
  PictureOutlined,
} from "@ant-design/icons";
// import { IoKeyOutline, } from "react-icons/io5";
import { useUserContext } from "../context/AuthContext";
import { AnimatePresence, motion } from "framer-motion";
import featuredFetch from "../utils/featured-fetch";
import { ApiResult } from "../utils/api-common";
import { ImageWithFallback } from "../components/ImageWithFallback";
import type { InputRef } from "antd";
import ImageSelectorDrawer from "./ImageSelectorDrawer";
import { IoKeyOutline } from "react-icons/io5";

interface UserInfo {
  firstName: string;
  firstNameLng: string;
  lastName: string;
  lastNameLng: string;
  phone: string;
  userImage: string;
  username: any;
}


const Profile = () => {
  const [user, setUser] = useState<UserInfo | null>(null);
  const [dropdownVisible, setDropdownVisible] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [image, setImage] = useState<string>("");
  const [imageDrawerOpen, setImageDrawerOpen] = useState(false);

  const [imageAfter, setImageAfter] = useState<string>("");

  const { logout } = useUserContext();

  const [form] = Form.useForm();
  const [isChangePassword, setIsChangePassword] = useState(false);
  const [step, setStep] = useState<"initial" | "otp" | "reset">("initial");
  const [otpAccessToken, setOtpAccessToken] = useState<any | null>(null);
  const [detailData, setDetailData] = useState<any | null>(null);

  useEffect(() => {
    const userInfo = localStorage.getItem("CMS_USERINFO");
    if (userInfo) {
      setUser(JSON.parse(userInfo));
    }
    const timer = setTimeout(() => {
      fetchProfileDetails(); // ⏱️ Delayed by 5 seconds
    }, 5000);

    return () => clearTimeout(timer);
  }, []);

  const fetchProfileDetails = async () => {
    try {
      const response = await featuredFetch<ApiResult<any>>({
        input: `/user/profile-details`,
        init: {
          method: "GET",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${localStorage.getItem("CMS_TOKEN")}`,
            source: "web-admin",
          },
        },
      });

      if (response && response.status === 1 && response.payload.length > 0) {
        const data = response.payload[0];
        setDetailData(data)
        form.setFieldsValue({
          firstNameEn: data.firstName,
          lastNameEn: data.lastName,
          firstNameHi: data.firstNameLng,
          lastNameHi: data.lastNameLng,
          phone: data.phone,
        });

        setImage(data.userImage);
        // this is  render after save the data
        setImageAfter(data.userImage);

      } else {
        message.error(response?.message || "Failed to fetch user data.");
      }
    } catch (error: any) {
      message.error(error?.message || "Something went wrong.");
    }
  };

  const handleSave = async () => {
    try {
      const values = await form.validateFields();
      const requestData = {
        firstName: values.firstNameEn,
        lastName: values.lastNameEn,
        firstNameLng: values.firstNameHi,
        lastNameLng: values.lastNameHi,
        phone: values.phone,
        userImage: image || null,
      };

      const response = await featuredFetch<ApiResult<any>>({
        input: `/user/profile-update`,
        init: {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            source: "web-admin",
          },
          body: JSON.stringify(requestData),
        },
      });

      if (response?.status === 1) {
        message.success(response.message || `Profile updated successfully!`);
        setModalVisible(false)
        setIsEditing(false)
        fetchProfileDetails();
      } else {
        message.error(response?.message || `Failed to update profile`);
      }
    } catch (error: any) {
      if (Array.isArray(error)) {
        error.map((e: string) => e.trim()).forEach((err: string) => message.error(err));
      } else if (typeof error === "string") {
        message.error(error.trim());
      } else {
        message.error("Something went wrong!");
      }
    }
  };



  const [direction, setDirection] = useState<"left" | "right">("right");
  const variants = {
    enter: (direction: "left" | "right") => ({
      x: direction === "right" ? 300 : -300,
      opacity: 0,
    }),
    center: {
      x: 0,
      opacity: 1,
    },
    exit: (direction: "left" | "right") => ({
      x: direction === "right" ? -300 : 300,
      opacity: 0,
    }),
  };

  const transition = {
    type: "spring",
    stiffness: 300,
    damping: 30,
  };


  const handleSendOTP = async () => {
    try {
      const response = await featuredFetch({
        input: "/auth/reset-otp/send",
        init: {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            source: "web-admin",
            Authorization: `Bearer ${localStorage.getItem("CMS_TOKEN")}`,
          },
          body: JSON.stringify({
            username: user?.username,
          }),
        },
      })

      if (response && response.status === 1 && response.payload) {
        setOtpAccessToken(response.payload)
        message.success(response?.message || "OTP sent to your email");
        setDirection("right");
        setStep("otp");
      } else {
        message.error(response?.message || "Failed to change password");
      }
    } catch (error: any) {
      message.error(error || "Failed to send OTP");
    }
  };


  const handleVerifyOTP = async () => {
    try {
      const otpValue = form.getFieldValue("otp");

      if (!otpValue || otpValue.length !== 6) {
        return message.error("Please enter a valid 6-digit OTP");
      }

      const response = await featuredFetch({
        input: "/auth/reset-password/otp/verify",
        init: {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            source: "web-admin",
            Authorization: `Bearer ${localStorage.getItem("CMS_TOKEN")}`,
          },
          body: JSON.stringify({
            username: user?.username,
            accessToken: otpAccessToken?.accessToken,
            otp: otpValue,
          }),
        },
      })

      if (response && response.status === 1) {
        message.success(response?.payload.message || "OTP verified successfully");
        setDirection("right");
        setStep("reset");
      }
    } catch (error: any) {
      message.error(error || "Please enter a valid OTP");
    }
  };



  const handleChangePassword = async (values: any) => {
    try {
      const result = await featuredFetch({
        input: "auth/change-password",
        init: {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            source: "web-admin",
            Authorization: `Bearer ${localStorage.getItem("CMS_TOKEN")}`,
          },
          body: JSON.stringify({
            username: user?.username,
            newPassword: values.newPassword,
            confirmPassword: values.confirmPassword,
          }),
        },
      })

      if (result?.status === 1) {
        message.success("Password reset successful");
        setModalVisible(false);
        setIsChangePassword(false);
        setStep("initial");
      } else {
        message.error(result?.message || "Failed to change password");
      }
    } catch (error: any) {
      message.error(error[0])
    }
  };

  // const OTPInput = ({ length = 6, onChange }: any) => {
  //   const [otp, setOtp] = useState(Array(length).fill(""));
  //   const inputsRef = useRef<Array<InputRef | null>>([]);

  //   const handleChange = (value: any, index: number) => {
  //     if (!/^\d*$/.test(value)) return;

  //     const newOtp = [...otp];
  //     newOtp[index] = value;
  //     setOtp(newOtp);
  //     onChange?.(newOtp.join(""));

  //     if (value && index < length - 1) {
  //       inputsRef.current[index + 1]?.focus();
  //     }
  //   };

  //   const handleKeyDown = (e: any, index: number) => {
  //     if (e.key === "Backspace" && !otp[index] && index > 0) {
  //       inputsRef.current[index - 1]?.focus();
  //     }
  //   };

  //   return (
  //     <div className="flex gap-4  ">
  //       {otp.map((digit, index) => (
  //         <Input
  //           key={index}
  //           ref={(el) => (inputsRef.current[index] = el)}
  //           maxLength={1}
  //           value={digit}
  //           onChange={(e) => handleChange(e.target.value, index)}
  //           onKeyDown={(e) => handleKeyDown(e, index)}
  //           className="w-12 h-12 text-center text-xl"
  //         />
  //       ))}
  //     </div>
  //   );
  // };

  const OTPInput = ({ length = 6, onChange }: any) => {
    const [otp, setOtp] = useState(Array(length).fill(""));
    const inputsRef = useRef<Array<InputRef | null>>([]);

    const handleChange = (value: any, index: number) => {
      if (!/^\d*$/.test(value)) return;

      const newOtp = [...otp];
      newOtp[index] = value;
      setOtp(newOtp);
      onChange?.(newOtp.join(""));

      if (value && index < length - 1) {
        inputsRef.current[index + 1]?.focus();
      }
    };

    const handleKeyDown = (e: any, index: number) => {
      if (e.key === "Backspace" && !otp[index] && index > 0) {
        inputsRef.current[index - 1]?.focus();
      }
    };

    const handlePaste = (e: React.ClipboardEvent<HTMLInputElement>) => {
      e.preventDefault();
      const pasteData = e.clipboardData.getData("Text").trim();
      if (!/^\d+$/.test(pasteData)) return;

      const pasted = pasteData.slice(0, length).split("");
      const newOtp = [...otp];
      pasted.forEach((digit, i) => {
        newOtp[i] = digit;
      });

      setOtp(newOtp);
      onChange?.(newOtp.join(""));

      // Fill inputs visually
      pasted.forEach((i: any) => {
        const input = inputsRef.current[i];
        if (input) {
          input.focus?.();
        }
      });

      // Focus next empty input (if any)
      const nextIndex = pasted.length < length ? pasted.length : length - 1;
      inputsRef.current[nextIndex]?.focus();
    };

    return (
      <div className="flex gap-4">
        {otp.map((digit, index) => (
          <Input
            key={index}
            ref={(el) => (inputsRef.current[index] = el)}
            maxLength={1}
            value={digit}
            onChange={(e) => handleChange(e.target.value, index)}
            onKeyDown={(e) => handleKeyDown(e, index)}
            onPaste={handlePaste}
            className="w-12 h-12 text-center text-xl"
          />
        ))}
      </div>
    );
  };

  const profileContent = (
    <div className="w-52 bg-white shadow-lg rounded-lg p-2 mt-2">
      {/* <div
        className="flex items-center justify-between gap-2 p-2 rounded-lg bg-gray-200 border border-gray-500 mb-1 cursor-pointer"
      >
        <div className="w-full">
          <p className="text-gray-800 text-md whitespace-nowrap leading-3 font-semibold">
            {user?.firstName && user?.lastName ? `${user.firstName} ${user.lastName}` : "User"}
          </p>
          <p className=" text-xs text-gray-800">{user?.username}</p>
        </div>
       
      </div> */}

      <AnimatePresence>
        <motion.div
          key="dropdown"
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: "auto" }}
          exit={{ opacity: 0, height: 0 }}
          transition={{ duration: 0.3, ease: "easeInOut" }}
          className="overflow-hidden"
        >
          <div
            className="flex items-center gap-4 p-2 rounded-lg bg-gray-100 hover:bg-gray-200 cursor-pointer"
            onClick={() => {
              setModalVisible(true);
              setDropdownVisible(false);
            }}
          >
            <div className="w-7 h-7 border border-red-600 bg-white flex items-center justify-center rounded-full">
              {imageAfter ? (
                <img src={imageAfter} alt="User" className="w-full h-full object-cover rounded-full" />
              ) : (
                <UserOutlined className="text-black" />
              )}
            </div>
            <div className="leading-5">
              {/* <p className="text-gray-800 text-sm leading-3 font-semibold m-0 capitalize">My Profile</p> */}
              <div className="w-full">
                <p className="text-gray-800 text-md whitespace-nowrap leading-3 font-semibold">
                  {/* {user?.firstName && user?.lastName ? `${user.firstName} ${user.lastName}` : "User"} */}
                  {detailData ? `${detailData.firstName} ${detailData.lastName}` : "User"}

                </p>
                <p className=" text-xs text-gray-800">{user?.username}</p>
              </div>

            </div>
          </div>
          <div onClick={() => {
            setModalVisible(true);
            setIsChangePassword(true);
            setStep("initial");
            setDropdownVisible(false);
          }}
            className="flex items-center gap-4 p-2 rounded-lg font-semibold bg-gray-100 hover:bg-gray-200 cursor-pointer mt-1">
            <div className="w-7 h-7 border border-gray-600 flex items-center justify-center rounded-full">
              <IoKeyOutline />
            </div>
            Change Password
          </div>
        </motion.div>

      </AnimatePresence>

      <Button
        className="w-full mt-2 bg-gray-100 font-semibold"
        type="text"
        icon={<LogoutOutlined />}
        onClick={logout}
        danger
      >
        Logout
      </Button>
    </div>
  );





  return (
    <>
      <div className="relative">
        <Dropdown
          overlay={profileContent}
          trigger={["click"]}
          open={dropdownVisible}
          onOpenChange={(flag) => {
            setDropdownVisible(flag);
          }}
          placement="bottomRight"
        >
          <div className="w-10 h-10 mt-4 bg-white flex items-center justify-center rounded-full cursor-pointer border-2 border-red-700">
            {imageAfter ? (
              <img src={imageAfter} alt="User" className="w-full h-full object-cover rounded-full" />
            ) : (
              <UserOutlined className="text-black text-2xl" />
            )}
          </div>
        </Dropdown>
      </div>

      <Modal
        open={modalVisible}
        onCancel={() => {
          setModalVisible(false);
          setIsEditing(false);
          setIsChangePassword(false);
          setStep("initial");
          setDropdownVisible(true);

        }}
        footer={null}
        destroyOnClose
        maskClosable={false}
        centered
        width="50%"
      >

        {!isChangePassword ? (


          <div className="mt-5 rounded-lg">
            <div className="flex items-center gap-4 border-b border-gray-200 pb-4 mb-6">
              <div className="w-16 h-16 mt-3 bg-white flex items-center justify-center rounded-full cursor-pointer border-2 border-red-700">
                {imageAfter ? (
                  <img src={imageAfter} alt="User" className="w-full h-full object-cover rounded-full" />
                ) : (
                  <UserOutlined className="text-black text-3xl " />
                )}
              </div>
              <div>
                <h2 className="text-xl font-semibold text-gray-800 capitalize">
                  {detailData ? `${detailData.firstName} ${detailData.lastName}` : "User"}
                </h2>
                <p className="text-sm text-gray-500">{user?.username}</p>
              </div>
              <div
                onClick={() => setIsEditing(prev => !prev)}
                className="border-red-600 text-red-600 cursor-pointer border px-3 py-1 rounded-md"
              >
                {!isEditing ? (
                  <>
                    <EditOutlined /> Edit
                  </>
                ) : (
                  "Cancel"
                )}
              </div>
            </div>

            <div className="max-h-[60vh] overflow-y-auto px-6">
              <Form form={form} layout="vertical">
                <div className="grid grid-cols-2 gap-5">
                  <Form.Item
                    label="Name (English)"
                    name="firstNameEn"
                    rules={[{ required: true, message: "Please enter Name in English" }]}
                  >
                    <Input disabled={!isEditing} placeholder="First Name" />
                  </Form.Item>

                  <Form.Item label={<span>&nbsp;</span>} name="lastNameEn">
                    <Input disabled={!isEditing} placeholder="Last Name" />
                  </Form.Item>
                </div>

                <div className="grid grid-cols-2 gap-5">
                  <Form.Item
                    label="Name (Hindi)"
                    name="firstNameHi"
                    rules={[{ required: true, message: "Please enter Name in Hindi" }]}
                  >
                    <Input disabled={!isEditing} placeholder="First Name" />
                  </Form.Item>

                  <Form.Item label={<span>&nbsp;</span>} name="lastNameHi">
                    <Input disabled={!isEditing} placeholder="Last Name" />
                  </Form.Item>
                </div>

                <Form.Item
                  label="Phone Number"
                  name="phone"
                  rules={[{ required: true, message: "Please enter phone number" }]}
                >
                  <Input disabled={!isEditing} />
                </Form.Item>

                <div className={`flex items-center gap-4 mb-5 ${!isEditing ? "pointer-events-none opacity-50" : ""}`}>

                  <>
                    {/* Preview Box */}
                    <div className="h-[101px] w-[106px] border border-dashed border-[#d9d9d9] rounded-md flex items-center justify-center bg-[#fafafa] overflow-hidden relative">
                      {image ? (
                        <>
                          <ImageWithFallback
                            src={image}
                            alt="Selected"
                            className="w-full h-full object-cover rounded-sm"
                          />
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

                    {/* Action Button */}
                    <button
                      className="mt-3 btn2"
                      onClick={() => setImageDrawerOpen(true)}
                    >
                      Update Image
                    </button>

                    <ImageSelectorDrawer
                      open={imageDrawerOpen}
                      onClose={() => setImageDrawerOpen(false)}
                      onImageSelect={(url) => {
                        setImage(url);
                        setImageDrawerOpen(false);
                      }}
                      imageType="profile"
                    />
                  </>

                </div>

                <Form.Item>
                  <button className={`btn ${!isEditing ? "pointer-events-none opacity-50" : ""}`} onClick={handleSave}>
                    Save
                  </button>
                </Form.Item>
              </Form>
            </div>
          </div>

        ) : (


          <div className=" h-80 overflow-hidden relative">

            <div className="flex items-center gap-4 border-b border-gray-200 pb-4 mb-4">
              <div className="w-16 h-16 mt-3 bg-white flex items-center justify-center rounded-full cursor-pointer border-2 border-red-700">
                {imageAfter ? (
                  <img src={imageAfter} alt="User" className="w-full h-full object-cover rounded-full" />
                ) : (
                  <UserOutlined className="text-black text-3xl " />
                )}
              </div>
              <div>
                <h2 className="text-xl font-semibold text-gray-800 capitalize">
                  {user?.firstName && user?.lastName ? `${user.firstName} ${user.lastName}` : "User"}
                </h2>
                <p className="text-sm text-gray-500">{user?.username}</p>
              </div>

            </div>

            <AnimatePresence custom={direction} initial={false}>
              <motion.div
                key={step}
                custom={direction}
                variants={variants}
                initial="enter"
                animate="center"
                exit="exit"
                transition={transition}
                className="absolute left-0 w-full px-5"
              >
                {step === "initial" && (
                  <>
                    <div className="pt-4 ">
                      <p className="text-md font-medium text-gray-600">
                        To change the password of your account, you need to verify that you own this account. Please click on below given button to proceed further.
                      </p>
                      <button
                        className="mt-8 bg-red-600 hover:bg-red-700 text-white p-2 rounded-md font-semibold"
                        onClick={handleSendOTP}
                      >
                        Send Me Instruction
                      </button>
                    </div>
                  </>
                )}

                {step === "otp" && (
                  <div>
                    <Form form={form} layout="vertical">
                      <Form.Item label="Instruction have been sent to your registered email address. Please check the inbox to proceed further." className="pt-4" >
                        <OTPInput
                          onChange={(otpValue: any) =>
                            form.setFieldsValue({ otp: otpValue })
                          }
                        />


                      </Form.Item>

                      <div className="flex justify-between mt-4">
                        {/* <button
                          type="button"
                          className="text-gray-600 font-semibold border-gray-400 hover:border-gray-500 hover:text-gray-800 border px-2 rounded-md"
                          onClick={() => {
                            setDirection("left");
                            setStep("initial");
                          }}
                        >
                          Back
                        </button> */}
                        <button
                          className="bg-red-600 hover:bg-red-700 p-2 rounded-md text-white font-semibold"
                          onClick={handleVerifyOTP}
                        >
                          Verify OTP
                        </button>
                      </div>
                    </Form>
                  </div>
                )}

                {step === "reset" && (
                  <div>
                    <Form
                      layout="vertical"
                      onFinish={handleChangePassword}
                    >

                      <div className="">

                        <Form.Item
                          name="newPassword"
                          label="Enter New Password"
                          rules={[
                            { required: true, message: "Please enter a new password" },
                          ]}
                        >
                          <Input.Password />
                        </Form.Item>
                        <Form.Item
                          name="confirmPassword"
                          label="Re-enter New Password"
                          dependencies={["newPassword"]}
                          rules={[
                            {
                              required: true,
                              message: "Please confirm your password",
                            },
                            ({ getFieldValue }) => ({
                              validator(_, value) {
                                if (!value || getFieldValue("newPassword") === value) {
                                  return Promise.resolve();
                                }
                                return Promise.reject(
                                  new Error("Passwords do not match")
                                );
                              },
                            }),
                          ]}
                        >
                          <Input.Password />
                        </Form.Item>

                        <div className="flex justify-between">

                          <button className="btn" >
                            Update Password
                          </button>
                        </div>
                      </div>

                    </Form>
                  </div>
                )}
              </motion.div>
            </AnimatePresence>
          </div>
        )}
      </Modal>
    </>
  );
};

export default Profile;
