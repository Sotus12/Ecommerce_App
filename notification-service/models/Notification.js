const mongoose = require('mongoose');

const NotificationSchema = new mongoose.Schema({
  message: { type: String, required: true },
  status: {
    type: String,
    enum: ['Sent', 'Failed'],
    default: 'Sent'
  }
}, { timestamps: true });

module.exports = mongoose.model('Notification', NotificationSchema);
