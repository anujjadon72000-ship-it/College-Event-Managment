// src/components/organizer/OrganizerTopbar.jsx
import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Bell } from 'lucide-react';
import axiosInstance from '../../services/axiosInstance';

const OrganizerTopbar = () => {
  const [organizer, setOrganizer] = useState(null);
  const [adminCount, setAdminCount] = useState(0);

  useEffect(() => {
    const fetchOrganizer = async () => {
      try {
        const token = localStorage.getItem('token');
        const res = await axiosInstance.get('/organizer/profile', {
          headers: { Authorization: `Bearer ${token}` },
        });
        setOrganizer(res.data);
      } catch (err) {
        // Fallback silently; name may be rendered elsewhere
        console.error('Failed to fetch organizer:', err);
      }
    };

    const fetchAdminNotificationCount = async () => {
      try {
        // Get today's date range
        const today = new Date();
        const startOfDay = new Date(today.getFullYear(), today.getMonth(), today.getDate());
        const endOfDay = new Date(today.getFullYear(), today.getMonth(), today.getDate() + 1);
        
        const [orgOnly, allRoles] = await Promise.all([
          axiosInstance.get('/admin/notifications?role=organizer'),
          axiosInstance.get('/admin/notifications?role=all'),
        ]);

        const orgNotifications = Array.isArray(orgOnly.data) 
          ? orgOnly.data 
          : (orgOnly.data?.notifications || []);
        const allNotifications = Array.isArray(allRoles.data) 
          ? allRoles.data 
          : (allRoles.data?.notifications || []);
        
        // Combine all admin notifications
        const allAdminNotifications = [...orgNotifications, ...allNotifications];
        
        // Filter to only today's admin notifications for count
        const todaysAdminNotifications = allAdminNotifications.filter(n => {
          const notificationDate = new Date(n.createdAt);
          return notificationDate >= startOfDay && notificationDate < endOfDay;
        });
        
        // Set count to only today's admin notifications
        setAdminCount(todaysAdminNotifications.length);
      } catch (err) {
        setAdminCount(0);
      }
    };

    fetchOrganizer();
    fetchAdminNotificationCount();
  }, []);

  return (
    <div className="bg-white shadow px-6 py-3 flex justify-between items-center">
      <h1 className="text-xl font-semibold text-gray-800">Organizer Dashboard</h1>
      <div className="text-gray-600 flex items-center gap-3">
        <span>
          Welcome, <span className="font-medium">{organizer?.name || 'Organizer'}</span>
        </span>
        <Link to="/organizer/notifications" className="relative p-2 rounded-lg border border-gray-200 hover:bg-gray-100">
          <Bell className="w-4 h-4 text-gray-700" />
          {adminCount > 0 && (
            <span className="absolute -top-1 -right-1 bg-red-600 text-white text-[10px] rounded-full px-1 py-0.5 leading-none">
              {adminCount}
            </span>
          )}
        </Link>
      </div>
    </div>
  );
};

export default OrganizerTopbar;
