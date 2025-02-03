import React from "react";
import "./App.css";
import { RouterProvider } from "react-router-dom";
import router from "./router";
import UserContextProvider from "./context/AuthContext";

const App: React.FC = () => {
  return (
    <div>
      <UserContextProvider>
        <RouterProvider router={router} />
        
      </UserContextProvider>
    </div>
  );
};

export default App;
