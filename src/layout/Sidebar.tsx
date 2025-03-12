// import { Link } from "react-router-dom";
// import { Layout, Menu, Tooltip } from "antd";
// import {
//   DashboardOutlined,
//   GlobalOutlined,
//   UsergroupAddOutlined,
//   QuestionCircleOutlined,
//   MailOutlined,
//   DollarOutlined,
//   SettingOutlined,
// } from "@ant-design/icons";
// import { GiNewspaper, GiVote } from "react-icons/gi";
// import { MdArticle, MdCampaign, MdInsights, MdManageHistory, MdOutlineCategory, MdOutlineManageHistory, MdOutlinePages, MdOutlineSubscriptions, MdOutlineSupportAgent, MdOutlineVideoLibrary, MdOutlineVideoSettings, MdOutlineWebhook, MdPayment, MdReportProblem, MdSendTimeExtension, MdSubscriptions } from "react-icons/md";
// import { TbReportSearch, TbSitemap } from "react-icons/tb";
// import { FaBuildingUser, FaIndianRupeeSign } from "react-icons/fa6";
// import { LuReceiptIndianRupee, LuTags } from "react-icons/lu";
// import { SiCodeblocks, SiNginxproxymanager, SiWebex, } from "react-icons/si";
// import { LiaSitemapSolid } from "react-icons/lia";
// import { RiAdvertisementLine, RiArticleFill, RiContactsBookLine, RiUserSearchLine, RiUserSettingsLine } from "react-icons/ri";
// import { FaRegFileAlt, FaRegImages, FaRegNewspaper, FaUserLock, FaUserPlus } from "react-icons/fa";
// import { IoCreate, IoCreateOutline, IoDocumentsOutline, IoPricetagsOutline } from "react-icons/io5";
// import { TfiWrite } from "react-icons/tfi";
// import { GrScheduleNew, GrUserManager } from "react-icons/gr";
// import { BiBookContent, BiCategory, BiMailSend } from "react-icons/bi";
// import { TiNews } from "react-icons/ti";
// import { AiOutlineGift } from "react-icons/ai";
// import { HiOutlineUsers } from "react-icons/hi";

// const { Sider } = Layout;

// const Sidebar = ({ collapsed }: { collapsed: boolean; setCollapsed?: (collapsed: boolean) => void }) => {







//   const menuItems = [
//     {
//       key: "analysis-reports",
//       type: "group" as const,
//       label: "ANALYSIS & REPORTS",
//       icon: <DashboardOutlined />,
//       children: [
//         {
//           key: "dashboard",
//           label: "Dashboard",
//           icon: <DashboardOutlined />,
//           children: [
//             {
//               key: "site-traffic", label: <Link to="/dashboard/site-traffic">Site Traffic</Link>, icon: <LiaSitemapSolid />

//             },
//             {
//               key: "article-performance", label: <Link to="/dashboard/article-performance">Article Performance</Link>, icon: <RiArticleFill />

//             },
//             {
//               key: "audience-insights", label: <Link to="/dashboard/audience-insights">Audience Insights</Link>, icon: <MdInsights />

//             },
//           ],
//         },
//         {
//           key: "reports",
//           label: "Reports",
//           icon: <TbReportSearch />
//           ,
//           children: [
//              { key: "contributor-report", label: <Link to="/dashboard/contributor-report">Contributor Report</Link>, icon: <RiUserSearchLine /> },
//             { key: "category-report", label: <Link to="/dashboard/category-report">Category Report</Link>, icon: <BiCategory /> },
//             { key: "user-report", label: <Link to="/dashboard/user-report">User Report</Link>, icon: <HiOutlineUsers /> },
//             { key: "article-report", label: <Link to="/dashboard/article-report">Article Report</Link>, icon: <MdArticle /> },

//           ],
//         },
//       ],
//     },
//     {
//       key: "newsroom",
//       type: "group" as const,
//       label: "NEWSROOM",
//       icon: <GiNewspaper />,
//       children: [
//         {
//           key: "editorial",
//           label: "Editorial",
//           icon: <FaRegNewspaper />
//           ,
//           children: [
//             {
//               key: "news-articles", label: <Link to="/editorial/articles-news">News & Articles</Link>, icon: <GiNewspaper />

