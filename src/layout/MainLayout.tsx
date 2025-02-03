// import  { useState, useEffect } from "react";
// import "./MainLayout.css";

// import { Outlet, Link } from "react-router-dom";
// import {
//   MenuFoldOutlined,
//   MenuUnfoldOutlined,
//   DashboardOutlined,
//   GlobalOutlined,
//   UsergroupAddOutlined,
//   QuestionCircleOutlined,
//   MailOutlined,
//   DollarOutlined,
//   SettingOutlined,
// } from "@ant-design/icons";
// import { GoDotFill } from "react-icons/go";
// import { Layout, Menu, Button, Drawer,Tooltip } from "antd";
// import { SiWebex, SiWebmoney } from "react-icons/si";
// import Profile from "../components/Profile";
// import { GiNewspaper } from "react-icons/gi";
// import { MdOutlineSupportAgent, MdOutlineVideoLibrary } from "react-icons/md";
// import { TbReportSearch } from "react-icons/tb";
// import { FaIndianRupeeSign } from "react-icons/fa6";
// import { LuReceiptIndianRupee } from "react-icons/lu";
// import { FaHome } from "react-icons/fa";

// const { Header, Sider, Content } = Layout;

// const MainLayout = () => {
//   const [collapsed, setCollapsed] = useState(false);
//   const [drawerVisible, setDrawerVisible] = useState(false);
//   const [isMobile, setIsMobile] = useState(false);

//   useEffect(() => {
//     const handleResize = () => {
//       setIsMobile(window.innerWidth <= 800);
//     };

//     handleResize();
//     window.addEventListener("resize", handleResize);

