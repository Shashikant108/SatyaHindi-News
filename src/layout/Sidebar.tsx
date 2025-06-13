
import { Link } from "react-router-dom";
import { Layout, Menu, Spin, Tooltip } from "antd";
import { useEffect, useState } from "react";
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
  RiChatSettingsLine:<RiChatSettingsLine/>,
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
  MdNotificationsActive: <MdNotificationsActive/>,
  HiHashtag: <HiHashtag/>
};



const transformMenuItems = (modules: any[]): any[] => {
  return modules.map((module) => {
    if (!module.parentId) {
      // 📌 Parent categories - Show as Group Header
      return {
        key: module.moduleId,
        label: <span className="menu-group">{module.moduleName}</span>,
        type: "group",
        children: module.children?.map((child: any) => ({
          key: child.moduleId,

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
        key: module.moduleId,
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
    const storedSelectedKey = sessionStorage.getItem("selectedMenuKey");
    const storedOpenKeys = sessionStorage.getItem("openMenuKeys");
    // const storedSelectedKey = localStorage.getItem("selectedMenuKey");
    // const storedOpenKeys = localStorage.getItem("openMenuKeys");

    if (storedSelectedKey) setSelectedKeys([storedSelectedKey]); // ✅ Selected item restore
    if (storedOpenKeys) setOpenKeys(JSON.parse(storedOpenKeys)); // ✅ Parent expansion restore
  }, []);
  const handleMenuClick = ({ key, keyPath }: { key: string; keyPath: string[] }) => {
    setSelectedKeys([key]);  // ✅ Clicked menu item ko select karo
    setOpenKeys(keyPath.slice(1)); // ✅ Sirf parent ko open rakho

    // localStorage.setItem("selectedMenuKey", key); // 🛠 Selected key save karo
    // localStorage.setItem("openMenuKeys", JSON.stringify(keyPath.slice(1))); // 🛠 Opened parents save karo
    sessionStorage.setItem("selectedMenuKey", key); 
    sessionStorage.setItem("openMenuKeys", JSON.stringify(keyPath.slice(1))); 
 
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




  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const handleResize = () => {
      setIsMobile(window.innerWidth <= 768);
    };

    handleResize(); // initial check
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);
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
        <Menu
          mode="inline"
          className="menu-scrollable h-full px-2 custom-menu"
          items={menuItems}
          selectedKeys={selectedKeys} 
          openKeys={openKeys}  
          onClick={handleMenuClick}  
          onOpenChange={(keys) => {
            setOpenKeys(keys);
            sessionStorage.setItem("openMenuKeys", JSON.stringify(keys));
          }}
        />

      )}
    </Sider>
  );
};

export default Sidebar;