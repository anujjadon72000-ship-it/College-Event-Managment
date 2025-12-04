// import React, { useEffect, useState } from 'react';
// import axios from 'axios';
// import { toast } from 'react-hot-toast';

// const Notification = () => {
//   const [notifications, setNotifications] = useState([]);
//   const [newMessage, setNewMessage] = useState('');
//   const [loading, setLoading] = useState(false);

//   // Fetch notifications
//   const fetchNotifications = async () => {
//     try {
//       const res = await axios.get('/api/notifications');
//       setNotifications(res.data);
//     } catch (err) {
//       console.error(err);
//       toast.error('Failed to fetch notifications');
//     }
//   };

//   useEffect(() => {
//     fetchNotifications();
//   }, []);

//   // Add new notification
//   const handleAddNotification = async () => {
//     if (!newMessage.trim()) {
//       toast.error('Message cannot be empty');
//       return;
//     }

//     setLoading(true);
//     try {
//       await axios.post('/api/notifications', { message: newMessage });
//       toast.success('Notification created');
//       setNewMessage('');
//       fetchNotifications(); // refresh list
//     } catch (err) {
//       console.error(err);
//       toast.error('Failed to create notification');
//     } finally {
//       setLoading(false);
//     }
//   };

//   // Mark all as read
//   const handleMarkAllAsRead = async () => {
//     try {
//       await axios.put('/api/notifications/mark-all-read');
//       toast.success('All notifications marked as read');
//       fetchNotifications();
//     } catch (err) {
//       console.error(err);
//       toast.error('Failed to mark as read');
//     }
//   };

//   return (
//     <div className="p-6 bg-white rounded shadow">
//       <h2 className="text-xl font-bold mb-4">🔔 Notifications</h2>

//       {/* Add Notification */}
//       <div className="mb-6">
//         <input
//           type="text"
//           value={newMessage}
//           onChange={(e) => setNewMessage(e.target.value)}
//           placeholder="Enter notification message..."
//           className="border rounded p-2 mr-2 w-2/3"
//         />
//         <button
//           onClick={handleAddNotification}
//           disabled={loading}
//           className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700"
//         >
//           {loading ? 'Adding...' : 'Add Notification'}
//         </button>
//       </div>

//       {/* Mark all as read */}
//       <div className="mb-4">
//         <button
//           onClick={handleMarkAllAsRead}
//           className="bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700"
//         >
//           Mark All as Read
//         </button>
//       </div>

//       {/* Notifications List */}
//       {notifications.length === 0 ? (
//         <p className="text-gray-500">No notifications yet.</p>
//       ) : (
//         <ul className="space-y-4">
//           {notifications.map((notif) => (
//             <li
//               key={notif._id}
//               className={`p-4 border rounded shadow-sm ${
//                 notif.isRead ? 'bg-gray-100' : 'bg-yellow-50'
//               }`}
//             >
//               <div className="text-lg font-semibold mb-1">{notif.message}</div>
//               <div className="text-xs text-gray-500">
//                 {new Date(notif.createdAt).toLocaleString()}
//               </div>
//               {notif.isRead && (
//                 <div className="text-green-600 text-sm mt-1">✓ Read</div>
//               )}
//             </li>
//           ))}
//         </ul>
//       )}
//     </div>
//   );
// };

// export default Notification;



// import React, { useEffect, useState } from 'react';
// import axios from 'axios';
// import { toast } from 'react-hot-toast';

// const Notifications = () => {
//   const [notifications, setNotifications] = useState([]);
//   const [newMessage, setNewMessage] = useState('');
//   const [loading, setLoading] = useState(false);

//   // load notifications
//   const fetchNotifications = async () => {
//     try {
//       const res = await axios.get('http://localhost:5000/api/notifications');
//       setNotifications(res.data);
//     } catch {
//       toast.error('Failed to load notifications');
//     }
//   };

//   useEffect(() => {
//     fetchNotifications();
//   }, []);