//     return () => {
//       window.removeEventListener("resize", handleResize);
//     };
//   }, []);


  // const menuItems = [
  //   {
  //     key: "analysis-reports",
  //     type: "group" as const,
  //     label: "ANALYSIS & REPORTS",
  //     icon: <DashboardOutlined />,
  //     children: [
  //       {
  //         key: "dashboard",
  //         label:"Dashboard",
  //         icon: <DashboardOutlined />,
  //         children: [
  //           {
  //             key: "site-traffic", label: <Link to="/dashboard/site-traffic">Site Traffic</Link>, icon: <GoDotFill />
  //           },
  //           {
  //             key: "article-performance", label: <Link to="/dashboard/article-performance">Article Performance</Link>, icon: <GoDotFill />
  //           },
  //           {
  //             key: "audience-insights", label: <Link to="/dashboard/audience-insights">Audience Insights</Link>, icon: <GoDotFill />
  //           },
  //         ],
  //       },
  //       {
  //         key: "reports",
  //         label: "Reports",
  //         icon: <TbReportSearch />
  //         ,
  //         children: [
  //           {
  //             key: "contributor-report", label: <Link to="/dashboard/contributor-report">Contributor Report</Link>, icon: <GoDotFill />
  //           },
  //           {
  //             key: "category-report", label: <Link to="/dashboard/category-report">Category Report</Link>, icon: <GoDotFill />
  //           },
  //           {
  //             key: "user-report", label: <Link to="/dashboard/user-report">User Report</Link>, icon: <GoDotFill />
  //           },
  //           {
  //             key: "article-report", label: <Link to="/dashboard/article-report">Article Report</Link>, icon: <GoDotFill />
  //           },
  //         ],
  //       },
  //     ],
  //   },
  //   {
  //     key: "newsroom",
  //     type: "group" as const,
  //     label: "NEWSROOM",
  //     icon: <GiNewspaper />,
  //     children: [
  //       {
  //         key: "editorial",
  //         label: "Editorial",
  //         icon: <GiNewspaper />,
  //         children: [
  //           {
  //             key: "news-articles", label: <Link to="/editorial/articles-news">News & Articles</Link>, icon: <GoDotFill />
  //           },
  //           {
  //             key: "categories", label: <Link to="/editorial/category">Categories</Link>, icon: <GoDotFill />
  //           },
  //           {
  //             key: "tags", label: <Link to="/editorial/tags">Tags</Link>, icon: <GoDotFill />
  //           },
  //           {
  //             key: "writers", label: <Link to="/editorial/writers">Writers</Link>, icon: <GoDotFill />
  //           },

  //         ]
  //       },

  //       {
  //         key: "webmaster",
  //         label: "Webmaster",
  //         icon: <SiWebex />,
  //         children: [
  //           { key: "pages", label: <Link to="/webmaster/pages">Pages</Link>, icon: <GoDotFill /> },
  //           { key: "blocks", label: <Link to="/webmaster/blocks">Blocks</Link>, icon: <GoDotFill /> },
  //           { key: "manage-stories", label: <Link to="/newsroom/manage-stories">Manage Stories</Link>, icon: <GoDotFill /> },
  //           { key: "schedule-posts", label: <Link to="/newsroom/schedule-posts">Schedule Posts</Link>, icon: <GoDotFill /> },
  //           { key: "static-content", label: <Link to="/newsroom/static-content">Static Content</Link>, icon: <GoDotFill /> },
  //           { key: "election", label: <Link to="/webmaster/election">Election</Link>, icon: <GoDotFill /> },
  //         ],
  //       },

  //     ],
  //   },
  //   {
  //     key: "library",
  //     type: "group" as const,
  //     label: "LIBRARY",
  //     children: [
  //       {
  //         key: "media",
  //         label: "Media",
  //         icon: <MdOutlineVideoLibrary />,
  //         children: [
  //           { key: "images", label: <Link to="/library/images">Images</Link>, icon: <GoDotFill /> },
  //           { key: "videos", label: <Link to="/library/videos">Videos</Link>, icon: <GoDotFill /> },
  //           { key: "documents", label: <Link to="/library/documents">Documents</Link>, icon: <GoDotFill /> },
  //         ],
  //       },
  //     ],
  //   },
  //   {
  //     key: "performance",
  //     type: "group" as const,
  //     label: "PERFORMANCE",
  //     icon: <GlobalOutlined />,
  //     children: [
  //       {
  //         key: "search-engine-optimization",
  //         label: (
  //           <Tooltip title="Search Engine Optimization">
  //             <span>Search Engine Optimization</span>
  //           </Tooltip>  
  //         ),          icon: <GlobalOutlined />,
  //         children: [
  //           { key: "metatags", label: <Link to="/performance/metatags">Metatags</Link>, icon: <GoDotFill /> },
  //           { key: "sitemap", label: <Link to="/performance/sitemap">Sitemap</Link>, icon: <GoDotFill /> },
  //         ],
  //       },
  //       {
  //         key: "newsletter",
  //         label: "Newsletter",
  //         icon: <MailOutlined />,
  //         children: [
  //           { key: "subscribers", label: <Link to="/performance/newsletter-subscribers">Subscribers</Link>, icon: <GoDotFill /> },
  //           { key: "create-newsletter", label: <Link to="/performance/create-newsletter">Create Newsletter</Link>, icon: <GoDotFill /> },
  //           { key: "manage-newsletter", label: <Link to="/performance/manage-newsletter">Manage Newsletter</Link>, icon: <GoDotFill /> },
  //           { key: "send-newsletter", label: <Link to="/performance/send-newsletter">Send Newsletter</Link>, icon: <GoDotFill /> },
  //         ],
  //       },
  //       {
  //         key: "webinar",
  //         label: "Webinar",
  //         icon: <SiWebmoney />,
  //         children: [
  //           { key: "webinar-subscribers", label: <Link to="/performance/webinar-subscribers">Subscribers</Link>, icon: <GoDotFill /> },
  //           { key: "create-webinar", label: <Link to="/performance/create-webinar">Create Webinar</Link>, icon: <GoDotFill /> },
  //           { key: "manage-webinar", label: <Link to="/performance/manage-webinar">Manage Webinar</Link>, icon: <GoDotFill /> },
  //           { key: "send-invites", label: <Link to="/performance/send-invites">Send Invites</Link>, icon: <GoDotFill /> },
  //         ],
  //       },
  //     ],
  //   },
  //   {
  //     key: "finance",
  //     type: "group" as const,
  //     label: "FINANCE",
  //     icon: <DollarOutlined />,
  //     children: [
  //       {
  //         key: "monetization",
  //         label: "Monetization",
  //         icon: <FaIndianRupeeSign />

  //         ,
  //         children: [
  //           { key: "ad-management", label: <Link to="/finance/ad-management">Ad Management</Link>, icon: <GoDotFill /> },
  //           { key: "ad-campaign", label: <Link to="/finance/ad-campaign">Ad Campaign</Link>, icon: <GoDotFill /> },
  //           { key: "membership", label: <Link to="/finance/ad-campaign">Membership</Link>, icon: <GoDotFill /> }
  //         ],
  //       },
  //       {
  //         key: "payouts",
  //         label: "Payouts",
  //         icon: <LuReceiptIndianRupee />,
  //         children: [
  //           { key: "contributions", label: <Link to="/payouts/contributions">Contributions</Link>, icon: <GoDotFill /> },
  //           { key: "make-payment", label: <Link to="/payouts/makepayment">Make Payment</Link>, icon: <GoDotFill /> },
  //         ],
  //       },
  //     ],
  //   },
  //   {
  //     key: "settings",
  //     type: "group" as const,
  //     label: "SETTINGS",
  //     icon: <SettingOutlined />,
  //     children: [
  //       {
  //         key: "user-management",
  //         label: "User Management",
  //         icon: <UsergroupAddOutlined />,
  //         children: [
  //           { key: "users", label: <Link to="/settings/user-management/users">Users</Link>, icon: <GoDotFill /> },
  //           { key: "roles", label: <Link to="/settings/user-management/roles">Roles</Link>, icon: <GoDotFill /> },
  //           { key: "modules", label: <Link to="/settings/user-management/modules">Modules</Link>, icon: <GoDotFill /> },
  //         ],
  //       },
  //       { key: "global-settings", label: <Link to="/settings/global-settings">Global Settings</Link>, icon: <SettingOutlined /> },
  //       {
  //         key: "logs",
  //         label: "Logs",
  //         icon: <QuestionCircleOutlined />,
  //         children: [
  //           { key: "news-articles", label: <Link to="/settings/logs/news-articles">News & Articles</Link>, icon: <GoDotFill /> },
  //           { key: "user-access", label: <Link to="/settings/logs/user-access">User Access</Link>, icon: <GoDotFill /> },
  //         ],
  //       },
  //       {
  //         key: "help-support",
  //         label: "Help & Support",
  //         icon: <MdOutlineSupportAgent />
  //         ,
  //         children: [
  //           { key: "grievances", label: <Link to="/settings/help-support/grievances">Grievances</Link>, icon: <GoDotFill /> },
  //           { key: "contacts", label: <Link to="/settings/help-support/contacts">Contacts</Link>, icon: <GoDotFill /> },
  //           { key: "documentation", label: <Link to="/settings/help-support/documentation">Documentation</Link>, icon: <GoDotFill /> },
  //         ],
  //       },
  //     ],
  //   },
  // ];

