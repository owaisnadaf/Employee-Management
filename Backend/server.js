import express from 'express';

// Load environment variables at the VERY TOP
import dotenv from 'dotenv';
dotenv.config();

import cors from 'cors';
import authRoutes from './routes/authRoutes.js';
import projectsRoutes from './routes/projectsRoutes.js';
import timesheetsRoutes from './routes/timesheetsRoutes.js';
import usersRoutes from './routes/usersRoutes.js';
import activityCodesRoutes from './routes/activityCodesRoutes.js';
import connectDB from './mongoDB.js';
import { authenticate, authorizeAdmin } from './middleware/authMiddleware.js';

const app = express();

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Test if environment variables are loading
console.log('🔧 Environment check:');
console.log('PORT:', process.env.PORT);
console.log('NODE_ENV:', process.env.NODE_ENV);
console.log('JWT_SECRET loaded:', !!process.env.JWT_SECRET);
console.log('MONGO_URI loaded:', !!process.env.MONGO_URI);

// Use the new MongoDB connection file
connectDB();

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/projects', projectsRoutes);
app.use('/api/timesheets', timesheetsRoutes);
app.use('/api/users', usersRoutes);
app.use('/api/activity-codes', activityCodesRoutes);

// Health check route
app.get('/api/health', (req, res) => {
  res.json({ 
    status: 'OK', 
    message: 'Timesheet Management System API is running',
    timestamp: new Date().toISOString()
  });
});

// Example protected route (accessible by any authenticated user)
app.get('/api/protected', authenticate, (req, res) => {
  res.json({ 
    message: `Welcome ${req.user.username}`,
    user: req.user
  });
});

// Example admin-only route
app.get('/api/admin-only', authenticate, authorizeAdmin, (req, res) => {
  res.json({ 
    message: `Welcome Admin ${req.user.username}`,
    adminAccess: true
  });
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({ message: 'Route not found' });
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error('Error:', err.stack);
  res.status(err.status || 500).json({ 
    message: err.message || 'Internal server error',
    ...(process.env.NODE_ENV === 'development' && { stack: err.stack })
  });
});

// Start server
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
  console.log(`📡 Environment: ${process.env.NODE_ENV || 'development'}`);
  console.log('📊 Available API Routes:');
  console.log('   - /api/auth/* (Authentication)');
  console.log('   - /api/projects/* (Project Management)');
  console.log('   - /api/timesheets/* (Timesheet Management)');
  console.log('   - /api/users/* (User Management)');
  console.log('   - /api/activity-codes/* (Activity Codes)');
  console.log('   - /api/health (Health Check)');
});