//   // add one
//   const handleAddNotification = async () => {
//     if (!newMessage.trim()) {
//       toast.error('Message is empty');
//       return;
//     }
//     setLoading(true);
//     try {
//       await axios.post('http://localhost:5000/api/notifications', { message: newMessage });
//       toast.success('Notification sent');
//       setNewMessage('');
//       fetchNotifications();
//     } catch {
//       toast.error('Failed to send notification');
//     } finally {
//       setLoading(false);
//     }
//   };

//   // mark all read
//   const handleMarkAllAsRead = async () => {
//     try {
//       await axios.put('http://localhost:5000/api/notifications/mark-all-read');
//       toast.success('Marked all as read');
//       fetchNotifications();
//     } catch {
//       toast.error('Failed to update notifications');
//     }
//   };

//   return (
//     <div className="p-6 bg-white rounded shadow">
//       <h2 className="text-xl font-bold mb-4">🔔 Notifications</h2>

//       <div className="mb-6 flex gap-2">
//         <input
//           type="text"
//           placeholder="Enter notification..."
//           value={newMessage}
//           onChange={(e) => setNewMessage(e.target.value)}
//           className="border p-2 rounded w-full"
//         />
//         <button
//           onClick={handleAddNotification}
//           disabled={loading}
//           className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700"
//         >
//           {loading ? 'Sending...' : 'Add'}
//         </button>
//       </div>

//       <button
//         onClick={handleMarkAllAsRead}
//         className="mb-4 bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700"
//       >
//         Mark All as Read
//       </button>

//       {notifications.length === 0 ? (
//         <p className="text-gray-500">No notifications yet.</p>
//       ) : (
//         <ul className="space-y-4">
//           {notifications.map((notif) => (
//             <li
//               key={notif._id}
//               className={`p-4 border rounded shadow-sm ${
//                 notif.isRead ? 'bg-gray-100' : 'bg-yellow-50'
//               }`}
//             >
//               <div className="text-lg mb-1">{notif.message}</div>
//               <div className="text-xs text-gray-500">
//                 {new Date(notif.createdAt).toLocaleString()}
//               </div>
//               {notif.isRead && (
//                 <div className="text-green-600 text-sm mt-1">✓ Read</div>
//               )}
//             </li>
//           ))}
//         </ul>
//       )}
//     </div>
//   );
// };

// export default Notifications;


import React, { useEffect, useMemo, useState } from 'react';
import { toast, Toaster } from 'react-hot-toast';
import { CalendarDays, Megaphone, Send, CheckCheck, Loader2 } from 'lucide-react';
import axiosInstance from '../../services/axiosInstance';
import notificationService from '../../services/notificationService';
import { useAuthContext } from '../../context/AuthContext';

