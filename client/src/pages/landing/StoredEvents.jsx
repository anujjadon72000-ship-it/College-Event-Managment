import { useState, useEffect } from 'react';
import Navbar from './Navbar';
import Footer from '../../compnents/layout/Footer';
import axios from 'axios';
import { Calendar, MapPin, Users, Clock, Trophy, CheckCircle, Filter } from 'lucide-react';

export default function StoredEvents() {
  const [completedEvents, setCompletedEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [searchTerm, setSearchTerm] = useState('');
  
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
    console.log('Selected category changed to:', selectedCategory);
  }, [selectedCategory]);

  // Fetch completed events
  useEffect(() => {
    const fetchCompletedEvents = async () => {
      try {
        setLoading(true);
        const response = await axios.get('http://localhost:5000/api/events');
        
        // Filter only completed events (past events)
        const now = new Date();
        const completed = response.data.filter(event => {
          const eventDate = new Date(event.date);
          return eventDate < now; // Events that have already happened
        });
        
        // Fetch participant count for each completed event
        const eventsWithParticipants = await Promise.all(
          completed.map(async (event) => {
            try {
              const participantRes = await axios.get(
                `http://localhost:5000/api/registrations/participants/${event._id}`
              );
              return {
                ...event,
                totalParticipants: participantRes.data.totalParticipants || 0
              };
            } catch (error) {
              console.error(`Error fetching participants for event ${event._id}:`, error);
              return {
                ...event,
                totalParticipants: 0
              };
            }
          })
        );
        
        setCompletedEvents(eventsWithParticipants);
      } catch (error) {
        console.error('Error fetching completed events:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchCompletedEvents();
  }, []);

  // Filter events based on category and search term
  const filteredEvents = completedEvents.filter(event => {
    const categoryName = event.category?.name || event.category || "General";
    const matchesCategory = selectedCategory === 'All' || categoryName === selectedCategory;
    const matchesSearch = event.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      event.description.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesCategory && matchesSearch;
  });
  return (
    <>
      <Navbar />
      
      {/* Hero Section */}
      <section className="bg-gradient-to-br from-green-600 via-teal-600 to-blue-600 text-white py-20">
        <div className="max-w-7xl mx-auto px-4 text-center">
          <div className="flex items-center justify-center mb-6">
            <Trophy className="w-16 h-16 text-yellow-300 mr-4" />
            <h1 className="text-5xl md:text-6xl font-bold">
              Completed Events
            </h1>
          </div>
          <p className="text-xl md:text-2xl text-green-100 max-w-3xl mx-auto leading-relaxed">
            Explore our archive of successfully completed campus events and see the amazing participation statistics
          </p>
          
          {/* Quick Stats */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-12 max-w-4xl mx-auto">
            <div className="bg-white bg-opacity-20 backdrop-blur-sm rounded-2xl p-6">
              <div className="text-3xl font-bold text-yellow-300">{completedEvents.length}</div>
              <div className="text-green-100">Completed Events</div>
            </div>
            <div className="bg-white bg-opacity-20 backdrop-blur-sm rounded-2xl p-6">
              <div className="text-3xl font-bold text-yellow-300">
                {completedEvents.reduce((total, event) => total + (event.totalParticipants || 0), 0)}
              </div>
              <div className="text-green-100">Total Participants</div>
            </div>
            <div className="bg-white bg-opacity-20 backdrop-blur-sm rounded-2xl p-6">
              <div className="text-3xl font-bold text-yellow-300">
                {categories.length - 1}
              </div>
              <div className="text-green-100">Event Categories</div>
            </div>
          </div>
        </div>
      </section>

      {/* Filter Section */}
      <section className="bg-white py-8 shadow-md sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4">
          <div className="flex flex-col lg:flex-row items-center justify-between gap-6">
            {/* Search Bar */}
            <div className="flex-1 max-w-md">
              <div className="relative">
                <input
                  type="text"
                  placeholder="Search completed events..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full px-4 py-3 pl-10 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent"
                />
                <div className="absolute left-3 top-1/2 transform -translate-y-1/2">
                  <Filter className="w-5 h-5 text-gray-400" />
                </div>
              </div>
            </div>
            
            {/* Category Filter */}
            <div className="flex flex-col md:flex-row items-center space-y-4 md:space-y-0 md:space-x-4">
              <span className="text-gray-700 font-medium">Category:</span>
              <div className="relative w-full md:w-64">
                <select
                  value={selectedCategory}
                  onChange={(e) => setSelectedCategory(e.target.value)}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent bg-white text-gray-700 appearance-none pr-10"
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
        </div>
      </section>

      {/* Completed Events Grid */}
      <section className="py-16 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4">
          {loading ? (
            // Loading State
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {[1, 2, 3, 4, 5, 6].map((i) => (
                <div key={i} className="bg-white rounded-2xl shadow-lg overflow-hidden animate-pulse">
                  <div className="h-48 bg-gray-300"></div>
                  <div className="p-6 space-y-4">
                    <div className="h-6 bg-gray-300 rounded w-3/4"></div>
                    <div className="h-4 bg-gray-300 rounded w-1/2"></div>
                    <div className="h-4 bg-gray-300 rounded w-full"></div>
                    <div className="h-8 bg-gray-300 rounded w-1/3"></div>
                  </div>
                </div>
              ))}
            </div>
          ) : filteredEvents.length > 0 ? (
            <>
              <div className="text-center mb-12">
                <h2 className="text-4xl font-bold text-gray-800 mb-4">
                  {selectedCategory !== 'All' ? `${selectedCategory} Events` : 'All Completed Events'}
                </h2>
                <p className="text-xl text-gray-600">
                  Showing {filteredEvents.length} completed event{filteredEvents.length !== 1 ? 's' : ''}
                </p>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                {filteredEvents.map((event) => (
                  <div
                    key={event._id}
                    className="group bg-white rounded-2xl shadow-lg hover:shadow-2xl transition-all duration-500 overflow-hidden transform hover:-translate-y-2"
                  >
                    {/* Event Header */}
                    <div className="relative h-48 bg-gradient-to-br from-green-400 via-teal-500 to-blue-500 overflow-hidden">
                      <div className="absolute inset-0 bg-black bg-opacity-20"></div>
                      
                      {/* Status Badge */}
                      <div className="absolute top-4 right-4">
                        <div className="flex items-center bg-green-500 text-white px-3 py-1 rounded-full text-sm font-semibold">
                          <CheckCircle className="w-4 h-4 mr-1" />
                          Completed
                        </div>
                      </div>
                      
                      {/* Category Badge */}
                      <div className="absolute top-4 left-4">
                        <span className="bg-white bg-opacity-90 text-gray-800 px-3 py-1 rounded-full text-sm font-semibold">
                          {event.category?.name || event.category || "General"}
                        </span>
                      </div>
                      
                      {/* Event Title */}
                      <div className="absolute bottom-4 left-4 right-4 text-white">
                        <h3 className="text-xl font-bold line-clamp-2 group-hover:text-yellow-300 transition-colors">
                          {event.title}
                        </h3>
                      </div>
                      
                      {/* Decorative Elements */}
                      <div className="absolute -bottom-2 -right-2 w-20 h-20 bg-white bg-opacity-10 rounded-full"></div>
                      <div className="absolute -top-2 -left-2 w-16 h-16 bg-white bg-opacity-10 rounded-full"></div>
                    </div>
                    
                    {/* Event Content */}
                    <div className="p-6">
                      <p className="text-gray-600 mb-4 line-clamp-2 leading-relaxed">
                        {event.description}
                      </p>
                      
                      {/* Event Details */}
                      <div className="space-y-3 mb-6">
                        <div className="flex items-center text-gray-700">
                          <Calendar className="w-4 h-4 mr-3 text-green-500" />
                          <span className="text-sm font-medium">
                            {new Date(event.date).toLocaleDateString('en-US', {
                              weekday: 'long',
                              year: 'numeric',
                              month: 'long',
                              day: 'numeric'
                            })}
                          </span>
                        </div>
                        
                        {event.time && (
                          <div className="flex items-center text-gray-700">
                            <Clock className="w-4 h-4 mr-3 text-blue-500" />
                            <span className="text-sm font-medium">{event.time}</span>
                          </div>
                        )}
                        
                        {event.location && (
                          <div className="flex items-center text-gray-700">
                            <MapPin className="w-4 h-4 mr-3 text-red-500" />
                            <span className="text-sm font-medium">{event.location}</span>
                          </div>
                        )}
                      </div>
                      
                      {/* Participant Count - Highlighted */}
                      <div className="bg-gradient-to-r from-green-50 to-teal-50 rounded-xl p-4 mb-4 border border-green-200">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center">
                            <Users className="w-5 h-5 text-green-600 mr-2" />
                            <span className="text-gray-700 font-medium">Total Participants</span>
                          </div>
                          <div className="text-2xl font-bold text-green-600">
                            {event.totalParticipants || 0}
                          </div>
                        </div>
                        <div className="mt-2 text-sm text-gray-600">
                          {event.totalParticipants > 0 
                            ? `${event.totalParticipants} people participated in this event`
                            : 'No participants recorded'
                          }
                        </div>
                      </div>
                      
                      {/* Success Badge */}
                      <div className="text-center">
                        <div className="inline-flex items-center bg-green-100 text-green-800 px-4 py-2 rounded-full font-semibold">
                          <Trophy className="w-4 h-4 mr-2" />
                          Successfully Completed
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </>
          ) : (
            // No Events Found
            <div className="text-center py-20">
              <div className="w-32 h-32 mx-auto mb-8 bg-gray-200 rounded-full flex items-center justify-center">
                <Trophy className="w-16 h-16 text-gray-400" />
              </div>
              <h3 className="text-3xl font-semibold text-gray-600 mb-4">
                No completed events found
              </h3>
              <p className="text-xl text-gray-500 max-w-md mx-auto">
                {searchTerm || selectedCategory !== 'All'
                  ? 'Try adjusting your search or filter criteria.'
                  : 'Completed events will appear here once events are finished.'}
              </p>
              {(searchTerm || selectedCategory !== 'All') && (
                <button
                  onClick={() => {
                    setSearchTerm('');
                    setSelectedCategory('All');
                  }}
                  className="mt-6 px-6 py-3 bg-green-600 text-white rounded-xl hover:bg-green-700 transition-all duration-300 font-semibold"
                >
                  Clear Filters
                </button>
              )}
            </div>
          )}
        </div>
      </section>
      
      <Footer />
    </>
  );
}
