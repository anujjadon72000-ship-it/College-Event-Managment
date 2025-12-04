import React, { useEffect, useState } from "react";
import axios from "axios";
import { Users, Calendar, Search, RefreshCw, Trash2, User } from "lucide-react";
import API from "../../utils/API";

const Participants = () => {
  const [participantSummary, setParticipantSummary] = useState([]);
  const [eventWise, setEventWise] = useState({});
  const [searchTerm, setSearchTerm] = useState("");
  const [loading, setLoading] = useState(true);

  const fetchParticipants = async () => {
    try {
      setLoading(true);
      const res = await API.get("/api/admin/participants");

      const groupedByUser = {};
      res.data.forEach((p) => {
        const userId = p.user?._id;
        if (!groupedByUser[userId]) {
          groupedByUser[userId] = {
            name: p.user?.name,
            email: p.user?.email,
            eventCount: 0,
          };
        }
        groupedByUser[userId].eventCount += 1;
      });
      setParticipantSummary(Object.values(groupedByUser));

      const groupedByEvent = {};
      res.data.forEach((p) => {
        const eventId = p.event?._id;
        if (!groupedByEvent[eventId]) {
          groupedByEvent[eventId] = {
            event: p.event,
            participants: [],
          };
        }
        groupedByEvent[eventId].participants.push(p);
      });
      setEventWise(groupedByEvent);
    } catch (err) {
      console.error("Error fetching participants:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchParticipants();
  }, []);

  const handleDelete = async (registrationId) => {
    if (!window.confirm("Are you sure you want to delete this participant registration?")) return;
    try {
      await API.delete(`/api/admin/participants/${registrationId}`);
      fetchParticipants();
    } catch (err) {
      console.error("Error deleting participant:", err);
      alert("Failed to delete participant");
    }
  };

  // Filter participants by search term
  const filteredParticipants = participantSummary.filter(participant => {
    if (!searchTerm) return true;
    const search = searchTerm.toLowerCase();
    return (
      participant.name?.toLowerCase().includes(search) ||
      participant.email?.toLowerCase().includes(search)
    );
  });

  return (
    <div className="p-6 w-full space-y-8">
      <style>{`:root { --adm-primary: #29506e; --adm-primaryLight: #e7edf3; }`}</style>
      
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between mb-6">
        <div>
          <h2 className="text-3xl font-bold" style={{ color: "var(--adm-primary)" }}>Participants Management</h2>
          <p className="text-gray-600">Manage and view all event participants</p>
        </div>
        <div className="flex gap-3 mt-4 md:mt-0">
          <button
            onClick={fetchParticipants}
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
              placeholder="Search participants by name or email..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500"
            />
          </div>
        </div>
      </div>

      {loading ? (
        <div className="flex justify-center items-center h-40">
          <div className="animate-spin rounded-full h-10 w-10 border-t-4 border-[var(--adm-primary)] border-solid"></div>
        </div>
      ) : (
        <>
          {/* Participants Summary */}
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
            <div className="px-6 py-5 border-b border-gray-100 flex items-center gap-2">
              <Users className="w-5 h-5" style={{ color: "var(--adm-primary)" }} />
              <h2 className="text-xl font-bold" style={{ color: "var(--adm-primary)" }}>Participants Summary</h2>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead className="text-white" style={{ backgroundColor: "var(--adm-primary)" }}>
                  <tr>
                    <th className="px-4 py-3 font-semibold tracking-wide">Name</th>
                    <th className="px-4 py-3 font-semibold tracking-wide">Email</th>
                    <th className="px-4 py-3 font-semibold tracking-wide">Registered Events</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {filteredParticipants.length > 0 ? (
                    filteredParticipants.map((p, i) => (
                      <tr key={`${p.email}-${i}`} className="hover:bg-gray-50 transition-colors">
                        <td className="px-4 py-3 text-gray-900 font-medium">{p.name}</td>
                        <td className="px-4 py-3 text-gray-700">{p.email}</td>
                        <td className="px-4 py-3">
                          <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold" style={{ backgroundColor: "var(--adm-primaryLight)", color: "var(--adm-primary)" }}>
                            {p.eventCount}
                          </span>
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan="3" className="text-center py-8 text-gray-500">
                        {searchTerm ? "No participants found matching your search" : "No participants found"}
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {/* Participants by Event */}
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
            <div className="px-6 py-5 border-b border-gray-100 flex items-center gap-2">
              <Calendar className="w-5 h-5" style={{ color: "var(--adm-primary)" }} />
              <h2 className="text-xl font-bold" style={{ color: "var(--adm-primary)" }}>Participants by Event</h2>
            </div>
            <div className="px-4 md:px-6 py-4">
              {Object.keys(eventWise).length > 0 ? (
                Object.values(eventWise).map((group) => (
                  <div key={group.event?._id} className="mb-8">
                    <h3 className="text-lg font-semibold mb-4 flex items-center gap-2" style={{ color: "var(--adm-primary)" }}>
                      <Calendar className="w-4 h-4" />
                      {group.event?.title} 
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                        {group.participants.length} Participants
                      </span>
                    </h3>
                    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                      {group.participants.map((p) => {
                        const initials = p.user?.name
                          ? p.user.name
                              .split(" ")
                              .map((n) => n[0])
                              .join("")
                              .slice(0, 2)
                              .toUpperCase()
                          : "?";
                        return (
                          <div key={p._id} className="rounded-xl shadow-sm border border-gray-200 overflow-hidden">
                            <div className="relative p-4 flex items-center justify-between bg-white">
                              <div className="flex items-center">
                                <div className="flex-shrink-0 bg-blue-100 w-10 h-10 rounded-full flex items-center justify-center font-bold mr-3 text-blue-800">
                                  {initials}
                                </div>
                                <div>
                                  <h4 className="font-semibold text-sm">{p.user?.name}</h4>
                                  <p className="text-xs text-gray-500">{p.user?.email}</p>
                                </div>
                              </div>
                              <button
                                onClick={() => handleDelete(p._id)}
                                className="text-gray-400 hover:text-red-500 p-1"
                                title="Delete Registration"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>
                            <div className="bg-gray-50 px-4 py-2">
                              <p className="text-gray-600 text-xs">
                                Registered: {new Date(p.createdAt).toLocaleDateString()}
                              </p>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                ))
              ) : (
                <div className="text-center py-8 text-gray-500">
                  <User className="w-12 h-12 mx-auto mb-3 text-gray-300" />
                  <p>No event participants found</p>
                </div>
              )}
            </div>
          </div>
        </>
      )}
    </div>
  );
};

export default Participants;