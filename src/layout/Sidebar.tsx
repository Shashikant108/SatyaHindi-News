
import { Link } from "react-router-dom";
import { Layout, Menu, Spin, Tooltip } from "antd";
import { useEffect, useRef, useState } from "react";
import {
  DashboardOutlined,
  GlobalOutlined,
  UsergroupAddOutlined,
  SettingOutlined,
  MailOutlined,
  QuestionCircleOutlined,
  LoadingOutlined,
} from "@ant-design/icons";
import { GiNewspaper, GiVote } from "react-icons/gi";
import { RiAdvertisementLine, RiArticleFill, RiChatSettingsLine, RiContactsBookLine, RiPagesLine, RiUserSearchLine, RiUserSettingsLine } from "react-icons/ri";
import { LiaSitemapSolid } from "react-icons/lia";
import { MdArticle, MdOutlineWebhook, MdInsights, MdOutlineCategory, MdOutlinePages, MdManageHistory, MdOutlineVideoLibrary, MdOutlineVideoSettings, MdOutlineSubscriptions, MdOutlineManageHistory, MdSubscriptions, MdSendTimeExtension, MdCampaign, MdPayment, MdOutlineSupportAgent, MdReportProblem, MdNotificationsActive } from "react-icons/md";
import { HiHashtag, HiOutlineUsers } from "react-icons/hi";
import { FaRegNewspaper, FaIndianRupeeSign, FaRegImages, FaUserPlus, FaBuildingUser, FaUserLock } from "react-icons/fa6";
import { SiCodeblocks, SiNginxproxymanager, SiWebex } from "react-icons/si";
import { BiBookContent, BiCategory, BiMailSend } from "react-icons/bi";
import { TbReportSearch, TbSitemap } from "react-icons/tb";
import { LuReceiptIndianRupee, LuTags } from "react-icons/lu";
import featuredFetch from "../utils/featured-fetch";
import { ApiResult } from "../utils/api-common";
import { IoCreate, IoCreateOutline, IoDocumentsOutline, IoPricetagsOutline } from "react-icons/io5";
import { TfiWrite } from "react-icons/tfi";
import { GrScheduleNew, GrUserManager } from "react-icons/gr";
import { AiOutlineGift } from "react-icons/ai";
import { TiNews } from "react-icons/ti";
import { FaRegFileAlt } from "react-icons/fa";
import { SlPeople } from "react-icons/sl";
import { CgMenuGridO } from "react-icons/cg";
// import React from "react";

const { Sider } = Layout;

// Icons mapping
const iconMap: Record<string, JSX.Element> = {
  DashboardOutlined: <DashboardOutlined />,
  GlobalOutlined: <GlobalOutlined />,
  UsergroupAddOutlined: <UsergroupAddOutlined />,
  SettingOutlined: <SettingOutlined />,
  GiNewspaper: <GiNewspaper />,
  RiArticleFill: <RiArticleFill />,
  LiaSitemapSolid: <LiaSitemapSolid />,
  MdArticle: <MdArticle />,
  MdOutlineWebhook: <MdOutlineWebhook />,
  MdInsights: <MdInsights />,
  HiOutlineUsers: <HiOutlineUsers />,
  FaRegNewspaper: <FaRegNewspaper />,
  FaIndianRupeeSign: <FaIndianRupeeSign />,
  SiWebex: <SiWebex />,
  BiCategory: <BiCategory />,
  TbReportSearch: <TbReportSearch />,
  RiUserSearchLine: <RiUserSearchLine />,
  LuReceiptIndianRupee: <LuReceiptIndianRupee />,
  MailOutlined: <MailOutlined />,
  MdOutlineCategory: <MdOutlineCategory />,
  IoPricetagsOutline: <IoPricetagsOutline />,
  TfiWrite: <TfiWrite />,
  MdOutlinePages: <MdOutlinePages />,
  SiCodeblocks: <SiCodeblocks />,
  MdManageHistory: <MdManageHistory />,
  GrScheduleNew: <GrScheduleNew />,
  BiBookContent: <BiBookContent />,
  RiChatSettingsLine: <RiChatSettingsLine />,
  GiVote: <GiVote />,
  MdOutlineVideoLibrary: <MdOutlineVideoLibrary />,
  FaRegImages: <FaRegImages />,
  MdOutlineVideoSettings: <MdOutlineVideoSettings />,
  IoDocumentsOutline: <IoDocumentsOutline />,
  LuTags: <LuTags />,
  TbSitemap: <TbSitemap />,
  MdOutlineSubscriptions: <MdOutlineSubscriptions />,
  IoCreateOutline: <IoCreateOutline />,
  MdOutlineManageHistory: <MdOutlineManageHistory />,
  BiMailSend: <BiMailSend />,
  MdSubscriptions: <MdSubscriptions />,
  IoCreate: <IoCreate />,
  SiNginxproxymanager: <SiNginxproxymanager />,
  MdSendTimeExtension: <MdSendTimeExtension />,
  RiAdvertisementLine: <RiAdvertisementLine />,
  MdCampaign: <MdCampaign />,
  FaUserPlus: <FaUserPlus />,
  AiOutlineGift: <AiOutlineGift />,
  MdPayment: <MdPayment />,
  GrUserManager: <GrUserManager />,
  RiUserSettingsLine: <RiUserSettingsLine />,
  FaBuildingUser: <FaBuildingUser />,
  QuestionCircleOutlined: <QuestionCircleOutlined />,
  TiNews: <TiNews />,
  FaUserLock: <FaUserLock />,
  MdOutlineSupportAgent: <MdOutlineSupportAgent />,
  MdReportProblem: <MdReportProblem />,
  RiContactsBookLine: <RiContactsBookLine />,
  FaRegFileAlt: <FaRegFileAlt />,
  SlPeople: <SlPeople />,
  CgMenuGridO: <CgMenuGridO />,
  RiPagesLine: <RiPagesLine />,
  MdNotificationsActive: <MdNotificationsActive />,
  HiHashtag: <HiHashtag />
};



