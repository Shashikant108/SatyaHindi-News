import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'
import { ThemeProvider } from "./Theme/ThemeContext.tsx";
import { BrowserRouter } from "react-router-dom";


createRoot(document.getElementById('root')!).render(
  <ThemeProvider>
    <BrowserRouter>
    <App />
    </BrowserRouter>

  </ThemeProvider>


)
