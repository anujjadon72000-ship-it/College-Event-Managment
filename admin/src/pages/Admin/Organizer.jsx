import React, { useEffect, useState } from "react";
import axios from "axios";
import { UserCheck, Calendar, Users, Search, RefreshCw, Trash2, User } from "lucide-react";
import API from "../../utils/API";

const Organizers = () => {
  const [organizers, setOrganizers] = useState([]);
  const [eventCounts, setEventCounts] = useState([]);
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [orgRes, eventRes, stuRes] = await Promise.all([
        API.get("/api/admin/organizer"),
        API.get("/api/admin/organizer-event-counts"),
        API.get("/api/admin/students"),
      ]);
      setOrganizers(orgRes.data);
      setEventCounts(eventRes.data);
      setStudents(stuRes.data);
      setLoading(false);
    } catch (error) {
      console.error("Error fetching data:", error);
      setLoading(false);
    }
  };

  // delete organizer
  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this organizer?"))
      return;
    try {
      await API.delete(`/api/admin/organizer/${id}`);
      setOrganizers(organizers.filter((org) => org._id !== id));
      setEventCounts(eventCounts.filter((item) => item.organizer._id !== id));
    } catch (error) {
      console.error("Error deleting organizer:", error);
    }
  };

  // delete student
  const handleDeleteStudent = async (id) => {
    if (!window.confirm("Are you sure you want to delete this student?")) return;
    try {
      await API.delete(`/api/admin/students/${id}`);
      setStudents(students.filter((stu) => stu._id !== id));
    } catch (error) {
      console.error("Error deleting student:", error);
    }
  };

  // Filter organizers by search term
  const filteredOrganizers = organizers.filter(org => {
    if (!searchTerm) return true;
    const search = searchTerm.toLowerCase();
    return (
      org.name?.toLowerCase().includes(search) ||
      org.email?.toLowerCase().includes(search)
    );
  });

  // Filter students by search term
  const filteredStudents = students.filter(stu => {
    if (!searchTerm) return true;
    const search = searchTerm.toLowerCase();
    return (
      stu.name?.toLowerCase().includes(search) ||
      stu.email?.toLowerCase().includes(search)
    );
  });

  if (loading)
    return (
      <div className="flex justify-center items-center h-40">
        <div className="animate-spin rounded-full h-10 w-10 border-t-4 border-[#7393B3] border-solid"></div>
      </div>
    );

  return (
    <div className="p-6 w-full space-y-8">
      {/** local theme to match dashboard */}
      {/** Using inline style vars for consistency without importing */}
      {(() => null)()}
      <style>{`:root { --adm-primary: #29506e; --adm-primaryLight: #e7edf3; --adm-accent1: #5aa6c8; }`}</style>
      
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between mb-6">
        <div>
          <h2 className="text-3xl font-bold" style={{ color: "var(--adm-primary)" }}>User Management</h2>
          <p className="text-gray-600">Manage organizers and students</p>
        </div>
        <div className="flex gap-3 mt-4 md:mt-0">
          <button
            onClick={fetchData}
            className="inline-flex items-center gap-2 px-4 py-2 bg-white border border-gray-200 rounded-lg hover:bg-gray-50 text-gray-700"
          >
            <RefreshCw className="w-4 h-4" />
            Refresh
          </button>
        </div>
      </div>

      {/* Search */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-4 mb-6">
        <div className="flex gap-4">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
            <input
              type="text"
              placeholder="Search users by name or email..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500"
            />
          </div>
        </div>
      </div>

      {/* Organizers */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="px-6 py-5 border-b border-gray-100 flex items-center gap-2">
          <UserCheck className="w-5 h-5" style={{ color: "var(--adm-primary)" }} />
          <h1 className="text-xl font-bold" style={{ color: "var(--adm-primary)" }}>Organizers</h1>
          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
            {organizers.length}
          </span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="text-white" style={{ backgroundColor: "var(--adm-primary)" }}>
              <tr>
                <th className="px-4 py-3 font-semibold tracking-wide">Name</th>
                <th className="px-4 py-3 font-semibold tracking-wide">Email</th>
                <th className="px-4 py-3 font-semibold tracking-wide">Created</th>
                <th className="px-4 py-3 text-center font-semibold tracking-wide">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {filteredOrganizers.length > 0 ? (
                filteredOrganizers.map((org, idx) => (
                  <tr key={org._id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-4 py-3 text-gray-900 font-medium">{org.name}</td>
                    <td className="px-4 py-3 text-gray-700">{org.email}</td>
                    <td className="px-4 py-3 text-gray-700">
                      {new Date(org.createdAt).toLocaleDateString()}
                    </td>
                    <td className="px-4 py-3 text-center">
                      <button
                        onClick={() => handleDelete(org._id)}
                        className="inline-flex items-center gap-1 bg-red-500 hover:bg-red-600 text-white px-3 py-1.5 rounded-lg shadow-sm transition"
                      >
                        <Trash2 className="w-4 h-4" />
                        Delete
                      </button>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="4" className="text-center py-8 text-gray-500">
                    {searchTerm ? "No organizers found matching your search" : "No organizers found."}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Events per Organizer */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="px-6 py-5 border-b border-gray-100 flex items-center gap-2">
          <Calendar className="w-5 h-5" style={{ color: "var(--adm-primary)" }} />
          <h2 className="text-xl font-bold" style={{ color: "var(--adm-primary)" }}>Events per Organizer</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="text-white" style={{ backgroundColor: "var(--adm-primary)" }}>
              <tr>
                <th className="px-4 py-3 font-semibold tracking-wide">Organizer</th>
                <th className="px-4 py-3 font-semibold tracking-wide">Email</th>
                <th className="px-4 py-3 font-semibold tracking-wide">Total Events</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {eventCounts.length > 0 ? (
                eventCounts.map((item, idx) => (
                  <tr key={item._id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-4 py-3 text-gray-900 font-medium">{item.organizer.name}</td>
                    <td className="px-4 py-3 text-gray-700">{item.organizer.email}</td>
                    <td className="px-4 py-3">
                      <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold" style={{ backgroundColor: "var(--adm-primaryLight)", color: "var(--adm-primary)" }}>
                        {item.count}
                      </span>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="3" className="text-center py-8 text-gray-500">
                    No events found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Students */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="px-6 py-5 border-b border-gray-100 flex items-center gap-2">
          <Users className="w-5 h-5" style={{ color: "var(--adm-primary)" }} />
          <h2 className="text-xl font-bold" style={{ color: "var(--adm-primary)" }}>Students</h2>
          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
            {students.length}
          </span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="text-white" style={{ backgroundColor: "var(--adm-primary)" }}>
              <tr>
                <th className="px-4 py-3 font-semibold tracking-wide">Name</th>
                <th className="px-4 py-3 font-semibold tracking-wide">Email</th>
                <th className="px-4 py-3 font-semibold tracking-wide">Created</th>
                <th className="px-4 py-3 text-center font-semibold tracking-wide">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {filteredStudents.length > 0 ? (
                filteredStudents.map((stu, idx) => (
                  <tr key={stu._id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-4 py-3 text-gray-900 font-medium">{stu.name}</td>
                    <td className="px-4 py-3 text-gray-700">{stu.email}</td>
                    <td className="px-4 py-3 text-gray-700">
                      {new Date(stu.createdAt).toLocaleDateString()}
                    </td>
                    <td className="px-4 py-3 text-center">
                      <button
                        onClick={() => handleDeleteStudent(stu._id)}
                        className="inline-flex items-center gap-1 bg-red-500 hover:bg-red-600 text-white px-3 py-1.5 rounded-lg shadow-sm transition"
                      >
                        <Trash2 className="w-4 h-4" />
                        Delete
                      </button>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="4" className="text-center py-8 text-gray-500">
                    {searchTerm ? "No students found matching your search" : "No students found."}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default Organizers;