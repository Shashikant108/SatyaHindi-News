import React, { useState, useEffect } from "react";
import { Outlet, Link } from "react-router-dom";
import {
  MenuFoldOutlined,
  MenuUnfoldOutlined,
  DashboardOutlined,
  GlobalOutlined,
  UsergroupAddOutlined,
  UserAddOutlined,
} from "@ant-design/icons";
import { Layout, Menu, Button, Drawer } from "antd";
import { RiChatDeleteFill } from "react-icons/ri";
import "./MainLayout.css";
import Profile from "../components/Profile";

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
      key: "user-management",
      icon: <UserAddOutlined />,
      label: "USER MANAGEMENT",
      children: [
        {
          key: "/dashboard/user-management/manage-users",
          icon: <UsergroupAddOutlined />,
          label: <Link to="/dashboard/user-management/manage-users">Manage Users</Link>,
        },
        {
          key: "/dashboard/user-management/roles&permissions",
          icon: <GlobalOutlined />,
          label: (
            <Link to="/dashboard/user-management/roles&permissions">Roles & Permissions</Link>
          ),
        },
        {
          key: "/dashboard/user-management/delete-request",
          icon: <RiChatDeleteFill />,
          label: <Link to="/dashboard/user-management/delete-request">Delete Request</Link>,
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
        </Drawer>
      ) : (
        <Sider
          trigger={null}
          collapsible
          collapsed={collapsed}
          className="shadow-md bg-white pt-0 h-auto"
          width={290}
        >
          <div className={`flex ${collapsed && "pl-5"} pl-12 items-center w-full h-16 gap-9 bg-white`}>
            <img
              src="https://play-lh.googleusercontent.com/oTUv7fvvZsWof7k1TJwjZwrkAhaSJBU67-pJG6YFjbKyMFKdOiKnS_MqkS0Y9gfiaK4E"
              alt=""
              className="w-10"
            />

            {!collapsed && (
              <h1 className="text-lg font-semibold">Satya Hindi</h1>
            )}
          </div>


          <Menu mode="inline" className="p-5 w-full my-2 bg-white custom-menu" items={menuItems} />
        </Sider>
      )}

      <Layout className="bg-gray-100">
        <Header className="p-0 bg-white sticky top-0 z-10">
          <div className="flex items-center justify-between px-5">
            <Button
              type="text"
              className="mt-2"
              icon={collapsed ? <MenuUnfoldOutlined /> : <MenuFoldOutlined />}
              onClick={() => {
                if (isMobile) {
                  setDrawerVisible(true);
                } else {
                  setCollapsed(!collapsed);
                }
              }}
            />


            <Profile />

          </div>
        </Header>
        <Content className="md:p-5 overflow-auto">
          <Outlet /> {/* Render the content for the nested route here */}
        </Content>
      </Layout>
    </Layout>
  );
};

export default MainLayout;
