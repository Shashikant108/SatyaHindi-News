
import { createBrowserRouter, Navigate, useLocation, } from "react-router-dom";
import MainLayout from "../layout/MainLayout";
import ManageUsers from "../pages/UserManagement/ManageUsers/Index";
import RolesAndPermissions from "../pages/UserManagement/Roles&Permissions/Index";
import DeleteRequest from "../pages/UserManagement/DeleteRequest/DeleteRequest";
import Login from "../pages/auth/Login";
import ForgotPassword from "../pages/auth/ForgotPassword";
import ArticlesAndNews from "../pages/Editorial/Articles&News/Index";
import AddNewPost from "../pages/Editorial/Articles&News/AddNewPost";
import CorrectionLog from "../pages/Editorial/Articles&News/CorrectionLog";
import NotFoundPages from "../pages/notFound/NotFoundPages";
import ViewCategory from "../pages/Editorial/category/ViewCategory";
import CategoryManageSeo from "../pages/SEO/CategoryManageSeo.tsx";
import SiteTraffic from "../pages/Dashboard/SiteTraffic";
import ArticlePerformance from "../pages/Dashboard/ArticlePerformance";
import AudienceInsights from "../pages/Dashboard/AudienceInsights";
import Tags from "../pages/Editorial/Tags/Tags";
import Page from "../pages/Page/Page";
import Writer from "../pages/Editorial/Writer/Writer";
import Block from "../pages/Blocks/Index";
import Contribution from "../pages/Payouts/Contributions/Index";
import MakePayment from "../pages/Payouts/MakePayment/Index";
import Membership from "../pages/Payouts/Mambership/Membership";
import Election from "../pages/Webmaster/Election/Election";
import ResetPassword from "../pages/auth/ResetPassword";
import Welcome from "../pages/Welcome/Welcome";
import EditPost from "../pages/Editorial/Articles&News/EditPost";
import ManageSeo from "../pages/SEO/NewsArticleManageSeo.tsx";
import UserAccess from "../pages/Logs/UserAccess";
import NewAndArticles from "../pages/Logs/NewAndArticles";
import Newsletter from "../pages/Newsletter/CreateNewsletter/Index";
import Menu from "../pages/Menu/MenuPage";
import Member from "../pages/Payouts/Member/member";
import Subscribers from "../pages/Newsletter/Subscribers/Subscribers";
import Subscriber from "../pages/Webinar/Subscribers/Subscribers";
import ManageWebinar from "../pages/Webinar/ManageWebinar/ManageWebinar";
import ManageStory from "../pages/Webmaster/ManageStory/ManageStory.tsx";
import ScheduledPost from "../pages/Webmaster/ScheduledPost";
import ManageWidget from "../pages/Webmaster/ManageWidget";
import Static from "../pages/StaticContent/Static.tsx";
import Grievances from '../pages/Help&Support/Grievances/Index.tsx';
import GlobalSetting from '../pages/GlobalSettings/Index.tsx';
import React from "react";
import AdManagement from "../pages/Monetization/AdManagement"
import ManageAds from "../pages/Monetization/ManageAds/ManageAds.tsx"
import AdChampaign from "../pages/AdChampaign/Index.tsx";
import Images from "../pages/Media/Images";
import Video from "../pages/Media/Video";
import Document from "../pages/Media/Document";
import Pagetag from "../pages/SEO/PageMeta/PageTag.tsx";
import StaticMetaPage from "../pages/SEO/staticMetaPage/Index.tsx"
import Articlereport from "../pages/Reports/Articlereport.tsx";
import CategoryReport from "../pages/Reports/CategoryReport.tsx";
import ContributorReport from "../pages/Reports/ContributorReport.tsx";
import UserReport from "../pages/Reports/UserReport.tsx";
import SocialCategory from "../pages/Social Media/Category/Index.tsx"
import SocialNewsArtical from "../pages/Social Media/NewsArticla/Index.tsx"
import SocialPage from "../pages/Social Media/Page/Index.tsx"
import SocialStaticPage from "../pages/Social Media/StaticContent/Index.tsx"
import Notification from "../pages/Notification/Index.tsx"
import { isAuthenticated } from "../utils/helpers.ts";






