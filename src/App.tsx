import React, { } from "react";
import "./App.css";
import { RouterProvider } from "react-router-dom";
import router from "./router";
import UserContextProvider from "./context/AuthContext";
import { NuqsAdapter } from 'nuqs/adapters/react';


const App: React.FC = () => {


  return (
    <div>
      <NuqsAdapter>
          <UserContextProvider>
            <RouterProvider router={router} />
          </UserContextProvider>
      </NuqsAdapter>
    </div>
  );
};

export default App;
