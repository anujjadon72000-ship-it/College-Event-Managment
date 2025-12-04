const express = require('express');
const dotenv = require('dotenv');
const connectDB = require('./config/db');
const cors = require('cors');
const morgan = require('morgan');
const path = require('path');
const errorHandler = require('./middleware/errorMiddleware');
// Load environment variables
dotenv.config();
// Connect to MongoDB
connectDB();
const app = express();
// Middleware
app.use(cors());
app.use(express.json());
app.use(morgan('dev'));
console.log("JWT_SECRET:", process.env.JWT_SECRET);
// Static folder for uploads
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));
// Route files
const authRoutes = require('./routes/authRoutes');
const userRoutes = require('./routes/userRoutes');
const eventRoutes = require('./routes/eventRoutes');
const categoryRoutes = require('./routes/categoryRoutes');
const registrationRoutes = require('./routes/registrationRoutes');
const notificationRoutes = require('./routes/notificationRoutes');
const adminRoutes = require('./routes/adminRoutes');
const userDashRoutes = require("./routes/userDashRoutes");
const reportRoutes = require("./routes/reportRoutes");
const recommendationRoutes = require("./routes/recommendationRoutes");
const attendanceRoutes = require("./routes/attendanceRoutes");
// Middleware to prevent caching
app.use((req, res, next) => {
  res.setHeader("Cache-Control", "no-store");
  next();
});
// Routes
app.use("/api", userDashRoutes);
app.use("/api/reports", reportRoutes);
app.use('/api/organizers', userRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/auth', authRoutes); // ✅ Only one auth route
app.use('/api/users', userRoutes);
app.use('/api/events', eventRoutes);
app.use('/api/organizer', userRoutes);
app.use('/api/categories', categoryRoutes);
app.use('/api/registrations', registrationRoutes);
app.use('/api/notifications', notificationRoutes);
app.use('/api/recommendations', recommendationRoutes);
app.use('/api/attendance', attendanceRoutes);
// Default Route
app.get('/', (req, res) => {
  res.send('✅ API is running...');
});
// Global error handler
app.use(errorHandler);
// Start server
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`);
});
