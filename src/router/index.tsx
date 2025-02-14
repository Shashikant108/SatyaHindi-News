
import { createBrowserRouter } from "react-router-dom";
import MainLayout from "../layout/MainLayout";
import ManageUsers from "../pages/UserManagement/ManageUsers/Index";
import RolesAndPermissions from "../pages/UserManagement/Roles&Permissions/Index";
import DeleteRequest from "../pages/UserManagement/DeleteRequest/DeleteRequest";
import Login from "../pages/auth/Login";
import ForgotPassword from "../pages/auth/ForgotPassword";
import ArticlesAndNews from "../pages/Articles&News/Index";
import AddNewPost from "../pages/Articles&News/AddNewPost";
import NotFoundPages from "../pages/notFound/NotFoundPages";
import ViewCategory from "../pages/category/ViewCategory";
import SiteTraffic from "../pages/Dashboard/SiteTraffic";
import ArticlePerformance from "../pages/Dashboard/ArticlePerformance";
import AudienceInsights from "../pages/Dashboard/AudienceInsights";
import Tags from "../pages/Tags/Tags";
import Page from "../pages/Page/Page";
import Writer from "../pages/Writer/Writer";
import Block from "../pages/Blocks/Index";
import Contribution from "../pages/Payouts/Contributions/Index";
import MakePayment from "../pages/Payouts/MakePayment/Index";
import Membership from "../pages/Payouts/Mambership/Membership";
import Election from "../pages/Election/Election";
import ResetPassword from "../pages/auth/ResetPassword";
import Welcome from "../pages/Welcome/Welcome";
import EditPost from "../pages/Articles&News/EditPost";
import ManageSeo from "../pages/Articles&News/ManageSeo";
import UserAccess from "../pages/Logs/UserAccess";
import NewAndArticles from "../pages/Logs/NewAndArticles";
import UpdateParty from "../pages/Election/PartyResults";
import UpdateCandidate from "../pages/Election/CandidateResults";


// const isAuthenticated = () => {
//     return !!localStorage.getItem("CMS_TOKEN"); // Assuming the token is stored in localStorage
// };
const router = createBrowserRouter([

    {
        path: "/account/login",
        element: <Login />
    },
    {
        path: "/account/forgot-password",
        element: <ForgotPassword />
    },
    {
        path: "/account/reset-password",
        element: <ResetPassword />
    },

    {
        path: "*",
        element: <NotFoundPages />
    },
    {
        // path: "/",
        element: <MainLayout />,
        children: [


            {
                path: "*",
                element: <NotFoundPages />
            },
            {
                path: "/",
                element: <Welcome />,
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
                path: "editorial/articles-news/seo",
                element: <ManageSeo/>,
            },
            {
                path: "editorial/category",
                element: <ViewCategory />,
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
                path: "payouts/contributions",
                element: <Contribution />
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
                path: "webmaster/election/party-results",
                element: <UpdateParty/>
            },
            {
                path: "webmaster/election/candidate-results",
                element: <UpdateCandidate/>
            },


            {
                path: "monetization/membership",
                element: <Membership />
            },
            {
                path: "settings/logs/user-access",
                element: <UserAccess/>
            },
            {
                path: "settings/logs/news-articles",
                element: <NewAndArticles/>
            }



        ],
    },
]);

export default router;