const Notifications = () => {
  const { user } = useAuthContext();
  const [myNotifications, setMyNotifications] = useState([]);
  const [adminNotifications, setAdminNotifications] = useState([]);
  const [newMessage, setNewMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const [loadingLists, setLoadingLists] = useState(true);

  const userId = user?._id;

  const loadLists = async () => {
    setLoadingLists(true);
    try {
      // Organizer's own notifications
      const mine = await axiosInstance.get('/notifications/my');
      setMyNotifications(mine.data || []);

      // Admin notifications for organizers + all (use correct endpoint)
      const [orgOnly, allRoles] = await Promise.all([
        axiosInstance.get('/admin/notifications?role=organizer'),
        axiosInstance.get('/admin/notifications?role=all'),
      ]);
      const merged = [
        ...(orgOnly.data?.notifications || orgOnly.data || []),
        ...(allRoles.data?.notifications || allRoles.data || []),
      ];
      // Normalize to have consistent fields
      const normalized = merged.map((n) => ({
        _id: n._id,
        title: n.title || 'Announcement',
        message: n.message,
        createdAt: n.createdAt,
        targetRole: n.targetRole || 'organizer',
      }));
      // Sort desc by date
      normalized.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
      setAdminNotifications(normalized);
    } catch (err) {
      toast.error('Failed to load notifications');
    } finally {
      setLoadingLists(false);
    }
  };

  useEffect(() => {
    loadLists();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleAddNotification = async () => {
    if (!newMessage.trim()) {
      toast.error('Message is empty');
      return;
    }
    setLoading(true);
    try {
      // Organizer notifications stay within organizer system - do NOT send to students
      await notificationService.createNotification({
        message: newMessage,
        title: 'Organizer Announcement'
      }, localStorage.getItem('token'));
      toast.success('Notification created successfully');
      setNewMessage('');
      await loadLists();
    } catch (err) {
      toast.error('Failed to create notification');
    } finally {
      setLoading(false);
    }
  };

  const handleMarkAllAsRead = async () => {
    try {
      const token = localStorage.getItem('token');
      if (!token) {
        toast.error('Authentication token not found. Please login again.');
        return;
      }
      
      await notificationService.markAllAsRead(token);
      toast.success('Marked all as read');
      await loadLists();
    } catch (err) {
      console.error('Mark all as read error:', err);
      toast.error('Failed to update notifications');
    }
  };

  const totalCount = useMemo(() => {
    // Get today's date range
    const today = new Date();
    const startOfDay = new Date(today.getFullYear(), today.getMonth(), today.getDate());
    const endOfDay = new Date(today.getFullYear(), today.getMonth(), today.getDate() + 1);
    
    // Filter to only count today's ADMIN notifications (not organizer notifications)
    const todaysAdminNotifications = (adminNotifications || []).filter(notification => {
      const notificationDate = new Date(notification.createdAt);
      return notificationDate >= startOfDay && notificationDate < endOfDay;
    });
    
    // Return only admin notification count for today
    return todaysAdminNotifications.length;
  }, [adminNotifications]);

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <Toaster position="top-right" />
      <div className="max-w-6xl mx-auto space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Notifications</h1>
            <p className="text-gray-600">You have <span className="font-semibold">{totalCount}</span> admin notifications today</p>
          </div>
          <button
            onClick={handleMarkAllAsRead}
            className="inline-flex items-center gap-2 bg-emerald-600 text-white px-5 py-2.5 rounded-lg hover:bg-emerald-700"
          >
            <CheckCheck className="w-5 h-5" /> Mark all as read
          </button>
        </div>

        {/* Compose */}
       
        {/* Lists */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* My Notifications */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-5">
            <div className="flex items-center gap-3 mb-4">
              <Megaphone className="w-5 h-5 text-purple-600" />
              <h3 className="text-lg font-semibold text-gray-900">My Notifications</h3>
            </div>
            {loadingLists ? (
              <div className="flex items-center justify-center py-12 text-gray-500"><Loader2 className="w-5 h-5 mr-2 animate-spin" />Loading...</div>
            ) : myNotifications.length === 0 ? (
              <p className="text-gray-500">No notifications created by you yet.</p>
            ) : (
              <ul className="space-y-3">
                {myNotifications.map((n) => (
                  <li key={n._id} className={`p-4 rounded-lg border ${n.isRead ? 'bg-gray-50' : 'bg-yellow-50 border-yellow-200'}`}>
                    <div className="text-gray-900 font-medium">{n.message}</div>
                    <div className="text-xs text-gray-500 flex items-center gap-1 mt-1">
                      <CalendarDays className="w-3.5 h-3.5" /> {new Date(n.createdAt).toLocaleString()}
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>

          {/* Admin Announcements */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-5">
            <div className="flex items-center gap-3 mb-4">
              <Megaphone className="w-5 h-5 text-rose-600" />
              <h3 className="text-lg font-semibold text-gray-900">Admin Announcements</h3>
            </div>
            {loadingLists ? (
              <div className="flex items-center justify-center py-12 text-gray-500"><Loader2 className="w-5 h-5 mr-2 animate-spin" />Loading...</div>
            ) : adminNotifications.length === 0 ? (
              <p className="text-gray-500">No admin announcements yet.</p>
            ) : (
              <ul className="space-y-3">
                {adminNotifications.map((n) => (
                  <li key={n._id} className="p-4 rounded-lg border bg-white">
                    <div className="text-gray-900 font-semibold">{n.title}</div>
                    <div className="text-gray-700 mt-1">{n.message}</div>
                    <div className="text-xs text-gray-500 flex items-center gap-1 mt-2">
                      <CalendarDays className="w-3.5 h-3.5" /> {new Date(n.createdAt).toLocaleString()}
              </div>
            </li>
          ))}
        </ul>
      )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Notifications;
