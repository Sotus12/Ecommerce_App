require('dotenv').config();
const express = require('express');

const mongoose = require('mongoose');
const cors = require('cors');

const app = express();
const PORT = process.env.PORT || 3005;
const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/payment_db';

app.use(cors());
app.use(express.json());

const Payment = require('./models/Payment');
const axios = require('axios');
const crypto = require('crypto');

const ORDER_SERVICE_URL = process.env.ORDER_SERVICE_URL || 'http://order-service:3003/api/orders';
const NOTIFICATION_SERVICE_URL = process.env.NOTIFICATION_SERVICE_URL || 'http://notification-service:3006/api/notifications';

// Basic Route
app.get('/api/payments/health', (req, res) => {
  res.json({ status: 'UP', service: 'Payment Service' });
});

// Process Payment
app.post('/api/payments/process', async (req, res) => {
  try {
    const { orderId, amount } = req.body;

    // Simulate Payment Processing (90% success rate)
    const isSuccess = Math.random() > 0.1;
    const status = isSuccess ? 'Success' : 'Failed';
    const transactionId = crypto.randomBytes(8).toString('hex');

    const payment = new Payment({
      orderId,
      amount,
      status,
      transactionId
    });
    const savedPayment = await payment.save();

    if (isSuccess) {
      // Update Order Status
      await axios.put(`${ORDER_SERVICE_URL}/${orderId}/status`, { status: 'Paid' });

      // Send Notification (fire and forget)
      axios.post(`${NOTIFICATION_SERVICE_URL}/send`, {
        message: `Payment of $${amount} for order ${orderId} was successful.`
      }).catch(err => console.error('Failed to notify:', err.message));
    }

    res.json(savedPayment);
  } catch (err) {
    res.status(500).json({ message: 'Payment processing error: ' + err.message });
  }
});

// Start Server & Connect to DB
mongoose.connect(MONGO_URI)
  .then(() => {
    console.log('Connected to MongoDB (Payment DB)');
    app.listen(PORT, () => console.log(`Payment Service running on port ${PORT}`));
  })
  .catch(err => console.error('MongoDB connection error:', err));
