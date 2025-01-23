import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import {
  LogoutOutlined,
  MenuFoldOutlined,
  MenuUnfoldOutlined,
  DashboardOutlined,
  GlobalOutlined,
  BellOutlined,
  UsergroupAddOutlined,
} from "@ant-design/icons";
import { Layout, Menu, Button, Badge, Drawer } from "antd";
import { RiChatDeleteFill } from "react-icons/ri";
import "./MainLayout.css"; // Import custom CSS file

const { Header, Sider, Content } = Layout;

const MainLayout = () => {
  const [collapsed, setCollapsed] = useState(false);
  const [drawerVisible, setDrawerVisible] = useState(false);
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const handleResize = () => {
      setIsMobile(window.innerWidth <= 800);
    };

    handleResize();
    window.addEventListener("resize", handleResize);

    return () => {
      window.removeEventListener("resize", handleResize);
    };
  }, []);

  const menuItems = [
    {
      key: "/dashboard",
      icon: <DashboardOutlined />,
      label: <Link to="/dashboard">Dashboard</Link>,
    },
    {
      key: "access-management",
      label: "Access Management",
      children: [
        {
          key: "/dashboard/access-management/roles",
          icon: <UsergroupAddOutlined />,
          label: <Link to="/dashboard/access-management/roles">Manage Users</Link>,
        },
        {
          key: "/dashboard/access-management/modules",
          icon: <GlobalOutlined />,
          label: (
            <Link to="/dashboard/access-management/modules">Roles & Permissions</Link>
          ),
        },
        {
          key: "/dashboard/access-management/users",
          icon: <RiChatDeleteFill />,
          label: <Link to="/dashboard/access-management/users">Delete Request</Link>,
        },
      ],
    },
  ];

  return (
    <Layout className="w-full h-screen bg-[#F0F5F9]">
      {isMobile ? (
        <Drawer
          placement="left"
          closable={false}
          onClose={() => setDrawerVisible(false)}
          open={drawerVisible}
          width={290}
          className="bg-white rounded-xl container"
          bodyStyle={{ paddingTop: "0px", paddingBottom: "0px" }}
        >
          <Button
            type="text"
            onClick={() => setDrawerVisible(false)}
            icon={<MenuFoldOutlined />}
          />
          <Menu
            mode="inline"
            className="w-full pt-3 h-auto bg-white custom-menu"
            items={menuItems}
          />
          <div className="flex justify-center items-center w-[270px] fixed left-0 bottom-0 z-10 bg-white">
            <Link
              to="/authentication/login"
              className="w-4/5 flex items-center justify-center pt-2 pb-6 border-t border-red-300"
            >
              <Button type="text" icon={<LogoutOutlined />} danger>
                Logout
              </Button>
            </Link>
          </div>
        </Drawer>
      ) : (
        <Sider
          trigger={null}
          collapsible
          collapsed={collapsed}
          className="shadow-md bg-white pt-0 h-auto"
          width={290}
        >
          <div className="flex justify-around items-center w-full h-16 gap-9 bg-white">

            <img src="https://play-lh.googleusercontent.com/oTUv7fvvZsWof7k1TJwjZwrkAhaSJBU67-pJG6YFjbKyMFKdOiKnS_MqkS0Y9gfiaK4E" alt="" className="w-10" />

          </div>

          <Menu
            mode="inline"
            className="p-5 w-full my-2 bg-white custom-menu"
            items={menuItems}
          />
        </Sider>
      )}

      <Layout className="bg-gray-100">

        <Header className="p-0 bg-white sticky top-0 z-10">
          <div className="flex items-center justify-between px-3">
            <Button
              type="text"
              className="mt-4"
              icon={collapsed ? <MenuUnfoldOutlined /> : <MenuFoldOutlined />}
              onClick={() => {
                if (isMobile) {
                  setDrawerVisible(true);
                } else {
                  setCollapsed(!collapsed);
                }
              }}
            />
             <Link
              to="/authentication/login"
              className=" flex items-center justify-center mt-2 border-red-300"
            >
              <Button type="text" icon={<LogoutOutlined />} danger>
                Logout
              </Button>
            </Link>
          </div>
        </Header>
        <Content className="md:p-5 overflow-auto">children</Content>
      </Layout>
    </Layout>
  );
};

export default MainLayout;
