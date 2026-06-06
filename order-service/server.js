require('dotenv').config();
const express = require('express');

const mongoose = require('mongoose');
const cors = require('cors');

const app = express();
const PORT = process.env.PORT || 3003;
const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/order_db';

app.use(cors());
app.use(express.json());

const Order = require('./models/Order');
const axios = require('axios');

const CART_SERVICE_URL = process.env.CART_SERVICE_URL || 'http://cart-service:3004/api/cart';
const PRODUCT_SERVICE_URL = process.env.PRODUCT_SERVICE_URL || 'http://product-service:3002/api/products';

// Basic Route
app.get('/api/orders/health', (req, res) => {
  res.json({ status: 'UP', service: 'Order Service' });
});

// Get user orders
app.get('/api/orders/user/:userId', async (req, res) => {
  try {
    const orders = await Order.find({ userId: req.params.userId }).sort({ createdAt: -1 });
    res.json(orders);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Create Order from Cart (Checkout)
app.post('/api/orders/checkout/:userId', async (req, res) => {
  try {
    const { userId } = req.params;

    // 1. Fetch Cart
    const cartRes = await axios.get(`${CART_SERVICE_URL}/${userId}`);
    const cart = cartRes.data;

    if (!cart || !cart.items || cart.items.length === 0) {
      return res.status(400).json({ message: 'Cart is empty' });
    }

    // 2. Fetch Product Prices & Calculate Total
    let totalAmount = 0;
    const orderItems = [];

    for (let item of cart.items) {
      const productRes = await axios.get(`${PRODUCT_SERVICE_URL}/${item.productId}`);
      const product = productRes.data;
      
      const price = product.price;
      totalAmount += price * item.quantity;
      
      orderItems.push({
        productId: item.productId,
        quantity: item.quantity,
        price: price
      });
    }

    // 3. Create Order
    const order = new Order({
      userId,
      items: orderItems,
      totalAmount
    });
    const savedOrder = await order.save();

    // 4. Clear Cart
    await axios.delete(`${CART_SERVICE_URL}/${userId}`);

    res.status(201).json(savedOrder);
  } catch (err) {
    console.error('Checkout error:', err.message);
    res.status(500).json({ message: 'Failed to create order. ' + err.message });
  }
});

// Update Order Status (called by payment service)
app.put('/api/orders/:orderId/status', async (req, res) => {
  try {
    const { status } = req.body;
    const order = await Order.findByIdAndUpdate(req.params.orderId, { status }, { new: true });
    if (!order) return res.status(404).json({ message: 'Order not found' });
    res.json(order);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Start Server & Connect to DB
mongoose.connect(MONGO_URI)
  .then(() => {
    console.log('Connected to MongoDB (Order DB)');
    app.listen(PORT, () => console.log(`Order Service running on port ${PORT}`));
  })
  .catch(err => console.error('MongoDB connection error:', err));
