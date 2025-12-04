import React, { useEffect, useState } from "react";
import axios from "axios";
import { CalendarDays, MapPin, Tag, Search, RefreshCw, FileText } from "lucide-react";
import API from "../../utils/API";

const Events = () => {
  const [events, setEvents] = useState([]);
  const [category, setCategory] = useState(""); // category filter
  const [searchTerm, setSearchTerm] = useState("");
  const [loading, setLoading] = useState(true);

  const fetchEvents = async (cat = "", search = "") => {
    try {
      setLoading(true);
      let url = "/api/admin/events";
      
      // Add query parameters if provided
      const params = new URLSearchParams();
      if (cat) params.append('category', cat);
      if (search) params.append('search', search);
      
      if (params.toString()) {
        url += `?${params.toString()}`;
      }
      
      const res = await API.get(url);
      setEvents(res.data);
    } catch (err) {
      console.error("Error fetching events:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchEvents();
  }, []);

  // handle category change
  const handleCategoryChange = (e) => {
    const selectedCategory = e.target.value;
    setCategory(selectedCategory);
    fetchEvents(selectedCategory, searchTerm);
  };

  // handle search
  const handleSearch = (e) => {
    const searchValue = e.target.value;
    setSearchTerm(searchValue);
    fetchEvents(category, searchValue);
  };

  // refresh events
  const handleRefresh = () => {
    fetchEvents(category, searchTerm);
  };

  // Filter events based on search term
  const filteredEvents = events.filter(event => {
    if (!searchTerm) return true;
    const search = searchTerm.toLowerCase();
    return (
      event.title?.toLowerCase().includes(search) ||
      event.location?.toLowerCase().includes(search) ||
      event.description?.toLowerCase().includes(search) ||
      (event.createdBy?.name && event.createdBy.name.toLowerCase().includes(search))
    );
  });

  return (
    <div className="p-6 w-full">
      <style>{`:root { --adm-primary: #29506e; --adm-primaryLight: #e7edf3; --adm-accent1: #5aa6c8; }`}</style>
      <div className="flex flex-col md:flex-row md:items-center md:justify-between mb-6">
        <div>
          <h2 className="text-3xl font-bold" style={{ color: "var(--adm-primary)" }}>Events Management</h2>
          <p className="text-gray-600">Browse and manage all scheduled events</p>
        </div>
        <div className="flex gap-3 mt-4 md:mt-0">
          <button
            onClick={handleRefresh}
            className="inline-flex items-center gap-2 px-4 py-2 bg-white border border-gray-200 rounded-lg hover:bg-gray-50 text-gray-700"
          >
            <RefreshCw className="w-4 h-4" />
            Refresh
          </button>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-4 mb-6">
        <div className="flex flex-col md:flex-row gap-4">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
            <input
              type="text"
              placeholder="Search events, locations, or organizers..."
              value={searchTerm}
              onChange={handleSearch}
              className="w-full pl-10 pr-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500"
            />
          </div>
          <div className="w-full md:w-auto">
            <select
              value={category}
              onChange={handleCategoryChange}
              className="w-full bg-white border border-gray-200 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500"
            >
              <option value="">All Categories</option>
              <option value="Cultural">Cultural</option>
              <option value="Technical">Technical</option>
              <option value="Sports">Sports</option>
              <option value="Workshop">Workshop</option>
            </select>
          </div>
        </div>
      </div>

      {loading ? (
        <div className="flex justify-center items-center h-40">
          <div className="animate-spin rounded-full h-10 w-10 border-t-4 border-[var(--adm-primary)] border-solid"></div>
        </div>
      ) : filteredEvents.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {filteredEvents.map((event) => (
            <div key={event._id} className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden hover:shadow-md transition">
              <div className="p-5">
                <div className="flex items-start justify-between gap-2 mb-3">
                  <h3 className="text-lg font-semibold" style={{ color: "var(--adm-primary)" }}>
                    {event.title}
                  </h3>
                  <span className={`text-xs font-semibold px-2.5 py-1 rounded-full text-white whitespace-nowrap ${
                    event.status === 'approved' ? 'bg-green-500' : 
                    event.status === 'pending' ? 'bg-yellow-500' : 
                    event.status === 'rejected' ? 'bg-red-500' : 'bg-gray-500'
                  }`}>
                    {event.status || 'Unknown'}
                  </span>
                </div>
                
                <div className="space-y-2 text-sm mb-4">
                  <div className="flex items-center gap-2 text-gray-700">
                    <CalendarDays className="w-4 h-4" />
                    <span>{new Date(event.date).toLocaleDateString()} {event.time}</span>
                  </div>
                  <div className="flex items-center gap-2 text-gray-700">
                    <MapPin className="w-4 h-4" />
                    <span>{event.location || 'On campus'}</span>
                  </div>
                  <div className="flex items-center gap-2 text-gray-700">
                    <Tag className="w-4 h-4" />
                    <span>{event.category || 'General'}</span>
                  </div>
                </div>
                
                <div className="pt-3 border-t border-gray-100">
                  <div className="text-xs text-gray-500">
                    Organizer: {event.createdBy?.name || 'Unknown'}
                  </div>
                  <div className="text-xs text-gray-500 mt-1">
                    Created: {new Date(event.createdAt).toLocaleDateString()}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-12 text-center">
          <FileText className="w-16 h-16 text-gray-400 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">
            {searchTerm || category ? "No events found" : "No events available"}
          </h3>
          <p className="text-gray-500">
            {searchTerm || category 
              ? "Try adjusting your search or filter criteria" 
              : "Events created by organizers will appear here."
            }
          </p>
        </div>
      )}
    </div>
  );
};

export default Events;