const transformMenuItems = (modules: any[]): any[] => {
  return modules.map((module) => {
    if (!module.parentId) {
      // 📌 Parent categories - Show as Group Header
      return {
        key: module.slug,
        label: <span className="menu-group">{module.moduleName}</span>,
        type: "group",
        children: module.children?.map((child: any) => ({
          key: child.slug,

          label: (
            < Tooltip title={child.moduleName} >
              {child.modulePath && child.modulePath.trim() === "/settings/global-settings" ? (
                <Link to={child.modulePath.trim()}>{child.moduleName}</Link>
              ) : (
                child.moduleName
              )}
            </ Tooltip >
          ),


          icon:
            (
              < Tooltip title={child.moduleName} >
                {iconMap[child.moduleIcon]}
              </ Tooltip >
            ),
          children: child.children && child.children.length > 0 ? transformMenuItems(child.children) : undefined,
        })),
      };
    } else {
      // 📌 Normal clickable menu items
      return {
        key: module.slug,
        label:
          (
            < Tooltip title={module.moduleName} >
              {
                module.modulePath ? <Link to={module.modulePath.trim()}>{module.moduleName}</Link> : module.moduleName
              }
            </ Tooltip >
          ),

        icon:
          (
            < Tooltip title={module.moduleName} >
              {
                iconMap[module.moduleIcon]
              }
            </ Tooltip >
          ),
        children: module.children && module.children.length > 0 ? transformMenuItems(module.children) : undefined,
      };
    }
  });
};

