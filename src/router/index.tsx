
import { createBrowserRouter } from "react-router-dom";
import MainLayout from "../layout/MainLayout";
import ManageUsers from "../components/pages/UserManagement/Manage Users/Index";
import RolesAndPermissions from "../components/pages/UserManagement/Roles & Permissions/Index";
import DeleteRequest from "../components/pages/UserManagement/Delete Request/Index";
import Login from "../pages/auth/Login";
import ForgotPassword from "../pages/auth/ForgotPassword";
import Dashboard from "../components/pages/Dashboard/Dashboard";

const router = createBrowserRouter([

    {
        path: "/",
        element: <Login />
    },
    {
        path: "/forgotpassword",
        element: <ForgotPassword/>
    },



    {
        path: "/",
        element: <MainLayout />,
        children: [
            {
                path: "dashboard",
                element:<Dashboard/> ,
            },
            {
                path: "dashboard/user-management/manage-users",
                element: <ManageUsers />,
            },
            {
                path: "dashboard/user-management/roles&permissions",
                element: <RolesAndPermissions />,
            },
            {
                path: "dashboard/user-management/delete-request",
                element: <DeleteRequest />,
            },
        ],
    },
]);

export default router;
