import React from "react";
import { createBrowserRouter } from "react-router-dom";
import MainLayout from "../layout/MainLayout";
import Dashboard from "../components/Dashboard";
import ManageUsers from "../components/ManageUsers";
import RolesAndPermissions from "../components/RolesAndPermissions";
import DeleteRequest from "../components/DeleteRequest";
import Login from "../pages/auth/Login";
import ForgotPassword from "../pages/auth/ForgotPassword";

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
                element: <Dashboard />,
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