//             },
//             {
//               key: "categories", label: <Link to="/editorial/category">Categories</Link>, icon: <MdOutlineCategory />

//             },
//             {
//               key: "tags", label: <Link to="/editorial/tags">Tags</Link>, icon: <IoPricetagsOutline />

//             },
//             {
//               key: "writers", label: <Link to="/editorial/writers">Writers</Link>, icon: <TfiWrite />


//             },

//           ]
//         },

//         {
//           key: "webmaster",
//           label: "Webmaster",
//           icon: <SiWebex />,
//           children: [
//             {
//               key: "pages", label: <Link to="/webmaster/pages">Pages</Link>, icon: <MdOutlinePages />
//             },
//             {
//               key: "blocks", label: <Link to="/webmaster/blocks">Blocks</Link>, icon: <SiCodeblocks />
//             },
//             {
//               key: "manage-stories", label: <Link to="/newsroom/manage-stories">Manage Stories</Link>, icon: <MdManageHistory />
//             },
//             {
//               key: "schedule-posts", label: <Link to="/newsroom/schedule-posts">Schedule Posts</Link>, icon: <GrScheduleNew />
//             },
//             {
//               key: "static-content", label: <Link to="/newsroom/static-content">Static Content</Link>, icon: <BiBookContent />
//             },
//             {
//               key: "election", label: <Link to="/webmaster/election">Election</Link>, icon: <GiVote />
//             },
//           ],
//         },

//       ],
//     },
//     {
//       key: "library",
//       type: "group" as const,
//       label: "LIBRARY",
//       children: [
//         {
//           key: "media",
//           label: "Media",
//           icon: <MdOutlineVideoLibrary />,
//           children: [
//             {
//               key: "images", label: <Link to="/library/images">Images</Link>, icon: <FaRegImages />
//             },
//             {
//               key: "videos", label: <Link to="/library/videos">Videos</Link>, icon: <MdOutlineVideoSettings />
//             },
//             {
//               key: "documents", label: <Link to="/library/documents">Documents</Link>, icon: <IoDocumentsOutline />
//             },
//           ],
//         },
//       ],
//     },
//     {
//       key: "performance",
//       type: "group" as const,
//       label: "PERFORMANCE",
//       icon: <GlobalOutlined />,
//       children: [
//         {
//           key: "search-engine-optimization",
//           label: (
//             <Tooltip title="Search Engine Optimization">
//               <span>Search Engine Optimization</span>
//             </Tooltip>
//           ), icon: <GlobalOutlined />,
//           children: [
//             {
//               key: "metatags", label: <Link to="/performance/metatags">Metatags</Link>, icon: <LuTags />
//             },
//             {
//               key: "sitemap", label: <Link to="/performance/sitemap">Sitemap</Link>, icon: <TbSitemap />
//             },
//           ],
//         },
//         {
//           key: "newsletter",
//           label: "Newsletter",
//           icon: <MailOutlined />,
//           children: [
//             {
//               key: "subscribers", label: <Link to="/performance/newsletter-subscribers">Subscribers</Link>, icon: <MdOutlineSubscriptions />
//             },
//             {
//               key: "create-newsletter", label: <Link to="/performance/create-newsletter">Create Newsletter</Link>, icon: <IoCreateOutline />
//             },
//             {
//               key: "manage-newsletter", label: <Link to="/performance/manage-newsletter">Manage Newsletter</Link>, icon: <MdOutlineManageHistory />
//             },
//             {
//               key: "send-newsletter", label: <Link to="/performance/send-newsletter">Send Newsletter</Link>, icon: <BiMailSend />
//             },
//           ],
//         },
//         {
//           key: "webinar",
//           label: "Webinar",
//           icon: <MdOutlineWebhook />
//           ,
//           children: [
//             {
//               key: "subscribers", label: <Link to="/performance/webinar-subscribers">Subscribers</Link>, icon: <MdSubscriptions />
//             },
//             {
//               key: "create-webinar", label: <Link to="/performance/create-webinar">Create Webinar</Link>, icon: <IoCreate />
//             },
//             {
//               key: "manage-webinar", label: <Link to="/performance/manage-webinar">Manage Webinar</Link>, icon: <SiNginxproxymanager />
//             },
//             {
//               key: "send-invites", label: <Link to="/performance/send-invites">Send Invites</Link>, icon: <MdSendTimeExtension />
//             },
//           ],
//         },
//       ],
//     },
//     {
//       key: "finance",
//       type: "group" as const,
//       label: "FINANCE",
//       icon: <DollarOutlined />,
//       children: [
//         {
//           key: "monetization",
//           label: "Monetization",
//           icon: <FaIndianRupeeSign />

