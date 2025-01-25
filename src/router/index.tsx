
import { createBrowserRouter } from "react-router-dom";
import MainLayout from "../layout/MainLayout";
import ManageUsers from "../components/Pages/UserManagement/ManageUsers/Index";
import RolesAndPermissions from "../components/Pages/UserManagement/Roles&Permissions/Index";
import DeleteRequest from "../components/Pages/UserManagement/DeleteRequest/DeleteRequest";   
import Login from "../pages/auth/Login";
import ForgotPassword from "../pages/auth/ForgotPassword";
import DealsDashboard from "../components/Pages/Dashboard/DealsDashboard";
import LeadsDashboard from "../components/Pages/Dashboard/LeadsDashboard";
import ProjectDashboard from "../components/Pages/Dashboard/ProjectDashboard";
import ArticlesAndNews from "../components/Pages/Articles&News/ArticlesAndNews";
import AddNewPost from "../components/AddNewPost";
import NotFoundPages from "../pages/notFound/NotFoundPages";



const router = createBrowserRouter([

    {
        path: "/login",
        element: <Login />
    },
    {
        path: "/forgotpassword",
        element: <ForgotPassword />
    },

    {
        path: "*",
        element: <NotFoundPages />
    },
    {
        path: "/",
        element: <MainLayout />,
        children: [
            {
                path: "dashboard/deals-dashboard",
                element: <DealsDashboard />,
            },
            {
                path: "dashboard/leads-dashboard",
                element: <LeadsDashboard />,
            },
            {
                path: "dashboard/project-dashboard",
                element: <ProjectDashboard />,
            },
            {
                path: "user-management/manage-users",
                element: <ManageUsers />,
            },
            {
                path: "user-management/roles&permissions",
                element: <RolesAndPermissions />,
            },
            {
                path: "user-management/delete-request",
                element: <DeleteRequest />,
            },
            {
                path: "articles&news",
                element: <ArticlesAndNews />,
            },
            {
                path: "articles&news/add-new-post",
                element: <AddNewPost />,
            }


        ],
    },
]);

export default router;
