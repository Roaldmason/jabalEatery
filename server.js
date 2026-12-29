/**
 * Jabal Eatery Backend Server
 * Express.js + MongoDB + NodeMailer
 * 
 * Features:
 * - Order management
 * - Email notifications
 * - User management
 * - Product management
 * - Database persistence
 */

const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
require('dotenv').config();
const { sendOrderNotification, sendOrderConfirmation } = require('./emailService');

const app = express();

// ==================== MIDDLEWARE ====================
app.use(cors({
  origin: ['http://localhost:3000', 'http://localhost:5173', 'http://localhost:8080'],
  credentials: true
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// ==================== DATABASE CONNECTION ====================
mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/jabal_eatery', {
  useNewUrlParser: true,
  useUnifiedTopology: true
})
.then(() => {
  console.log('✓ MongoDB connected successfully');
})
.catch(err => {
  console.error('✗ MongoDB connection error:', err);
  process.exit(1);
});

// ==================== SCHEMAS ====================

// User Schema
const userSchema = new mongoose.Schema({
  id: String,
  name: String,
  email: { type: String, unique: true, sparse: true },
  phone: { type: String, unique: true, sparse: true },
  password: String,
  isAdmin: { type: Boolean, default: false },
  referralId: String,
  referredBy: String,
  balance: { type: Number, default: 0 },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
});

// Order Schema
const orderSchema = new mongoose.Schema({
  orderId: { type: String, unique: true },
  userId: String,
  customerName: String,
  customerEmail: String,
  customerPhone: String,
  items: [{
    id: String,
    name: String,
    price: Number,
    quantity: Number
  }],
  subtotal: Number,
  tax: Number,
  deliveryFee: Number,
  total: Number,
  discount: { type: Number, default: 0 },
  couponUsed: String,
  address: String,
  paymentMethod: String,
  status: { type: String, default: 'ordered' },
  notes: String,
  date: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now },
  deliveredAt: Date
});

// Product Schema
const productSchema = new mongoose.Schema({
  id: String,
  name: String,
  price: Number,
  category: String,
  description: String,
  image: String,
  isCustom: { type: Boolean, default: false },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
});

// Coupon Schema
const couponSchema = new mongoose.Schema({
  code: { type: String, unique: true },
  discount: Number,
  maxUses: Number,
  usedCount: { type: Number, default: 0 },
  createdAt: { type: Date, default: Date.now },
  expiresAt: Date,
  isActive: { type: Boolean, default: true }
});

// Models
const User = mongoose.model('User', userSchema);
const Order = mongoose.model('Order', orderSchema);
const Product = mongoose.model('Product', productSchema);
const Coupon = mongoose.model('Coupon', couponSchema);

// ==================== ROUTES ====================

// Health Check
app.get('/api/health', (req, res) => {
  res.json({ status: 'OK', message: 'Server is running' });
});

// ==================== ORDERS ====================

// Create Order
app.post('/api/orders', async (req, res) => {
  try {
    const { orderId, userId, items, subtotal, tax, deliveryFee, total, address, paymentMethod, customerName, customerEmail, customerPhone } = req.body;

    if (!orderId || !items || !total) {
      return res.status(400).json({ error: 'Missing required fields' });
    }

    const order = new Order({
      orderId,
      userId,
      customerName,
      customerEmail,
      customerPhone,
      items,
      subtotal,
      tax,
      deliveryFee,
      total,
      address,
      paymentMethod,
      status: 'ordered',
      date: new Date()
    });

    await order.save();

    // Send emails
    const adminEmail = process.env.ADMIN_EMAIL || 'admin@jabaleatery.com';
    await sendOrderNotification(order.toObject(), adminEmail);
    if (customerEmail) {
      await sendOrderConfirmation(order.toObject(), customerEmail);
    }

    res.json({
      success: true,
      orderId: order._id,
      message: 'Order created successfully'
    });
  } catch (error) {
    console.error('Order creation error:', error);
    res.status(500).json({ error: error.message });
  }
});

