import React, { useState, useEffect } from "react";
import { Outlet, Link } from "react-router-dom";
import {
  MenuFoldOutlined,
  MenuUnfoldOutlined,
  DashboardOutlined,
  GlobalOutlined,
  UsergroupAddOutlined,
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
      key: "main-menu",
      type: "group" as const,
      label: "MAIN MENU",
      children: [
        {
          key: "/dashboard",
          icon: <DashboardOutlined />,
          label: <Link to="/dashboard">Dashboard</Link>,


          children: [
            {
              key: "/dashboard/deals-dashboard",
              // icon: <UsergroupAddOutlined />,
              label: <Link to="/dashboard/deals-dashboard">Deals Dashboard</Link>,
            },

            {
              key: "/dashboard/leads-dashboard",
              // icon: <UsergroupAddOutlined />,
              label: <Link to="/dashboard/leads-dashboard">Leads Dashboard</Link>,
            },
            {
              key: "/dashboard/project-dashboard",
              // icon: <UsergroupAddOutlined />,
              label: <Link to="/dashboard/project-dashboard">Project Dashboard</Link>,
            }


          ]
        },
      ],
    },

    {
      key: "user-management",
      type: "group" as const,
      label: "USER MANAGEMENT",
      children: [
        {
          key: "user-management/manage-users",
          icon: <UsergroupAddOutlined />,
          label: <Link to="user-management/manage-users">Manage Users</Link>,
        },
        {
          key: "/dashboard/user-management/roles&permissions",
          icon: <GlobalOutlined />,
          label: (
            <Link to="user-management/roles&permissions">Roles & Permissions</Link>
          ),
        },
        {
          key: "/user-management/delete-request",
          icon: <RiChatDeleteFill />,
          label: <Link to="user-management/delete-request">Delete Request</Link>,
        },
      ],
    },
    {
      key: "articles-and-news",
      type: "group" as const,
      label: "ARTICLES & NEWS",
      children: [
        {
          key: "articles-and-news",
          icon: <UsergroupAddOutlined />,
          label: <Link to="articles&news">Article & News</Link>,
        },

      ],
    }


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
          className="shadow-md  bg-white pt-0 h-auto"
          width={220}
        >
          <div className="flex items-center justify-center w-full gap-9 bg-white">
            {collapsed ? (
              <img
                src="https://play-lh.googleusercontent.com/oTUv7fvvZsWof7k1TJwjZwrkAhaSJBU67-pJG6YFjbKyMFKdOiKnS_MqkS0Y9gfiaK4E"
                alt="Google Play logo"
                className="w-1/2 mt-2"
              />
            ) : (
              <img
                src="https://mcmscache.epapr.in/mcms/454/362a133051f1de7ec5403dc212735044fb8c131b.png"
                alt="Newspaper logo"
                className="w-4/5 mt-2"
              />
            )}
          </div>


          <Menu mode="inline" className="px-2 w-full my-2 bg-white custom-menu font-semibold" items={menuItems} />
        </Sider>
      )}

      <Layout className="bg-gray-100">
        <Header className="p-0 bg-white sticky top-0 z-10">
          <div className="flex items-center justify-between pr-5">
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
}; export default MainLayout;
