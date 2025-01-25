import React, { useState, useEffect } from "react";
import { Outlet, Link } from "react-router-dom";
import {
  MenuFoldOutlined,
  MenuUnfoldOutlined,
  DashboardOutlined,
  GlobalOutlined,
  UsergroupAddOutlined,
  QuestionCircleOutlined,
  MailOutlined,
  DollarOutlined,
  SettingOutlined,
} from "@ant-design/icons";
import { Layout, Menu, Button, Drawer } from "antd";
import { RiChatDeleteFill } from "react-icons/ri";
import { SiOpenmediavault } from "react-icons/si";
import "./MainLayout.css";
import Profile from "../components/Profile";
import { GiNewspaper, GiPortal } from "react-icons/gi";
import { MdOutlineVideoLibrary } from "react-icons/md";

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
          label: "Dashboard",
          children: [
            {
              key: "/dashboard/deals-dashboard",
              label: <Link to="/dashboard/deals-dashboard">Deals Dashboard</Link>,
            },
            {
              key: "/dashboard/leads-dashboard",
              label: <Link to="/dashboard/leads-dashboard">Leads Dashboard</Link>,
            },
            {
              key: "/dashboard/project-dashboard",
              label: <Link to="/dashboard/project-dashboard">Project Dashboard</Link>,
            },
          ],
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
          label: <Link to="user-management/roles&permissions">Roles & Permissions</Link>,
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
          icon: <GiNewspaper /> ,
          label: <Link to="articles&news">Article & News</Link>,
        },
      ],
    },
    {
      key: "media-library",
      icon: <MdOutlineVideoLibrary />   ,
      label: <Link to="media-library">Media Library</Link>,
    },
    {
      key: "authors-and-contributors",
      icon: <UsergroupAddOutlined />,
      label: <Link to="authors-and-contributors">Authors / Contributors</Link>,
    },
    {
      key: "portal",
      icon: <GiPortal />,
      label: <Link to="portal">Portal</Link>,
    },
    {
      key: "seo",
      icon: <GlobalOutlined />,
      label: <Link to="seo">Search Engine Optimization</Link>,
    },
    {
      key: "newsletter",
      icon: <MailOutlined />,
      label: <Link to="newsletter">Newsletter</Link>,
    },
    {
      key: "advertising-and-monetization",
      icon: <DollarOutlined />,
      label: <Link to="advertising-and-monetization">Advertising / Monetization</Link>,
    },
    {
      key: "settings",
      icon: <SettingOutlined />,
      label: <Link to="settings">Settings</Link>,
    },
    {
      key: "help-support",
      icon: <QuestionCircleOutlined />,
      label: <Link to="help-support">Help / Support</Link>,
    },
    {
      key: "category",
      icon: <QuestionCircleOutlined />,
      label: <Link to="category">Category</Link>,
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
          bodyStyle={{ padding: 0 }}
        >
          <Button
            type="text"
            onClick={() => setDrawerVisible(false)}
            icon={<MenuFoldOutlined />}
          />
          <Menu mode="inline" className="w-full h-full bg-white custom-menu" items={menuItems} />
        </Drawer>
      ) : (
        <Sider
          trigger={null}
          collapsible
          collapsed={collapsed}
          className="shadow-md bg-white pt-0"
          width={220}
        >
          <div className="flex items-center justify-center w-full bg-white ">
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

          <Menu
            mode="inline"
            className="menu-scrollable h-full px-2 custom-menu"
            items={menuItems}
          />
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
        <Content className="content-scrollable overflow-auto p-5">
          <Outlet />
        </Content>
      </Layout>
    </Layout>
  );
};

export default MainLayout;
