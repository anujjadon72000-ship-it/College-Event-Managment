// // src/pages/organizer/MyEvents.jsx
// import React, { useEffect, useState } from 'react';
// // import eventService from '../../services/eventService';
// import { getMyEvents, deleteEvent, updateEvent } from '../../services/eventService';

// import EventCard from '../../compnents/cards/EventCard';
// import EventDetailsModal from '../../compnents/modals/EventDetailsModal';
// import ConfirmationModal from '../../compnents/modals/ConfirmationModal';
// import EditEventModal from '../../compnents/modals/EditEventModal';
// import { Toaster, toast } from 'react-hot-toast';

// const MyEvents = () => {
//   const [events, setEvents] = useState([]);
//   const [selectedEvent, setSelectedEvent] = useState(null);
//   const [showDetailsModal, setShowDetailsModal] = useState(false);
//   const [showConfirmModal, setShowConfirmModal] = useState(false);
//   const [showEditModal, setShowEditModal] = useState(false);

//   const fetchMyEvents = async () => {
//     try {
//       const data =  await getMyEvents();
//       setEvents(data);
//       toast.success('Events loaded', {
//         duration: 2000,
//         style: {
//           background: '#d1fae5',
//           color: '#065f46',
//         },
//       });
//     } catch (error) {
//       toast.error('Failed to fetch events', {
//         duration: 3000,
//         style: {
//           background: '#fee2e2',
//           color: '#991b1b',
//         },
//       });
//       console.error('Error fetching events:', error);
//     }
//   };

//   useEffect(() => {
//     fetchMyEvents();
//   }, []);

//   const handleDelete = async () => {
//     try {
//       await deleteEvent(selectedEvent._id);
//       setShowConfirmModal(false);
//       toast.success('Event deleted successfully', {
//         duration: 2500,
//         style: {
//           background: '#fef3c7',
//           color: '#92400e',
//         },
//       });
//       fetchMyEvents();
//     } catch (error) {
//       toast.error('Error deleting event', {
//         duration: 3000,
//         style: {
//           background: '#fee2e2',
//           color: '#991b1b',
//         },
//       });
//       console.error('Error deleting event:', error);
//     }
//   };

//   const handleSaveEdit = async (updatedEvent) => {
//     if (!updatedEvent.title || !updatedEvent.date || !updatedEvent.location) {
//       toast.error('Please fill in all required fields', {
//         duration: 2500,
//         style: {
//           background: '#fee2e2',
//           color: '#991b1b',
//         },
//       });
//       return;
//     }

//     try {
//       await updateEvent(updatedEvent._id, updatedEvent);
//       setShowEditModal(false);
//       setShowDetailsModal(false);
//       toast.success('Event updated successfully', {
//         duration: 2500,
//         style: {
//           background: '#ecfccb',
//           color: '#365314',
//         },
//       });
//       fetchMyEvents();
//     } catch (error) {
//       toast.error('Error updating event', {
//         duration: 3000,
//         style: {
//           background: '#fee2e2',
//           color: '#991b1b',
//         },
//       });
//       console.error('Error updating event:', error);
//     }
//   };

//   return (
//     <div className="p-6">
//       <Toaster position="top-right" />

//       <h1 className="text-2xl font-bold mb-4">My Events</h1>
//       <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
//         {events.map((event) => (
//           <EventCard
//             key={event._id}
//             event={event}
//             onClick={() => {
//               setSelectedEvent(event);
//               setShowDetailsModal(true);
//             }}
//           />
//         ))}
//       </div>

//       <EventDetailsModal
//         isOpen={showDetailsModal}
//         onClose={() => setShowDetailsModal(false)}
//         event={selectedEvent}
//         onEdit={(e) => {
//           setSelectedEvent(e);
//           setShowDetailsModal(false);
//           setShowEditModal(true);
//         }}
//       />

//       <EditEventModal
//         isOpen={showEditModal}
//         onClose={() => setShowEditModal(false)}
//         event={selectedEvent}
//         onSave={handleSaveEdit}
//       />

//       <ConfirmationModal
//         isOpen={showConfirmModal}
//         onClose={() => setShowConfirmModal(false)}
//         onConfirm={handleDelete}
//         description="Are you sure you want to delete this event? This action cannot be undone."
//       />
//     </div>
//   );
// };

// export default MyEvents;



















import React, { useEffect, useState } from 'react';
import { getMyAllEvents, deleteEvent, updateEvent, toggleEventCompletion } from '../../services/eventService';
import ConfirmationModal from '../../compnents/modals/ConfirmationModal';
import EditEventModal from '../../compnents/modals/EditEventModal';
import ErrorBoundary from '../../compnents/ErrorBoundary';
import { Toaster, toast } from 'react-hot-toast';

