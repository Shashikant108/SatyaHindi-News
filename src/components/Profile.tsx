import  { useState } from "react";
import { Avatar, Button, Dropdown } from "antd";
import { UserOutlined, LogoutOutlined } from "@ant-design/icons";
import { Link } from "react-router-dom";
import { useUserContext } from "../context/AuthContext";

const Profile = () => {
  const [visible, setVisible] = useState(false);
  const {logout} = useUserContext()

  const handleVisibleChange = (flag: boolean) => {
    setVisible(flag);
  };

  const profileContent = (
    <div className="w-52 bg-white shadow-lg rounded-lg p-2 mt-2">
      {/* Header Section */}
      {/* <div className="flex flex-col items-center">
        <Avatar
          size={64}
          src="/images/profile/user-1.jpg"
          alt="Profile Image"
          className="mb-4"
        />
        <h2 className="text-xl font-semibold text-gray-800">Amit Sahu</h2>
        <p className="text-sm text-gray-500">Admin</p>

      </div> */}

      {/* Divider */}
      {/* <hr className="my-6" /> */}

      {/* Menu Items */}
      <div className="space-y-2">
        <Link to="/myprofile">
          <div className="flex items-center   gap-4 p-2 rounded-lg bg-gray-100 hover:bg-gray-200 cursor-pointer">
            <div className="w-8 h-8 bg-blue-100 flex items-center justify-center rounded-full">
              <UserOutlined className="text-blue-600" />
            </div>
            <div>
              <p className="text-gray-800 font-medium m-0">My Profile</p>
            </div>
          </div>
        </Link>
      </div>

      {/* Logout Button */}
      <Link
        to="/account/login"
        className="  flex items-center justify-center mt-2 border-red-300"
      >
        <Button className="w-full bg-gray-100" type="text" icon={<LogoutOutlined /> } onClick={()=>logout()} danger>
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
          src="https://static.vecteezy.com/system/resources/thumbnails/053/547/120/small_2x/generic-user-profile-avatar-for-online-platforms-and-social-media-vector.jpg"
          alt="Avatar"
          className="cursor-pointer bg-red-500"
        />
      </Dropdown>
    </div>
  );
};

export default Profile;
