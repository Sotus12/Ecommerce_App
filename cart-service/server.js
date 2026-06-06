require('dotenv').config();
const express = require('express');

const mongoose = require('mongoose');
const cors = require('cors');

const app = express();
const PORT = process.env.PORT || 3004;
const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/cart_db';

app.use(cors());
app.use(express.json());

const Cart = require('./models/Cart');

// Basic Route
app.get('/api/cart/health', (req, res) => {
  res.json({ status: 'UP', service: 'Cart Service' });
});

// Get user cart
app.get('/api/cart/:userId', async (req, res) => {
  try {
    const cart = await Cart.findOne({ userId: req.params.userId });
    if (!cart) {
      return res.json({ userId: req.params.userId, items: [] });
    }
    res.json(cart);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Add item to cart
app.post('/api/cart/:userId', async (req, res) => {
  const { productId, quantity } = req.body;
  try {
    let cart = await Cart.findOne({ userId: req.params.userId });

    if (cart) {
      // Cart exists for user
      let itemIndex = cart.items.findIndex(p => p.productId === productId);
      if (itemIndex > -1) {
        // Product exists in the cart, update the quantity
        cart.items[itemIndex].quantity += quantity;
      } else {
        // Product does not exists in cart, add new item
        cart.items.push({ productId, quantity });
      }
      cart = await cart.save();
      return res.status(201).json(cart);
    } else {
      // No cart for user, create new cart
      const newCart = await Cart.create({
        userId: req.params.userId,
        items: [{ productId, quantity }]
      });
      return res.status(201).json(newCart);
    }
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Remove item from cart
app.delete('/api/cart/:userId/:productId', async (req, res) => {
  try {
    let cart = await Cart.findOne({ userId: req.params.userId });
    if (cart) {
      cart.items = cart.items.filter(item => item.productId !== req.params.productId);
      cart = await cart.save();
      return res.json(cart);
    }
    res.status(404).json({ message: 'Cart not found' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Clear cart
app.delete('/api/cart/:userId', async (req, res) => {
    try {
      const cart = await Cart.findOneAndDelete({ userId: req.params.userId });
      if(!cart) return res.status(404).json({ message: 'Cart not found' });
      res.json({ message: 'Cart cleared' });
    } catch (err) {
      res.status(500).json({ message: err.message });
    }
});

// Start Server & Connect to DB
mongoose.connect(MONGO_URI)
  .then(() => {
    console.log('Connected to MongoDB (Cart DB)');
    app.listen(PORT, () => console.log(`Cart Service running on port ${PORT}`));
  })
  .catch(err => console.error('MongoDB connection error:', err));
