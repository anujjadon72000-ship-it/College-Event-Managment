import React, { useState } from 'react';
import CustomDatePicker from '../../compnents/forms/DatePicker';
import FileUpload from '../../compnents/forms/FileUpload';
import { createEvent } from '../../services/eventService';
import { useAuthContext } from '../../context/AuthContext';
import { Toaster, toast } from 'react-hot-toast';

const CreateEvent = () => {
  const { user, token } = useAuthContext();

  const [eventName, setEventName] = useState('');
  const [date, setDate] = useState(null);
  const [time, setTime] = useState('');
  const [poster, setPoster] = useState(null);
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('');
  const [location, setLocation] = useState('');
  const [loading, setLoading] = useState(false);

  const categoryOptions = [
    'Cultural',
    'Technical',
    'Sports',
    'Educational',
    'Entertainment',
    'Business',
    'Health & Wellness',
    'Art & Design',
    'Music & Performance',
    'Food & Culinary',
    'Technology',
    'Science & Research',
    'Environment & Sustainability',
    'Social & Community',
    'Professional Development',
    'Networking',
    'Workshop & Training',
    'Conference & Seminar',
    'Exhibition & Trade Show',
    'Fundraising & Charity',
    'Religious & Spiritual',
    'Travel & Tourism',
    'Gaming & Esports',
    'Fashion & Beauty',
    'Literature & Writing'
  ];

  // const handleSubmit = async (e) => {
  //   e.preventDefault();

  //   if (!eventName || !date || !time || !description || !category || !poster || !location) {
  //     toast.error('Please fill all fields before submitting.', {
  //       duration: 3000,
  //       style: { background: '#fee2e2', color: '#991b1b' },
  //     });
  //     return;
  //   }

  //   const formData = new FormData();
  //   formData.append('title', eventName);
  //   formData.append('date', date.toISOString().split('T')[0]);
  //   formData.append('time', time);
  //   formData.append('description', description);
  //   formData.append('category', category);
  //   formData.append('image', poster); // ✅ Changed 'poster' → 'image'
  //   formData.append('location', location);

  //   try {
  //     const data = await createEvent(formData, user.token);

  //     toast.success('Event created successfully!', {
  //       duration: 2500,
  //       style: { background: '#d1fae5', color: '#065f46' },
  //     });

  //     await notificationService.createNotification(
  //       {
  //         message: `New event "${eventName}" created.`,
  //         type: 'success',
  //       },
  //       user.token
  //     );

  //     // Reset form
  //     setEventName('');
  //     setDate(null);
  //     setTime('');
  //     setDescription('');
  //     setCategory('');
  //     setPoster(null);
  //     setLocation('');
  //   } catch (err) {
  //     console.error('Error creating event:', err.response?.data || err.message);
  //     // console.error('Event creation failed:', error);
  //     res.status(500).json({ message: 'Failed to create event' });
  //     toast.error('Failed to create event.', {
  //       duration: 3000,
  //       style: { background: '#fee2e2', color: '#991b1b' },
  //     });
  //   }
  // };


  const handleSubmit = async (e) => {
    e.preventDefault();
    
    // Validate all required fields
    if (!eventName || !date || !time || !description || !category || !location) {
      const missingFields = [];
      if (!eventName) missingFields.push('Event Name');
      if (!date) missingFields.push('Date');
      if (!time) missingFields.push('Time');
      if (!description) missingFields.push('Description');
      if (!category) missingFields.push('Category');
      if (!location) missingFields.push('Location');
      
      toast.error(`Please fill in all required fields: ${missingFields.join(', ')}`);
      return;
    }

    // Validate time format
    if (!time.includes('AM') && !time.includes('PM')) {
      toast.error('Please select a valid time with AM/PM');
      return;
    }

    // Validate time components
    const timeParts = time.split(' ');
    if (timeParts.length !== 2) {
      toast.error('Invalid time format. Please select hour, minute, and AM/PM');
      return;
    }

    const [timePart, period] = timeParts;
    const [hours, minutes] = timePart.split(':');
    if (!hours || !minutes || !period) {
      toast.error('Please complete the time selection (hour, minute, AM/PM)');
      return;
    }

    if (!poster) {
      toast.error('Please upload an event poster');
      return;
    }

    // Check if user is authenticated
    if (!token) {
      toast.error('Authentication required. Please login again.');
      return;
    }

    setLoading(true);

    // Convert AM/PM time to 24-hour format for backend
    const convertTo24Hour = (timeStr) => {
      if (!timeStr || !timeStr.includes(' ')) {
        return timeStr; // Return as-is if not in AM/PM format
      }
      
      const [timePart, period] = timeStr.split(' ');
      const [hours, minutes] = timePart.split(':');
      let hour24 = parseInt(hours);
      
      if (period === 'AM' && hour24 === 12) {
        hour24 = 0;
      } else if (period === 'PM' && hour24 !== 12) {
        hour24 += 12;
      }
      
      return `${hour24.toString().padStart(2, '0')}:${minutes}`;
    };

    const convertedTime = convertTo24Hour(time);
    console.log('🕐 [CREATE EVENT] Original time:', time);
    console.log('🕐 [CREATE EVENT] Converted time:', convertedTime);

    const formData = new FormData();
    formData.append('title', eventName);
    // Fix the date handling to preserve the selected date without timezone conversion issues
    const formattedDate = date.getFullYear() + '-' + 
                         String(date.getMonth() + 1).padStart(2, '0') + '-' + 
                         String(date.getDate()).padStart(2, '0');
    formData.append('date', formattedDate);
    formData.append('time', convertedTime);
    formData.append('description', description);
    formData.append('category', category);
    formData.append('location', location);
    formData.append('image', poster);

    console.log('📤 [CREATE EVENT] Sending form data...');
    
    try {
      const data = await createEvent(formData);
      toast.success('Event created successfully and is pending approval!');
      
      // Reset form
      setEventName('');
      setDate(null);
      setTime('');
      setDescription('');
      setCategory('');
      setPoster(null);
      setLocation('');
      
    } catch (err) {
      console.error('Error creating event:', err);
      
      let errorMessage = 'Failed to create event. Please try again.';
      
      if (err.response?.data?.message) {
        errorMessage = err.response.data.message;
      } else if (err.response?.data?.errors) {
        errorMessage = `Validation errors: ${err.response.data.errors.join(', ')}`;
      } else if (err.response?.status === 401) {
        errorMessage = 'Authentication failed. Please login again.';
      } else if (err.response?.status === 403) {
        errorMessage = 'Access denied. Only organizers can create events.';
      } else if (err.response?.status === 500) {
        errorMessage = 'Server error occurred. Please try again later.';
      } else if (!err.response) {
        errorMessage = 'Network error. Please check your connection.';
      }
      
      toast.error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-gray-100 p-6">
      <Toaster position="top-right" />
      
      <div className="max-w-4xl mx-auto">
        {/* Header Section */}
        <div className="mb-8">
          <div className="flex items-center space-x-4 mb-2">
            <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-purple-600 rounded-xl flex items-center justify-center shadow-lg">
              <span className="text-2xl">🎉</span>
            </div>
            <div>
              <h1 className="text-3xl font-bold bg-gradient-to-r from-gray-800 to-gray-600 bg-clip-text text-transparent">
                Create New Event
              </h1>
              <p className="text-gray-600 mt-1">Fill in the details to create an amazing event</p>
            </div>
          </div>
        </div>

        {/* Form Card */}
        <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-xl border border-gray-200/50 overflow-hidden">
          <div className="bg-gradient-to-r from-blue-500 to-purple-600 p-6">
            <h2 className="text-xl font-semibold text-white">Event Information</h2>
            <p className="text-blue-100 text-sm mt-1">Provide all the necessary details for your event</p>
          </div>
          
          <div className="p-8">
            <form onSubmit={handleSubmit} className="space-y-6">
              {/* Event Name and Category Row */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label className="block text-sm font-semibold text-gray-700">
                    Event Name <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    value={eventName}
                    onChange={(e) => setEventName(e.target.value)}
                    name="eventName"
                    placeholder="Enter event name"
                    className="w-full px-4 py-3 border border-gray-300 rounded-xl shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200 bg-gray-50 focus:bg-white"
                  />
                </div>
                
                <div className="space-y-2">
                  <label className="block text-sm font-semibold text-gray-700">
                    Category <span className="text-red-500">*</span>
                  </label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    name="category"
                    className="w-full px-4 py-3 border border-gray-300 rounded-xl shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200 bg-gray-50 focus:bg-white"
                  >
                    <option value="">Select category</option>
                    {categoryOptions.map((option) => (
                      <option key={option} value={option}>
                        {option}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Date and Time Row */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label className="block text-sm font-semibold text-gray-700">
                    Event Date <span className="text-red-500">*</span>
                  </label>
                  <CustomDatePicker
                    selectedDate={date}
                    onChange={(newDate) => setDate(newDate)}
                    name="date"
                  />
                </div>
                
                <div className="space-y-2">
                  <label className="block text-sm font-semibold text-gray-700">
                    Event Time <span className="text-red-500">*</span>
                  </label>
                  <div className="flex space-x-2">
                    <select
                      value={time.split(':')[0] || ''}
                      onChange={(e) => {
                        const hour = e.target.value;
                        const minute = time.split(':')[1]?.split(' ')[0] || '00';
                        const period = time.includes('AM') ? 'AM' : time.includes('PM') ? 'PM' : 'AM';
                        setTime(`${hour}:${minute} ${period}`);
                      }}
                      className="px-3 py-3 border border-gray-300 rounded-xl shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200 bg-gray-50 focus:bg-white"
                    >
                      <option value="">Hour</option>
                      {Array.from({ length: 12 }, (_, i) => i + 1).map(hour => (
                        <option key={hour} value={hour.toString().padStart(2, '0')}>
                          {hour.toString().padStart(2, '0')}
                        </option>
                      ))}
                    </select>
                    
                    <select
                      value={time.split(':')[1]?.split(' ')[0] || ''}
                      onChange={(e) => {
                        const hour = time.split(':')[0] || '01';
                        const minute = e.target.value;
                        const period = time.includes('AM') ? 'AM' : time.includes('PM') ? 'PM' : 'AM';
                        setTime(`${hour}:${minute} ${period}`);
                      }}
                      className="px-3 py-3 border border-gray-300 rounded-xl shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200 bg-gray-50 focus:bg-white"
                    >
                      <option value="">Min</option>
                      {Array.from({ length: 60 }, (_, i) => i).map(minute => (
                        <option key={minute} value={minute.toString().padStart(2, '0')}>
                          {minute.toString().padStart(2, '0')}
                        </option>
                      ))}
                    </select>
                    
                    <select
                      value={time.includes('AM') ? 'AM' : time.includes('PM') ? 'PM' : ''}
                      onChange={(e) => {
                        const hour = time.split(':')[0] || '01';
                        const minute = time.split(':')[1]?.split(' ')[0] || '00';
                        const period = e.target.value;
                        setTime(`${hour}:${minute} ${period}`);
                      }}
                      className="px-3 py-3 border border-gray-300 rounded-xl shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200 bg-gray-50 focus:bg-white"
                    >
                      <option value="">AM/PM</option>
                      <option value="AM">AM</option>
                      <option value="PM">PM</option>
                    </select>
                  </div>
                  {time && (
                    <p className="text-sm text-gray-500 mt-1">
                      Selected time: {time}
                    </p>
                  )}
                </div>
              </div>

              {/* Location */}
              <div className="space-y-2">
                <label className="block text-sm font-semibold text-gray-700">
                  Location <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  name="location"
                  placeholder="Enter location (e.g., Auditorium, Conference Room)"
                  className="w-full px-4 py-3 border border-gray-300 rounded-xl shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200 bg-gray-50 focus:bg-white"
                />
              </div>

              {/* Description */}
              <div className="space-y-2">
                <label className="block text-sm font-semibold text-gray-700">
                  Description <span className="text-red-500">*</span>
                </label>
                <textarea
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  name="description"
                  placeholder="Enter event details, agenda, and other important information"
                  rows={4}
                  className="w-full px-4 py-3 border border-gray-300 rounded-xl shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200 bg-gray-50 focus:bg-white resize-none"
                />
              </div>

              {/* File Upload */}
              <div className="space-y-2">
                <label className="block text-sm font-semibold text-gray-700">
                  Event Poster <span className="text-red-500">*</span>
                </label>
                <FileUpload
                  name="image"
                  onChange={(e) => setPoster(e.target.files[0])}
                />
              </div>

              {/* Submit Button */}
              <div className="pt-6">
                <button
                  type="submit"
                  disabled={loading}
                  className="w-full bg-gradient-to-r from-blue-600 to-purple-600 text-white font-semibold py-4 px-6 rounded-xl shadow-lg hover:shadow-xl transform hover:scale-[1.02] transition-all duration-200 focus:outline-none focus:ring-4 focus:ring-blue-500/50 disabled:opacity-70"
                >
                  <span className="flex items-center justify-center space-x-2">
                    <span>{loading ? 'Creating Event...' : 'Create Event'}</span>
                    {loading ? (
                      <span className="text-lg">⏳</span>
                    ) : (
                      <span className="text-lg">🚀</span>
                    )}
                  </span>
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CreateEvent;
