# College Event Management System (CEMS)

A comprehensive web application for managing college events with features for students, organizers, and administrators. Built with the MERN stack (MongoDB, Express.js, React, Node.js).

## Table of Contents
- [Overview](#overview)
- [Features](#features)
- [Technology Stack](#technology-stack)
- [System Architecture](#system-architecture)
- [Project Structure](#project-structure)
- [Installation](#installation)
- [Configuration](#configuration)
- [Running the Application](#running-the-application)
- [API Documentation](#api-documentation)
- [Key Features Implementation](#key-features-implementation)
- [Database Schema](#database-schema)
- [Development](#development)
- [Testing](#testing)
- [Deployment](#deployment)
- [Contributing](#contributing)
- [License](#license)

## Overview

The College Event Management System (CEMS) is a full-stack web application designed to streamline the process of organizing, managing, and attending college events. The system provides distinct interfaces for students (users), event organizers, and administrators, each with tailored functionalities to meet their specific needs.

## Features

### User (Student) Features
- **Event Browsing**: View upcoming events with filtering and search capabilities
- **Event Registration**: Register for events of interest
- **Personal Dashboard**: Manage registered events and profile information
- **AI-Powered Recommendations**: Get personalized event suggestions based on interests and behavior
- **Notifications**: Receive updates about registered events
- **Event Details**: Access comprehensive information about events

### Organizer Features
- **Event Creation**: Create and manage events with detailed information
- **Event Dashboard**: Overview of created events and their status
- **Participant Management**: View and manage registered participants
- **Attendance Tracking**: Mark attendance for events in real-time
- **Reports**: Generate and view attendance and event statistics
- **Notifications**: Receive updates about event approvals and participant registrations

### Admin Features
- **User Management**: Manage students, organizers, and other administrators
- **Event Approval**: Review and approve/reject event submissions
- **Event Oversight**: Monitor all events across the platform
- **Report Generation**: Access comprehensive system-wide reports
- **Notifications**: System-wide notification management
- **Dashboard**: System overview with key metrics

## Technology Stack

### Frontend
- **React** (v18+) - JavaScript library for building user interfaces
- **Vite** - Next generation frontend tooling
- **Tailwind CSS** - Utility-first CSS framework
- **React Router** - Declarative routing for React
- **Axios** - Promise based HTTP client
- **Chart.js & Recharts** - Data visualization libraries
- **React Hot Toast** - Notification library

### Backend
- **Node.js** - JavaScript runtime environment
- **Express.js** - Web application framework
- **MongoDB** - NoSQL database
- **Mongoose** - MongoDB object modeling tool
- **JSON Web Tokens (JWT)** - Token-based authentication
- **Bcrypt.js** - Password hashing
- **Cloudinary** - Cloud-based image and video management

### Development Tools
- **ESLint** - Code linting utility
- **Nodemon** - Auto-restart server during development
- **Postman** - API testing

## System Architecture

```
┌─────────────────┐    ┌──────────────────┐    ┌──────────────────┐
│   User Client   │    │  Organizer Admin │    │   Admin Panel    │
│   (React/Vite)  │    │   (React/Vite)   │    │   (React/Vite)   │
└─────────┬───────┘    └────────┬─────────┘    └────────┬─────────┘
          │                     │                       │
          └─────────────────────┼───────────────────────┘
                                │
                    ┌───────────▼───────────┐
                    │   Backend Server      │
                    │     (Node/Express)    │
                    └───────────┬───────────┘
                                │
                    ┌───────────▼───────────┐
                    │     MongoDB           │
                    │   (NoSQL Database)    │
                    └───────────────────────┘
```

## Project Structure

```
CEMS/
├── client/                 # Student user frontend
│   ├── src/
│   │   ├── components/     # Reusable UI components
│   │   ├── context/        # React context providers
│   │   ├── hooks/          # Custom React hooks
│   │   ├── pages/          # Page components
│   │   ├── routes/         # Routing configuration
│   │   ├── services/       # API service files
│   │   ├── styles/         # CSS and styling files
│   │   ├── utils/          # Utility functions
│   │   ├── App.jsx         # Main app component
│   │   └── main.jsx        # Entry point
│   └── package.json        # Client dependencies
│
├── admin/                  # Admin panel frontend
│   ├── src/
│   │   ├── components/     # Admin UI components
│   │   ├── context/        # Admin context providers
│   │   ├── pages/          # Admin page components
│   │   ├── services/       # Admin API services
│   │   ├── utils/          # Admin utilities
│   │   ├── App.jsx         # Admin app component
│   │   └── main.jsx        # Admin entry point
│   └── package.json        # Admin dependencies
│
├── server/                 # Backend server
│   ├── config/             # Configuration files
│   ├── controllers/        # Request handlers
│   ├── middleware/         # Custom middleware
│   ├── models/             # Database models
│   ├── routes/             # API routes
│   ├── seed/               # Database seeding scripts
│   ├── services/           # Business logic services
│   ├── utils/              # Utility functions
│   ├── server.js           # Server entry point
│   └── package.json        # Server dependencies
│
├── documentation/          # Project documentation
└── README.md              # This file
```

## Installation

### Prerequisites
- Node.js (v14 or higher)
- MongoDB (v4.4 or higher)
- npm or yarn package manager

### Clone the Repository
```bash
git clone <repository-url>
cd CEMS
```

### Install Dependencies

#### Backend Server
```bash
cd server
npm install
```

#### Client Application
```bash
cd ../client
npm install
```

#### Admin Panel
```bash
cd ../admin
npm install
```

## Configuration

### Environment Variables

#### Backend (.env file in server directory)
```env
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret_key
PORT=5000
CLOUDINARY_CLOUD_NAME=your_cloudinary_cloud_name
CLOUDINARY_API_KEY=your_cloudinary_api_key
CLOUDINARY_API_SECRET=your_cloudinary_api_secret
```

#### Client (.env file in client directory)
```env
VITE_API_URL=http://localhost:5000/api
```

#### Admin (.env file in admin directory)
```env
VITE_API_URL=http://localhost:5000/api
```

## Running the Application

### Development Mode

#### Start Backend Server
```bash
cd server
npm run dev
```

#### Start Client Application
```bash
cd client
npm run dev
```

#### Start Admin Panel
```bash
cd admin
npm run dev
```

### Production Mode

#### Build Client Application
```bash
cd client
npm run build
```

#### Build Admin Panel
```bash
cd admin
npm run build
```

#### Start Production Server
```bash
cd server
npm start
```

## API Documentation

The backend API is organized into several resource-based endpoints:

### Authentication
- `POST /api/auth/register` - User registration
- `POST /api/auth/login` - User login
- `POST /api/auth/admin/login` - Admin login

### Users
- `GET /api/users/profile` - Get user profile
- `PUT /api/users/profile` - Update user profile

### Events
- `GET /api/events` - Get all events
- `POST /api/events` - Create new event
- `GET /api/events/:id` - Get specific event
- `PUT /api/events/:id` - Update event
- `DELETE /api/events/:id` - Delete event

### Registrations
- `POST /api/registrations` - Register for event
- `GET /api/registrations/user/:userId` - Get user registrations
- `DELETE /api/registrations/:id` - Cancel registration

### Admin
- `GET /api/admin/users` - Get all users
- `PUT /api/admin/users/:id` - Update user role
- `DELETE /api/admin/users/:id` - Delete user
- `GET /api/admin/events` - Get all events
- `PUT /api/admin/events/:id/approve` - Approve event
- `PUT /api/admin/events/:id/reject` - Reject event

### Attendance
- `GET /api/attendance/current-events` - Get current events for attendance
- `GET /api/attendance/event/:eventId/participants` - Get event participants
- `POST /api/attendance/event/:eventId/mark` - Mark attendance
- `GET /api/attendance/event/:eventId` - Get event attendance records
- `GET /api/attendance/organizer/records` - Get organizer's attendance records

### Recommendations
- `POST /api/recommendations/track` - Track user interaction
- `GET /api/recommendations/events` - Get personalized recommendations
- `GET /api/recommendations/similar/:eventId` - Get similar events

## Key Features Implementation

### AI/ML Recommendation System

The system implements a hybrid recommendation approach combining content-based filtering and collaborative filtering:

1. **Content-Based Filtering**: Analyzes event features (category, location, date, description)
2. **Collaborative Filtering**: Tracks user interactions (views, registrations, clicks)
3. **Real-Time Learning**: Updates recommendations based on new behavior

#### Implementation Files
- `client/src/pages/user/UpcomingEvents.jsx` - Main recommendation interface
- `server/services/recommendationService.js` - Core recommendation algorithms
- `server/models/UserInteraction.js` - Interaction tracking model

### Attendance Tracking System

Organizers can take attendance for events that are currently happening:

1. **Event Detection**: Identifies events within a 30-minute before to 4-hour after window
2. **Real-Time Attendance**: Mark participants as present/absent during events
3. **Reporting**: Generate attendance reports and statistics

#### Implementation Files
- `client/src/pages/organizer/ActualEventAttendance.jsx` - Attendance interface
- `server/controllers/attendanceController.js` - Attendance logic
- `server/models/Attendance.js` - Attendance data model

## Database Schema

### User Model
```javascript
{
  name: String,
  email: String (unique),
  password: String,
  role: String (enum: ['admin', 'organizer', 'student'])
}
```

### Event Model
```javascript
{
  title: String,
  description: String,
  date: Date,
  time: String,
  location: String,
  image: String,
  category: String,
  createdBy: ObjectId (ref: User),
  status: String (enum: ['pending', 'approved', 'rejected']),
  isCompleted: Boolean,
  attendanceFinalized: Boolean,
  reviewedBy: ObjectId (ref: User),
  reviewedAt: Date
}
```

### Registration Model
```javascript
{
  event: ObjectId (ref: Event),
  user: ObjectId (ref: User),
  status: String (enum: ['active', 'cancelled'])
}
```

### Attendance Model
```javascript
{
  event: ObjectId (ref: Event),
  participant: ObjectId (ref: Registration),
  user: ObjectId (ref: User),
  status: String (enum: ['present', 'absent']),
  markedBy: ObjectId (ref: User),
  markedAt: Date
}
```

## Development

### Code Structure Guidelines

1. **Frontend Components**: Reusable UI components in respective component directories
2. **Service Files**: API calls separated into service files for each feature
3. **Context Providers**: State management using React Context API
4. **Protected Routes**: Role-based access control using ProtectedRoute components
5. **Error Handling**: Consistent error handling across the application

### Development Best Practices

1. **Component Reusability**: Create reusable components for consistent UI
2. **State Management**: Use React Context for global state management
3. **API Integration**: Separate API calls into service files
4. **Error Handling**: Implement proper error handling and user feedback
5. **Responsive Design**: Ensure mobile-friendly interfaces

## Testing

### Frontend Testing
```bash
cd client
npm test
```

### Backend Testing
```bash
cd server
npm test
```

### API Testing
Use Postman or similar tools to test API endpoints with the provided documentation.

## Deployment

### Production Build
1. Build all frontend applications:
   ```bash
   cd client
   npm run build
   
   cd ../admin
   npm run build
   ```

2. Start the production server:
   ```bash
   cd ../server
   npm start
   ```

### Environment Configuration
Ensure all environment variables are properly configured for production deployment.

### Hosting Options
- **Frontend**: Vercel, Netlify, or traditional web servers
- **Backend**: Heroku, AWS, DigitalOcean, or similar cloud platforms
- **Database**: MongoDB Atlas or self-hosted MongoDB

## Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

---

**College Event Management System** - Streamlining college event organization and management
