import React, { useEffect, useState } from "react";
import { Bar, Doughnut, Line } from "react-chartjs-2";
import {
  Chart as ChartJS,
  BarElement,
  CategoryScale,
  LinearScale,
  Tooltip,
  Legend,
  ArcElement,
  PointElement,
  LineElement,
} from "chart.js";
import { getAllEvents } from "../../services/eventService";
import { getMyRegistrations } from "../../services/registrationService";

ChartJS.register(
  BarElement,
  CategoryScale,
  LinearScale,
  Tooltip,
  Legend,
  ArcElement,
  PointElement,
  LineElement
);

const Dashboard = () => {
  const [stats, setStats] = useState({
    total: 0,
    registered: 0,
    upcoming: 0,
    outdated: 0
  });
  const [recentEvents, setRecentEvents] = useState([]);
  const [registrationChart, setRegistrationChart] = useState(null);
  const [categoryChart, setCategoryChart] = useState(null);
  const [loading, setLoading] = useState(true);
  const [registrationTrend, setRegistrationTrend] = useState(null);

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        // Fetch all events and user registrations
        const [eventsData, registrationsData] = await Promise.all([
          getAllEvents(),
          getMyRegistrations().catch(() => ({ registrations: [] }))
        ]);

        const events = eventsData.events || [];
        const registrations = registrationsData.registrations || [];
        const now = new Date();

        // Calculate stats
        const upcomingEvents = events.filter(event => new Date(event.date) >= now);
        const pastEvents = events.filter(event => new Date(event.date) < now);
        
        setStats({
          total: events.length,
          registered: registrations.length,
          upcoming: upcomingEvents.length,
          outdated: pastEvents.length
        });

        // Prepare recent events (last 5 upcoming events)
        const sortedUpcoming = upcomingEvents
          .sort((a, b) => new Date(a.date) - new Date(b.date))
          .slice(0, 5)
          .map(event => ({
            id: event._id,
            name: event.title,
            date: new Date(event.date).toLocaleDateString(),
            category: event.category,
            location: event.location,
            isRegistered: registrations.some(reg => 
              (reg.event?._id || reg.eventId) === event._id
            )
          }));

        setRecentEvents(sortedUpcoming);

        // Create registration chart data (monthly registrations)
        const monthlyData = createMonthlyRegistrationData(registrations);
        setRegistrationChart({
          labels: monthlyData.labels,
          datasets: [
            {
              label: 'My Registrations',
              data: monthlyData.data,
              backgroundColor: 'rgba(59, 130, 246, 0.8)',
              borderColor: 'rgba(59, 130, 246, 1)',
              borderWidth: 2,
              borderRadius: 8,
              borderSkipped: false,
            }
          ]
        });

        // Create category distribution chart
        const categoryData = createCategoryData(events, registrations);
        setCategoryChart({
          labels: categoryData.labels,
          datasets: [
            {
              label: 'Events by Category',
              data: categoryData.data,
              backgroundColor: [
                'rgba(239, 68, 68, 0.8)',
                'rgba(34, 197, 94, 0.8)',
                'rgba(59, 130, 246, 0.8)',
                'rgba(168, 85, 247, 0.8)',
                'rgba(245, 158, 11, 0.8)',
                'rgba(236, 72, 153, 0.8)',
              ],
              borderColor: [
                'rgba(239, 68, 68, 1)',
                'rgba(34, 197, 94, 1)',
                'rgba(59, 130, 246, 1)',
                'rgba(168, 85, 247, 1)',
                'rgba(245, 158, 11, 1)',
                'rgba(236, 72, 153, 1)',
              ],
              borderWidth: 2,
            }
          ]
        });

        // Create registration trend (last 6 months)
        const trendData = createRegistrationTrend(registrations);
        setRegistrationTrend({
          labels: trendData.labels,
          datasets: [
            {
              label: 'Registration Trend',
              data: trendData.data,
              borderColor: 'rgba(34, 197, 94, 1)',
              backgroundColor: 'rgba(34, 197, 94, 0.1)',
              borderWidth: 3,
              fill: true,
              tension: 0.4,
              pointBackgroundColor: 'rgba(34, 197, 94, 1)',
              pointBorderColor: '#fff',
              pointBorderWidth: 2,
              pointRadius: 6,
            }
          ]
        });

      } catch (err) {
        console.error("Failed to load dashboard data", err);
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, []);

  const createMonthlyRegistrationData = (registrations) => {
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const currentYear = new Date().getFullYear();
    const monthlyCount = new Array(12).fill(0);

    registrations.forEach(reg => {
      const regDate = new Date(reg.createdAt || reg.registrationDate || Date.now());
      if (regDate.getFullYear() === currentYear) {
        monthlyCount[regDate.getMonth()]++;
      }
    });

    return {
      labels: months,
      data: monthlyCount
    };
  };

  const createCategoryData = (events, registrations) => {
    const categoryCount = {};
    
    // Count registered events by category
    registrations.forEach(reg => {
      const event = reg.event || events.find(e => e._id === reg.eventId);
      if (event && event.category) {
        categoryCount[event.category] = (categoryCount[event.category] || 0) + 1;
      }
    });

    return {
      labels: Object.keys(categoryCount),
      data: Object.values(categoryCount)
    };
  };

  const createRegistrationTrend = (registrations) => {
    const last6Months = [];
    const counts = [];
    const now = new Date();

    for (let i = 5; i >= 0; i--) {
      const date = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const monthName = date.toLocaleDateString('en-US', { month: 'short', year: '2-digit' });
      last6Months.push(monthName);

      const count = registrations.filter(reg => {
        const regDate = new Date(reg.createdAt || reg.registrationDate || Date.now());
        return regDate.getMonth() === date.getMonth() && regDate.getFullYear() === date.getFullYear();
      }).length;

      counts.push(count);
    }

    return {
      labels: last6Months,
      data: counts
    };
  };

  const StatCard = ({ title, count, icon, color, trend }) => (
    <div className={`bg-white rounded-xl p-6 shadow-lg border-l-4 ${color} transform hover:scale-105 transition-all duration-200`}>
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm font-medium text-gray-600 uppercase tracking-wide">{title}</p>
          <p className="text-3xl font-bold text-gray-900 mt-2">{count}</p>
          {trend && (
            <p className="text-sm text-gray-500 mt-1">{trend}</p>
          )}
        </div>
        <div className={`p-3 rounded-full ${color.replace('border-l-', 'bg-').replace('-500', '-100')}`}>
          {icon}
        </div>
      </div>
    </div>
  );

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'top',
        labels: {
          usePointStyle: true,
          padding: 20,
          font: {
            size: 12,
            weight: '500'
          }
        }
      },
      tooltip: {
        backgroundColor: 'rgba(0, 0, 0, 0.8)',
        titleColor: 'white',
        bodyColor: 'white',
        borderColor: 'rgba(255, 255, 255, 0.1)',
        borderWidth: 1,
        cornerRadius: 8,
        displayColors: true,
      }
    },
    scales: {
      y: {
        beginAtZero: true,
        grid: {
          color: 'rgba(0, 0, 0, 0.05)',
        },
        ticks: {
          font: {
            size: 11
          }
        }
      },
      x: {
        grid: {
          display: false,
        },
        ticks: {
          font: {
            size: 11
          }
        }
      }
    }
  };

  const doughnutOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'bottom',
        labels: {
          usePointStyle: true,
          padding: 15,
          font: {
            size: 11
          }
        }
      },
      tooltip: {
        backgroundColor: 'rgba(0, 0, 0, 0.8)',
        titleColor: 'white',
        bodyColor: 'white',
        cornerRadius: 8,
      }
    },
    cutout: '60%',
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-xl font-semibold text-gray-600">Loading Dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 bg-gray-50 min-h-screen">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Dashboard Overview</h1>
          <p className="text-gray-600">Welcome back! Here's what's happening with your events.</p>
        </div>

        {/* Statistics Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <StatCard
            title="Total Events"
            count={stats.total}
            color="border-l-blue-500"
            trend="All available events"
            icon={
              <svg className="w-6 h-6 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3a2 2 0 012-2h4a2 2 0 012 2v4m-6 4v10m6-10v10m-6-4h6" />
              </svg>
            }
          />
          <StatCard
            title="My Registrations"
            count={stats.registered}
            color="border-l-green-500"
            trend="Events you've joined"
            icon={
              <svg className="w-6 h-6 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            }
          />
          <StatCard
            title="Upcoming Events"
            count={stats.upcoming}
            color="border-l-purple-500"
            trend="Future events"
            icon={
              <svg className="w-6 h-6 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            }
          />
          <StatCard
            title="Past Events"
            count={stats.outdated}
            color="border-l-gray-500"
            trend="Completed events"
            icon={
              <svg className="w-6 h-6 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
              </svg>
            }
          />
        </div>

        {/* Charts and Recent Events */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-8">
          {/* Registration Chart */}
          <div className="lg:col-span-2 bg-white rounded-xl p-6 shadow-lg">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-xl font-semibold text-gray-900">Monthly Registration Activity</h3>
              <div className="flex items-center space-x-2">
                <div className="w-3 h-3 bg-blue-500 rounded-full"></div>
                <span className="text-sm text-gray-600">2025 Registrations</span>
              </div>
            </div>
            <div className="h-80">
              {registrationChart && (
                <Bar data={registrationChart} options={chartOptions} />
              )}
            </div>
          </div>

          {/* Recent Events */}
          <div className="bg-white rounded-xl p-6 shadow-lg">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-xl font-semibold text-gray-900">Upcoming Events</h3>
              <svg className="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
            <div className="space-y-4 max-h-80 overflow-y-auto">
              {recentEvents.length > 0 ? (
                recentEvents.map((event) => (
                  <div key={event.id} className="p-4 border border-gray-200 rounded-lg hover:shadow-md transition-shadow duration-200">
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <h4 className="font-semibold text-gray-900 mb-1">{event.name}</h4>
                        <div className="flex items-center text-sm text-gray-600 mb-2">
                          <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3a2 2 0 012-2h4a2 2 0 012 2v4m-6 4v10m6-10v10m-6-4h6" />
                          </svg>
                          {event.date}
                        </div>
                        <div className="flex items-center text-sm text-gray-600 mb-2">
                          <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                          </svg>
                          {event.location}
                        </div>
                        <span className="inline-block px-2 py-1 text-xs font-medium bg-blue-100 text-blue-800 rounded-full">
                          {event.category}
                        </span>
                      </div>
                      {event.isRegistered && (
                        <div className="ml-2">
                          <span className="inline-flex items-center px-2 py-1 text-xs font-medium bg-green-100 text-green-800 rounded-full">
                            <svg className="w-3 h-3 mr-1" fill="currentColor" viewBox="0 0 20 20">
                              <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                            </svg>
                            Registered
                          </span>
                        </div>
                      )}
                    </div>
                  </div>
                ))
              ) : (
                <div className="text-center py-8">
                  <svg className="w-12 h-12 text-gray-300 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3a2 2 0 012-2h4a2 2 0 012 2v4m-6 4v10m6-10v10m-6-4h6" />
                  </svg>
                  <p className="text-gray-500">No upcoming events</p>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Additional Charts */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Category Distribution */}
          <div className="bg-white rounded-xl p-6 shadow-lg">
            <h3 className="text-xl font-semibold text-gray-900 mb-6">Registration by Category</h3>
            <div className="h-64">
              {categoryChart && categoryChart.labels.length > 0 ? (
                <Doughnut data={categoryChart} options={doughnutOptions} />
              ) : (
                <div className="flex items-center justify-center h-full text-gray-500">
                  <div className="text-center">
                    <svg className="w-12 h-12 text-gray-300 mx-auto mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                    </svg>
                    <p>No registrations yet</p>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Registration Trend */}
          <div className="bg-white rounded-xl p-6 shadow-lg">
            <h3 className="text-xl font-semibold text-gray-900 mb-6">Registration Trend (Last 6 Months)</h3>
            <div className="h-64">
              {registrationTrend && (
                <Line data={registrationTrend} options={chartOptions} />
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;