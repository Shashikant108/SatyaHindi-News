
import { createBrowserRouter } from "react-router-dom";
import MainLayout from "../layout/MainLayout";
import ManageUsers from "../components/Pages/UserManagement/ManageUsers/Index";
import RolesAndPermissions from "../components/Pages/UserManagement/Roles&Permissions/Index";
import DeleteRequest from "../components/Pages/UserManagement/DeleteRequest/DeleteRequest";   
import Login from "../pages/auth/Login";
import ForgotPassword from "../pages/auth/ForgotPassword";
import Dashboard from "../components/Pages/Dashboard/Dashboard";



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
                element: <Dashboard/> ,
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