const Sidebar = ({ collapsed }: { collapsed: boolean; setCollapsed?: (collapsed: boolean) => void }) => {
  const [menuItems, setMenuItems] = useState<any[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const redLoaderIcon = <LoadingOutlined style={{ fontSize: 24, color: "red" }} spin />;
  const [selectedKeys, setSelectedKeys] = useState<string[]>([]);
  const [openKeys, setOpenKeys] = useState<string[]>([]);


  useEffect(() => {
    const storedSelectedKey = localStorage.getItem("selectedMenuKey");
    const storedOpenKeys = localStorage.getItem("openMenuKeys");

    // Only restore if session storage has values
    if (storedSelectedKey) {
      setSelectedKeys([storedSelectedKey]);
    } else {
      setSelectedKeys([]); // Clear selection if no value in session
    }

    if (storedOpenKeys) {
      setOpenKeys(JSON.parse(storedOpenKeys));
    } else {
      setOpenKeys([]); // Clear open keys if no value in session
    }
  }, [location.pathname]); // Add location.pathname as dependency


  const handleMenuClick = ({ key, keyPath }: { key: string; keyPath: string[] }) => {
    setSelectedKeys([key]);  // ✅ Clicked menu item ko select karo
    setOpenKeys(keyPath.slice(1)); // ✅ Sirf parent ko open rakho

    localStorage.setItem("selectedMenuKey", key); // 🛠 Selected key save karo
    localStorage.setItem("openMenuKeys", JSON.stringify(keyPath.slice(1))); // 🛠 Opened parents save karo

  };

  useEffect(() => {
    const fetchSidebarModules = async () => {


      try {
        const userInfo = localStorage.getItem("CMS_USERINFO");

        if (!userInfo) {
          return;
        }
        const userId = JSON.parse(userInfo).ID;

        const apiUrl = `user/sidebar/modules?userId=${userId}`;

        const response = await featuredFetch<ApiResult<any>>({
          input: apiUrl,
          init: {
            method: "GET",
            headers: {
              "Content-Type": "application/json",
              source: "web-admin",
            },
          },
        });

        localStorage.setItem("Module", JSON.stringify(response?.payload));

        if (response?.status !== 1 || !response.payload) {
          return;
        }

        // 🛠 Transform API response
        const transformedItems = transformMenuItems(response.payload);
        setMenuItems(transformedItems);
      } catch (error) {
        // console.error("Failed to fetch sidebar modules:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchSidebarModules();
  }, []);


  // Add this inside your Sidebar component, after the existing useEffect hooks
  useEffect(() => {
    const findKeysForPath = (path: string, menuItems: any[]): { selectedKey: string, openKeys: string[] } => {
      // If it's the home page, return empty keys
      if (path === "/") {
        return { selectedKey: '', openKeys: [] };
      }

      let result = { selectedKey: '', openKeys: [] as string[] };

      const searchItems = (items: any[], parentKeys: string[] = []) => {
        for (const item of items) {
          if (item.children) {
            searchItems(item.children, [...parentKeys, item.key]);
          }

          if (item.label?.props?.to === path) {
            result = { selectedKey: item.key, openKeys: parentKeys };
            return;
          }

          if (item.label?.type === Link && item.label.props.to === path) {
            result = { selectedKey: item.key, openKeys: parentKeys };
            return;
          }

          if (item.label?.type === Tooltip &&
            item.label.props.children.type === Link &&
            item.label.props.children.props.to === path) {
            result = { selectedKey: item.key, openKeys: parentKeys };
            return;
          }
        }
      };

      searchItems(menuItems);
      return result;
    };

    const currentPath = window.location.pathname;
    const { selectedKey, openKeys } = findKeysForPath(currentPath, menuItems);

    if (currentPath === "/") {
      // Clear selection when on home page
      setSelectedKeys([]);
      setOpenKeys([]);
      localStorage.removeItem("selectedMenuKey");
      localStorage.removeItem("openMenuKeys");
    } else if (selectedKey) {
      // For other pages, set the selection
      setSelectedKeys([selectedKey]);
      setOpenKeys(openKeys);
      localStorage.setItem("selectedMenuKey", selectedKey);
      localStorage.setItem("openMenuKeys", JSON.stringify(openKeys));
    }
  }, [location.pathname, menuItems]);
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const handleResize = () => {
      setIsMobile(window.innerWidth <= 768);
    };

    handleResize(); // initial check
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

    const menuRef = useRef<HTMLDivElement>(null); // Add this ref for the menu container

  // Auto-scroll to selected menu item
  useEffect(() => {
    if (selectedKeys.length > 0 && menuRef.current) {
      // Wait for the menu to render
      setTimeout(() => {
        const selectedElement = menuRef.current?.querySelector('.ant-menu-item-selected');
        if (selectedElement) {
          selectedElement.scrollIntoView({
            behavior: 'smooth',
            block: 'center'
          });
        }
      }, 100);
    }
  }, [selectedKeys, menuItems, collapsed]); // Add dependencies

  return (
    <Sider collapsed={collapsed} className="shadow-md bg-white pt-0" width={isMobile ? "" : '17%'}
    >
      <Link to="/">
        <div className="flex items-center justify-center w-full bg-white">
          {collapsed ? <img src="/images/logo.jpg" alt="logo" className="w-1/2 mt-2 " /> : <img src="/images/logofull.png" alt="full logo" className="w-4/5 mt-2" />}
        </div>
      </Link>
      {loading ? (
        <div className="flex justify-center items-center h-full">
          <Spin indicator={redLoaderIcon} />
        </div>
      ) : (
        <div ref={menuRef} className="h-full  menu-scrollable"> {/* Add this wrapper div */}
          <Menu
            mode="inline"
            className=" h-full px-2 custom-menu"
            items={menuItems}
            selectedKeys={selectedKeys}
            openKeys={openKeys}
            onClick={handleMenuClick}
            onOpenChange={(keys) => {
              setOpenKeys(keys);
              localStorage.setItem("openMenuKeys", JSON.stringify(keys));
            }}
          />
        </div>

      )}
    </Sider>
  );
};

export default Sidebar;