//           ,
//           children: [
//             { key: "ad-management", label: <Link to="/finance/ad-management">Ad Management</Link>, icon: <RiAdvertisementLine
//                /> },
//             { key: "ad-campaign", label: <Link to="/finance/ad-campaign">Ad Campaign</Link>, icon: <MdCampaign
//                /> },
//             { key: "membership", label: <Link to="/monetization/membership">Membership</Link>, icon: <FaUserPlus /> },

//           ],
//         },
//         {
//           key: "payouts",
//           label: "Payouts",
//           icon: <LuReceiptIndianRupee />,
//           children: [
//             { key: "contributions", label: <Link to="/payouts/contributions">Contributions</Link>, icon: <AiOutlineGift /> },
//             { key: "make-payment", label: <Link to="/payouts/makepayment">Make Payment</Link>, icon: <MdPayment /> },

//           ],
//         },
//       ],
//     },
//     {
//       key: "settings",
//       type: "group" as const,
//       label: "SETTINGS",
//       icon: <SettingOutlined />,
//       children: [
//         {
//           key: "user-management",
//           label: "User Management",
//           icon: <UsergroupAddOutlined />,
//           children: [
//             {
//               key: "users", label: <Link to="/settings/user-management/users">Users</Link>, icon: <GrUserManager />
//             },
//             {
//               key: "roles", label: <Link to="/settings/user-management/roles">Roles</Link>, icon: <RiUserSettingsLine />
//             },
//             {
//               key: "modules", label: <Link to="/settings/user-management/modules">Modules</Link>, icon: <FaBuildingUser />
//             },
//           ],
//         },
//         { key: "global-settings", label: <Link to="/settings/global-settings">Global Settings</Link>, icon: <SettingOutlined /> },
//         {
//           key: "logs",
//           label: "Logs",
//           icon: <QuestionCircleOutlined />,
//           children: [
//             {
//               key: "news-articles", label: <Link to="/settings/logs/news-articles">News & Articles</Link>, icon: <TiNews />
//             },
//             {
//               key: "user-access", label: <Link to="/settings/logs/user-access">User Access</Link>, icon: <FaUserLock />
//             },
//           ],
//         },
//         {
//           key: "help-support",
//           label: "Help & Support",
//           icon: <MdOutlineSupportAgent />
//           ,
//           children: [
//             { key: "grievances", label: <Link to="/settings/help-support/grievances">Grievances</Link>, icon: <MdReportProblem /> },
//             { key: "contacts", label: <Link to="/settings/help-support/contacts">Contacts</Link>, icon: <RiContactsBookLine /> },
//             { key: "documentation", label: <Link to="/settings/help-support/documentation">Documentation</Link>, icon: <FaRegFileAlt /> },
//           ],
//         },
//       ],
//     },
//   ];


//   return (
//     <Sider
//       trigger={null}
//       collapsible
//       collapsed={collapsed}
//       className="shadow-md bg-white pt-0"
//       width={220}
//     >
//       <Link to="/">
//         <div className="flex items-center justify-center w-full bg-white ">
//           {collapsed ? (
//             <img src="/images/logo.jpg" alt="logo" className="w-1/2 mt-2" />
//           ) : (
//             <img src="/images/logofull.png" alt="full logo" className="w-4/5 mt-2" />
//           )}
//         </div>
//       </Link>
//       <Menu mode="inline" className="menu-scrollable h-full px-2 custom-menu" items={menuItems} />
//     </Sider>
//   );
// };