//   return (
//     <Layout className="w-full h-screen bg-[#F0F5F9]">
//       {isMobile ? (
//         <Drawer
//           placement="left"
//           closable={false}
//           onClose={() => setDrawerVisible(false)}
//           open={drawerVisible}
//           width={290}
//           className="bg-white rounded-xl container"
//           bodyStyle={{ padding: 0 }}
//         >
//           <Button
//             type="text"
//             onClick={() => setDrawerVisible(false)}
//             icon={<MenuFoldOutlined />}
//           />
//           <Menu mode="inline" className="w-full h-full bg-white custom-menu" items={menuItems} />
//         </Drawer>
//       ) : (
//         <Sider
//           trigger={null}
//           collapsible
//           collapsed={collapsed}
//           className="shadow-md bg-white pt-0"
//           width={220}
//         >
//           <Link to="/"  >
//             <div className="flex items-center justify-center w-full bg-white ">

//               {collapsed ? (
//                 <img
//                   src="/images/logo.jpg"
//                   alt="logo"
//                   className="w-1/2 mt-2"
//                 />
//               ) : (
//                 <img
//                   src="/images/logofull.png"
//                   alt="full logo"
//                   className="w-4/5 mt-2"
//                 />
//               )}
//             </div>
//           </Link>

//           <Menu
//             mode="inline"
//             className="menu-scrollable h-full px-2 custom-menu"
//             items={menuItems}
//           />
//         </Sider>
//       )}

//       <Layout className="bg-gray-100">
//         <Header className="p-0 bg-white sticky top-0 z-10">
//           <div className="flex items-center justify-between pr-5">

