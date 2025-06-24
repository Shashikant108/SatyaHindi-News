

import { useState, useEffect } from "react";
import { Outlet, Link, useLocation } from "react-router-dom";
import { MenuFoldOutlined, MenuUnfoldOutlined } from "@ant-design/icons";
import { Button, Drawer, Layout } from "antd";
import { FaHome } from "react-icons/fa";
import "./MainLayout.css";

import Profile from "../components/Profile";
import Sidebar from "./Sidebar";
import { Footer } from "antd/es/layout/layout";
import { RxCross2 } from "react-icons/rx";
// import PermissionGuard from '../components/PermissionGuard';

import { useUserContext } from "../context/AuthContext";
const { Header, Content } = Layout;

const MainLayout = () => {
  const [collapsed, setCollapsed] = useState(false);
  const [drawerVisible, setDrawerVisible] = useState(false);
  const [isMobile, setIsMobile] = useState(false);




  const { state, changeLoginStatus } = useUserContext();
  const location = useLocation();

  useEffect(() => {
    if (!state.token) return;
    const interval = setInterval(async () => {
      try {
        await changeLoginStatus(state.token!);
      } catch (error) {
        // console.error("Error updating login status:", error);
      }
    }, 10000);


    return () => clearInterval(interval);
  }, [state.token, location.pathname]);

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

  // In your MainLayout component


  return (
    <Layout className="w-full  ">
      {
        isMobile ? (
          <Drawer
            placement="left"
            closable={false}
            open={drawerVisible}
            width="70%"
            bodyStyle={{ padding: 0, overflow: "hidden" }}
            maskClosable={false}

          >

            <button onClick={() => setDrawerVisible(false)} className="  "
            >
              <RxCross2 />
            </button>
            <Sidebar collapsed={collapsed} setCollapsed={setCollapsed} />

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

                window.location.href = '/';
              }} >
                <FaHome size={20} />
              </Link>
            </div>
            <Profile />
          </div>
        </Header>

        {/* Make Content scrollable and push footer to bottom */}
        <Content className="flex-1 overflow-auto p-5">
          {/* <PermissionGuard> */}
            <Outlet context={{ collapsed, setCollapsed }} />
          {/* </PermissionGuard> */}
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
