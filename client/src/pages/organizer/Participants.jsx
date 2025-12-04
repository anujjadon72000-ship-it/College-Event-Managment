import React, { useEffect, useState } from "react";
import { getParticipantsByOrganizer, cancelRegistration } from "../../services/registrationService";
import ConfirmationModal from "../../compnents/modals/ConfirmationModal";
import { Toaster, toast } from "react-hot-toast";

const Participants = () => {
  const [participants, setParticipants] = useState([]);
  const [groupedParticipants, setGroupedParticipants] = useState({});
  const [loading, setLoading] = useState(true);
  const [selectedParticipant, setSelectedParticipant] = useState(null);
  const [showConfirmModal, setShowConfirmModal] = useState(false);

  const fetchParticipants = async () => {
    try {
      setLoading(true);
      const data = await getParticipantsByOrganizer();
      console.log("Participants Data:", data);
      setParticipants(data);

      // Group participants by event title
      const grouped = data.reduce((acc, p) => {
        const eventTitle = p.event?.title || "Unknown Event";
        if (!acc[eventTitle]) {
          acc[eventTitle] = [];
        }
        acc[eventTitle].push(p);
        return acc;
      }, {});
      setGroupedParticipants(grouped);

    } catch (error) {
      console.error("Error fetching participants:", error);
      toast.error("Failed to fetch participants");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchParticipants();
  }, []);

  const handleDeleteParticipant = async () => {
    if (!selectedParticipant) return;

    try {
      toast.loading("Removing participant...", { id: "delete-participant" });
      
      await cancelRegistration(selectedParticipant._id);
      
      toast.dismiss("delete-participant");
      toast.success("Participant removed successfully");
      setShowConfirmModal(false);
      
      // Refresh the participants list
      fetchParticipants();
      
    } catch (error) {
      toast.dismiss("delete-participant");
      const message = error.response?.data?.message || "Failed to remove participant";
      toast.error(message);
      setShowConfirmModal(false);
    }
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  const formatDateTime = (dateString) => {
    return new Date(dateString).toLocaleString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 to-gray-100 p-6">
        <div className="max-w-7xl mx-auto">
          <div className="flex items-center justify-center h-64">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-gray-100 p-6">
      <Toaster position="top-right" />
      
      <div className="max-w-7xl mx-auto">
        {/* Header Section */}
        <div className="mb-8">
          <div className="flex items-center space-x-4 mb-2">
            <div className="w-12 h-12 bg-gradient-to-br from-green-500 to-blue-600 rounded-xl flex items-center justify-center shadow-lg">
              <span className="text-2xl">👥</span>
            </div>
            <div>
              <h1 className="text-3xl font-bold bg-gradient-to-r from-gray-800 to-gray-600 bg-clip-text text-transparent">
                Event Participants
              </h1>
              <p className="text-gray-600 mt-1">Manage and view all event participants</p>
            </div>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div className="bg-white/80 backdrop-blur-sm rounded-xl p-6 shadow-lg border border-gray-200/50">
            <div className="flex items-center">
              <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                <span className="text-2xl">📊</span>
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Total Participants</p>
                <p className="text-2xl font-bold text-gray-900">{participants.length}</p>
              </div>
            </div>
          </div>
          
          <div className="bg-white/80 backdrop-blur-sm rounded-xl p-6 shadow-lg border border-gray-200/50">
            <div className="flex items-center">
              <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
                <span className="text-2xl">🎯</span>
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Events</p>
                <p className="text-2xl font-bold text-gray-900">{Object.keys(groupedParticipants).length}</p>
              </div>
            </div>
          </div>
          
          <div className="bg-white/80 backdrop-blur-sm rounded-xl p-6 shadow-lg border border-gray-200/50">
            <div className="flex items-center">
              <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center">
                <span className="text-2xl">📈</span>
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Avg per Event</p>
                <p className="text-2xl font-bold text-gray-900">
                  {Object.keys(groupedParticipants).length > 0 
                    ? Math.round(participants.length / Object.keys(groupedParticipants).length)
                    : 0
                  }
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Participants by Event */}
        {participants.length === 0 ? (
          <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-xl border border-gray-200/50 p-12 text-center">
            <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <span className="text-2xl text-gray-400">👥</span>
            </div>
            <h3 className="text-lg font-medium text-gray-900 mb-2">No participants found</h3>
            <p className="text-gray-500">Participants will appear here once they register for your events.</p>
          </div>
        ) : (
          Object.keys(groupedParticipants).map((eventTitle) => (
            <div key={eventTitle} className="mb-8">
              {/* Event Card */}
              <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-xl border border-gray-200/50 overflow-hidden">
                <div className="px-6 py-4 bg-gradient-to-r from-green-500 to-blue-600">
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="text-xl font-semibold text-white">{eventTitle}</h3>
                      <p className="text-green-100 text-sm mt-1">
                        {groupedParticipants[eventTitle].length} participant{groupedParticipants[eventTitle].length !== 1 ? 's' : ''}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="text-green-100 text-sm">Event Date</p>
                      <p className="text-white font-medium">
                        {formatDate(groupedParticipants[eventTitle][0]?.event?.date)}
                      </p>
                    </div>
                  </div>
                </div>
                
                {/* Participants List */}
                <div className="p-6">
                  <div className="grid gap-4">
                    {groupedParticipants[eventTitle].map((participant) => (
                      <div key={participant._id} className="flex items-center justify-between p-4 bg-gray-50 rounded-xl hover:bg-gray-100 transition-colors duration-200">
                        <div className="flex items-center space-x-4">
                          <div className="w-10 h-10 bg-gradient-to-br from-blue-400 to-purple-500 rounded-full flex items-center justify-center">
                            <span className="text-white font-bold text-sm">
                              {participant.user?.name?.charAt(0)?.toUpperCase() || 'U'}
                            </span>
                          </div>
                          <div>
                            <h4 className="font-semibold text-gray-900">{participant.user?.name}</h4>
                            <p className="text-sm text-gray-600">{participant.user?.email}</p>
                            <p className="text-xs text-gray-500">
                              Registered: {formatDateTime(participant.createdAt)}
                            </p>
                          </div>
                        </div>
                        
                        <div className="flex items-center space-x-2">
                          <div className="text-right">
                            <p className="text-sm text-gray-500">Registration Date</p>
                            <p className="text-sm font-medium text-gray-900">
                              {formatDate(participant.createdAt)}
                            </p>
                          </div>
                          <button
                            onClick={() => {
                              setSelectedParticipant(participant);
                              setShowConfirmModal(true);
                            }}
                            className="p-2 text-red-600 hover:text-red-700 hover:bg-red-50 rounded-lg transition-colors duration-200"
                            title="Remove participant"
                          >
                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                            </svg>
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          ))
        )}

        {/* Confirmation Modal */}
        <ConfirmationModal
          isOpen={showConfirmModal}
          onClose={() => setShowConfirmModal(false)}
          onConfirm={handleDeleteParticipant}
          title="Remove Participant"
          description={`Are you sure you want to remove ${selectedParticipant?.user?.name} from this event? This action cannot be undone.`}
        />
      </div>
    </div>
  );
};

export default Participants;