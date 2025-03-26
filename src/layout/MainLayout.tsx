

import { useState, useEffect } from "react";
import { Outlet, Link, useLocation } from "react-router-dom";
import { MenuFoldOutlined, MenuUnfoldOutlined } from "@ant-design/icons";
import { Button, Drawer, Layout } from "antd";
import { FaHome } from "react-icons/fa";
import "./MainLayout.css";

import Profile from "../components/Profile";
import Sidebar from "./Sidebar";
import { Footer } from "antd/es/layout/layout";
import { changeLoginStatus } from "../utils/helpers";

const { Header, Content } = Layout;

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

  const token = localStorage.getItem("CMS_TOKEN");
  const location = useLocation(); // ✅ Now this will work fine

  useEffect(() => {
    if (!token) return;

    const interval = setInterval(async () => {
      try {
        await changeLoginStatus(token);
      } catch (error) {
        console.error("Error updating login status:", error);
      }
    }, 10000);

    return () => clearInterval(interval);
  }, [token, location.pathname]);


  return (
    <Layout className="w-full  ">
      {isMobile ? (
        <Drawer
        placement="left"
        closable={false}
        onClose={() => setDrawerVisible(false)}
        open={drawerVisible}
        width={300}
        bodyStyle={{ padding: 0, overflow: "hidden" }} // Drawer pe scroll remove
      >
        <div style={{ display: "flex", justifyContent: "flex-end", padding: "10px" }}>
          <Button
            type="text"
            onClick={() => setDrawerVisible(false)}
            icon={<MenuFoldOutlined />}
          />
        </div>
      
        {/* Sidebar ka scroll enable */}
        <div style={{ height: "calc(100vh - 50px)", overflowY: "auto" }}>
          <Sidebar collapsed={collapsed} setCollapsed={setCollapsed} />
        </div>
      </Drawer>
      

      ) : (
        <Sidebar collapsed={collapsed} setCollapsed={setCollapsed} />
      )}

      <Layout className="bg-gray-100 flex flex-col h-screen">
        <Header className="p-0 bg-white sticky top-0 z-10">
          <div className="flex items-center justify-between pr-5">
            <div className="flex justify-center items-center gap-4">
              <Button
                type="text"
                icon={collapsed ? <MenuUnfoldOutlined /> : <MenuFoldOutlined />}
                onClick={() => {
                  if (isMobile) {
                    setDrawerVisible(true);
                  } else {
                    setCollapsed(!collapsed);
                  }
                }}
              />
              <Link to="/" className="hover:text-red-500" onClick={() => {
                localStorage.removeItem("selectedMenuKey");
                localStorage.removeItem("openMenuKeys");
                // window.location.href = '/';
              }} >
                <FaHome size={20} />
              </Link>
            </div>
            <Profile />
          </div>
        </Header>

        {/* Make Content scrollable and push footer to bottom */}
        <Content className="flex-1 overflow-auto p-5">
          <Outlet />
        </Content>

        {/* Fixed Footer */}
        <Footer className=" flex justify-between px-6 bg-gray-200 p-3 text-center font-semibold text-gray-600">
          <p>
            © {new Date().getFullYear()} - Camword Private Limited
          </p>
          <p>
            Powered by
            <span className="font-bold ml-1">Page Engine</span>
          </p>
        </Footer>
      </Layout>
    </Layout>
  );
};

export default MainLayout;
