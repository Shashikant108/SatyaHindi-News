import { Link } from "react-router-dom";
import { Layout, Menu, Tooltip } from "antd";
import {
  DashboardOutlined,
  GlobalOutlined,
  UsergroupAddOutlined,
  QuestionCircleOutlined,
  MailOutlined,
  DollarOutlined,
  SettingOutlined,
} from "@ant-design/icons";
import { GoDotFill } from "react-icons/go";
import { GiNewspaper, GiVote } from "react-icons/gi";
import { MdInsights, MdManageHistory, MdOutlineCategory, MdOutlineManageHistory, MdOutlinePages, MdOutlineSubscriptions, MdOutlineSupportAgent, MdOutlineVideoLibrary, MdOutlineVideoSettings, MdOutlineWebhook, MdSendTimeExtension, MdSubscriptions } from "react-icons/md";
import { TbReportSearch, TbSitemap } from "react-icons/tb";
import { FaIndianRupeeSign } from "react-icons/fa6";
import { LuReceiptIndianRupee, LuTags } from "react-icons/lu";
import { SiCodeblocks, SiNginxproxymanager, SiWebex,  } from "react-icons/si";
import { LiaSitemapSolid } from "react-icons/lia";
import { RiArticleFill } from "react-icons/ri";
import { FaRegImages, FaRegNewspaper } from "react-icons/fa";
import { IoCreate, IoCreateOutline, IoDocumentsOutline, IoPricetagsOutline } from "react-icons/io5";
import { TfiWrite } from "react-icons/tfi";
import { GrScheduleNew, GrUserManager } from "react-icons/gr";
import { BiBookContent, BiMailSend } from "react-icons/bi";

const { Sider } = Layout;

