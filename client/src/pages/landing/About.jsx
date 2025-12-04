import Navbar from './Navbar';
import Footer from '../../compnents/layout/Footer';
import { 
  Calendar, 
  Users, 
  Trophy, 
  Bell, 
  Shield, 
  BarChart3, 
  Smartphone, 
  Globe, 
  CheckCircle, 
  Star,
  Target,
  Heart,
  Zap
} from 'lucide-react';

export default function About() {
  const features = [
    {
      icon: Calendar,
      title: 'Event Management',
      description: 'Create, organize, and manage campus events with ease. From cultural festivals to academic conferences.',
      color: 'bg-blue-500'
    },
    {
      icon: Users,
      title: 'User Management',
      description: 'Comprehensive user roles for students, organizers, and administrators with proper access control.',
      color: 'bg-green-500'
    },
    {
      icon: Bell,
      title: 'Real-time Notifications',
      description: 'Stay updated with instant notifications about event approvals, registrations, and announcements.',
      color: 'bg-purple-500'
    },
    {
      icon: BarChart3,
      title: 'Analytics & Reports',
      description: 'Generate detailed reports and analytics to track event performance and participant engagement.',
      color: 'bg-orange-500'
    },
    {
      icon: Shield,
      title: 'Secure & Reliable',
      description: 'Built with security best practices and reliable infrastructure to protect user data.',
      color: 'bg-red-500'
    },
    {
      icon: Smartphone,
      title: 'Mobile Responsive',
      description: 'Access the platform from any device with our fully responsive and mobile-friendly design.',
      color: 'bg-teal-500'
    }
  ];

  const systemCapabilities = [
    {
      category: 'For Students',
      items: [
        'Browse and discover campus events',
        'Register for events with one click',
        'View personal event history',
        'Receive real-time notifications',
        'Access event details and updates'
      ]
    },
    {
      category: 'For Organizers',
      items: [
        'Create and manage events',
        'Track participant registrations',
        'Send notifications to participants',
        'Generate event reports',
        'Monitor event analytics'
      ]
    },
    {
      category: 'For Administrators',
      items: [
        'Approve or reject events',
        'Manage user accounts and roles',
        'Oversee all campus activities',
        'Generate system-wide reports',
        'Send campus-wide announcements'
      ]
    }
  ];

  const stats = [
    { number: '1000+', label: 'Active Students' },
    { number: '50+', label: 'Event Organizers' },
    { number: '200+', label: 'Events Hosted' },
    { number: '99.9%', label: 'System Uptime' }
  ];
  return (
    <>
      <Navbar />
      
      {/* Hero Section */}
      <section className="relative bg-gradient-to-br from-indigo-900 via-purple-900 to-pink-900 text-white overflow-hidden">
        <div className="absolute inset-0">
          <div className="absolute top-20 left-10 w-96 h-96 bg-blue-500 rounded-full mix-blend-multiply filter blur-xl opacity-20 animate-pulse"></div>
          <div className="absolute top-40 right-10 w-96 h-96 bg-purple-500 rounded-full mix-blend-multiply filter blur-xl opacity-20 animate-pulse delay-1000"></div>
          <div className="absolute bottom-20 left-1/2 w-96 h-96 bg-pink-500 rounded-full mix-blend-multiply filter blur-xl opacity-20 animate-pulse delay-2000"></div>
        </div>
        
        <div className="relative z-10 max-w-7xl mx-auto px-4 py-24">
          <div className="text-center">
            <div className="flex items-center justify-center mb-8">
              <div className="p-4 bg-white bg-opacity-20 rounded-2xl backdrop-blur-sm">
                <Globe className="w-16 h-16 text-blue-300" />
              </div>
            </div>
            
            <h1 className="text-5xl md:text-7xl font-bold mb-6 bg-gradient-to-r from-white via-blue-200 to-purple-200 bg-clip-text text-transparent">
              Campus Event Management System
            </h1>
            
            <p className="text-xl md:text-2xl text-indigo-200 max-w-4xl mx-auto leading-relaxed mb-12">
              A comprehensive digital platform designed to streamline campus event organization, 
              enhance student engagement, and create memorable experiences for the entire campus community.
            </p>
            
            {/* Quick Stats */}
            {/* <div className="grid grid-cols-2 md:grid-cols-4 gap-6 max-w-4xl mx-auto">
              {stats.map((stat, index) => (
                <div key={index} className="bg-white bg-opacity-10 backdrop-blur-sm rounded-2xl p-6 border border-white border-opacity-20">
                  <div className="text-3xl md:text-4xl font-bold text-blue-300 mb-2">{stat.number}</div>
                  <div className="text-indigo-200 text-sm md:text-base">{stat.label}</div>
                </div>
              ))}
            </div> */}
          </div>
        </div>
      </section>

      {/* System Purpose & Mission */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4">
          <div className="text-center mb-16">
            <h2 className="text-4xl md:text-5xl font-bold text-gray-800 mb-6">
              Our Mission & Purpose
            </h2>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto leading-relaxed">
              Empowering campus communities through seamless event management and enhanced student engagement
            </p>
          </div>
          
          <div className="grid md:grid-cols-3 gap-8">
            <div className="text-center group">
              <div className="w-20 h-20 mx-auto mb-6 bg-gradient-to-br from-blue-500 to-purple-600 rounded-2xl flex items-center justify-center transform group-hover:scale-110 transition-all duration-300">
                <Target className="w-10 h-10 text-white" />
              </div>
              <h3 className="text-2xl font-bold text-gray-800 mb-4">Streamline Operations</h3>
              <p className="text-gray-600 leading-relaxed">
                Simplify event creation, management, and coordination processes to save time and reduce administrative overhead for organizers and administrators.
              </p>
            </div>
            
            <div className="text-center group">
              <div className="w-20 h-20 mx-auto mb-6 bg-gradient-to-br from-green-500 to-teal-600 rounded-2xl flex items-center justify-center transform group-hover:scale-110 transition-all duration-300">
                <Heart className="w-10 h-10 text-white" />
              </div>
              <h3 className="text-2xl font-bold text-gray-800 mb-4">Enhance Engagement</h3>
              <p className="text-gray-600 leading-relaxed">
                Foster greater student participation in campus activities by providing easy access to event information and seamless registration processes.
              </p>
            </div>
            
            <div className="text-center group">
              <div className="w-20 h-20 mx-auto mb-6 bg-gradient-to-br from-orange-500 to-red-600 rounded-2xl flex items-center justify-center transform group-hover:scale-110 transition-all duration-300">
                <Zap className="w-10 h-10 text-white" />
              </div>
              <h3 className="text-2xl font-bold text-gray-800 mb-4">Drive Innovation</h3>
              <p className="text-gray-600 leading-relaxed">
                Leverage modern technology to create innovative solutions that enhance the overall campus experience and community building.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Key Features */}
      <section className="py-20 bg-gradient-to-br from-gray-50 to-blue-50">
        <div className="max-w-7xl mx-auto px-4">
          <div className="text-center mb-16">
            <h2 className="text-4xl md:text-5xl font-bold text-gray-800 mb-6">
              Powerful Features
            </h2>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto leading-relaxed">
              Discover the comprehensive tools and features that make our system the perfect solution for campus event management
            </p>
          </div>
          
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            {features.map((feature, index) => {
              const IconComponent = feature.icon;
              return (
                <div key={index} className="group bg-white rounded-2xl shadow-lg hover:shadow-2xl transition-all duration-500 overflow-hidden transform hover:-translate-y-2">
                  <div className="p-8">
                    <div className={`w-16 h-16 ${feature.color} rounded-2xl flex items-center justify-center mb-6 transform group-hover:scale-110 transition-all duration-300`}>
                      <IconComponent className="w-8 h-8 text-white" />
                    </div>
                    <h3 className="text-2xl font-bold text-gray-800 mb-4 group-hover:text-blue-600 transition-colors">
                      {feature.title}
                    </h3>
                    <p className="text-gray-600 leading-relaxed">
                      {feature.description}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* System Capabilities */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4">
          <div className="text-center mb-16">
            <h2 className="text-4xl md:text-5xl font-bold text-gray-800 mb-6">
              What Our System Can Do
            </h2>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto leading-relaxed">
              Comprehensive functionality tailored for every user role in the campus community
            </p>
          </div>
          
          <div className="grid lg:grid-cols-3 gap-8">
            {systemCapabilities.map((capability, index) => (
              <div key={index} className="bg-gradient-to-br from-indigo-50 to-purple-50 rounded-2xl p-8 border border-indigo-100">
                <h3 className="text-2xl font-bold text-indigo-800 mb-6 text-center">
                  {capability.category}
                </h3>
                <ul className="space-y-4">
                  {capability.items.map((item, itemIndex) => (
                    <li key={itemIndex} className="flex items-start">
                      <CheckCircle className="w-5 h-5 text-green-500 mr-3 mt-0.5 flex-shrink-0" />
                      <span className="text-gray-700 leading-relaxed">{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Technology & Benefits */}
      <section className="py-20 bg-gradient-to-br from-blue-900 to-purple-900 text-white">
        <div className="max-w-7xl mx-auto px-4">
          <div className="grid lg:grid-cols-2 gap-16 items-center">
            <div>
              <h2 className="text-4xl md:text-5xl font-bold mb-6">
                Built with Modern Technology
              </h2>
              <p className="text-xl text-blue-200 mb-8 leading-relaxed">
                Our system leverages cutting-edge web technologies to deliver a fast, secure, and user-friendly experience across all devices.
              </p>
              
              <div className="space-y-6">
                <div className="flex items-center">
                  <div className="w-12 h-12 bg-blue-500 rounded-xl flex items-center justify-center mr-4">
                    <Star className="w-6 h-6 text-white" />
                  </div>
                  <div>
                    <h4 className="text-xl font-semibold mb-1">Responsive Design</h4>
                    <p className="text-blue-200">Works seamlessly on desktop, tablet, and mobile devices</p>
                  </div>
                </div>
                
                <div className="flex items-center">
                  <div className="w-12 h-12 bg-purple-500 rounded-xl flex items-center justify-center mr-4">
                    <Shield className="w-6 h-6 text-white" />
                  </div>
                  <div>
                    <h4 className="text-xl font-semibold mb-1">Enterprise Security</h4>
                    <p className="text-blue-200">Advanced security measures to protect sensitive data</p>
                  </div>
                </div>
                
                <div className="flex items-center">
                  <div className="w-12 h-12 bg-green-500 rounded-xl flex items-center justify-center mr-4">
                    <Zap className="w-6 h-6 text-white" />
                  </div>
                  <div>
                    <h4 className="text-xl font-semibold mb-1">High Performance</h4>
                    <p className="text-blue-200">Optimized for speed and reliability with 99.9% uptime</p>
                  </div>
                </div>
              </div>
            </div>
            
            <div className="text-center">
              <div className="bg-white bg-opacity-10 backdrop-blur-sm rounded-3xl p-8 border border-white border-opacity-20">
                <h3 className="text-3xl font-bold mb-6">Why Choose Our System?</h3>
                <div className="space-y-4">
                  <div className="bg-white bg-opacity-10 rounded-xl p-4">
                    <h4 className="font-semibold mb-2">User-Friendly Interface</h4>
                    <p className="text-blue-200 text-sm">Intuitive design that requires minimal training</p>
                  </div>
                  <div className="bg-white bg-opacity-10 rounded-xl p-4">
                    <h4 className="font-semibold mb-2">Scalable Solution</h4>
                    <p className="text-blue-200 text-sm">Grows with your institution's needs</p>
                  </div>
                  <div className="bg-white bg-opacity-10 rounded-xl p-4">
                    <h4 className="font-semibold mb-2">24/7 Support</h4>
                    <p className="text-blue-200 text-sm">Dedicated support team for assistance</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Call to Action */}
      <section className="py-20 bg-gradient-to-r from-green-600 to-blue-600 text-white">
        <div className="max-w-4xl mx-auto px-4 text-center">
          <h2 className="text-4xl md:text-5xl font-bold mb-6">
            Ready to Transform Your Campus Events?
          </h2>
          <p className="text-xl text-green-100 mb-8 leading-relaxed">
            Join thousands of students, organizers, and administrators who are already using our platform to create amazing campus experiences.
          </p>
        </div>
      </section>
      
      <Footer />
    </>
  );
}
