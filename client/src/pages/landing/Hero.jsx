import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import axios from "axios";
import Navbar from "./Navbar";
import Footer from "../../compnents/layout/Footer";
import { Calendar, MapPin, Users, Clock, Filter, X } from "lucide-react";

export default function Home() {
  const [events, setEvents] = useState([]);
  const [selectedEvent, setSelectedEvent] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [loading, setLoading] = useState(true);
  const [showAllUpcoming, setShowAllUpcoming] = useState(false);
  const [showAllPast, setShowAllPast] = useState(false);

  // Use the same categories as in CreateEvent.jsx
  const categories = [
    "All",
    "Cultural",
    "Technical",
    "Sports",
    "Educational",
    "Entertainment",
    "Business",
    "Health & Wellness",
    "Art & Design",
    "Music & Performance",
    "Food & Culinary",
    "Technology",
    "Science & Research",
    "Environment & Sustainability",
    "Social & Community",
    "Professional Development",
    "Networking",
    "Workshop & Training",
    "Conference & Seminar",
    "Exhibition & Trade Show",
    "Fundraising & Charity",
    "Religious & Spiritual",
    "Travel & Tourism",
    "Gaming & Esports",
    "Fashion & Beauty",
    "Literature & Writing"
  ];

  // Debug logging for state changes
  useEffect(() => {
    console.log('Hero selected category changed to:', selectedCategory);
  }, [selectedCategory]);

  // ✅ Fetch events
  useEffect(() => {
    const fetchEvents = async () => {
      try {
        setLoading(true);
        const res = await axios.get("http://localhost:5000/api/events");
        setEvents(res.data);
      } catch (err) {
        console.error("Error fetching events", err);
      } finally {
        setLoading(false);
      }
    };
    fetchEvents();
  }, []);

  // ✅ Filter events by category
  const filteredEvents = selectedCategory === "All" 
    ? events 
    : events.filter(event => {
        const categoryName = event.category?.name || event.category || "General";
        return categoryName === selectedCategory;
      });

  // ✅ Split events
  const now = new Date();
  const upcomingEvents = filteredEvents.filter((event) => new Date(event.date) >= now);
  const outdatedEvents = filteredEvents.filter((event) => new Date(event.date) < now);
  
  // ✅ Limit display (3 cards initially)
  const displayedUpcomingEvents = showAllUpcoming ? upcomingEvents : upcomingEvents.slice(0, 3);
  const displayedPastEvents = showAllPast ? outdatedEvents : outdatedEvents.slice(0, 3);

  // ✅ Show modal with event details + total participants
  const handleShowDetails = async (id) => {
    try {
      const res = await axios.get(`http://localhost:5000/api/events/${id}`);
      const participantRes = await axios.get(`http://localhost:5000/api/registrations/participants/${id}`);
      setSelectedEvent({
        ...res.data,
        totalParticipants: participantRes.data.totalParticipants,
      });
      setShowModal(true);
    } catch (err) {
      console.error("Error fetching event details", err);
    }
  };

  return (
    <>
      <Navbar />

      {/* Modern Hero Section */}
      <section className="relative w-full overflow-hidden">
        <div className="relative w-full h-screen bg-gradient-to-br from-blue-900 via-purple-900 to-indigo-900">
          <img
            src="/colleg_img.jpg"
            alt="College"
            className="absolute inset-0 w-full h-full object-cover opacity-30"
          />
          
          <div className="absolute inset-0">
            <div className="absolute top-20 left-10 w-72 h-72 bg-blue-500 rounded-full mix-blend-multiply filter blur-xl opacity-20 animate-pulse"></div>
            <div className="absolute top-40 right-10 w-72 h-72 bg-purple-500 rounded-full mix-blend-multiply filter blur-xl opacity-20 animate-pulse delay-1000"></div>
            <div className="absolute bottom-20 left-1/2 w-72 h-72 bg-pink-500 rounded-full mix-blend-multiply filter blur-xl opacity-20 animate-pulse delay-2000"></div>
          </div>
          
          <div className="relative z-10 flex flex-col items-center justify-center h-full text-white px-4">
            <div className="text-center space-y-8 max-w-4xl">
              <h1 className="text-5xl md:text-7xl font-bold bg-gradient-to-r from-white via-blue-200 to-purple-200 bg-clip-text text-transparent leading-tight">
                Campus Event
                <span className="block text-4xl md:text-6xl mt-2">Management System</span>
              </h1>
              
              <p className="text-xl md:text-2xl text-gray-200 max-w-3xl mx-auto leading-relaxed">
                Discover, organize, and participate in amazing campus events. 
                From cultural festivals to tech conferences - all in one modern platform.
              </p>
              
              <div className="flex flex-col sm:flex-row gap-4 justify-center items-center pt-8">
                <Link to="/login">
                  <button className="group relative px-8 py-4 bg-gradient-to-r from-blue-600 to-purple-600 text-white font-semibold rounded-xl hover:from-blue-700 hover:to-purple-700 transform hover:scale-105 transition-all duration-300 shadow-lg hover:shadow-xl">
                    <span className="relative z-10">Get Started</span>
                    <div className="absolute inset-0 bg-gradient-to-r from-white to-transparent opacity-0 group-hover:opacity-20 rounded-xl transition-opacity duration-300"></div>
                  </button>
                </Link>
                <Link to="/register">
                  <button className="px-8 py-4 bg-transparent border-2 border-white text-white font-semibold rounded-xl hover:bg-white hover:text-purple-900 transform hover:scale-105 transition-all duration-300">
                    Join Community
                  </button>
                </Link>
              </div>
              
              <div className="grid grid-cols-3 gap-8 pt-16 max-w-2xl mx-auto">
                <div className="text-center">
                  <div className="text-3xl md:text-4xl font-bold text-blue-300">{events.length}+</div>
                  <div className="text-sm md:text-base text-gray-300">Total Events</div>
                </div>
                <div className="text-center">
                  <div className="text-3xl md:text-4xl font-bold text-purple-300">{upcomingEvents.length}+</div>
                  <div className="text-sm md:text-base text-gray-300">Upcoming Events</div>
                </div>
                <div className="text-center">
                  <div className="text-3xl md:text-4xl font-bold text-pink-300">{categories.length - 1}</div>
                  <div className="text-sm md:text-base text-gray-300">Categories</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Category Filter Section */}
      <section className="bg-white py-8 shadow-md sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4">
          <div className="flex flex-col md:flex-row items-center justify-center gap-4">
            <div className="flex items-center space-x-2">
              <Filter className="w-5 h-5 text-gray-600" />
              <span className="text-gray-700 font-medium">Filter by Category:</span>
            </div>
            <div className="relative w-full md:w-64">
              <select
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white text-gray-700 appearance-none pr-10"
              >
                {categories.map((category) => (
                  <option key={category} value={category}>
                    {category}
                  </option>
                ))}
              </select>
              <div className="absolute inset-y-0 right-0 flex items-center px-2 pointer-events-none">
                <svg className="h-5 w-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                </svg>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 🔥 Upcoming Events */}
      <section className="py-16 bg-gradient-to-br from-gray-50 to-blue-50">
        <div className="max-w-7xl mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="text-4xl md:text-5xl font-bold text-gray-800 mb-4">
              Upcoming Events
              {selectedCategory !== "All" && (
                <span className="text-blue-600"> - {selectedCategory}</span>
              )}
            </h2>
            <p className="text-xl text-gray-600 max-w-2xl mx-auto">
              Don't miss out on these exciting upcoming events happening on campus
            </p>
          </div>
          
          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {[1, 2, 3].map((i) => (
                <div key={i} className="bg-white rounded-2xl shadow-lg overflow-hidden animate-pulse">
                  <div className="h-48 bg-gray-300"></div>
                  <div className="p-6 space-y-4">
                    <div className="h-4 bg-gray-300 rounded w-3/4"></div>
                    <div className="h-3 bg-gray-300 rounded w-1/2"></div>
                  </div>
                </div>
              ))}
            </div>
          ) : upcomingEvents.length > 0 ? (
            <>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                {displayedUpcomingEvents.map((event) => (
                  <div
                    key={event._id}
                    className="group bg-white rounded-2xl shadow-lg hover:shadow-2xl transition-all duration-500 overflow-hidden transform hover:-translate-y-2"
                  >
                    <div className="relative h-48 bg-gradient-to-br from-blue-400 via-purple-500 to-pink-500 overflow-hidden">
                      <div className="absolute inset-0 bg-black bg-opacity-20"></div>
                      <div className="absolute top-4 right-4">
                        <span className="bg-white bg-opacity-90 text-gray-800 px-3 py-1 rounded-full text-sm font-semibold">
                          {event.category?.name || event.category || "General"}
                        </span>
                      </div>
                      <div className="absolute bottom-4 left-4 text-white">
                        <h3 className="text-xl font-bold line-clamp-2 group-hover:text-yellow-300 transition-colors">
                          {event.title}
                        </h3>
                      </div>
                    </div>
                    
                    <div className="p-6">
                      <p className="text-gray-600 mb-4 line-clamp-2 leading-relaxed">
                        {event.description}
                      </p>
                      
                      <div className="space-y-3 mb-6">
                        <div className="flex items-center text-gray-700">
                          <Calendar className="w-4 h-4 mr-3 text-blue-500" />
                          <span className="text-sm font-medium">
                            {new Date(event.date).toLocaleDateString('en-US', {
                              weekday: 'long',
                              year: 'numeric',
                              month: 'long',
                              day: 'numeric'
                            })}
                          </span>
                        </div>
                        
                        {event.location && (
                          <div className="flex items-center text-gray-700">
                            <MapPin className="w-4 h-4 mr-3 text-red-500" />
                            <span className="text-sm font-medium">{event.location}</span>
                          </div>
                        )}
                      </div>
                      
                      <div className="flex space-x-3">
                        <Link to="/login" className="flex-1">
                          <button className="w-full bg-gradient-to-r from-blue-600 to-purple-600 text-white py-3 rounded-lg font-semibold hover:from-blue-700 hover:to-purple-700 transition-all duration-300 transform hover:scale-105 shadow-md">
                            Register Now
                          </button>
                        </Link>
                        <button
                          onClick={() => handleShowDetails(event._id)}
                          className="px-6 py-3 border-2 border-gray-300 text-gray-700 rounded-lg font-semibold hover:border-blue-500 hover:text-blue-600 transition-all duration-300"
                        >
                          Details
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
              
              {upcomingEvents.length > 3 && (
                <div className="text-center mt-12">
                  <button
                    onClick={() => setShowAllUpcoming(!showAllUpcoming)}
                    className="px-8 py-4 bg-gradient-to-r from-blue-600 to-purple-600 text-white font-semibold rounded-xl hover:from-blue-700 hover:to-purple-700 transition-all duration-300 transform hover:scale-105 shadow-lg"
                  >
                    {showAllUpcoming 
                      ? `Show Less (${upcomingEvents.length - 3} events hidden)` 
                      : `Show More (${upcomingEvents.length - 3} more events)`
                    }
                  </button>
                </div>
              )}
            </>
          ) : (
            <div className="text-center py-16">
              <Calendar className="w-24 h-24 mx-auto mb-6 text-gray-400" />
              <h3 className="text-2xl font-semibold text-gray-600 mb-2">
                No upcoming events found
              </h3>
              <p className="text-gray-500">
                {selectedCategory !== "All" 
                  ? `No upcoming ${selectedCategory.toLowerCase()} events at the moment.`
                  : "Check back soon for new events!"}
              </p>
            </div>
          )}
        </div>
      </section>

      {/* ❌ Past Events */}
      <section className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="text-4xl md:text-5xl font-bold text-gray-800 mb-4">
              Past Events
              {selectedCategory !== "All" && (
                <span className="text-gray-600"> - {selectedCategory}</span>
              )}
            </h2>
            <p className="text-xl text-gray-600 max-w-2xl mx-auto">
              Explore the successful events that have already taken place
            </p>
          </div>
          
          {outdatedEvents.length > 0 ? (
            <>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                {displayedPastEvents.map((event) => (
                  <div
                    key={event._id}
                    className="group bg-gradient-to-br from-gray-50 to-gray-100 rounded-2xl shadow-lg hover:shadow-xl transition-all duration-500 overflow-hidden transform hover:-translate-y-1"
                  >
                    <div className="relative h-48 bg-gradient-to-br from-gray-400 via-gray-500 to-gray-600 overflow-hidden">
                      <div className="absolute inset-0 bg-black bg-opacity-30"></div>
                      <div className="absolute top-4 right-4">
                        <span className="bg-red-500 text-white px-3 py-1 rounded-full text-sm font-semibold">
                          Completed
                        </span>
                      </div>
                      <div className="absolute bottom-4 left-4 text-white">
                        <h3 className="text-xl font-bold line-clamp-2">
                          {event.title}
                        </h3>
                      </div>
                    </div>
                    
                    <div className="p-6">
                      <p className="text-gray-600 mb-4 line-clamp-2 leading-relaxed">
                        {event.description}
                      </p>
                      
                      <div className="space-y-3 mb-6">
                        <div className="flex items-center text-gray-700">
                          <Calendar className="w-4 h-4 mr-3 text-gray-500" />
                          <span className="text-sm font-medium">
                            {new Date(event.date).toLocaleDateString('en-US', {
                              weekday: 'long',
                              year: 'numeric',
                              month: 'long',
                              day: 'numeric'
                            })}
                          </span>
                        </div>
                      </div>
                      
                      <div className="text-center">
                        <div className="text-red-600 font-semibold mb-3 flex items-center justify-center">
                          <div className="w-2 h-2 bg-red-500 rounded-full mr-2"></div>
                          Event Ended
                        </div>
                        <button
                          onClick={() => handleShowDetails(event._id)}
                          className="w-full bg-gray-200 text-gray-700 py-2 rounded-lg font-semibold hover:bg-gray-300 transition-all duration-300"
                        >
                          View Details
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
              
              {outdatedEvents.length > 3 && (
                <div className="text-center mt-12">
                  <button
                    onClick={() => setShowAllPast(!showAllPast)}
                    className="px-8 py-4 bg-gradient-to-r from-gray-600 to-gray-700 text-white font-semibold rounded-xl hover:from-gray-700 hover:to-gray-800 transition-all duration-300 transform hover:scale-105 shadow-lg"
                  >
                    {showAllPast 
                      ? `Show Less (${outdatedEvents.length - 3} events hidden)` 
                      : `Show More (${outdatedEvents.length - 3} more events)`
                    }
                  </button>
                </div>
              )}
            </>
          ) : (
            <div className="text-center py-16">
              <Calendar className="w-24 h-24 mx-auto mb-6 text-gray-400" />
              <h3 className="text-2xl font-semibold text-gray-600 mb-2">
                No past events found
              </h3>
            </div>
          )}
        </div>
      </section>

      {/* 🌟 Event Details Modal */}
      {showModal && selectedEvent && (
        <div className="fixed inset-0 bg-black bg-opacity-50 backdrop-blur-sm flex justify-center items-center z-50 p-4">
          <div className="bg-white rounded-3xl shadow-2xl w-full max-w-4xl max-h-[90vh] overflow-y-auto">
            <div className="relative bg-gradient-to-r from-blue-600 to-purple-600 text-white p-6 rounded-t-3xl">
              <button
                className="absolute top-4 right-4 text-white hover:text-gray-200 transition-colors p-2 rounded-full hover:bg-white hover:bg-opacity-20"
                onClick={() => setShowModal(false)}
              >
                <X className="w-6 h-6" />
              </button>
              
              <h2 className="text-3xl font-bold mb-2">{selectedEvent.title}</h2>
              <div className="flex items-center space-x-3">
                <span className="bg-white bg-opacity-20 px-3 py-1 rounded-full text-sm font-medium">
                  {selectedEvent.category?.name || "General"}
                </span>
              </div>
            </div>
            
            <div className="p-8">
              <div className="mb-8">
                <h3 className="text-xl font-semibold text-gray-800 mb-3">About This Event</h3>
                <p className="text-gray-600 leading-relaxed text-lg">{selectedEvent.description}</p>
              </div>
              
              <div className="grid md:grid-cols-2 gap-8 mb-8">
                <div className="bg-gray-50 rounded-2xl p-6">
                  <h4 className="font-semibold text-gray-800 mb-4 text-lg">Event Details</h4>
                  <div className="space-y-4">
                    <div className="flex items-center space-x-3">
                      <Calendar className="w-5 h-5 text-blue-500" />
                      <div>
                        <p className="text-sm text-gray-500">Date</p>
                        <p className="font-medium text-gray-800">
                          {new Date(selectedEvent.date).toLocaleDateString('en-US', {
                            weekday: 'long',
                            year: 'numeric',
                            month: 'long',
                            day: 'numeric'
                          })}
                        </p>
                      </div>
                    </div>
                    
                    {selectedEvent.location && (
                      <div className="flex items-center space-x-3">
                        <MapPin className="w-5 h-5 text-red-500" />
                        <div>
                          <p className="text-sm text-gray-500">Venue</p>
                          <p className="font-medium text-gray-800">{selectedEvent.location}</p>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
                
                <div className="bg-gradient-to-br from-blue-50 to-purple-50 rounded-2xl p-6">
                  <h4 className="font-semibold text-gray-800 mb-4 text-lg">Event Statistics</h4>
                  <div className="flex items-center space-x-3">
                    <Users className="w-5 h-5 text-green-500" />
                    <div>
                      <p className="text-sm text-gray-500">Total Participants</p>
                      <p className="font-bold text-2xl text-green-600">
                        {selectedEvent.totalParticipants || 0}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
              
              <div className="flex flex-col sm:flex-row gap-4">
                <button
                  onClick={() => setShowModal(false)}
                  className="flex-1 px-6 py-3 bg-gray-200 text-gray-700 rounded-xl hover:bg-gray-300 transition-all duration-300 font-semibold"
                >
                  Close
                </button>
                <Link to="/login" className="flex-1">
                  <button className="w-full px-6 py-3 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-xl shadow-lg hover:from-blue-700 hover:to-purple-700 transition-all duration-300 transform hover:scale-105 font-semibold">
                    Register for Event
                  </button>
                </Link>
              </div>
            </div>
          </div>
        </div>
      )}
      
      <Footer />
    </>
  );
}