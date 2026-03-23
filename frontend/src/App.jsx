import {
  BrowserRouter as Router,
  Routes,
  Route,
  Link,
  Navigate,
} from "react-router-dom";
import { useContext } from "react";
import { AuthContext } from "./context/AuthContext";
import Home from "./pages/Home";
import Login from "./pages/Login";
import PostDetail from "./pages/PostDetail";
import CreatePost from "./pages/CreatePost";
import './index.css'
import Register from "./pages/Register";
import { motion, AnimatePresence } from "framer-motion";
import { useLocation } from "react-router-dom";
import EditPost from "./pages/EditPost";


const ProtectedRoute = ({ children, requireBlogger }) => {
  const { user } = useContext(AuthContext);
  if (!user) return <Navigate to="/login" />;
  if (requireBlogger && user.role !== "blogger") return <Navigate to="/" />;
  return children;
};

function App() {
  const { user, logout } = useContext(AuthContext);
  const location = useLocation();

  return (
    <AnimatePresence mode="wait">
      <motion.div
        key={location.pathname}
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -10 }}
        transition={{ duration: 0.2 }}
      >
        <div className="min-h-screen bg-slate-900 text-slate-200">
          <nav className="sticky top-0 z-40 w-full bg-slate-900/80 backdrop-blur-md border-b border-slate-800">
            <div className="container mx-auto p-4 flex justify-between items-center">
              <Link
                to="/"
                className="text-xl font-bold bg-gradient-to-r from-indigo-400 to-cyan-400 bg-clip-text text-transparent"
              >
                DevBlog
              </Link>
              <div className="space-x-4">
                {user?.role === "blogger" && (
                  <Link to="/create" className="hover:text-indigo-400">
                    Write Post
                  </Link>
                )}
                {user ? (
                  <button
                    onClick={logout}
                    className="text-red-400 hover:text-red-300"
                  >
                    Logout
                  </button>
                ) : (
                  <Link to="/login" className="hover:text-indigo-400">
                    Login
                  </Link>
                )}
              </div>
            </div>
          </nav>

          <main className="container mx-auto p-4 mt-6">
            <Routes location={location} key={location.pathname}>
              {/* 2. Add this specific line */}
              <Route path="/register" element={<Register />} />

              <Route path="/" element={<Home />} />
              <Route path="/login" element={<Login />} />
              <Route path="/post/:id" element={<PostDetail />} />
              <Route path="/edit/:id" element={<EditPost />} />
              <Route
                path="/create"
                element={
                  <ProtectedRoute requireBlogger={true}>
                    <CreatePost />
                  </ProtectedRoute>
                }
              />
            </Routes>
          </main>
        </div>
      </motion.div>
    </AnimatePresence>
  );
}

export default App;
