import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Bell, User, ChevronDown } from 'lucide-react';

const TopHeader = () => {
  const [user, setUser] = useState(null);
  const [notificationCount, setNotificationCount] = useState(0);
  const [showNotifications, setShowNotifications] = useState(false);
  const [showUserMenu, setShowUserMenu] = useState(false);
  const [notifications, setNotifications] = useState([]);

  // Fetch user data from localStorage or context
  useEffect(() => {
    const userData = localStorage.getItem('user');
    if (userData) {
      try {
        const parsedUser = JSON.parse(userData);
        setUser(parsedUser);
      } catch (err) {
        console.error('Error parsing user data:', err);
      }
    }
  }, []);

  // Fetch notification count and recent notifications
  useEffect(() => {
    const fetchNotificationData = async () => {
      try {
        const token = localStorage.getItem('token');
        if (!token) return;

        // Students should not see organizer notifications
        // Only fetch admin notifications for students
        const [adminRes] = await Promise.all([
          fetch("http://localhost:5000/api/admin/notifications/students")
        ]);
        
        // Students don't see organizer notifications
        const organizerData = [];
        const adminData = adminRes.ok ? await adminRes.json() : { notifications: [] };
        
        const organizerNotifications = Array.isArray(organizerData) ? organizerData : [];
        const adminNotifications = adminData.success && Array.isArray(adminData.notifications) 
          ? adminData.notifications : [];
        
        // Get today's date range for count filtering
        const today = new Date();
        const startOfDay = new Date(today.getFullYear(), today.getMonth(), today.getDate());
        const endOfDay = new Date(today.getFullYear(), today.getMonth(), today.getDate() + 1);
        
        // Filter only today's admin notifications for count
        const todaysAdminNotifications = adminNotifications.filter(n => {
          const notificationDate = new Date(n.createdAt);
          return notificationDate >= startOfDay && notificationDate < endOfDay;
        });
        
        // All admin notifications for dropdown display
        const allAdminNotifications = [
          ...adminNotifications.map(n => ({
            ...n,
            type: 'admin',
            title: n.title || 'Admin Notification'
          }))
        ].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
        
        // Set count (only today's notifications)
        setNotificationCount(todaysAdminNotifications.length);
        
        // Set recent notifications for dropdown (ALL admin notifications, limit to 5)
        setNotifications(allAdminNotifications.slice(0, 5));
      } catch (err) {
        console.error('Error fetching notification data:', err);
        // Set fallback values
        setNotificationCount(0);
        setNotifications([]);
      }
    };

    fetchNotificationData();
    
    // Refresh every 30 seconds
    const interval = setInterval(fetchNotificationData, 30000);
    return () => clearInterval(interval);
  }, []);

  const handleLogout = () => {
    localStorage.removeItem('user');
    localStorage.removeItem('token');
    window.location.href = '/login';
  };

  return (
    <header className="bg-white shadow-sm border-b border-gray-200 px-6 py-4 flex items-center justify-between">
      {/* Left side - could add breadcrumbs or page title here */}
      <div className="flex items-center">
        <h1 className="text-xl font-semibold text-gray-800">Dashboard</h1>
      </div>

      {/* Right side - User info and notifications */}
      <div className="flex items-center space-x-4">
        {/* Notification Bell */}
        <div className="relative">
          <button
            onClick={() => setShowNotifications(!showNotifications)}
            className="relative p-2 text-gray-600 hover:text-gray-800 hover:bg-gray-100 rounded-full transition-colors"
          >
            <Bell size={20} />
            {notificationCount > 0 && (
              <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs rounded-full h-5 w-5 flex items-center justify-center font-medium">
                {notificationCount > 99 ? '99+' : notificationCount}
              </span>
            )}
          </button>

          {/* Notification Dropdown */}
          {showNotifications && (
            <div className="absolute right-0 mt-2 w-80 bg-white rounded-lg shadow-lg border border-gray-200 z-50">
              <div className="p-4 border-b border-gray-200">
                <div className="flex items-center justify-between">
                  <h3 className="text-lg font-semibold text-gray-900">Notifications</h3>
                  <span className="text-sm text-gray-500">{notificationCount} today</span>
                </div>
              </div>
              
              <div className="max-h-96 overflow-y-auto">
                {notifications.length > 0 ? (
                  notifications.map((notification, index) => (
                    <div key={index} className="p-4 border-b border-gray-100 hover:bg-gray-50">
                      <div className="flex items-start space-x-3">
                        <div className={`w-2 h-2 rounded-full mt-2 ${
                          notification.type === 'admin' ? 'bg-blue-500' : 'bg-yellow-500'
                        }`}></div>
                        <div className="flex-1">
                          <p className="text-sm font-medium text-gray-900">
                            {notification.title || notification.message}
                          </p>
                          {notification.title && notification.message && (
                            <p className="text-sm text-gray-600 mt-1">{notification.message}</p>
                          )}
                          <p className="text-xs text-gray-500 mt-1">
                            {new Date(notification.createdAt).toLocaleDateString()}
                          </p>
                        </div>
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="p-4 text-center text-gray-500">
                    <Bell size={24} className="mx-auto mb-2 text-gray-300" />
                    <p>No notifications</p>
                  </div>
                )}
              </div>
              
              <div className="p-4 border-t border-gray-200">
                <Link
                  to="/user/home/notifications"
                  className="block w-full text-center text-sm text-blue-600 hover:text-blue-800 font-medium"
                  onClick={() => setShowNotifications(false)}
                >
                  View all notifications
                </Link>
              </div>
            </div>
          )}
        </div>

        {/* User Menu */}
        <div className="relative">
          <button
            onClick={() => setShowUserMenu(!showUserMenu)}
            className="flex items-center space-x-2 text-gray-700 hover:text-gray-900 p-2 rounded-lg hover:bg-gray-100 transition-colors"
          >
            <div className="w-8 h-8 bg-indigo-600 rounded-full flex items-center justify-center">
              <User size={16} className="text-white" />
            </div>
            <span className="font-medium">{user?.name || 'User'}</span>
            <ChevronDown size={16} />
          </button>

          {/* User Dropdown */}
          {showUserMenu && (
            <div className="absolute right-0 mt-2 w-48 bg-white rounded-lg shadow-lg border border-gray-200 z-50">
              <div className="p-4 border-b border-gray-200">
                <p className="text-sm font-medium text-gray-900">{user?.name || 'User'}</p>
                <p className="text-sm text-gray-500">{user?.email || 'user@example.com'}</p>
              </div>
              
              <div className="py-2">
                <Link
                  to="/user/home/profile"
                  className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                  onClick={() => setShowUserMenu(false)}
                >
                  Profile Settings
                </Link>
                <Link
                  to="/user/home/my-events"
                  className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                  onClick={() => setShowUserMenu(false)}
                >
                  My Events
                </Link>
                <button
                  onClick={handleLogout}
                  className="block w-full text-left px-4 py-2 text-sm text-red-600 hover:bg-gray-100"
                >
                  Sign out
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Click outside to close dropdowns */}
      {(showNotifications || showUserMenu) && (
        <div
          className="fixed inset-0 z-40"
          onClick={() => {
            setShowNotifications(false);
            setShowUserMenu(false);
          }}
        />
      )}
    </header>
  );
};

export default TopHeader;