//             <div className="flex justify-center items-center gap-4">
//               <Button
//                 type="text"
//                 className=""
//                 icon={collapsed ? <MenuUnfoldOutlined /> : <MenuFoldOutlined />}
//                 onClick={() => {
//                   if (isMobile) {
//                     setDrawerVisible(true);
//                   } else {
//                     setCollapsed(!collapsed);
//                   }
//                 }}
//               />
//               <Link to="/" className="hover:text-red-500"><FaHome size={20} />
//               </Link>
//             </div>
//             <Profile />
//           </div>
//         </Header>
//         <Content className="content-scrollable overflow-auto p-5">
//           <Outlet />
//         </Content>
//       </Layout>
//     </Layout>
//   );
// };

// export default MainLayout;




// import { useState, useEffect } from "react";
// import { Outlet, Link } from "react-router-dom";
// import { MenuFoldOutlined, MenuUnfoldOutlined } from "@ant-design/icons";
// import { Button, Drawer, Layout } from "antd";
// import { FaHome } from "react-icons/fa";
// import "./MainLayout.css";

// import Profile from "../components/Profile";
// import Sidebar from "./Sidebar";
// import { Footer } from "antd/es/layout/layout";

// const { Header, Content } = Layout;

// const MainLayout = () => {
//   const [collapsed, setCollapsed] = useState(false);
//   const [drawerVisible, setDrawerVisible] = useState(false);
//   const [isMobile, setIsMobile] = useState(false);

//   useEffect(() => {
//     const handleResize = () => {
//       setIsMobile(window.innerWidth <= 800);
//     };

//     handleResize();
//     window.addEventListener("resize", handleResize);

//     return () => {
//       window.removeEventListener("resize", handleResize);
//     };
//   }, []);

//   return (
//     <Layout className="w-full h-screen bg-[#F0F5F9]">
//       {isMobile ? (
//         <Drawer
//           placement="left"
//           closable={false}
//           onClose={() => setDrawerVisible(false)}
//           open={drawerVisible}
//           width={290}
//           className="bg-white rounded-xl container"
//           bodyStyle={{ padding: 0 }}
//         >
//           <Button
//             type="text"
//             onClick={() => setDrawerVisible(false)}
//             icon={<MenuFoldOutlined />}
//           />
//           <Sidebar collapsed={false} />
//         </Drawer>
//       ) : (
//         <Sidebar collapsed={collapsed} setCollapsed={setCollapsed} />
//       )}

//       <Layout className="bg-gray-100">
//         <Header className="p-0 bg-white sticky top-0 z-10">
//           <div className="flex items-center justify-between pr-5">
//             <div className="flex justify-center items-center gap-4">
//               <Button
//                 type="text"
//                 icon={collapsed ? <MenuUnfoldOutlined /> : <MenuFoldOutlined />}
//                 onClick={() => {
//                   if (isMobile) {
//                     setDrawerVisible(true);
//                   } else {
//                     setCollapsed(!collapsed);
//                   }
//                 }}
//               />
//               <Link to="/" className="hover:text-red-500">
//                 <FaHome size={20} />
//               </Link>
//             </div>
//             <Profile />
//           </div>
//         </Header>
//         <Content className=" relative content-scrollable overflow-auto p-5">
//           <Outlet />
//           <Footer className="absolute bottom-0 left-0 right-0 bg-white p-3 text-center  font-semibold text-red-600">
//           © {new Date().getFullYear()} - Camword Private Limited
//           </Footer>
//         </Content>
//       </Layout>
//     </Layout>
//   );
// };

// export default MainLayout;


import { useState, useEffect } from "react";
import { Outlet, Link } from "react-router-dom";
import { MenuFoldOutlined, MenuUnfoldOutlined } from "@ant-design/icons";
import { Button, Drawer, Layout } from "antd";
import { FaHome } from "react-icons/fa";
import "./MainLayout.css";

import Profile from "../components/Profile";
import Sidebar from "./Sidebar";
import { Footer } from "antd/es/layout/layout";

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
          <Sidebar collapsed={false} />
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
              <Link to="/" className="hover:text-red-500">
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
        <Footer className="bg-white p-3 text-center font-semibold text-red-600">
          © {new Date().getFullYear()} - Camword Private Limited
        </Footer>
      </Layout>
    </Layout>
  );
};

export default MainLayout;
