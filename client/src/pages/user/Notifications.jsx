import React, { useEffect, useState } from "react";

const Notifications = () => {
  const [organizerNotifications, setOrganizerNotifications] = useState([]);
  const [adminNotifications, setAdminNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('all'); // 'all', 'organizer', 'admin'
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchAllNotifications = async () => {
      try {
        console.log("🔄 Fetching notifications...");
        
        // Fetch organizer notifications - STUDENTS SHOULD NOT SEE THESE
        // Commenting out to prevent students from seeing organizer notifications
        // const organizerRes = await fetch("http://localhost:5000/api/notifications/all");
        // console.log("📡 Organizer response status:", organizerRes.status);
        
        // if (!organizerRes.ok) {
        //   throw new Error(`Organizer notifications fetch failed: ${organizerRes.status}`);
        // }
        
        // const organizerData = await organizerRes.json();
        // console.log("📋 Organizer data received:", organizerData);
        
        // Students should not see organizer notifications - set empty array
        const organizerData = [];
        console.log("📋 Organizer notifications hidden from students");
        
        // Fetch admin notifications for students
        const adminRes = await fetch("http://localhost:5000/api/admin/notifications/students");
        console.log("📡 Admin response status:", adminRes.status);
        
        if (!adminRes.ok) {
          throw new Error(`Admin notifications fetch failed: ${adminRes.status}`);
        }
        
        const adminData = await adminRes.json();
        console.log("📋 Admin data received:", adminData);

        // Set organizer notifications with type
        const organizerNotificationsWithType = Array.isArray(organizerData) 
          ? organizerData.map(notification => ({
              ...notification,
              type: 'organizer',
              title: 'Organizer Update', // Set a default title for organizer notifications
              message: notification.message
            }))
          : [];

        // Set admin notifications
        const adminNotificationsData = adminData.success && Array.isArray(adminData.notifications)
          ? adminData.notifications
          : [];

        console.log("✅ Processed organizer notifications:", organizerNotificationsWithType.length);
        console.log("📋 Sample organizer notification:", organizerNotificationsWithType[0]);
        console.log("✅ Processed admin notifications:", adminNotificationsData.length);
        console.log("📋 Sample admin notification:", adminNotificationsData[0]);

        setOrganizerNotifications(organizerNotificationsWithType);
        setAdminNotifications(adminNotificationsData);
      } catch (err) {
        console.error("❌ Error fetching notifications:", err);
        setError(err.message);
        setOrganizerNotifications([]);
        setAdminNotifications([]);
      } finally {
        setLoading(false);
      }
    };

    fetchAllNotifications();
  }, []);

  // Function to create sample notifications for testing
  const createSampleNotifications = async () => {
    try {
      const response = await fetch("http://localhost:5000/api/admin/create-sample-notifications", {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
      });
      
      if (response.ok) {
        const result = await response.json();
        console.log("✅ Sample notifications created:", result);
        // Refresh notifications
        window.location.reload();
      } else {
        console.error("❌ Failed to create sample notifications");
      }
    } catch (err) {
      console.error("❌ Error creating sample notifications:", err);
    }
  };

  // Function to check notification counts in database
  const checkNotificationCounts = async () => {
    try {
      const response = await fetch("http://localhost:5000/api/notifications/counts");
      if (response.ok) {
        const result = await response.json();
        console.log("📊 Database notification counts:", result);
        alert(`Database Counts:\nOrganizer: ${result.counts.organizer}\nAdmin: ${result.counts.admin}\nTotal: ${result.counts.total}`);
      }
    } catch (err) {
      console.error("❌ Error checking counts:", err);
    }
  };



  // Combine and sort all notifications
  const getAllNotifications = () => {
    const combined = [...organizerNotifications, ...adminNotifications];
    return combined.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  };

  // Filter notifications based on active tab - show ALL admin notifications for students
  const getFilteredNotifications = () => {
    // Students see ALL admin notifications, not filtered by date
    return adminNotifications.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  };

  const NotificationCard = ({ notification, isAdmin }) => {
    const displayTitle = notification.title || (isAdmin ? 'Admin Announcement' : 'Event Update');
    const displayMessage = notification.message;
    const displayDate = notification.createdAt;
    
    // Add function to mark notification as seen when clicked
    const markAsSeen = async () => {
      if (notification.isSeen) return;
      
      try {
        const response = await fetch(`http://localhost:5000/api/user/notifications/${notification._id}/mark-seen`, {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
          },
          credentials: 'include'
        });
        
        if (response.ok) {
          // Update the notification in the UI
          notification.isSeen = true;
          
          // Force a re-render by updating the appropriate state
          if (isAdmin) {
            setAdminNotifications([...adminNotifications]);
          } else {
            setOrganizerNotifications([...organizerNotifications]);
          }
        }
      } catch (error) {
        console.error('Error marking notification as seen:', error);
      }
    };

    return (
      <div 
        className={`bg-white border rounded-xl shadow-sm overflow-hidden mb-4 transition-all hover:shadow-md cursor-pointer ${
          notification.isSeen ? 'border-gray-200' : 'border-blue-300 bg-blue-50'
        }`}
        onClick={markAsSeen}
      >
        <div className="p-5">
          <div className="flex flex-col">
            <div className="flex items-center justify-between mb-2">
              <span className={`px-3 py-1 text-xs font-medium rounded-full ${
                isAdmin ? 'text-blue-700' : 'text-yellow-700'
              }`}>
                {isAdmin ? 'Admin' : 'Organizer'} Notification
                {!notification.isSeen && (
                  <span className="ml-2 px-2 py-0.5 text-xs rounded-full bg-blue-600 text-white">New</span>
                )}
              </span>
            </div>
            
            <h4 className="text-lg font-semibold text-gray-900 mb-2">
              {displayTitle}
            </h4>
            
            <p className="text-gray-700 leading-relaxed mb-3">
              {displayMessage}
            </p>
            
            <div className="flex items-center justify-between">
              <small className="text-gray-500 font-medium">
                {new Date(displayDate).toLocaleString()}
              </small>
              
              {isAdmin && notification.targetRole && (
                <span className={`px-2 py-1 text-xs font-medium rounded-full ${
                  notification.targetRole === 'all' 
                    ? 'bg-purple-100 text-purple-800'
                    : notification.targetRole === 'student'
                    ? 'bg-blue-100 text-blue-800'
                    : 'bg-green-100 text-green-800'
                }`}>
                  For: {notification.targetRole === 'all' ? 'Everyone' : 
                        notification.targetRole === 'student' ? 'Students' : 
                        notification.targetRole}
                </span>
              )}
              
              {!isAdmin && notification.user && (
                <span className="px-2 py-1 text-xs font-medium rounded-full bg-yellow-100 text-yellow-800">
                  Event Update
                </span>
              )}
            </div>
          </div>
        </div>
      </div>
    );
  };

  const TabButton = ({ tabKey, label, count }) => (
    <button
      onClick={() => setActiveTab(tabKey)}
      className={`px-6 py-3 font-medium text-sm rounded-lg transition-all duration-200 ${
        activeTab === tabKey
          ? 'bg-blue-600 text-white shadow-md'
          : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
      }`}
    >
      {label}
      {count > 0 && (
        <span className={`ml-2 px-2 py-1 text-xs rounded-full ${
          activeTab === tabKey
            ? 'bg-blue-500 text-white'
            : 'bg-gray-300 text-gray-700'
        }`}>
          {count}
        </span>
      )}
    </button>
  );

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-xl font-semibold text-gray-600">Loading notifications...</p>
        </div>
      </div>
    );
  }

  const filteredNotifications = getFilteredNotifications();

  // Add function to mark all notifications as seen
  const markAllAsSeen = async () => {
    try {
      const token = localStorage.getItem('token');
      if (!token) {
        alert('Authentication token not found. Please login again.');
        return;
      }
      
      const response = await fetch(`http://localhost:5000/api/users/notifications/mark-all-seen`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        }
      });
      
      if (response.ok) {
        const result = await response.json();
        
        // Update all notifications in the UI
        const updatedAdminNotifications = adminNotifications.map(notification => ({
          ...notification,
          isSeen: true
        }));
        
        const updatedOrganizerNotifications = organizerNotifications.map(notification => ({
          ...notification,
          isSeen: true
        }));
        
        setAdminNotifications(updatedAdminNotifications);
        setOrganizerNotifications(updatedOrganizerNotifications);
        
        // Show success message
        alert(`All notifications marked as read (${result.count || 0} updated)`);
      } else {
        const errorData = await response.json();
        alert(`Failed to mark notifications as read: ${errorData.message || 'Unknown error'}`);
      }
    } catch (error) {
      console.error('Error marking all notifications as seen:', error);
      alert('Failed to mark notifications as read. Please try again.');
    }
  };

  return (
    <div className="p-6 max-w-4xl mx-auto">
      {/* Header */}
      <div className="mb-8">
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 mb-2">Notifications</h1>
            <p className="text-gray-600">Stay updated with announcements from organizers and administrators</p>
          </div>
          <div className="flex gap-2">
            <button
              onClick={markAllAsSeen}
              className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors text-sm"
            >
              Mark All as Read
            </button>
            {process.env.NODE_ENV === 'development' && (
              <>
                <button
                  onClick={createSampleNotifications}
                  className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors text-sm"
                >
                  Create Sample Data
                </button>
                <button
                  onClick={checkNotificationCounts}
                  className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors text-sm"
                >
                  Check DB Counts
                </button>
              </>
            )}
          </div>
        </div>
        
        {error && (
          <div className="mt-4 p-4 bg-red-50 border border-red-200 rounded-lg">
            <p className="text-red-700">Error loading notifications: {error}</p>
            <button 
              onClick={() => window.location.reload()} 
              className="mt-2 text-red-600 hover:text-red-800 underline text-sm"
            >
              Try again
            </button>
          </div>
        )}
      </div>

      {/* Tab Navigation - Only show Admin since students don't see organizer notifications */}
      <div className="flex flex-wrap gap-3 mb-8">
        <TabButton 
          tabKey="all" 
          label="All Notifications" 
          count={adminNotifications.length} 
        />
        <TabButton 
          tabKey="admin" 
          label="Admin Announcements" 
          count={adminNotifications.length} 
        />
        {/* Removed Organizer tab since students don't see organizer notifications */}
      </div>

      {/* Statistics Cards - Only show Admin notifications for students */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
          <div className="flex items-center">
            <div className="p-3 bg-blue-100 rounded-full">
              <svg className="w-6 h-6 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 17h5l-5 5v-5z" />
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 7H4l5-5v5z" />
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 7h5l-5-5v5z" />
              </svg>
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Total Notifications</p>
              <p className="text-2xl font-bold text-gray-900">{adminNotifications.length}</p>
            </div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
          <div className="flex items-center">
            <div className="p-3 bg-blue-100 rounded-full">
              <svg className="w-6 h-6 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
              </svg>
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Admin Announcements</p>
              <p className="text-2xl font-bold text-gray-900">{adminNotifications.length}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Notifications List */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
        <div className="p-6 border-b border-gray-200">
          <h2 className="text-xl font-semibold text-gray-900">
            {activeTab === 'all' && 'Admin Announcements'}
            {activeTab === 'admin' && 'Admin Announcements'}
          </h2>
        </div>

        <div className="p-6">
          {filteredNotifications.length === 0 ? (
            <div className="text-center py-12">
              <svg className="w-16 h-16 text-gray-300 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 17h5l-5 5v-5z" />
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 7H4l5-5v5z" />
              </svg>
              <p className="text-xl font-medium text-gray-500 mb-2">No notifications available</p>
              <p className="text-gray-400">
                {activeTab === 'all' && 'You\'ll see all notifications here when they arrive'}
                {activeTab === 'admin' && 'No admin announcements at the moment'}
                {activeTab === 'organizer' && 'No organizer updates available'}
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {filteredNotifications.map((notification) => (
                <NotificationCard 
                  key={`${notification.type}-${notification._id}`} 
                  notification={notification} 
                />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Notifications;