// Get All Orders
app.get('/api/orders', async (req, res) => {
  try {
    const { userId, status, limit = 50, skip = 0 } = req.query;
    let query = {};

    if (userId) query.userId = userId;
    if (status) query.status = status;

    const orders = await Order.find(query)
      .sort({ date: -1 })
      .limit(parseInt(limit))
      .skip(parseInt(skip));

    const total = await Order.countDocuments(query);

    res.json({
      success: true,
      orders,
      total,
      limit: parseInt(limit),
      skip: parseInt(skip)
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get Single Order
app.get('/api/orders/:orderId', async (req, res) => {
  try {
    const order = await Order.findOne({ orderId: req.params.orderId });
    if (!order) {
      return res.status(404).json({ error: 'Order not found' });
    }
    res.json({ success: true, order });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Update Order Status
app.put('/api/orders/:orderId/status', async (req, res) => {
  try {
    const { status } = req.body;
    const validStatuses = ['ordered', 'movement', 'delivered', 'cancelled'];

    if (!validStatuses.includes(status)) {
      return res.status(400).json({ error: 'Invalid status' });
    }

    const order = await Order.findOneAndUpdate(
      { orderId: req.params.orderId },
      {
        status,
        updatedAt: new Date(),
        ...(status === 'delivered' && { deliveredAt: new Date() })
      },
      { new: true }
    );

    if (!order) {
      return res.status(404).json({ error: 'Order not found' });
    }

    res.json({ success: true, order });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Delete Order
app.delete('/api/orders/:orderId', async (req, res) => {
  try {
    const order = await Order.findOneAndDelete({ orderId: req.params.orderId });
    if (!order) {
      return res.status(404).json({ error: 'Order not found' });
    }
    res.json({ success: true, message: 'Order deleted' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// ==================== USERS ====================

// Create User
app.post('/api/users', async (req, res) => {
  try {
    const { id, name, email, phone, password, isAdmin } = req.body;

    const existingUser = await User.findOne({
      $or: [{ email }, { phone }]
    });

    if (existingUser) {
      return res.status(400).json({ error: 'User already exists' });
    }

    const user = new User({
      id,
      name,
      email,
      phone,
      password,
      isAdmin: isAdmin || false
    });

    await user.save();
    res.json({ success: true, user });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get All Users
app.get('/api/users', async (req, res) => {
  try {
    const { limit = 50, skip = 0 } = req.query;
    const users = await User.find()
      .select('-password')
      .limit(parseInt(limit))
      .skip(parseInt(skip));

    const total = await User.countDocuments();

    res.json({
      success: true,
      users,
      total
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get User by ID
app.get('/api/users/:userId', async (req, res) => {
  try {
    const user = await User.findOne({ id: req.params.userId }).select('-password');
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }
    res.json({ success: true, user });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Update User Balance
app.put('/api/users/:userId/balance', async (req, res) => {
  try {
    const { amount, type } = req.body; // type: 'set', 'add', 'subtract'

    let updateOp = {};
    if (type === 'set') {
      updateOp.balance = amount;
    } else if (type === 'add') {
      updateOp.$inc = { balance: amount };
    } else if (type === 'subtract') {
      updateOp.$inc = { balance: -amount };
    }

    const user = await User.findOneAndUpdate(
      { id: req.params.userId },
      { ...updateOp, updatedAt: new Date() },
      { new: true }
    ).select('-password');

    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    res.json({ success: true, user });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// ==================== PRODUCTS ====================

// Create Product
app.post('/api/products', async (req, res) => {
  try {
    const { id, name, price, category, description, image } = req.body;

    const product = new Product({
      id,
      name,
      price,
      category,
      description,
      image,
      isCustom: true
    });

    await product.save();
    res.json({ success: true, product });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get All Products
app.get('/api/products', async (req, res) => {
  try {
    const { category, limit = 100, skip = 0 } = req.query;
    let query = {};

    if (category) query.category = category;

    const products = await Product.find(query)
      .limit(parseInt(limit))
      .skip(parseInt(skip));

    const total = await Product.countDocuments(query);

    res.json({
      success: true,
      products,
      total
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Update Product
app.put('/api/products/:productId', async (req, res) => {
  try {
    const { name, price, category, description, image } = req.body;

    const product = await Product.findByIdAndUpdate(
      req.params.productId,
      {
        name,
        price,
        category,
        description,
        image,
        updatedAt: new Date()
      },
      { new: true }
    );

    if (!product) {
      return res.status(404).json({ error: 'Product not found' });
    }

    res.json({ success: true, product });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Delete Product
app.delete('/api/products/:productId', async (req, res) => {
  try {
    const product = await Product.findByIdAndDelete(req.params.productId);
    if (!product) {
      return res.status(404).json({ error: 'Product not found' });
    }
    res.json({ success: true, message: 'Product deleted' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// ==================== COUPONS ====================

// Create Coupon
app.post('/api/coupons', async (req, res) => {
  try {
    const { code, discount, maxUses, expiresAt } = req.body;

    const coupon = new Coupon({
      code: code.toUpperCase(),
      discount,
      maxUses,
      expiresAt
    });

    await coupon.save();
    res.json({ success: true, coupon });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get All Coupons
app.get('/api/coupons', async (req, res) => {
  try {
    const coupons = await Coupon.find();
    res.json({ success: true, coupons });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Validate Coupon
app.post('/api/coupons/validate', async (req, res) => {
  try {
    const { code } = req.body;

    const coupon = await Coupon.findOne({
      code: code.toUpperCase(),
      isActive: true,
      expiresAt: { $gt: new Date() }
    });

    if (!coupon) {
      return res.status(404).json({ error: 'Invalid or expired coupon' });
    }

    if (coupon.maxUses && coupon.usedCount >= coupon.maxUses) {
      return res.status(400).json({ error: 'Coupon usage limit reached' });
    }

    res.json({ success: true, coupon });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Use Coupon
app.post('/api/coupons/:couponId/use', async (req, res) => {
  try {
    const coupon = await Coupon.findByIdAndUpdate(
      req.params.couponId,
      { $inc: { usedCount: 1 } },
      { new: true }
    );

    if (!coupon) {
      return res.status(404).json({ error: 'Coupon not found' });
    }

    res.json({ success: true, coupon });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// ==================== STATISTICS ====================

// Get Dashboard Stats
app.get('/api/stats', async (req, res) => {
  try {
    const totalOrders = await Order.countDocuments();
    const totalRevenue = await Order.aggregate([
      { $group: { _id: null, total: { $sum: '$total' } } }
    ]);
    const totalUsers = await User.countDocuments({ isAdmin: false });
    const deliveredOrders = await Order.countDocuments({ status: 'delivered' });

    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const todayOrders = await Order.countDocuments({ date: { $gte: today } });

    res.json({
      success: true,
      stats: {
        totalOrders,
        totalRevenue: totalRevenue[0]?.total || 0,
        totalUsers,
        deliveredOrders,
        todayOrders
      }
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// ==================== ERROR HANDLING ====================

// 404 Handler
app.use((req, res) => {
  res.status(404).json({ error: 'Route not found' });
});

// Error Handler
app.use((err, req, res, next) => {
  console.error('Error:', err);
  res.status(500).json({ error: 'Internal server error' });
});

// ==================== SERVER START ====================

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`
╔════════════════════════════════════════╗
║  🍽️  Jabal Eatery Backend Server      ║
║  ✓ Running on port ${PORT}              ║
║  ✓ MongoDB connected                   ║
║  ✓ Email service ready                 ║
╚════════════════════════════════════════╝
  `);
});

module.exports = app;
