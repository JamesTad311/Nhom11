import React, { useState, useRef, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import {
  FaTachometerAlt,
  FaUsers,
  FaShoppingCart,
  FaBox,
  FaTags,
  FaTicketAlt,
  FaTruck,
  FaChartBar,
  FaSignOutAlt,
  FaBars,
  FaTimes,
  FaUserCircle,
  FaHome,
  FaUser,
  FaChevronDown
} from 'react-icons/fa';

const AdminMainLayout = ({ children }) => {
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();
  const { user, logout } = useAuth();
  const dropdownRef = useRef(null);

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setDropdownOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };  }, []);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const handleGoHome = () => {
    navigate('/');
  };

  const handleProfile = () => {
    navigate('/profile');
  };

  const isActive = (path) => location.pathname === path;

  const menuItems = [
    { path: '/admin/dashboard', name: 'Dashboard', icon: FaTachometerAlt },
    { path: '/admin/users', name: 'Quản lý người dùng', icon: FaUsers },
    { path: '/admin/orders', name: 'Quản lý đơn hàng', icon: FaShoppingCart },
    { path: '/admin/products', name: 'Quản lý sản phẩm', icon: FaBox },
    { path: '/admin/categories', name: 'Quản lý danh mục', icon: FaTags },
    { path: '/admin/brands', name: 'Quản lý nhãn hàng', icon: FaTags },
    { path: '/admin/vouchers', name: 'Quản lý voucher', icon: FaTicketAlt },
    { path: '/admin/shipments', name: 'Quản lý vận chuyển', icon: FaTruck },
    { path: '/admin/reports', name: 'Báo cáo', icon: FaChartBar }
  ];

  const quickActions = [
    { action: handleGoHome, name: 'Về trang chủ', icon: FaHome, color: 'hover:bg-green-700' }
  ];return (
    <div className="min-h-screen bg-gray-100">
      {/* Fixed Sidebar */}
      <div className={`${sidebarOpen ? 'w-64' : 'w-20'} bg-gray-900 text-white transition-all duration-300 ease-in-out fixed left-0 top-0 h-screen z-30 flex flex-col`}>        {/* Sidebar Header */}
        <div className="p-4 border-b border-gray-700 flex-shrink-0">
          <div className="flex items-center justify-between">
            {sidebarOpen && (
              <button 
                onClick={handleGoHome}
                className="text-xl font-bold text-white hover:text-blue-300 transition-colors cursor-pointer"
              >
                Admin Panel
              </button>
            )}
            <button
              onClick={() => setSidebarOpen(!sidebarOpen)}
              className="p-2 rounded-lg hover:bg-gray-700 transition-colors"
            >
              {sidebarOpen ? <FaTimes /> : <FaBars />}
            </button>
          </div>
        </div>        {/* Scrollable Navigation Menu */}
        <nav className="flex-1 py-4 overflow-y-auto">
          <ul className="space-y-2 px-3">
            {menuItems.map((item) => {
              const Icon = item.icon;
              return (
                <li key={item.path}>
                  <button
                    onClick={() => navigate(item.path)}
                    className={`w-full flex items-center px-3 py-3 rounded-lg transition-all duration-200 ${
                      isActive(item.path)
                        ? 'bg-blue-600 text-white shadow-lg'
                        : 'text-gray-300 hover:bg-gray-700 hover:text-white'
                    }`}
                  >
                    <Icon className={`${sidebarOpen ? 'mr-3' : 'mx-auto'} w-5 h-5`} />
                    {sidebarOpen && (
                      <span className="font-medium">{item.name}</span>
                    )}
                  </button>
                </li>
              );
            })}
          </ul>

          {/* Quick Actions */}
          {sidebarOpen && (
            <div className="mt-6 px-3">
              <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2">
                Thao tác nhanh
              </p>
              <ul className="space-y-2">
                {quickActions.map((item, index) => {
                  const Icon = item.icon;
                  return (
                    <li key={index}>
                      <button
                        onClick={item.action}
                        className={`w-full flex items-center px-3 py-2 rounded-lg transition-all duration-200 text-gray-300 ${item.color} hover:text-white`}
                      >
                        <Icon className="mr-3 w-4 h-4" />
                        <span className="font-medium text-sm">{item.name}</span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            </div>
          )}
        </nav>        {/* User Info & Compact Controls */}
        <div className="p-4 border-t border-gray-700 flex-shrink-0">
          {sidebarOpen && (
            <div className="mb-3 p-3 bg-gray-800 rounded-lg">
              <div className="flex items-center">
                {user?.avatar ? (
                  <img
                    src={user.avatar}
                    alt="Avatar"
                    className="w-8 h-8 rounded-full object-cover border-2 border-gray-300 mr-3"
                  />
                ) : (
                  <FaUserCircle className="w-8 h-8 text-gray-400 mr-3" />
                )}
                <div className="flex-1">
                  <p className="text-sm font-medium text-white">
                    {user?.first_name} {user?.last_name}
                  </p>
                  <p className="text-xs text-gray-400">{user?.email}</p>
                </div>
              </div>
            </div>
          )}
          
          {/* Compact logout for collapsed sidebar */}
          {!sidebarOpen && (
            <button
              onClick={handleLogout}
              className="w-full flex items-center px-3 py-3 text-gray-300 hover:bg-red-600 hover:text-white rounded-lg transition-all duration-200"
              title="Đăng xuất"
            >
              <FaSignOutAlt className="mx-auto w-5 h-5" />
            </button>
          )}
        </div>
      </div>      {/* Main Content with proper margin */}
      <div className={`${sidebarOpen ? 'ml-64' : 'ml-20'} min-h-screen flex flex-col transition-all duration-300 ease-in-out`}>
        {/* Sticky Top Header */}
        <header className="bg-white shadow-sm border-b border-gray-200 px-6 py-4 sticky top-0 z-20">
          <div className="flex items-center justify-between">
            <div className="flex items-center min-w-0">
              <h2 className="text-2xl font-semibold text-gray-900 truncate">
                {menuItems.find(item => isActive(item.path))?.name || 'Dashboard'}
              </h2>
            </div>            <div className="flex items-center space-x-4">
              <div className="text-right">
                <p className="text-sm font-medium text-gray-900">
                  {user?.first_name} {user?.last_name}
                </p>
                <p className="text-xs text-gray-500">Administrator</p>
              </div>
              
              {/* Avatar Dropdown */}
              <div className="relative" ref={dropdownRef}>
                <button
                  onClick={() => setDropdownOpen(!dropdownOpen)}
                  className="flex items-center space-x-2 p-1 rounded-lg hover:bg-gray-100 transition-colors"
                >
                  {user?.avatar ? (
                    <img
                      src={user.avatar}
                      alt="Avatar"
                      className="w-8 h-8 rounded-full object-cover border-2 border-gray-300"
                    />
                  ) : (
                    <div className="w-8 h-8 bg-blue-600 rounded-full flex items-center justify-center">
                      <span className="text-white text-sm font-medium">
                        {user?.first_name?.charAt(0)}{user?.last_name?.charAt(0)}
                      </span>
                    </div>
                  )}
                  <FaChevronDown className={`w-3 h-3 text-gray-400 transition-transform ${dropdownOpen ? 'rotate-180' : ''}`} />
                </button>                {/* Dropdown Menu */}
                {dropdownOpen && (
                  <div className="absolute right-0 mt-2 w-64 bg-white rounded-lg shadow-lg border border-gray-200 py-2 z-50 animate-in fade-in duration-200">
                    {/* User Info */}
                    <div className="px-4 py-3 border-b border-gray-100">
                      <div className="flex items-center space-x-3">
                        {user?.avatar ? (
                          <img
                            src={user.avatar}
                            alt="Avatar"
                            className="w-12 h-12 rounded-full object-cover border-2 border-gray-300"
                          />
                        ) : (
                          <div className="w-12 h-12 bg-blue-600 rounded-full flex items-center justify-center">
                            <span className="text-white text-lg font-medium">
                              {user?.first_name?.charAt(0)}{user?.last_name?.charAt(0)}
                            </span>
                          </div>
                        )}
                        <div>
                          <p className="text-sm font-semibold text-gray-900">
                            {user?.first_name} {user?.last_name}
                          </p>
                          <p className="text-xs text-gray-500">{user?.email}</p>
                          <p className="text-xs text-blue-600 font-medium">Administrator</p>
                        </div>
                      </div>
                    </div>

                    {/* Menu Items */}
                    <div className="py-1">
                      <button
                        onClick={() => {
                          handleGoHome();
                          setDropdownOpen(false);
                        }}
                        className="w-full flex items-center px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 transition-colors"
                      >
                        <FaHome className="w-4 h-4 mr-3 text-gray-400" />
                        Về trang chủ
                      </button>
                      
                      <button
                        onClick={() => {
                          handleProfile();
                          setDropdownOpen(false);
                        }}
                        className="w-full flex items-center px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 transition-colors"
                      >
                        <FaUser className="w-4 h-4 mr-3 text-gray-400" />
                        Thông tin cá nhân
                      </button>
                      
                      <button
                        onClick={() => {
                          navigate('/admin/dashboard');
                          setDropdownOpen(false);
                        }}
                        className="w-full flex items-center px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 transition-colors"
                      >
                        <FaTachometerAlt className="w-4 h-4 mr-3 text-gray-400" />
                        Dashboard
                      </button>
                      
                      <div className="border-t border-gray-100 my-1"></div>
                      
                      <button
                        onClick={() => {
                          handleLogout();
                          setDropdownOpen(false);
                        }}
                        className="w-full flex items-center px-4 py-2 text-sm text-red-600 hover:bg-red-50 transition-colors"
                      >
                        <FaSignOutAlt className="w-4 h-4 mr-3 text-red-500" />
                        Đăng xuất
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </header>

        {/* Scrollable Page Content */}
        <main className="flex-1 p-6 overflow-y-auto">
          <div className="max-w-full">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
};

export default AdminMainLayout;