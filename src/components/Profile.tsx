
import { useEffect, useState } from "react";
import { Avatar, Button, Dropdown, Form, Modal } from "antd";
import { UserOutlined, LogoutOutlined, EditOutlined } from "@ant-design/icons";
import { useUserContext } from "../context/AuthContext";
import PersonalInfoForm from "./PersonalInfoForm"; // Adjust the path as needed

interface UserInfo {
  firstName: string;
  firstNameLng: string;
  lastName: string;
  lastNameLng: string;
  phone: string;
  userImage: string;
  username: string;
}

const Profile = () => {
  const [dropdownVisible, setDropdownVisible] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);
  const { logout } = useUserContext();
  const [isEditing, setIsEditing] = useState(false);

  const [form] = Form.useForm();

  const [user, setUser] = useState<UserInfo | null>(null);

  useEffect(() => {
    const userInfo = localStorage.getItem("CMS_USERINFO");
    if (userInfo) {
      setUser(JSON.parse(userInfo));
    }
  }, []);

  const profileContent = (
    <div className="w-56 bg-white shadow-lg rounded-lg p-2 mt-2">
      <div
        className="flex items-center gap-4 p-2 rounded-lg bg-gray-100 hover:bg-gray-200 cursor-pointer"
        onClick={() => {
          setModalVisible(true);
          setDropdownVisible(false);
        }}
      >
        <div className="w-7 h-7 border border-red-600 bg-white flex items-center justify-center rounded-full">
          <UserOutlined className=" text-black " />
        </div>
        <div className="leading-5">
          <p className="text-gray-800 text-sm leading-3 font-semibold m-0 capitalize">
            {user?.firstName && user?.lastName
              ? `${user.firstName} ${user.lastName}`
              : "User"}
            <br />
          </p>
          <span className="text-xs leading-3 text-gray-800">{user?.username}</span>
        </div>
      </div>

      <Button
        className="w-full mt-3 bg-gray-100"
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
          onOpenChange={(flag) => setDropdownVisible(flag)}
          placement="bottomRight"
        >
          <Avatar
            size="large"
            src="/images/fallback-user.png"
            alt="user"
            className="cursor-pointer border-2 border-red-700 text-white"
          />
        </Dropdown>
      </div>



      <Modal
        open={modalVisible}
        onCancel={() => {
          setModalVisible(false); setIsEditing(false);
        }}
        footer={null}
        destroyOnClose
        maskClosable={false}
        centered
        width="50%"
      // closable={fals}

      >

        <div className=" mt-5  rounded-lg">
          {/* Header */}
          <div className="flex items-center gap-4 border-b border-gray-200 pb-4 mb-6">
            <Avatar
              size={64}
              src={user?.userImage || "/images/fallback-user.png"}
              icon={<UserOutlined />}
              className="border border-red-600"
            />
            <div>
              <h2 className=" flex justify-between text-xl font-semibold text-gray-800 capitalize">
                {user?.firstName && user?.lastName
                  ? `${user.firstName} ${user.lastName}`
                  : "User"}
              </h2>
              <p className="text-sm text-gray-500">{user?.username}</p>
            </div>


            <div
              onClick={() => setIsEditing((prev) => !prev)}
              className="border-red-600 text-red-600 cursor-pointer border px-3 py-1 rounded-md    "
            >
              {!isEditing ? <><EditOutlined />Edit</> : "Cancel"}
            </div>

          </div>
          {/* Content */}
          <div className="max-h-[60vh]    overflow-y-auto">
            <PersonalInfoForm isEditing={isEditing} modalVisible={modalVisible}
              setModalVisible={setModalVisible} form={form} />
        
          </div>


        </div>
      </Modal>

    </>
  );
};

export default Profile;