// export default Sidebar;



// import { Link } from "react-router-dom";
// import { Layout, Menu, Spin, Tooltip } from "antd";
// import { useEffect, useState } from "react";
// import {
//   DashboardOutlined,
//   GlobalOutlined,
//   UsergroupAddOutlined,
//   SettingOutlined,
//   MailOutlined,
//   QuestionCircleOutlined,
//   LoadingOutlined,
// } from "@ant-design/icons";
// import { GiNewspaper, GiVote } from "react-icons/gi";
// import { RiAdvertisementLine, RiArticleFill, RiContactsBookLine, RiPagesLine, RiUserSearchLine, RiUserSettingsLine } from "react-icons/ri";
// import { LiaSitemapSolid } from "react-icons/lia";
// import { MdArticle, MdOutlineWebhook, MdInsights, MdOutlineCategory, MdOutlinePages, MdManageHistory, MdOutlineVideoLibrary, MdOutlineVideoSettings, MdOutlineSubscriptions, MdOutlineManageHistory, MdSubscriptions, MdSendTimeExtension, MdCampaign, MdPayment, MdOutlineSupportAgent, MdReportProblem } from "react-icons/md";
// import { HiOutlineUsers } from "react-icons/hi";
// import { FaRegNewspaper, FaIndianRupeeSign, FaRegImages, FaUserPlus, FaBuildingUser, FaUserLock } from "react-icons/fa6";
// import { SiCodeblocks, SiNginxproxymanager, SiWebex } from "react-icons/si";
// import { BiBookContent, BiCategory, BiMailSend } from "react-icons/bi";
// import { TbReportSearch, TbSitemap } from "react-icons/tb";
// import { LuReceiptIndianRupee, LuTags } from "react-icons/lu";
// import featuredFetch from "../utils/featured-fetch";
// import { ApiResult } from "../utils/api-common";
// import { IoCreate, IoCreateOutline, IoDocumentsOutline, IoPricetagsOutline } from "react-icons/io5";
// import { TfiWrite } from "react-icons/tfi";
// import { GrScheduleNew, GrUserManager } from "react-icons/gr";
// import { AiOutlineGift } from "react-icons/ai";
// import { TiNews } from "react-icons/ti";
// import { FaRegFileAlt } from "react-icons/fa";
// import { SlPeople } from "react-icons/sl";
// import { CgMenuGridO } from "react-icons/cg";

// const { Sider } = Layout;

