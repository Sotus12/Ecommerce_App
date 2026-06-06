require('dotenv').config();
const express = require('express');

const mongoose = require('mongoose');
const cors = require('cors');

const app = express();
const PORT = process.env.PORT || 3006;
const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/notification_db';

app.use(cors());
app.use(express.json());

const Notification = require('./models/Notification');

// Basic Route
app.get('/api/notifications/health', (req, res) => {
  res.json({ status: 'UP', service: 'Notification Service' });
});

// Get all notifications (for demo purposes)
app.get('/api/notifications', async (req, res) => {
  try {
    const notifications = await Notification.find().sort({ createdAt: -1 });
    res.json(notifications);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Send Notification
app.post('/api/notifications/send', async (req, res) => {
  try {
    const { message } = req.body;
    
    // Simulate sending email/SMS
    console.log(`Sending Notification: ${message}`);
    
    const notification = new Notification({ message });
    await notification.save();
    
    res.status(201).json(notification);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Start Server & Connect to DB
mongoose.connect(MONGO_URI)
  .then(() => {
    console.log('Connected to MongoDB (Notification DB)');
    app.listen(PORT, () => console.log(`Notification Service running on port ${PORT}`));
  })
  .catch(err => console.error('MongoDB connection error:', err));
