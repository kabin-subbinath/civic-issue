import React, { useState, useEffect, useRef } from 'react';
import { Routes, Route, Link, useLocation, useNavigate, Navigate } from 'react-router-dom';
import { jwtDecode } from 'jwt-decode';

// Page Imports
import UserDashboard from './pages/UserDashboard';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import ReportIssuePage from './pages/ReportIssuePage';
import ForgotPasswordPage from './pages/ForgotPasswordPage';
import AdminDashboard from './pages/AdminDashboard';
// LandingPage import is now removed

const ProtectedRoute = ({ children, isAdminRoute = false }) => {
    const token = localStorage.getItem('token');
    const location = useLocation();
    if (!token) {
        return <Navigate to="/login" state={{ from: location }} replace />;
    }
    try {
        const userRole = jwtDecode(token).user.role;
        if (isAdminRoute && userRole !== 'official') {
            return <Navigate to="/" replace />;
        }
        return children;
    } catch (error) {
        localStorage.removeItem('token');
        return <Navigate to="/login" state={{ from: location }} replace />;
    }
};

function App() {
  const [user, setUser] = useState(null);
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const dropdownRef = useRef(null);

  useEffect(() => {
    try {
      const token = localStorage.getItem('token');
      if (token) {
        setUser(jwtDecode(token).user);
      } else {
        setUser(null);
      }
    } catch (error) {
      setUser(null);
      localStorage.removeItem('token');
    }
    setIsDropdownOpen(false);
  }, [location]);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsDropdownOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [dropdownRef]);

  const handleLogout = () => {
    localStorage.removeItem('token');
    setUser(null);
    navigate('/login'); // Redirect to login on logout
  };

  return (
    <div className="min-h-screen bg-gray-100">
      <nav className="bg-white shadow-sm sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16">
            <div className="flex items-center">
              {/* If not logged in, the logo now links to the login page */}
              <Link to={user ? (user.role === 'official' ? '/admin' : '/') : '/login'} className="font-bold text-2xl text-indigo-600 hover:text-indigo-800 transition-colors">
                CivicIssue
              </Link>
            </div>
            <div className="flex items-center space-x-4">
              {user ? (
                <div className="flex items-center space-x-4">
                  {user.role === 'citizen' && 
                    <Link to="/report" className="btn-primary py-2 px-4 text-sm w-auto">New Issue</Link>
                  }
                  <div className="relative" ref={dropdownRef}>
                    <button onClick={() => setIsDropdownOpen(!isDropdownOpen)} className="w-10 h-10 bg-indigo-100 rounded-full flex items-center justify-center text-indigo-600 font-bold text-lg focus:outline-none ring-2 ring-offset-2 ring-indigo-300">
                      {user.name.charAt(0).toUpperCase()}
                    </button>
                    {isDropdownOpen && (
                      <div className="absolute right-0 mt-2 w-48 bg-white rounded-md shadow-lg py-1 ring-1 ring-black ring-opacity-5">
                        <div className="px-4 py-2 text-sm text-gray-700 border-b">
                          Signed in as <br/>
                          <span className="font-semibold">{user.username}</span>
                        </div>
                        <button onClick={handleLogout} className="w-full text-left block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100">
                          Logout
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              ) : (
                <>
                 
                 
                </>
              )}
            </div>
          </div>
        </div>
      </nav>

      <main>
        <Routes>
          {/* Public Routes */}
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route path="/forgot-password" element={<ForgotPasswordPage />} />
          
          {/* Protected User & Admin Routes */}
          <Route path="/" element={<ProtectedRoute><UserDashboard /></ProtectedRoute>} />
          <Route path="/report" element={<ProtectedRoute><ReportIssuePage /></ProtectedRoute>} />
          <Route path="/admin" element={<ProtectedRoute isAdminRoute={true}><AdminDashboard /></ProtectedRoute>} />

          {/* Default Redirect: Send all unknown URLs to login or user dashboard */}
          <Route path="*" element={<Navigate to={user ? "/" : "/login"} replace />} />
        </Routes>
      </main>
    </div>
  );
}

export default App;