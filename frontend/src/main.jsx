import { StrictMode } from "react";
import { createRoot } from "react-dom/client";

import App from "./App.jsx";
import { AuthProvider } from "./context/AuthContext.jsx"
  import { Toaster } from "react-hot-toast";import { BrowserRouter } from "react-router-dom";
;

createRoot(document.getElementById("root")).render(
  <AuthProvider>
    <BrowserRouter><Toaster position="top-center" reverseOrder={false} />
    <App /></BrowserRouter>
    
  </AuthProvider>,
);