const ProtectedRoute = ({ children }: { children: React.ReactNode }) => {
    const location = useLocation();

    // List of auth routes that should NOT have nested paths
    const authRoutes = [
        '/account/login',
        '/account/forgot-password',
        '/account/reset-password',
    ];

    // Check if current path is an invalid nested auth route (e.g., /account/login/foo)
    const isInvalidAuthPath = authRoutes.some(route =>
        location.pathname.startsWith(`${route}/`)
    );

    // If invalid (e.g., /account/login/foo), strip the extra part
    if (isInvalidAuthPath) {
        console.log("isInvalidAuthPath 1")
        const baseAuthRoute = authRoutes.find(route =>
            location.pathname.startsWith(`${route}/`)
        );
        console.log("isInvalidAuthPath 2")
        return <Navigate to={baseAuthRoute || '/account/login'} replace />;
    }

    if (!isAuthenticated()) {
        // Pass current path as redirect parameter
        const currentPath = location.pathname + location.search;
        console.log("!isAuthenticated")
        return (
            <Navigate
                to={`/account/login?redirect=${encodeURIComponent(currentPath)}`}
                replace
                state={{ message: "Please Login First" }}
            />
        );
    }

    return children;
};


// function PermissionWrapper({ children }: { children: React.ReactNode }) {
//     const location = useLocation();
//     const storedPermissions = JSON.parse(localStorage.getItem("Module") || "[]");

//     // Check if user has permission for current route
//     const hasPermission = (path: string) => {
//         const findModule = (modules: any[]): any => {
//             for (const mod of modules) {
//                 if (mod.modulePath?.toLowerCase() === path.toLowerCase()) return mod;
//                 if (mod.children) {
//                     const found = findModule(mod.children);
//                     if (found) return found;
//                 }
//             }
//             return null;
//         };

//         const module = findModule(storedPermissions);
//         return module?.aView === 1;
//     };

//     // Public routes that bypass permission checks
//     const publicRoutes = ['/'];
//     if (publicRoutes.includes(location.pathname)) {
//         return children;
//     }

//     // Check authentication
//     if (!isAuthenticated()) {
//         return <Navigate to={`/account/login?redirect=${encodeURIComponent(location.pathname)}`} replace />;
//     }

//     // Check permissions
//     if (!hasPermission(location.pathname)) {
//         return <div className="p-8 text-center">403 - Permission Denied</div>;
//     }

//     return children;
// }



