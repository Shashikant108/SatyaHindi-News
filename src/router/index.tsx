
import { createBrowserRouter } from "react-router-dom";
import MainLayout from "../layout/MainLayout";
import ManageUsers from "../pages/UserManagement/ManageUsers/Index";
import RolesAndPermissions from "../pages/UserManagement/Roles&Permissions/Index";
import DeleteRequest from "../pages/UserManagement/DeleteRequest/DeleteRequest";   
import Login from "../pages/auth/Login";
import ForgotPassword from "../pages/auth/ForgotPassword";
import DealsDashboard from "../pages/Dashboard/DealsDashboard";
import LeadsDashboard from "../pages/Dashboard/LeadsDashboard";
import ProjectDashboard from "../pages/Dashboard/ProjectDashboard";
import ArticlesAndNews from "../pages/Articles&News/ArticlesAndNews";
import AddNewPost from "../pages/Articles&News/AddNewPost";
import NotFoundPages from "../pages/notFound/NotFoundPages";
import ViewCategory from "../pages/category/ViewCategory";
import Contant from '../pages/Contant/Contant';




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
            },
            {
                path: "category",
                element: <ViewCategory />,
            },
            {
                path: "contant",
                element: <Contant/>
            }


        ],
    },
]);

export default router;
