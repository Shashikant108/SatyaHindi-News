import React, { useState } from "react";
import { Avatar, Button, Dropdown } from "antd";
import { UserOutlined, MailOutlined, LogoutOutlined } from "@ant-design/icons";
import { Link } from "react-router-dom";

const Profile = () => {
  const [visible, setVisible] = useState(false);

  const handleVisibleChange = (flag: boolean) => {
    setVisible(flag);
  };

  const profileContent = (
    <div className="w-60 bg-white shadow-lg rounded-lg p-6 mt-2">
      {/* Header Section */}
      <div className="flex flex-col items-center">
        <Avatar
          size={64}
          src="/images/profile/user-1.jpg"
          alt="Profile Image"
          className="mb-4"
        />
        <h2 className="text-xl font-semibold text-gray-800">Amit Sahu</h2>
        <p className="text-sm text-gray-500">Admin</p>
        
      </div>

      {/* Divider */}
      <hr className="my-6" />

      {/* Menu Items */}
      <div className="space-y-4">
        <Link to="/account&setting/accountinfo">
          <div className="flex items-center gap-4 p-2 rounded-lg hover:bg-gray-100 cursor-pointer">
            <div className="w-8 h-8 bg-blue-100 flex items-center justify-center rounded-full">
              <UserOutlined className="text-blue-600" />
            </div>
            <div>
              <p className="text-gray-800 font-medium">My Profile</p>
              <p className="text-sm text-gray-500">Account Settings</p>
            </div>
          </div>
        </Link>
      </div>

      {/* Logout Button */}
      <Link
              to="/authentication/login"
              className=" flex items-center justify-center mt-2 border-red-300"
            >
              <Button type="text" icon={<LogoutOutlined />} danger>
                Logout
              </Button>
            </Link>
    </div>
  );

  return (
    <div className="relative">
      <Dropdown
        overlay={profileContent}
        trigger={["click"]}
        open={visible}
        onOpenChange={handleVisibleChange}
        placement="bottomRight"
      >
        <Avatar
          size="large"
          src="/images/profile/user-1.jpg"
          alt="Avatar"
          className="cursor-pointer"
        />
      </Dropdown>
    </div>
  );
};

export default Profile;