const router = createBrowserRouter([

    {
        path: "/account/login",
        element: isAuthenticated() ? <Navigate to="/" replace /> : <Login />
    },
    {
        path: "/account/forgot-password",
        element: isAuthenticated() ? <Navigate to="/" replace /> : <ForgotPassword />

    },
    {
        path: "/account/reset-password",
        element: isAuthenticated() ? <Navigate to="/" replace /> : <ResetPassword />
    },
    {
        // Protected Routes
        element: (
            <ProtectedRoute>
                <MainLayout />
            </ProtectedRoute>

            // <PermissionWrapper>
            //     <MainLayout />
            // </PermissionWrapper>
        ),
        children: [
            {
                path: "/",
                element: <Welcome />

            },
            {
                path: "dashboard/site-traffic",
                element: <SiteTraffic />,

            },
            {
                path: "dashboard/article-performance",
                element: <ArticlePerformance />,

            },
            {
                path: "dashboard/audience-insights",
                element: <AudienceInsights />,

            },
            {
                path: "settings/user-management/users",
                element: <ManageUsers />,
            },
            {
                path: "settings/user-management/roles",
                element: <RolesAndPermissions />,
            },
            {
                path: "settings/user-management/modules",
                element: <DeleteRequest />,
            },

            {
                path: "settings/help-support/grievances",
                element: <Grievances />,
            },

            {
                path: "/settings/global-settings",
                element: <GlobalSetting />,
            },

            {
                path: "editorial/articles-news",
                element: <ArticlesAndNews />,

            },
            {
                path: "editorial/articles-news/add-new-post",
                element: <AddNewPost />,
            },
            {
                path: "editorial/articles-news/edit-post",
                element: <EditPost />,
            },
            {
                path: "editorial/articles-news/correction-log",
                element: <CorrectionLog />,
            },

            {
                path: "seo/articles-news-meta-tag",
                element: <ManageSeo />,
            },

            {
                path: "/seo/page-meta-tag",
                element: <Pagetag />,
            },

            {
                path: "/seo/static-page-meta-tag",
                element: <StaticMetaPage />,
            },

            {
                path: "editorial/category",
                element: <ViewCategory />,
            },
            {
                path: "seo/category-meta-tag",
                element: <CategoryManageSeo />,
            },
            {
                path: "editorial/tags",
                element: <Tags />,
            },
            {
                path: "editorial/writers",
                element: <Writer />,
            },
            {
                path: "webmaster/pages",
                element: <Page />,
            },
            {
                path: "webmaster/blocks",
                element: <Block />
            },
            {
                path: "webmaster/manage-stories",
                element: <ManageStory />
            },
            {
                path: "webmaster/schedule-posts",
                element: <ScheduledPost />
            },
            {
                path: "webmaster/manage-widget",
                element: <ManageWidget />
            },

            {
                path: "/webmaster/static-content",
                element: <Static />

            },
            {
                path: "payouts/contributions",
                element: <Contribution />
            },
            {
                path: "media/images",
                element: <Images />
            },
            {
                path: "media/videos",
                element: <Video />
            },
            {
                path: "media/documents",
                element: <Document />
            },
            {
                path: "monetization/ad-management",
                element: <AdManagement />
            },

            {
                path: "/monetization/ad-campaign",
                element: <AdChampaign />
            },
            {
                path: "payouts/makepayment",
                element: <MakePayment />
            },
            {
                path: "webmaster/election",
                element: <Election />
            },
            {
                path: "webmaster/menu",
                element: <Menu />,
            },
            {
                path: "monetization/membership",
                element: <Membership />
            },
            {
                path: "monetization/member",
                element: <Member />
            },

            {
                path: "monetization/manage-ad",
                element: <ManageAds />
            },
            {
                path: "settings/logs/user-access",
                element: <UserAccess />
            },
            {
                path: "settings/logs/news-articles",
                element: <NewAndArticles />
            },
            {
                path: "newsletter/create-newsletter",
                element: <Newsletter />
            },
            {
                path: "newsletter/subscribers",
                element: <Subscribers />
            },
            {
                path: "webinar/subscribers",
                element: <Subscriber />
            },
            {
                path: "webinar/manage-webinar",
                element: <ManageWebinar />
            },
            {
                path: "/reports/article-report",
                element: <Articlereport />
            },
            {
                path: "/reports/contributor-report",
                element: <ContributorReport />
            },
            {
                path: "/reports/category-report",
                element: <CategoryReport />
            },
            {
                path: "/reports/user-report",
                element: <UserReport />
            },

            // Social Media module

            {
                path: '/social-media/category',
                element: <SocialCategory />
            },
            {
                path: '/social-media/news-article',
                element: <SocialNewsArtical />
            },
            {
                path: '/social-media/page',
                element: <SocialPage />
            },
            {
                path: '/social-media/static-page',
                element: <SocialStaticPage />
            },

            // Notification 

            {
                path: '/notification/news-article',
                element: <Notification />
            },

            // ✅ **404 Page for Wrong URLs Inside `MainLayout`**
            {
                path: "*",
                element: <NotFoundPages />
            }
        ],
    }
]);

export default router;



