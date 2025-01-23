import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'
import { ThemeProvider } from "./Theme/ThemeContext.tsx";
import { BrowserRouter, RouterProvider } from "react-router-dom";
import router from './router/index.tsx';


createRoot(document.getElementById('root')!).render(
  <ThemeProvider>

    <App />
    

  </ThemeProvider>


)