const MyEvents = () => {
  const [events, setEvents] = useState([]);
  const [selectedEvent, setSelectedEvent] = useState(null);
  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [loading, setLoading] = useState(true);

  const fetchMyEvents = async () => {
    try {
      setLoading(true);
      const data = await getMyAllEvents(); // Use getMyAllEvents to get all statuses
      setEvents(data);
      toast.success('Events loaded successfully', {
        duration: 2000,
        style: {
          background: '#d1fae5',
          color: '#065f46',
        },
      });
    } catch (error) {
      toast.error('Failed to fetch events', {
        duration: 3000,
        style: {
          background: '#fee2e2',
          color: '#991b1b',
        },
      });
      console.error('Error fetching events:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMyEvents();
  }, []);

  const handleDelete = async () => {
    if (!selectedEvent?._id) {
      toast.error('No event selected');
      setShowConfirmModal(false);
      return;
    }

    try {
      // Show loading
      toast.loading('Deleting event...', { id: 'delete' });
      
      // Delete event
      await deleteEvent(selectedEvent._id);
      
      // Success
      toast.dismiss('delete');
      toast.success('Event deleted successfully');
      setShowConfirmModal(false);
      
      // Refresh list
      fetchMyEvents();
      
    } catch (error) {
      // Error
      toast.dismiss('delete');
      const message = error.response?.data?.message || 'Failed to delete event';
      toast.error(message);
      setShowConfirmModal(false);
    }
  };

  const handleSaveEdit = async (updatedEvent) => {
    if (!updatedEvent.title || !updatedEvent.date || !updatedEvent.location) {
      toast.error('Please fill in all required fields', {
        duration: 2500,
        style: {
          background: '#fee2e2',
          color: '#991b1b',
        },
      });
      return;
    }

    try {
      await updateEvent(updatedEvent._id, updatedEvent);
      setShowEditModal(false);
      toast.success('Event updated successfully', {
        duration: 2500,
        style: {
          background: '#ecfccb',
          color: '#365314',
        },
      });
      fetchMyEvents();
    } catch (error) {
      toast.error('Error updating event', {
        duration: 3000,
        style: {
          background: '#fee2e2',
          color: '#991b1b',
        },
      });
      console.error('Error updating event:', error);
    }
  };

  const getStatusBadge = (status) => {
    const statusConfig = {
      pending: { color: 'bg-yellow-100 text-yellow-800', icon: '⏳' },
      approved: { color: 'bg-green-100 text-green-800', icon: '✅' },
      rejected: { color: 'bg-red-100 text-red-800', icon: '❌' },
    };
    
    const config = statusConfig[status] || statusConfig.pending;
    return (
      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${config.color}`}>
        <span className="mr-1">{config.icon}</span>
        {status?.charAt(0)?.toUpperCase() + status?.slice(1)}
      </span>
    );
  };

  const handleToggleCompletion = async (eventId, currentStatus) => {
    try {
      const newStatus = !currentStatus;
      await toggleEventCompletion(eventId, newStatus);
      toast.success(`Event marked as ${newStatus ? 'completed' : 'not completed'}`);
      fetchMyEvents(); // Refresh the list
    } catch (error) {
      const message = error.response?.data?.message || 'Failed to update completion status';
      toast.error(message);
      console.error('Error updating completion status:', error);
    }
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  const formatTime = (timeString) => {
    if (!timeString || timeString === 'Time not specified') return 'Time not specified';
    return timeString;
  };

  const formatDateTime = (dateString, timeString) => {
    const date = new Date(dateString);
    const dateStr = date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
    
    if (!timeString || timeString === 'Time not specified') {
      return `${dateStr} (Time not specified)`;
    }
    
    return `${dateStr} at ${timeString}`;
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
    <ErrorBoundary>
      <div className="min-h-screen bg-gradient-to-br from-slate-50 to-gray-100 p-6">
        <Toaster position="top-right" />
        
        <div className="max-w-7xl mx-auto">
        {/* Header Section */}
        <div className="mb-8">
          <div className="flex items-center space-x-4 mb-2">
            <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-purple-600 rounded-xl flex items-center justify-center shadow-lg">
              <span className="text-2xl">📅</span>
            </div>
            <div>
              <h1 className="text-3xl font-bold bg-gradient-to-r from-gray-800 to-gray-600 bg-clip-text text-transparent">
                My Events
              </h1>
              <p className="text-gray-600 mt-1">Manage and track all your created events</p>
            </div>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <div className="bg-white/80 backdrop-blur-sm rounded-xl p-6 shadow-lg border border-gray-200/50">
            <div className="flex items-center">
              <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                <span className="text-2xl">📊</span>
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Total Events</p>
                <p className="text-2xl font-bold text-gray-900">{events.length}</p>
              </div>
            </div>
          </div>
          
          <div className="bg-white/80 backdrop-blur-sm rounded-xl p-6 shadow-lg border border-gray-200/50">
            <div className="flex items-center">
              <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
                <span className="text-2xl">✅</span>
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Approved</p>
                <p className="text-2xl font-bold text-gray-900">
                  {events.filter(e => e.status === 'approved').length}
                </p>
              </div>
            </div>
          </div>
          
          <div className="bg-white/80 backdrop-blur-sm rounded-xl p-6 shadow-lg border border-gray-200/50">
            <div className="flex items-center">
              <div className="w-12 h-12 bg-yellow-100 rounded-lg flex items-center justify-center">
                <span className="text-2xl">⏳</span>
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Pending</p>
                <p className="text-2xl font-bold text-gray-900">
                  {events.filter(e => e.status === 'pending').length}
                </p>
              </div>
            </div>
          </div>
          
          <div className="bg-white/80 backdrop-blur-sm rounded-xl p-6 shadow-lg border border-gray-200/50">
            <div className="flex items-center">
              <div className="w-12 h-12 bg-red-100 rounded-lg flex items-center justify-center">
                <span className="text-2xl">❌</span>
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Rejected</p>
                <p className="text-2xl font-bold text-gray-900">
                  {events.filter(e => e.status === 'rejected').length}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Events Table */}
        <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-xl border border-gray-200/50 overflow-hidden">
          <div className="px-6 py-4 bg-gradient-to-r from-blue-500 to-purple-600">
            <h2 className="text-xl font-semibold text-white">Event Management</h2>
            <p className="text-blue-100 text-sm mt-1">View and manage all your events</p>
          </div>
          
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                    Event Details
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                    Date & Time
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                    Location
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                    Category
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                    Status
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                    Completion
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {events.length > 0 ? (
                  events.map((event) => (
                    <tr key={event._id} className="hover:bg-gray-50 transition-colors duration-200">
                      <td className="px-6 py-4">
                        <div className="flex items-center">
                          <div className="flex-shrink-0 h-12 w-12">
                            {event.image ? (
                              <img
                                className="h-12 w-12 rounded-lg object-cover"
                                src={event.image}
                                alt={event.title}
                              />
                            ) : (
                              <div className="h-12 w-12 rounded-lg bg-gradient-to-br from-blue-400 to-purple-500 flex items-center justify-center">
                                <span className="text-white font-bold text-lg">
                                  {event.title?.charAt(0)?.toUpperCase()}
                                </span>
                              </div>
                            )}
                          </div>
                          <div className="ml-4">
                            <div className="text-sm font-medium text-gray-900 max-w-xs truncate">
                              {event.title}
                            </div>
                            <div className="text-sm text-gray-500 max-w-xs truncate">
                              {event.description}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm text-gray-900">
                          {formatDate(event.date)}
                        </div>
                        <div className="text-sm text-gray-500">
                          {formatTime(event.time)}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm text-gray-900">{event.location}</div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                          {event.category}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        {getStatusBadge(event.status)}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        {event.status === 'approved' ? (
                          <div className="flex items-center space-x-2">
                            <button
                              onClick={() => handleToggleCompletion(event._id, event.isCompleted)}
                              className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-medium transition-colors ${
                                event.isCompleted
                                  ? 'bg-blue-100 text-blue-800 hover:bg-blue-200'
                                  : 'bg-gray-100 text-gray-800 hover:bg-gray-200'
                              }`}
                            >
                              {event.isCompleted ? '🏁 Completed' : '⏳ Not Completed'}
                            </button>
                          </div>
                        ) : (
                          <span className="text-gray-400 text-xs">N/A</span>
                        )}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                        <div className="flex space-x-2">
                          <button
                            onClick={() => {
                              setSelectedEvent(event);
                              setShowEditModal(true);
                            }}
                            className="inline-flex items-center px-3 py-2 border border-transparent text-sm leading-4 font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition-colors duration-200"
                          >
                            <span className="mr-1">✏️</span>
                            Edit
                          </button>
                          <button
                            onClick={() => {
                              setSelectedEvent(event);
                              setShowConfirmModal(true);
                            }}
                            className="inline-flex items-center px-3 py-2 border border-transparent text-sm leading-4 font-medium rounded-md text-white bg-red-600 hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500 transition-colors duration-200"
                          >
                            <span className="mr-1">🗑️</span>
                            Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="7" className="px-6 py-12 text-center">
                      <div className="flex flex-col items-center">
                        <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mb-4">
                          <span className="text-2xl text-gray-400">📅</span>
                        </div>
                        <h3 className="text-lg font-medium text-gray-900 mb-2">No events found</h3>
                        <p className="text-gray-500">Get started by creating your first event!</p>
                      </div>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Modals */}
        <EditEventModal
          isOpen={showEditModal}
          onClose={() => setShowEditModal(false)}
          event={selectedEvent}
          onSave={handleSaveEdit}
        />

        <ConfirmationModal
          isOpen={showConfirmModal}
          onClose={() => setShowConfirmModal(false)}
          onConfirm={handleDelete}
          description="Are you sure you want to delete this event? This action cannot be undone."
        />
        </div>
      </div>
    </ErrorBoundary>
  );
};

export default MyEvents;
