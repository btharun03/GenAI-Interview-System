const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
require('dotenv').config();

const app = express();

// Middleware
app.use(cors());
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ extended: true, limit: '50mb' }));

// MongoDB connection with better error handling
const connectDB = async () => {
  try {
    const conn = await mongoose.connect(process.env.MONGODB_URI, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });
    
    console.log(`MongoDB Connected: ${conn.connection.host}`);
    console.log(`Database: ${conn.connection.name}`);
  } catch (error) {
    console.error('MongoDB connection error:', error.message);
    
    // If Atlas connection fails, try local fallback
    if (process.env.MONGODB_URI.includes('mongodb+srv')) {
      console.log('Attempting local MongoDB fallback...');
      try {
        const localConn = await mongoose.connect('mongodb://localhost:27017/interview-practice', {
          useNewUrlParser: true,
          useUnifiedTopology: true,
        });
        console.log(`Local MongoDB Connected: ${localConn.connection.host}`);
      } catch (localError) {
        console.error('Local MongoDB also failed:', localError.message);
        process.exit(1);
      }
    } else {
      process.exit(1);
    }
  }
};

// Connect to MongoDB
connectDB();

// Routes
app.use('/api/files', require('./routes/files'));
app.use('/api/analysis', require('./routes/analysis'));
app.use('/api/questions', require('./routes/questions'));
app.use('/api/evaluation', require('./routes/evaluation'));
app.use('/api/reports', require('./routes/reports'));

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({ 
    status: 'OK', 
    database: mongoose.connection.readyState === 1 ? 'Connected' : 'Disconnected',
    timestamp: new Date().toISOString()
  });
});

const PORT = process.env.PORT || 5003;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
  console.log(`Environment: ${process.env.NODE_ENV || 'development'}`);
});