const Sidebar = ({ collapsed }: { collapsed: boolean; setCollapsed?: (collapsed: boolean) => void }) => {
    const menuItems = [
        {
          key: "analysis-reports",
          type: "group" as const,
          label: "ANALYSIS & REPORTS",
          icon: <DashboardOutlined />,
          children: [
            {
              key: "dashboard",
              label:"Dashboard",
              icon: <DashboardOutlined />,
              children: [
                {
                  key: "site-traffic", label: <Link to="/dashboard/site-traffic">Site Traffic</Link>, icon: <LiaSitemapSolid />

                },
                {
                  key: "article-performance", label: <Link to="/dashboard/article-performance">Article Performance</Link>, icon: <RiArticleFill />

                },
                {
                  key: "audience-insights", label: <Link to="/dashboard/audience-insights">Audience Insights</Link>, icon: <MdInsights />

                },
              ],
            },
            {
              key: "reports",
              label: "Reports",
              icon: <TbReportSearch />
              ,
              children: [
                {
                  key: "contributor-report", label: <Link to="/dashboard/contributor-report">Contributor Report</Link>, icon: <GoDotFill />
                },
                {
                  key: "category-report", label: <Link to="/dashboard/category-report">Category Report</Link>, icon: <GoDotFill />
                },
                {
                  key: "user-report", label: <Link to="/dashboard/user-report">User Report</Link>, icon: <GoDotFill />
                },
                {
                  key: "article-report", label: <Link to="/dashboard/article-report">Article Report</Link>, icon: <GoDotFill />
                },
              ],
            },
          ],
        },
        {
          key: "newsroom",
          type: "group" as const,
          label: "NEWSROOM",
          icon: <GiNewspaper />,
          children: [
            {
              key: "editorial",
              label: "Editorial",
              icon: <FaRegNewspaper />
              ,
              children: [
                {
                  key: "news-articles", label: <Link to="/editorial/articles-news">News & Articles</Link>, icon: <GiNewspaper />

                },
                {
                  key: "categories", label: <Link to="/editorial/category">Categories</Link>, icon: <MdOutlineCategory />

                },
                {
                  key: "tags", label: <Link to="/editorial/tags">Tags</Link>, icon: <IoPricetagsOutline />

                },
                {
                  key: "writers", label: <Link to="/editorial/writers">Writers</Link>, icon: <TfiWrite />


                },
    
              ]
            },
    
            {
              key: "webmaster",
              label: "Webmaster",
              icon: <SiWebex />,
              children: [
                { key: "pages", label: <Link to="/webmaster/pages">Pages</Link>, icon: <MdOutlinePages />
                },
                { key: "blocks", label: <Link to="/webmaster/blocks">Blocks</Link>, icon: <SiCodeblocks />
                },
                { key: "manage-stories", label: <Link to="/newsroom/manage-stories">Manage Stories</Link>, icon: <MdManageHistory />
                },
                { key: "schedule-posts", label: <Link to="/newsroom/schedule-posts">Schedule Posts</Link>, icon: <GrScheduleNew />
                },
                { key: "static-content", label: <Link to="/newsroom/static-content">Static Content</Link>, icon: <BiBookContent />
                },
                { key: "election", label: <Link to="/webmaster/election">Election</Link>, icon: <GiVote />
                },
              ],
            },
    
          ],
        },
        {
          key: "library",
          type: "group" as const,
          label: "LIBRARY",
          children: [
            {
              key: "media",
              label: "Media",
              icon: <MdOutlineVideoLibrary />,
              children: [
                { key: "images", label: <Link to="/library/images">Images</Link>, icon: <FaRegImages />
                },
                { key: "videos", label: <Link to="/library/videos">Videos</Link>, icon: <MdOutlineVideoSettings />
                },
                { key: "documents", label: <Link to="/library/documents">Documents</Link>, icon: <IoDocumentsOutline />
                },
              ],
            },
          ],
        },
        {
          key: "performance",
          type: "group" as const,
          label: "PERFORMANCE",
          icon: <GlobalOutlined />,
          children: [
            {
              key: "search-engine-optimization",
              label: (
                <Tooltip title="Search Engine Optimization">
                  <span>Search Engine Optimization</span>
                </Tooltip>  
              ),          icon: <GlobalOutlined />,
              children: [
                { key: "metatags", label: <Link to="/performance/metatags">Metatags</Link>, icon: <LuTags />
                },
                { key: "sitemap", label: <Link to="/performance/sitemap">Sitemap</Link>, icon: <TbSitemap />
                },
              ],
            },
            {
              key: "newsletter",
              label: "Newsletter",
              icon: <MailOutlined />,
              children: [
                { key: "subscribers", label: <Link to="/performance/newsletter-subscribers">Subscribers</Link>, icon: <MdOutlineSubscriptions />
                },
                { key: "create-newsletter", label: <Link to="/performance/create-newsletter">Create Newsletter</Link>, icon: <IoCreateOutline />
                },
                { key: "manage-newsletter", label: <Link to="/performance/manage-newsletter">Manage Newsletter</Link>, icon: <MdOutlineManageHistory />
                },
                { key: "send-newsletter", label: <Link to="/performance/send-newsletter">Send Newsletter</Link>, icon: <BiMailSend />
                },
              ],
            },
            {
              key: "webinar",
              label: "Webinar",
              icon: <MdOutlineWebhook />
              ,
              children: [
                { key: "subscribers", label: <Link to="/performance/webinar-subscribers">Subscribers</Link>, icon: <MdSubscriptions />
                },
                { key: "create-webinar", label: <Link to="/performance/create-webinar">Create Webinar</Link>, icon: <IoCreate />
                },
                { key: "manage-webinar", label: <Link to="/performance/manage-webinar">Manage Webinar</Link>, icon: <SiNginxproxymanager />
                },
                { key: "send-invites", label: <Link to="/performance/send-invites">Send Invites</Link>, icon: <MdSendTimeExtension />
                },
              ],
            },
          ],
        },
        {
          key: "finance",
          type: "group" as const,
          label: "FINANCE",
          icon: <DollarOutlined />,
          children: [
            {
              key: "monetization",
              label: "Monetization",
              icon: <FaIndianRupeeSign />
    
              ,
              children: [
                { key: "ad-management", label: <Link to="/finance/ad-management">Ad Management</Link>, icon: <GoDotFill /> },
                { key: "ad-campaign", label: <Link to="/finance/ad-campaign">Ad Campaign</Link>, icon: <GoDotFill /> },
                { key: "membership", label: <Link to="/monetization/membership">Membership</Link>, icon: <GoDotFill /> },
              ],
            },
            {
              key: "payouts",
              label: "Payouts",
              icon: <LuReceiptIndianRupee />,
              children: [
                { key: "contributions", label: <Link to="/payouts/contributions">Contributions</Link>, icon: <GoDotFill /> },
                { key: "make-payment", label: <Link to="/payouts/makepayment">Make Payment</Link>, icon: <GoDotFill /> },
               
              ],
            },
          ],
        },
        {
          key: "settings",
          type: "group" as const,
          label: "SETTINGS",
          icon: <SettingOutlined />,
          children: [
            {
              key: "user-management",
              label: "User Management",
              icon: <UsergroupAddOutlined />,
              children: [
                { key: "users", label: <Link to="/settings/user-management/users">Users</Link>, icon: <GrUserManager />
                },
                { key: "roles", label: <Link to="/settings/user-management/roles">Roles</Link>, icon: <GoDotFill /> },
                { key: "modules", label: <Link to="/settings/user-management/modules">Modules</Link>, icon: <GoDotFill /> },
              ],
            },
            { key: "global-settings", label: <Link to="/settings/global-settings">Global Settings</Link>, icon: <SettingOutlined /> },
            {
              key: "logs",
              label: "Logs",
              icon: <QuestionCircleOutlined />,
              children: [
                { key: "news-articles", label: <Link to="/settings/logs/news-articles">News & Articles</Link>, icon: <GoDotFill /> },
                { key: "user-access", label: <Link to="/settings/logs/user-access">User Access</Link>, icon: <GoDotFill /> },
              ],
            },
            {
              key: "help-support",
              label: "Help & Support",
              icon: <MdOutlineSupportAgent />
              ,
              children: [
                { key: "grievances", label: <Link to="/settings/help-support/grievances">Grievances</Link>, icon: <GoDotFill /> },
                { key: "contacts", label: <Link to="/settings/help-support/contacts">Contacts</Link>, icon: <GoDotFill /> },
                { key: "documentation", label: <Link to="/settings/help-support/documentation">Documentation</Link>, icon: <GoDotFill /> },
              ],
            },
          ],
        },
      ];
    
    
  return (
    <Sider
      trigger={null}
      collapsible
      collapsed={collapsed}
      className="shadow-md bg-white pt-0"
      width={220}
    >
      <Link to="/">
        <div className="flex items-center justify-center w-full bg-white ">
          {collapsed ? (
            <img src="/images/logo.jpg" alt="logo" className="w-1/2 mt-2" />
          ) : (
            <img src="/images/logofull.png" alt="full logo" className="w-4/5 mt-2" />
          )}
        </div>
      </Link>
      <Menu mode="inline" className="menu-scrollable h-full px-2 custom-menu" items={menuItems} />
    </Sider>
  );
};

export default Sidebar;