// // Icons mapping
// const iconMap: Record<string, JSX.Element> = {
//   DashboardOutlined: <DashboardOutlined />,
//   GlobalOutlined: <GlobalOutlined />,
//   UsergroupAddOutlined: <UsergroupAddOutlined />,
//   SettingOutlined: <SettingOutlined />,
//   GiNewspaper: <GiNewspaper />,
//   RiArticleFill: <RiArticleFill />,
//   LiaSitemapSolid: <LiaSitemapSolid />,
//   MdArticle: <MdArticle />,
//   MdOutlineWebhook: <MdOutlineWebhook />,
//   MdInsights: <MdInsights />,
//   HiOutlineUsers: <HiOutlineUsers />,
//   FaRegNewspaper: <FaRegNewspaper />,
//   FaIndianRupeeSign: <FaIndianRupeeSign />,
//   SiWebex: <SiWebex />,
//   BiCategory: <BiCategory />,
//   TbReportSearch: <TbReportSearch />,
//   RiUserSearchLine: <RiUserSearchLine />,
//   LuReceiptIndianRupee: <LuReceiptIndianRupee />,
//   MailOutlined: <MailOutlined />,
//   MdOutlineCategory: <MdOutlineCategory />,
//   IoPricetagsOutline: <IoPricetagsOutline />,
//   TfiWrite: <TfiWrite />,
//   MdOutlinePages: <MdOutlinePages />,
//   SiCodeblocks: <SiCodeblocks />,
//   MdManageHistory: <MdManageHistory />,
//   GrScheduleNew: <GrScheduleNew />,
//   BiBookContent: <BiBookContent />,
//   GiVote: <GiVote />,
//   MdOutlineVideoLibrary: <MdOutlineVideoLibrary />,
//   FaRegImages: <FaRegImages />,
//   MdOutlineVideoSettings: <MdOutlineVideoSettings />,
//   IoDocumentsOutline: <IoDocumentsOutline />,
//   LuTags: <LuTags />,
//   TbSitemap: <TbSitemap />,
//   MdOutlineSubscriptions: <MdOutlineSubscriptions />,
//   IoCreateOutline: <IoCreateOutline />,
//   MdOutlineManageHistory: <MdOutlineManageHistory />,
//   BiMailSend: <BiMailSend />,
//   MdSubscriptions: <MdSubscriptions />,
//   IoCreate: <IoCreate />,
//   SiNginxproxymanager: <SiNginxproxymanager />,
//   MdSendTimeExtension: <MdSendTimeExtension />,
//   RiAdvertisementLine: <RiAdvertisementLine />,
//   MdCampaign: <MdCampaign />,
//   FaUserPlus: <FaUserPlus />,
//   AiOutlineGift: <AiOutlineGift />,
//   MdPayment: <MdPayment />,
//   GrUserManager: <GrUserManager />,
//   RiUserSettingsLine: <RiUserSettingsLine />,
//   FaBuildingUser: <FaBuildingUser />,
//   QuestionCircleOutlined: <QuestionCircleOutlined />,
//   TiNews: <TiNews />,
//   FaUserLock: <FaUserLock />,
//   MdOutlineSupportAgent: <MdOutlineSupportAgent />,
//   MdReportProblem: <MdReportProblem />,
//   RiContactsBookLine: <RiContactsBookLine />,
//   FaRegFileAlt: <FaRegFileAlt />,
//   SlPeople:<SlPeople/>,
//   CgMenuGridO:<CgMenuGridO/>,
//   RiPagesLine:<RiPagesLine/>
// };



// const transformMenuItems = (modules: any[]): any[] => {
//   return modules.map((module) => {
//     if (!module.parentId) {
//       // 📌 Parent categories - Show as Group Header
//       return {
//         key: module.moduleId,
//         label: <span className="menu-group">{module.moduleName}</span>,
//         type: "group",
//         children: module.children?.map((child: any) => ({
//           key: child.moduleId,
//           // label: child.modulePath ? <Link to={child.modulePath.trim()}>{child.moduleName}</Link> : child.moduleName,
//           label: (
//             < Tooltip title={child.moduleName} >
//               {child.moduleName}
//             </ Tooltip >
//           ),


//           icon:
//             (
//               < Tooltip title={child.moduleName} >
//                 {iconMap[child.moduleIcon]}
//               </ Tooltip >
//             ),
//           children: child.children && child.children.length > 0 ? transformMenuItems(child.children) : undefined,
//         })),
//       };
//     } else {
//       // 📌 Normal clickable menu items
//       return {
//         key: module.moduleId,
//         label:
//           (
//             < Tooltip title={module.moduleName} >
//               {
//                 module.modulePath ? <Link to={module.modulePath.trim()}>{module.moduleName}</Link> : module.moduleName
//               }
//             </ Tooltip >
//           ),

//         icon:
//           (
//             < Tooltip title={module.moduleName} >
//               {
//                 iconMap[module.moduleIcon]
//               }
//             </ Tooltip >
//           ),
//         children: module.children && module.children.length > 0 ? transformMenuItems(module.children) : undefined,
//       };
//     }
//   });
// };

// const Sidebar = ({ collapsed }: { collapsed: boolean; setCollapsed?: (collapsed: boolean) => void }) => {
//   const [menuItems, setMenuItems] = useState<any[]>([]);
//   const [loading, setLoading] = useState<boolean>(true);
//   const redLoaderIcon = <LoadingOutlined style={{ fontSize: 24, color: "red" }} spin />;


//   useEffect(() => {
//     const fetchSidebarModules = async () => {


//       try {
//         const userInfo = localStorage.getItem("CMS_USERINFO");

//         if (!userInfo) {
//           console.error("User info not found in localStorage");
//           return;
//         }
//         const userId = JSON.parse(userInfo).ID;

