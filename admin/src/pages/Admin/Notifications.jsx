import React, { useState, useEffect } from "react";
import axios from "axios";
import { Toaster, toast } from "react-hot-toast";
import { Send, Bell, Users, Eye, EyeOff, Calendar, User } from "lucide-react";
import API from "../../utils/API";

const Notifications = () => {
  const [notifications, setNotifications] = useState([]);
  const [title, setTitle] = useState("");
  const [message, setMessage] = useState("");
  const [targetRole, setTargetRole] = useState("organizer");
  const [loading, setLoading] = useState(true);

  // fetch notifications
  const fetchNotifications = async () => {
    try {
      setLoading(true);
      console.log("Fetching admin notifications...");
      const res = await API.get("/api/admin/notifications");
      
      console.log("Notifications response:", res.data);
      setNotifications(res.data.notifications || []);
    } catch (err) {
      console.error("Error fetching notifications:", err);
      toast.error(err.response?.data?.message || "Failed to fetch notifications");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchNotifications();
  }, []);

  // create notification
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!title.trim() || !message.trim()) {
      toast.error("Please fill all fields");
      return;
    }
    
    try {
      console.log("Creating notification with data:", { title, message, targetRole });
      
      const response = await API.post("/api/admin/notifications", {
        title: title.trim(),
        message: message.trim(),
        targetRole,
      });
      
      console.log("Notification created:", response.data);
      
      // Reset form
      setTitle("");
      setMessage("");
      setTargetRole("organizer");
      
      // Refresh notifications list
      await fetchNotifications();
      
      toast.success("Notification created successfully 🎉");
    } catch (err) {
      console.error("Error creating notification:", err);
      toast.error(err.response?.data?.message || "Failed to create notification");
    }
  };

  return (
    <div className="p-6">
      {/* Toast container */}
      <Toaster position="top-right" reverseOrder={false} />

      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-[#29506e] mb-2">📢 Notifications</h1>
        <p className="text-gray-600">Create and manage system notifications</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Create notification form */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6">
          <div className="flex items-center gap-2 mb-4">
            <Send className="w-5 h-5 text-[#29506e]" />
            <h3 className="text-xl font-semibold text-[#29506e]">
              Create Notification
            </h3>
          </div>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Title</label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-[#29506e] focus:border-transparent"
                placeholder="Enter notification title"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Message</label>
              <textarea
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                rows={4}
                className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-[#29506e] focus:border-transparent"
                placeholder="Enter notification message"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Target Role</label>
              <select
                value={targetRole}
                onChange={(e) => setTargetRole(e.target.value)}
                className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-[#29506e] focus:border-transparent"
              >
                <option value="organizer">Organizer</option>
                <option value="student">Student</option>
                <option value="all">All Users</option>
              </select>
            </div>
            <button
              type="submit"
              className="w-full bg-[#29506e] hover:bg-[#1a365d] text-white px-4 py-2.5 rounded-lg shadow transition flex items-center justify-center gap-2"
            >
              <Send className="w-4 h-4" />
              Send Notification
            </button>
          </form>
        </div>

        {/* List notifications */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6">
          <div className="flex items-center gap-2 mb-4">
            <Bell className="w-5 h-5 text-[#29506e]" />
            <h3 className="text-xl font-semibold text-[#29506e]">
              All Notifications
            </h3>
            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
              {notifications.length}
            </span>
          </div>
          
          {loading ? (
            <div className="flex justify-center items-center h-40">
              <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-[#29506e] border-solid"></div>
            </div>
          ) : notifications.length > 0 ? (
            <div className="space-y-4 max-h-[500px] overflow-y-auto pr-2">
              {[...notifications].reverse().map((n) => (
                <div
                  key={n._id}
                  className="border border-gray-200 rounded-xl p-4 hover:shadow-md transition"
                >
                  <div className="flex justify-between items-start mb-2">
                    <h4 className="text-lg font-bold text-[#29506e]">{n.title}</h4>
                    <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${
                      n.targetRole === 'organizer' ? 'bg-purple-100 text-purple-800' :
                      n.targetRole === 'student' ? 'bg-green-100 text-green-800' :
                      'bg-blue-100 text-blue-800'
                    }`}>
                      {n.targetRole}
                    </span>
                  </div>
                  <p className="text-gray-700 text-sm mb-3">{n.message}</p>
                  <div className="flex flex-wrap gap-2 text-xs text-gray-500">
                    <div className="flex items-center gap-1">
                      <Calendar className="w-3 h-3" />
                      {new Date(n.createdAt).toLocaleString()}
                    </div>
                    <div className="flex items-center gap-1">
                      <User className="w-3 h-3" />
                      {n.createdBy?.name || 'Admin'}
                    </div>
                    {n.recipients?.length > 0 && (
                      <>
                        <div className="flex items-center gap-1">
                          <Users className="w-3 h-3" />
                          {n.recipients.length} recipients
                        </div>
                        <div className="flex items-center gap-1">
                          {n.recipients.filter(r => r.seen).length > 0 ? (
                            <Eye className="w-3 h-3 text-green-600" />
                          ) : (
                            <EyeOff className="w-3 h-3 text-gray-400" />
                          )}
                          {n.recipients.filter(r => r.seen).length} seen
                        </div>
                      </>
                    )}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-8 text-gray-500">
              <Bell className="w-12 h-12 mx-auto mb-3 text-gray-300" />
              <p>No notifications found</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Notifications;