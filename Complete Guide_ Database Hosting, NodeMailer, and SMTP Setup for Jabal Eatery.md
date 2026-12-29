# Complete Guide: Database Hosting, NodeMailer, and SMTP Setup for Jabal Eatery

## Table of Contents
1. [Database Hosting Options](#database-hosting-options)
2. [MongoDB Setup](#mongodb-setup)
3. [NodeMailer Installation and Setup](#nodemailer-installation-and-setup)
4. [SMTP Configuration](#smtp-configuration)
5. [Backend Server Setup](#backend-server-setup)
6. [Email Notification System](#email-notification-system)
7. [Database Management System](#database-management-system)

---

## Database Hosting Options

### Option 1: MongoDB Atlas (Cloud) - RECOMMENDED
**Best for:** Production applications, scalability, free tier available

#### Pros:
- Free tier: 512 MB storage
- Automatic backups
- Global availability
- Easy scaling
- Built-in security

#### Cons:
- Requires internet connection
- Limited free tier storage

#### Setup Steps:
1. Go to https://www.mongodb.com/cloud/atlas
2. Click "Sign Up"
3. Create account with email
4. Create a new project
5. Create a cluster (select Free tier)
6. Wait for cluster creation (5-10 minutes)
7. Click "Connect"
8. Choose "Drivers" > "Node.js"
9. Copy connection string: `mongodb+srv://username:password@cluster.mongodb.net/dbname`
10. Replace `<password>` with your password
11. Add your IP to whitelist (or allow all IPs: 0.0.0.0/0)

### Option 2: Local MongoDB
**Best for:** Development, testing

#### Installation:
```bash
# On Ubuntu/Debian
sudo apt-get update
sudo apt-get install -y mongodb-org

# Start MongoDB
sudo systemctl start mongod
sudo systemctl enable mongod

# Verify
mongosh
```

#### Connection String:
```
mongodb://localhost:27017/jabal_eatery
```

### Option 3: Firebase Realtime Database
**Best for:** Quick setup, no backend needed

#### Setup:
1. Go to https://firebase.google.com
2. Create new project
3. Go to Realtime Database
4. Create database in "test mode"
5. Get database URL from settings

---

## MongoDB Setup

### Step 1: Install MongoDB Locally (Development)

```bash
# Ubuntu/Debian
sudo apt-get install -y mongodb-org

# macOS
brew tap mongodb/brew
brew install mongodb-community

# Start service
sudo systemctl start mongod
```

### Step 2: Create Database and Collections

```bash
# Connect to MongoDB
mongosh

# Create database
use jabal_eatery

# Create collections
db.createCollection("users")
db.createCollection("orders")
db.createCollection("products")
db.createCollection("coupons")

# Create indexes
db.users.createIndex({ email: 1 }, { unique: true })
db.users.createIndex({ phone: 1 }, { unique: true })
db.orders.createIndex({ userId: 1 })
db.orders.createIndex({ date: -1 })
db.products.createIndex({ category: 1 })
```

### Step 3: Sample Data

```javascript
// Insert sample user
db.users.insertOne({
  _id: ObjectId(),
  name: "John Doe",
  email: "john@example.com",
  phone: "0501234567",
  password: "hashed_password",
  referralId: "JAB1234AB",
  balance: 0,
  createdAt: new Date()
})

// Insert sample product
db.products.insertOne({
  _id: ObjectId(),
  name: "Fried Crisp Chicken",
  price: 200,
  category: "chicken",
  description: "Golden crispy chicken with herbs",
  image: "url_to_image",
  createdAt: new Date()
})

// Insert sample order
db.orders.insertOne({
  _id: ObjectId(),
  orderId: "ORD-ABC123",
  userId: ObjectId("user_id"),
  items: [
    { name: "Fried Crisp Chicken", price: 200, quantity: 2 }
  ],
  total: 420,
  subtotal: 400,
  tax: 20,
  paymentMethod: "mobile",
  address: "Accra, Ghana",
  status: "ordered",
  date: new Date()
})
```

---

## NodeMailer Installation and Setup

### Step 1: Install NodeMailer

```bash
npm install nodemailer
npm install dotenv  # For environment variables
```

### Step 2: Create .env File

```env
# Email Configuration
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_USER=your_email@gmail.com
EMAIL_PASS=your_app_password
EMAIL_FROM=noreply@jabaleatery.com

# Database
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/jabal_eatery

# Server
PORT=5000
NODE_ENV=development
```

### Step 3: Create Email Service (emailService.js)

```javascript
const nodemailer = require('nodemailer');
require('dotenv').config();

// Create transporter
const transporter = nodemailer.createTransport({
  host: process.env.EMAIL_HOST,
  port: process.env.EMAIL_PORT,
  secure: false, // true for 465, false for 587
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS
  }
});

// Verify connection
transporter.verify((error, success) => {
  if (error) {
    console.error('Email service error:', error);
  } else {
    console.log('✓ Email service ready');
  }
});

// Send order notification email
async function sendOrderNotification(order, adminEmail) {
  const itemsList = order.items
    .map(i => `${i.name} x${i.quantity} = GH₵${(i.price * i.quantity).toFixed(2)}`)
    .join('<br>');

  const htmlContent = `
    <h2>🍽️ New Order Received</h2>
    <p><strong>Order ID:</strong> ${order.orderId}</p>
    <p><strong>Date:</strong> ${new Date(order.date).toLocaleString()}</p>
    
    <h3>👤 Customer Details</h3>
    <p>
      <strong>Name:</strong> ${order.customerName}<br>
      <strong>Email:</strong> ${order.customerEmail}<br>
      <strong>Phone:</strong> ${order.customerPhone}
    </p>
    
    <h3>🍽️ Order Items</h3>
    <p>${itemsList}</p>
    
    <h3>💰 Order Summary</h3>
    <p>
      <strong>Subtotal:</strong> GH₵${order.subtotal.toFixed(2)}<br>
      <strong>Tax (1%):</strong> GH₵${(order.subtotal * 0.01).toFixed(2)}<br>
      <strong>Delivery:</strong> GH₵${order.deliveryFee.toFixed(2)}<br>
      <strong>Total:</strong> GH₵${order.total.toFixed(2)}
    </p>
    
    <h3>📍 Delivery Address</h3>
    <p>${order.address || 'Pickup at store'}</p>
    
    <h3>💳 Payment Method</h3>
    <p>${order.paymentMethod.toUpperCase()}</p>
  `;

  try {
    const info = await transporter.sendMail({
      from: process.env.EMAIL_FROM,
      to: adminEmail,
      subject: `New Order - ${order.orderId}`,
      html: htmlContent
    });
    console.log('Order email sent:', info.messageId);
    return true;
  } catch (error) {
    console.error('Failed to send order email:', error);
    return false;
  }
}

// Send customer confirmation email
async function sendOrderConfirmation(order, customerEmail) {
  const itemsList = order.items
    .map(i => `${i.name} x${i.quantity} = GH₵${(i.price * i.quantity).toFixed(2)}`)
    .join('<br>');

  const htmlContent = `
    <h2>✅ Order Confirmed</h2>
    <p>Thank you for your order!</p>
    
    <p><strong>Order ID:</strong> ${order.orderId}</p>
    <p><strong>Total Amount:</strong> GH₵${order.total.toFixed(2)}</p>
    
    <h3>Order Items</h3>
    <p>${itemsList}</p>
    
    <p>Your order will be delivered to:</p>
    <p>${order.address || 'Pickup at store'}</p>
    
    <p>Thank you for choosing Jabal Eatery!</p>
  `;

  try {
    await transporter.sendMail({
      from: process.env.EMAIL_FROM,
      to: customerEmail,
      subject: `Order Confirmation - ${order.orderId}`,
      html: htmlContent
    });
    return true;
  } catch (error) {
    console.error('Failed to send confirmation email:', error);
    return false;
  }
}

// Send SMS via email gateway (Twilio alternative)
async function sendSMS(phoneNumber, message) {
  // This is a placeholder - use Twilio for actual SMS
  console.log(`SMS to ${phoneNumber}: ${message}`);
  return true;
}

module.exports = {
  sendOrderNotification,
  sendOrderConfirmation,
  sendSMS
};
```

### Step 4: Create Express Server (server.js)

```javascript
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
require('dotenv').config();
const { sendOrderNotification, sendOrderConfirmation } = require('./emailService');

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// Connect to MongoDB
mongoose.connect(process.env.MONGODB_URI, {
  useNewUrlParser: true,
  useUnifiedTopology: true
})
.then(() => console.log('✓ MongoDB connected'))
.catch(err => console.error('MongoDB error:', err));

// Define Schemas
const orderSchema = new mongoose.Schema({
  orderId: String,
  userId: String,
  customerName: String,
  customerEmail: String,
  customerPhone: String,
  items: Array,
  subtotal: Number,
  tax: Number,
  deliveryFee: Number,
  total: Number,
  address: String,
  paymentMethod: String,
  status: { type: String, default: 'ordered' },
  date: { type: Date, default: Date.now }
});

const Order = mongoose.model('Order', orderSchema);

// Routes
app.post('/api/orders', async (req, res) => {
  try {
    const order = new Order(req.body);
    await order.save();
    
    // Send emails
    const adminEmail = process.env.ADMIN_EMAIL || 'admin@jabaleatery.com';
    await sendOrderNotification(order, adminEmail);
    await sendOrderConfirmation(order, order.customerEmail);
    
    res.json({ success: true, orderId: order._id });
  } catch (error) {
    console.error('Order creation error:', error);
    res.status(500).json({ error: error.message });
  }
});

app.get('/api/orders/:id', async (req, res) => {
  try {
    const order = await Order.findById(req.params.id);
    res.json(order);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.get('/api/orders', async (req, res) => {
  try {
    const orders = await Order.find().sort({ date: -1 });
    res.json(orders);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`✓ Server running on port ${PORT}`);
});
```

---

## SMTP Configuration

### Gmail SMTP Setup

#### Step 1: Enable 2-Factor Authentication
1. Go to https://myaccount.google.com/security
2. Enable 2-Step Verification

#### Step 2: Generate App Password
1. Go to https://myaccount.google.com/apppasswords
2. Select "Mail" and "Windows Computer"
3. Copy the generated password (16 characters)
4. Use this in `EMAIL_PASS` in .env

#### Step 3: Update .env
```env
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_USER=your_email@gmail.com
EMAIL_PASS=xxxx xxxx xxxx xxxx  # 16-character app password
```

### Other SMTP Providers

#### SendGrid
```env
EMAIL_HOST=smtp.sendgrid.net
EMAIL_PORT=587
EMAIL_USER=apikey
EMAIL_PASS=SG.xxxxxxxxxxxxx
```

#### Mailgun
```env
EMAIL_HOST=smtp.mailgun.org
EMAIL_PORT=587
EMAIL_USER=postmaster@your-domain.com
EMAIL_PASS=your_mailgun_password
```

#### AWS SES
```env
EMAIL_HOST=email-smtp.region.amazonaws.com
EMAIL_PORT=587
EMAIL_USER=your_ses_username
EMAIL_PASS=your_ses_password
```

---

## Backend Server Setup

### Step 1: Initialize Node Project

```bash
mkdir jabal-backend
cd jabal-backend
npm init -y
npm install express mongoose cors dotenv nodemailer
npm install --save-dev nodemon
```

### Step 2: Create Directory Structure

```
jabal-backend/
├── server.js
├── .env
├── .gitignore
├── emailService.js
├── models/
│   ├── User.js
│   ├── Order.js
│   └── Product.js
├── routes/
│   ├── orders.js
│   ├── users.js
│   └── auth.js
└── package.json
```

### Step 3: Update package.json Scripts

```json
{
  "scripts": {
    "start": "node server.js",
    "dev": "nodemon server.js"
  }
}
```

### Step 4: Run Server

```bash
npm run dev
# Output: ✓ Server running on port 5000
```

---

## Email Notification System

### Frontend Integration (home.html)

```javascript
// When order is placed, send to backend
async function placeOrder(orderData) {
  try {
    const response = await fetch('http://localhost:5000/api/orders', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(orderData)
    });
    const result = await response.json();
    alert(`Order placed! ID: ${result.orderId}`);
    // Admin will receive email automatically
  } catch (error) {
    console.error('Order failed:', error);
  }
}
```

### Email Templates

#### Order Notification Template (Admin)

```html
<div style="font-family: Arial; max-width: 600px; margin: 0 auto;">
  <div style="background: #f59e0b; padding: 20px; text-align: center;">
    <h1 style="color: white; margin: 0;">🍽️ New Order</h1>
  </div>
  
  <div style="padding: 20px; background: #f9fafb;">
    <h2>Order #{{orderId}}</h2>
    <p><strong>Customer:</strong> {{customerName}}</p>
    <p><strong>Email:</strong> {{customerEmail}}</p>
    <p><strong>Phone:</strong> {{customerPhone}}</p>
    
    <h3>Items:</h3>
    <ul>
      {{#each items}}
      <li>{{this.name}} x {{this.quantity}} = GH₵{{multiply this.price this.quantity}}</li>
      {{/each}}
    </ul>
    
    <h3>Total: GH₵{{total}}</h3>
    <p><strong>Delivery:</strong> {{address}}</p>
  </div>
</div>
```

---

## Database Management System

### MongoDB Compass (GUI)

#### Installation:
1. Download from https://www.mongodb.com/products/compass
2. Install and launch
3. Connect to `mongodb://localhost:27017`
4. Browse collections visually

### Using mongosh (CLI)

```bash
# Connect
mongosh

# Show databases
show dbs

# Use database
use jabal_eatery

# Show collections
show collections

# View documents
db.orders.find().pretty()

# Count documents
db.orders.countDocuments()

# Find specific order
db.orders.findOne({ orderId: "ORD-ABC123" })

# Update order status
db.orders.updateOne(
  { orderId: "ORD-ABC123" },
  { $set: { status: "delivered" } }
)

# Delete old orders
db.orders.deleteMany({ date: { $lt: new Date("2024-01-01") } })

# Create backup
mongodump --uri="mongodb://localhost:27017/jabal_eatery" --out=./backup

# Restore backup
mongorestore --uri="mongodb://localhost:27017" ./backup
```

### Backup and Restore

```bash
# Backup to JSON
mongoexport --uri="mongodb://localhost:27017/jabal_eatery" \
  --collection=orders \
  --out=orders.json

# Restore from JSON
mongoimport --uri="mongodb://localhost:27017/jabal_eatery" \
  --collection=orders \
  --file=orders.json
```

---

## Testing Email Functionality

### Test Script (test-email.js)

```javascript
require('dotenv').config();
const { sendOrderNotification } = require('./emailService');

const testOrder = {
  orderId: 'ORD-TEST123',
  customerName: 'Test Customer',
  customerEmail: 'test@example.com',
  customerPhone: '0501234567',
  items: [
    { name: 'Fried Chicken', price: 200, quantity: 2 }
  ],
  subtotal: 400,
  tax: 4,
  deliveryFee: 50,
  total: 454,
  address: 'Test Address',
  paymentMethod: 'mobile',
  date: new Date()
};

sendOrderNotification(testOrder, 'admin@example.com')
  .then(() => console.log('✓ Test email sent'))
  .catch(err => console.error('✗ Test failed:', err));
```

Run test:
```bash
node test-email.js
```

---

## Troubleshooting

### Email Not Sending
1. Check `.env` file has correct credentials
2. Verify Gmail app password (not regular password)
3. Check if 2FA is enabled
4. Verify sender email matches AUTH user
5. Check spam folder

### MongoDB Connection Error
1. Ensure MongoDB is running: `sudo systemctl status mongod`
2. Check connection string format
3. Verify IP whitelist in MongoDB Atlas
4. Check firewall settings

### CORS Errors
Add to server.js:
```javascript
app.use(cors({
  origin: 'http://localhost:3000',
  credentials: true
}));
```

---

## Summary

You now have:
- ✅ Database hosting options (MongoDB Atlas or local)
- ✅ NodeMailer configured for email notifications
- ✅ SMTP setup for Gmail/other providers
- ✅ Backend server with Express
- ✅ Email templates for orders
- ✅ Database management tools

Next steps:
1. Set up MongoDB Atlas account
2. Install Node.js dependencies
3. Configure .env file
4. Run backend server
5. Test email functionality
6. Deploy to production (Heroku, Railway, etc.)