//         const apiUrl = `user/sidebar/modules?userId=${userId}`;

//         const response = await featuredFetch<ApiResult<any>>({
//           input: apiUrl,
//           init: {
//             method: "GET",
//             headers: {
//               "Content-Type": "application/json",
//               source: "web-admin",
//             },
//           },
//         });

//         localStorage.setItem("Module", JSON.stringify(response?.payload));

//         if (response?.status !== 1 || !response.payload) {
//           console.warn("Invalid response format", response);
//           return;
//         }

//         // 🛠 Transform API response
//         const transformedItems = transformMenuItems(response.payload);
//         setMenuItems(transformedItems);
//       } catch (error) {
//         console.error("Failed to fetch sidebar modules:", error);
//       } finally {
//         setLoading(false);
//       }
//     };


//     fetchSidebarModules();
//   }, []);

//   return (
//     <Sider collapsed={collapsed} className="shadow-md bg-white pt-0" width={220}>
//       <Link to="/">
//         <div className="flex items-center justify-center w-full bg-white">
//           {collapsed ? <img src="/images/logo.jpg" alt="logo" className="w-1/2 mt-2" /> : <img src="/images/logofull.png" alt="full logo" className="w-4/5 mt-2" />}
//         </div>
//       </Link>
//       {loading ? (
//         <div className="flex justify-center items-center h-full">
//           <Spin indicator={redLoaderIcon} />
//         </div>
//       ) : (
//         <Menu mode="inline" className="menu-scrollable h-full px-2 custom-menu" items={menuItems} />
//       )}
//     </Sider>
//   );
// };

// export default Sidebar;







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
import { RiAdvertisementLine, RiArticleFill, RiContactsBookLine, RiPagesLine, RiUserSearchLine, RiUserSettingsLine } from "react-icons/ri";
import { LiaSitemapSolid } from "react-icons/lia";
import { MdArticle, MdOutlineWebhook, MdInsights, MdOutlineCategory, MdOutlinePages, MdManageHistory, MdOutlineVideoLibrary, MdOutlineVideoSettings, MdOutlineSubscriptions, MdOutlineManageHistory, MdSubscriptions, MdSendTimeExtension, MdCampaign, MdPayment, MdOutlineSupportAgent, MdReportProblem } from "react-icons/md";
import { HiOutlineUsers } from "react-icons/hi";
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
  RiPagesLine: <RiPagesLine />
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
    const storedSelectedKey = localStorage.getItem("selectedMenuKey");
    const storedOpenKeys = localStorage.getItem("openMenuKeys");

    if (storedSelectedKey) setSelectedKeys([storedSelectedKey]); // ✅ Selected item restore
    if (storedOpenKeys) setOpenKeys(JSON.parse(storedOpenKeys)); // ✅ Parent expansion restore
  }, []);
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
          console.error("User info not found in localStorage");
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
          console.warn("Invalid response format", response);
          return;
        }

        // 🛠 Transform API response
        const transformedItems = transformMenuItems(response.payload);
        setMenuItems(transformedItems);
      } catch (error) {
        console.error("Failed to fetch sidebar modules:", error);
      } finally {
        setLoading(false);
      }
    };


    fetchSidebarModules();
  }, []);

  return (
    <Sider collapsed={collapsed} className="shadow-md bg-white pt-0" width={220}>
      <Link to="/">
        <div className="flex items-center justify-center w-full bg-white">
          {collapsed ? <img src="/images/logo.jpg" alt="logo" className="w-1/2 mt-2" /> : <img src="/images/logofull.png" alt="full logo" className="w-4/5 mt-2" />}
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
          selectedKeys={selectedKeys}  // ✅ Selected item maintain karega
          openKeys={openKeys}  // ✅ Parent expanded maintain karega
          onClick={handleMenuClick}  // 🛠 Selection & Expansion save karega
          onOpenChange={(keys) => {
            setOpenKeys(keys);
            localStorage.setItem("openMenuKeys", JSON.stringify(keys));
          }}
        />

      )}
    </Sider>
  );
};

export default Sidebar;