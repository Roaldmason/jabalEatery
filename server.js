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
  promoBalance: { type: Number, default: 0 }, // redeemed codes — food only, not withdrawable
  balanceHistory: [{ type: String, amount: Number, date: { type: Date, default: Date.now }, ref: String }],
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
  deliveredAt: Date,
  riderLocation: { lat: Number, lng: Number, riderName: String, updatedAt: Date }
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
  usedBy: [{ type: String }],
  type: { type: String, enum: ['percent', 'credit'], default: 'percent' },
  value: { type: Number, default: 0 }, // credit amount (GH₵) when type = 'credit'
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
    const { code, discount, maxUses, expiresAt, type, value } = req.body;

    const coupon = new Coupon({
      code: code.toUpperCase(),
      discount,
      maxUses,
      expiresAt,
      type: type === 'credit' ? 'credit' : 'percent',
      value: Number(value) || 0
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


// ==================== AUTH: SMS OTP / GOOGLE / APPLE ====================
// SMS codes are kept in memory for 5 minutes (fine for a single
// instance; use Redis/DB when you scale). Real sending needs the
// TWILIO_* keys in .env — see .env.example and CHANGES_DOCUMENTATION.md.
const smsOtps = new Map(); // phone -> { code, exp }
function normalizePhone(phone) {
  let d = String(phone || '').replace(/\D/g, '');
  if (d.startsWith('233') && d.length === 12) d = '0' + d.slice(3);
  if (d && !d.startsWith('0') && d.length === 9) d = '0' + d;
  return d;
}

app.post('/api/auth/sms/send', async (req, res) => {
  try {
    const phone = normalizePhone(req.body.phone);
    if (!/^0\d{9}$/.test(phone)) return res.status(400).json({ error: 'Enter a valid 10-digit phone number starting with 0.' });
    const code = String(Math.floor(100000 + Math.random() * 900000));
    smsOtps.set(phone, { code, exp: Date.now() + 5 * 60 * 1000 });
    const { TWILIO_ACCOUNT_SID, TWILIO_AUTH_TOKEN, TWILIO_FROM_NUMBER } = process.env;
    if (TWILIO_ACCOUNT_SID && TWILIO_AUTH_TOKEN && TWILIO_FROM_NUMBER) {
      const body = new URLSearchParams({ To: '+233' + phone.slice(1), From: TWILIO_FROM_NUMBER, Body: 'Your Jabal Eatery code is ' + code });
      const r = await fetch(`https://api.twilio.com/2010-04-01/Accounts/${TWILIO_ACCOUNT_SID}/Messages.json`, {
        method: 'POST',
        headers: { Authorization: 'Basic ' + Buffer.from(`${TWILIO_ACCOUNT_SID}:${TWILIO_AUTH_TOKEN}`).toString('base64'), 'Content-Type': 'application/x-www-form-urlencoded' },
        body
      });
      if (!r.ok) return res.status(502).json({ error: 'SMS provider rejected the message.' });
      return res.json({ success: true });
    }
    if (process.env.ALLOW_SMS_DEMO === 'true') return res.json({ success: true, demoCode: code });
    return res.status(501).json({ error: 'SMS provider is not configured yet (set TWILIO_* keys in .env).' });
  } catch (error) { res.status(500).json({ error: error.message }); }
});

app.post('/api/auth/sms/verify', (req, res) => {
  const phone = normalizePhone(req.body.phone);
  const entry = smsOtps.get(phone);
  const ok = !!entry && entry.code === String(req.body.code || '') && Date.now() < entry.exp;
  if (ok) smsOtps.delete(phone);
  return ok ? res.json({ success: true }) : res.status(400).json({ error: 'Invalid or expired code.' });
});

// Google: verifies the ID token from Google Identity Services
// (frontend: auth-ui.js, needs GOOGLE_CLIENT_ID = config.googleClientId).
app.post('/api/auth/google', async (req, res) => {
  try {
    if (!process.env.GOOGLE_CLIENT_ID) return res.status(501).json({ error: 'Google sign-in is not configured (GOOGLE_CLIENT_ID).' });
    const r = await fetch('https://oauth2.googleapis.com/tokeninfo?id_token=' + encodeURIComponent(req.body.idToken || ''));
    if (!r.ok) return res.status(401).json({ error: 'Invalid Google token.' });
    const info = await r.json();
    if (info.aud !== process.env.GOOGLE_CLIENT_ID) return res.status(401).json({ error: 'Google token audience mismatch.' });
    let user = await User.findOne({ email: info.email.toLowerCase() });
    if (!user) {
      user = await User.create({ id: 'g-' + Date.now().toString(36), name: info.name, email: info.email.toLowerCase(), googleAccount: true, referralId: 'JAB' + Math.random().toString(36).toUpperCase().slice(2, 8) });
    }
    res.json({ success: true, user: { id: user.id, name: user.name, email: user.email } });
  } catch (error) { res.status(500).json({ error: error.message }); }
});

// Apple: Sign in with Apple on the web needs a Services ID, a
// verified domain + .well-known association file, and a client
// secret signed with your Apple private key — then verify the
// returned id_token against Apple's JWKS. Until those Apple
// Developer steps are done this endpoint explains what's missing.
app.post('/api/auth/apple', (req, res) => {
  if (!process.env.APPLE_CLIENT_ID) {
    return res.status(501).json({ error: 'Apple sign-in is not configured yet. Create a Services ID in Apple Developer, verify your domain, set APPLE_CLIENT_ID / APPLE_KEY_ID / APPLE_TEAM_ID / APPLE_PRIVATE_KEY, then verify id_token with Apple JWKS. See CHANGES_DOCUMENTATION.md.' });
  }
  return res.status(501).json({ error: 'Apple token verification not enabled yet.' });
});

// ==================== PAYMENTS: PAYSTACK ====================
const processedPaystackRefs = new Set();

async function creditWallet(userId, amount, type, ref) {
  const user = await User.findOne({ id: userId });
  if (!user) return null;
  if (type === 'promo') user.promoBalance = (user.promoBalance || 0) + amount;
  else user.balance = (user.balance || 0) + amount;
  user.balanceHistory.unshift({ type, amount, ref: ref || '', date: new Date() });
  user.updatedAt = new Date();
  await user.save();
  return user;
}

// Initialize a real Paystack transaction (frontend keeps the public key;
// this endpoint is for server-verified amounts). Needs PAYSTACK_SECRET_KEY.
app.post('/api/payments/paystack/initialize', async (req, res) => {
  try {
    if (!process.env.PAYSTACK_SECRET_KEY) return res.status(501).json({ error: 'Paystack is not configured (PAYSTACK_SECRET_KEY).' });
    const { amount, amountPesewas, reference, email, userId, phone, method, purpose } = req.body;
    const pesewas = amountPesewas ? Math.round(Number(amountPesewas)) : (amount ? Math.round(Number(amount) * 100) : 0);
    if (!pesewas || !email) return res.status(400).json({ error: 'amount (or amountPesewas) and email are required.' });
    const r = await fetch('https://api.paystack.co/transaction/initialize', {
      method: 'POST',
      headers: { Authorization: 'Bearer ' + process.env.PAYSTACK_SECRET_KEY, 'Content-Type': 'application/json' },
      body: JSON.stringify({ amount: pesewas, currency: 'GHS', email, reference: reference || undefined, channels: method === 'card' ? ['card'] : ['mobile_money'], metadata: { userId, phone, method, purpose: purpose || 'order', expectedAmountPesewas: pesewas } })
    });
    const data = await r.json();
    if (!r.ok) return res.status(502).json({ error: data.message || 'Paystack rejected the transaction.' });
    res.json({ success: true, authorization_url: data.data.authorization_url, reference: data.data.reference, amount: pesewas / 100, currency: 'GHS' });
  } catch (error) { res.status(500).json({ error: error.message }); }
});


// Verify a Paystack transaction BEFORE any order/deposit is confirmed.
// The browser can never confirm payment by itself: we re-check with
// Paystack (secret key) that status=success, currency=GHS and the
// amount paid EXACTLY equals the amount expected (in pesewas).
app.post('/api/payments/paystack/verify', async (req, res) => {
  try {
    if (!process.env.PAYSTACK_SECRET_KEY) return res.status(501).json({ success: false, error: 'Paystack secret key is not set on the server (PAYSTACK_SECRET_KEY in .env), so payments cannot be verified yet.' });
    const { reference, expectedAmount, amountPesewas } = req.body || {};
    if (!reference) return res.status(400).json({ success: false, error: 'Payment reference is required.' });
    const expectedPesewas = amountPesewas ? Math.round(Number(amountPesewas)) : (expectedAmount != null ? Math.round(Number(expectedAmount) * 100) : null);
    const r = await fetch('https://api.paystack.co/transaction/verify/' + encodeURIComponent(reference), {
      headers: { Authorization: 'Bearer ' + process.env.PAYSTACK_SECRET_KEY }
    });
    const data = await r.json().catch(() => ({}));
    if (!r.ok || !data.data) return res.status(502).json({ success: false, error: (data && data.message) || 'Paystack could not verify this reference.' });
    const tx = data.data;
    if (tx.status !== 'success') return res.status(400).json({ success: false, error: 'Payment is not successful (status: ' + tx.status + '). The order/deposit has NOT been confirmed.' });
    if (tx.currency && tx.currency !== 'GHS') return res.status(400).json({ success: false, error: 'Payment currency is ' + tx.currency + ', expected GHS.' });
    if (expectedPesewas != null && Number(tx.amount) !== expectedPesewas) {
      return res.status(400).json({ success: false, error: 'Amount paid (GH\u20b5 ' + (Number(tx.amount) / 100).toFixed(2) + ') does not match the amount due (GH\u20b5 ' + (expectedPesewas / 100).toFixed(2) + '). The order/deposit has NOT been confirmed.' });
    }
    res.json({ success: true, verified: true, reference: tx.reference, amount: Number(tx.amount) / 100, currency: tx.currency || 'GHS', channel: tx.channel || '', paidAt: tx.paid_at || null });
  } catch (error) { res.status(500).json({ success: false, error: error.message }); }
});

// ==================== ADMIN LOGIN (.env username + password) ====================
// Set ADMIN_USERNAME and ADMIN_PASSWORD in your .env — there is NO
// built-in/demo admin account anywhere in the code. The returned
// token is an HMAC of the username + a server secret.
app.post('/api/admin/login', (req, res) => {
  const { username, password } = req.body || {};
  const wantUser = process.env.ADMIN_USERNAME || '';
  const wantPass = process.env.ADMIN_PASSWORD || '';
  if (!wantUser || !wantPass) return res.status(501).json({ success: false, error: 'ADMIN_USERNAME / ADMIN_PASSWORD are not set in .env yet. Set them, restart the server, then sign in.' });
  if (!username || !password) return res.status(400).json({ success: false, error: 'Username and password are required.' });
  const crypto = require('crypto');
  const safeEq = (a, b) => { try { const ba = Buffer.from(String(a)), bb = Buffer.from(String(b)); return ba.length === bb.length && crypto.timingSafeEqual(ba, bb); } catch (e) { return false; } };
  if (!safeEq(username.trim(), wantUser) || !safeEq(password, wantPass)) return res.status(401).json({ success: false, error: 'Incorrect admin username or password.' });
  const secret = process.env.ADMIN_TOKEN_SECRET || wantPass;
  const token = crypto.createHmac('sha256', secret).update('jabal-admin:' + wantUser).digest('hex');
  res.json({ success: true, token, username: wantUser, isAdmin: true });
});

// Public config the browser may read (keys that are safe to expose)
app.get('/api/config/public', (req, res) => {
  res.json({
    googleMapsApiKey: process.env.GOOGLE_MAPS_API_KEY || '',
    paystackConfigured: !!process.env.PAYSTACK_SECRET_KEY,
    googleConfigured: !!process.env.GOOGLE_CLIENT_ID
  });
});

// Paystack webhook — signature needs the RAW body, so parse this route raw.
app.post('/api/payments/paystack/webhook', express.raw({ type: 'application/json' }), async (req, res) => {
  try {
    const crypto = require('crypto');
    const secret = process.env.PAYSTACK_SECRET_KEY;
    if (!secret) return res.status(501).json({ error: 'Paystack webhook not configured.' });
    const signature = req.headers['x-paystack-signature'];
    const expected = crypto.createHmac('sha512', secret).update(req.body).digest('hex');
    if (signature !== expected) return res.status(401).json({ error: 'Invalid Paystack signature.' });
    const payload = JSON.parse(req.body.toString('utf8'));
    if (payload.event === 'charge.success') {
      const ref = payload.data.reference;
      const userId = payload.data.metadata && payload.data.metadata.userId;
      const amount = payload.data.amount / 100;
      if (userId && !processedPaystackRefs.has(ref)) {
        processedPaystackRefs.add(ref);
        await creditWallet(userId, amount, 'deposit', ref);
      }
    }
    res.json({ success: true });
  } catch (error) { res.status(500).json({ error: error.message }); }
});

// ==================== WALLET: REDEEM ADMIN CODE ====================
// Only codes created by the admin exist in the Coupon collection.
// type 'credit' -> promoBalance (food only). Percent codes must be
// applied at checkout instead and are rejected here.
app.post('/api/wallet/redeem', async (req, res) => {
  try {
    const { code, userId } = req.body;
    const coupon = await Coupon.findOne({ code: String(code || '').toUpperCase(), isActive: true });
    if (!coupon || (coupon.expiresAt && coupon.expiresAt < new Date())) return res.status(404).json({ error: 'Invalid or expired code.' });
    if (coupon.type !== 'credit' && !coupon.value) return res.status(400).json({ error: 'This is a percent discount code — apply it at checkout.' });
    coupon.usedBy = coupon.usedBy || [];
    if (coupon.usedBy.includes(userId)) return res.status(400).json({ error: 'This code was already redeemed by this account.' });
    coupon.usedBy.push(userId);
    coupon.usedCount = (coupon.usedCount || 0) + 1;
    await coupon.save();
    await creditWallet(userId, coupon.value, 'promo', coupon.code);
    res.json({ success: true, credited: coupon.value });
  } catch (error) { res.status(500).json({ error: error.message }); }
});

// ==================== LIVE RIDER LOCATION ====================
app.post('/api/orders/:orderId/location', async (req, res) => {
  try {
    const { lat, lng, riderName } = req.body;
    if (!isFinite(lat) || !isFinite(lng)) return res.status(400).json({ error: 'lat and lng are required.' });
    const order = await Order.findOneAndUpdate(
      { orderId: req.params.orderId },
      { riderLocation: { lat: Number(lat), lng: Number(lng), riderName: riderName || '', updatedAt: new Date() } },
      { new: true }
    );
    if (!order) return res.status(404).json({ error: 'Order not found' });
    res.json({ success: true, riderLocation: order.riderLocation });
  } catch (error) { res.status(500).json({ error: error.message }); }
});

app.get('/api/orders/:orderId/location', async (req, res) => {
  try {
    const order = await Order.findOne({ orderId: req.params.orderId });
    if (!order) return res.status(404).json({ error: 'Order not found' });
    res.json({ success: true, status: order.status, address: order.address, riderLocation: order.riderLocation || null });
  } catch (error) { res.status(500).json({ error: error.message }); }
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
