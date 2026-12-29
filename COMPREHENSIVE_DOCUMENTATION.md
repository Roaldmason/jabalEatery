# Comprehensive Documentation for Jabal Eatery Web Application

**Author:** Manus AI
**Date:** March 4, 2026

## Table of Contents
1. [Introduction](#introduction)
2. [Summary of Changes and Fixes](#summary-of-changes-and-fixes)
3. [Quick Start Guide](#quick-start-guide)
4. [Database Hosting and Management](#database-hosting-and-management)
5. [Email Notification System (EmailJS & NodeMailer)](#email-notification-system-emailjs--nodemailer)
6. [Backend API Endpoints](#backend-api-endpoints)
7. [Troubleshooting](#troubleshooting)
8. [Best Practices and Next Steps](#best-practices-and-next-steps)
9. [References](#references)

---

## 1. Introduction

This document provides a comprehensive overview of the fixes, enhancements, and new features implemented in the Jabal Eatery web application. It also includes detailed guides for setting up the backend, database, and email notification systems, along with troubleshooting tips and best practices for deployment and maintenance.

The primary goal of these updates is to improve the application's functionality, user experience, and administrative capabilities, making it more robust and production-ready.

---

## 2. Summary of Changes and Fixes

This section highlights the key modifications and improvements made to the Jabal Eatery application.

### 2.1. Reviews Removal

All review-related functionalities have been completely removed from the application, particularly from the administrative dashboard. This includes the removal of review counting functions, review statistics, and the entire reviews section, leading to a cleaner and more focused administrative interface.

### 2.2. Prices and Totals Correction

**Issue:** The original application exhibited inconsistencies in pricing across different pages and inaccuracies in total calculations.

**Solution:** A unified pricing system has been implemented to ensure consistency. Original product prices are now maintained within a `BUILTIN` array, while any price overrides are stored separately in `localStorage`. The total calculation logic has been revised to accurately compute the subtotal, a 1% tax, a fixed delivery fee of 50 GH₵, and apply discounts from valid coupons. The formula for the total is now: **Total = Subtotal + Tax + Delivery Fee - Discount**.

### 2.3. Unified Checkout Flow

**Issue:** The application previously featured disparate checkout processes on the home and menu pages, leading to an inconsistent user experience and redundant code.

**Solution:** The checkout flow has been unified into a single, consistent modal accessible from all relevant pages. This ensures a uniform user interface, streamlined form handling, and consistent validation across the application, enhancing both user experience and code maintainability.

### 2.4. Unlimited Admin Items

**Issue:** The administrative panel was previously limited to managing a small, fixed number of menu items, hindering the ability to expand the product catalog.

**Solution:** The restriction on the number of menu items that an administrator can add has been removed. The system now supports an unlimited number of custom menu items, with the UI adapting dynamically to display all products. This allows for greater flexibility and scalability in managing the eatery's offerings.

### 2.5. Email Notifications Implementation

**Issue:** The application lacked a robust email notification system for critical events such as new orders.

**Solution:** A comprehensive email notification system has been integrated, leveraging both EmailJS for frontend testing and NodeMailer with SMTP for a production-grade backend solution. This system provides:

- **Admin Order Notifications:** Detailed email alerts sent to the administrator immediately upon order placement, including all order specifics in a structured HTML format.
- **Customer Order Confirmations:** Automated email confirmations sent to customers after a successful order, summarizing their purchase and providing tracking information.
- **SMS Support:** A placeholder for Twilio integration has been included, allowing for future expansion into SMS notifications.

### 2.6. OTP Login Fixes

**Issue:** The One-Time Password (OTP) login mechanism had issues with generation, error handling, and the overall completion flow.

**Solution:** The OTP login functionality has been significantly improved. This includes reliable 6-digit OTP generation, clear and informative error messages (e.g., 
"No account found with that email or phone", "Invalid or expired OTP"), and a robust validation and completion flow. Users are now guided through a clear process of OTP generation, entry, and verification, ensuring a smooth and secure login experience.

### 2.7. Additional Improvements

- **Enhanced Form Validation:** All forms now include comprehensive validation for required fields, email formats, phone numbers, password strength (minimum 8 characters), and password confirmation matching.
- **Improved Error Handling:** The application incorporates `try-catch` blocks and user-friendly error messages throughout, along with console logging for debugging and graceful fallbacks to prevent unexpected crashes.
- **Enhanced UI/UX:** User interface and experience have been refined with loading states, clear success and error messages, confirmation dialogs, and toast notifications for better feedback.
- **Security Enhancements:** Preparations for password hashing (for backend integration), email verification, OTP expiration (5 minutes), CORS configuration, and input sanitization have been implemented to bolster the application's security posture.

---

## 3. Quick Start Guide

This section provides a rapid deployment guide to get the Jabal Eatery application up and running quickly.

### 3.1. Prerequisites

Before proceeding, ensure the following are installed and configured on your system:

- **Node.js:** Version 14 or higher.
- **MongoDB:** A running instance of MongoDB, either locally or a cloud-hosted solution like MongoDB Atlas.
- **Gmail Account:** A Gmail account with 2-Factor Authentication (2FA) enabled for SMTP email sending.

### 3.2. Frontend Setup (2 minutes)

To update the frontend with the fixed files, follow these steps:

1. **Backup Original Files:** It is highly recommended to create backups of your original `admin-dashboard.html` and `app-main.js` files before replacing them.
   ```bash
   cp admin-dashboard.html admin-dashboard.backup.html
   cp app-main.js app-main.backup.js
   ```

2. **Copy Fixed Versions:** Replace the original files with the provided fixed versions.
   ```bash
   cp admin-dashboard-FIXED.html admin-dashboard.html
   cp app-main-FIXED.js app-main.js
   ```

3. **Test in Browser:** Open `home.html` in your web browser to verify the frontend changes.
   ```bash
   open home.html
   # or
   firefox home.html
   ```

### 3.3. Backend Setup (3 minutes)

To set up the Node.js backend, follow these instructions:

1. **Install Dependencies:** Navigate to the backend directory and install all required Node.js packages.
   ```bash
   cd /home/ubuntu/food_web_fixed
   npm install
   ```

2. **Configure Environment Variables:** Copy the example environment file and update it with your specific credentials.
   ```bash
   cp .env.example .env
   nano .env
   ```

   **Required `.env` Values:**
   ```env
   # Gmail Setup
   EMAIL_HOST=smtp.gmail.com
   EMAIL_PORT=587
   EMAIL_USER=your_email@gmail.com
   EMAIL_PASS=your_16_char_app_password
   ADMIN_EMAIL=admin@jabaleatery.com

   # MongoDB
   MONGODB_URI=mongodb://localhost:27017/jabal_eatery
   # OR for MongoDB Atlas:
   # MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/jabal_eatery
   ```

3. **Start Server:** Launch the backend server in development mode.
   ```bash
   npm run dev
   # Expected Output: ✓ Server running on port 5000
   ```

### 3.4. Test Everything

After setting up both frontend and backend, perform the following tests:

- **Checkout Flow:**
  1. Open `home.html` in your browser.
  2. Add an item to the cart.
  3. Click the "Checkout" button.
  4. Fill out the checkout form and submit the order.
  5. Verify that the admin email (configured in `.env`) receives an order notification.

- **OTP Login:**
  1. Click "Sign In" on the application.
  2. Enter your email or phone number.
  3. Click "Send OTP".
  4. An alert will display the OTP code (in a production environment, this would be sent via email/SMS).
  5. Enter the 6-digit code into the OTP fields.
  6. Confirm successful login and redirection to the home page.

- **Admin Panel:**
  1. Navigate to `admin.html`.
  2. Log in with the provided credentials: **Email:** `admin@gmail.com`, **Password:** `#Dollart1`.
  3. Verify that the Dashboard, Menu Items, and Orders tabs function correctly.
  4. Test adding an unlimited number of new items to the menu.

---

## 4. Database Hosting and Management

This section provides detailed guidance on hosting your MongoDB database and managing its data.

### 4.1. Database Hosting Options

#### 4.1.1. MongoDB Atlas (Cloud) - **RECOMMENDED for Production**

MongoDB Atlas is a fully managed cloud database service that offers scalability, reliability, and ease of use. It is ideal for production applications.

**Pros:**
- **Free Tier:** Offers a generous free tier with 512 MB of storage, suitable for small projects and development.
- **Automatic Backups:** Ensures data safety with automated backup solutions.
- **Global Availability:** Deploy your database across multiple cloud providers and regions for low-latency access.
- **Easy Scaling:** Effortlessly scale your database resources as your application grows.
- **Built-in Security:** Includes robust security features like network access control, encryption, and authentication.

**Cons:**
- **Internet Connection Required:** Requires a stable internet connection for access.
- **Limited Free Tier Storage:** The free tier has storage limitations, which might require an upgrade for larger applications.

**Setup Steps:**
1. **Sign Up:** Visit [MongoDB Atlas](https://www.mongodb.com/cloud/atlas) and click "Sign Up" to create an account.
2. **Create Project:** Once logged in, create a new project.
3. **Build a Database:** Choose the "Shared" cluster option (which includes the free tier).
4. **Configure Cluster:** Select your preferred cloud provider and region. Ensure you select the free tier option if available.
5. **Wait for Deployment:** The cluster creation process typically takes 5-10 minutes.
6. **Connect:** After the cluster is deployed, click the "Connect" button.
7. **Choose Connection Method:** Select "Connect your application" and then choose "Node.js" as your driver.
8. **Copy Connection String:** Copy the provided connection string, which will look similar to `mongodb+srv://username:password@cluster.mongodb.net/dbname`.
9. **Update Credentials:** Replace `<username>`, `<password>`, and `<dbname>` with your actual database user credentials and desired database name.
10. **IP Whitelist:** Add your current IP address to the IP Access List, or for development purposes, you can temporarily allow access from anywhere (`0.0.0.0/0`).

#### 4.1.2. Local MongoDB - **RECOMMENDED for Development**

Running MongoDB locally is suitable for development and testing environments.

**Installation (Ubuntu/Debian):**
```bash
sudo apt-get update
sudo apt-get install -y mongodb-org
```

**Installation (macOS using Homebrew):**
```bash
brew tap mongodb/brew
brew install mongodb-community
```

**Start MongoDB Service:**
```bash
sudo systemctl start mongod
sudo systemctl enable mongod # To start MongoDB on boot
```

**Verify Installation:**
```bash
mongosh
```

**Connection String:**
For a local MongoDB instance, the connection string is typically:
```
mongodb://localhost:27017/jabal_eatery
```

#### 4.1.3. Firebase Realtime Database

Firebase Realtime Database offers a NoSQL cloud database with real-time data synchronization. It's a good option for quick setups and applications that benefit from real-time features without a complex backend.

**Setup Steps:**
1. **Go to Firebase:** Visit [Firebase](https://firebase.google.com).
2. **Create Project:** Create a new Firebase project.
3. **Navigate to Realtime Database:** From the Firebase console, go to the "Realtime Database" section.
4. **Create Database:** Start in "test mode" for initial development.
5. **Get Database URL:** The database URL can be found in your project settings.

### 4.2. MongoDB Setup

This section details how to set up your MongoDB database and collections.

#### 4.2.1. Create Database and Collections

Connect to your MongoDB instance using `mongosh` and execute the following commands to create the database and necessary collections:

```bash
# Connect to MongoDB
mongosh

# Create database (if it doesn't exist, it will be created on first data insertion)
use jabal_eatery

# Create collections explicitly
db.createCollection("users")
db.createCollection("orders")
db.createCollection("products")
db.createCollection("coupons")

# Create indexes for performance and uniqueness
db.users.createIndex({ email: 1 }, { unique: true, sparse: true })
db.users.createIndex({ phone: 1 }, { unique: true, sparse: true })
db.orders.createIndex({ userId: 1 })
db.orders.createIndex({ date: -1 })
db.products.createIndex({ category: 1 })
```

#### 4.2.2. Sample Data (Optional)

You can insert sample data into your collections for testing purposes:

```javascript
// Insert sample user
db.users.insertOne({
  _id: ObjectId(),
  name: "John Doe",
  email: "john@example.com",
  phone: "0501234567",
  password: "hashed_password_example", // In a real app, this would be hashed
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
  description: "Golden crispy chicken with herbs.",
  image: "https://example.com/img/fried-chicken.jpg",
  createdAt: new Date()
})

// Insert sample order
db.orders.insertOne({
  _id: ObjectId(),
  orderId: "ORD-ABC123",
  userId: ObjectId("user_id_here"), // Replace with an actual user _id
  items: [
    { name: "Fried Crisp Chicken", price: 200, quantity: 2 }
  ],
  total: 420,
  subtotal: 400,
  tax: 20,
  deliveryFee: 0,
  paymentMethod: "mobile",
  address: "Accra, Ghana",
  status: "ordered",
  date: new Date()
})
```

### 4.3. Database Management System

To manage your MongoDB database, you can use either a graphical user interface (GUI) tool or the command-line interface (CLI).

#### 4.3.1. MongoDB Compass (GUI)

MongoDB Compass is a powerful GUI tool for interacting with your MongoDB database.

**Installation:**
1. **Download:** Download MongoDB Compass from the official [MongoDB website](https://www.mongodb.com/products/compass).
2. **Install and Launch:** Follow the installation instructions for your operating system and launch the application.
3. **Connect:** Connect to your MongoDB instance using the connection string (e.g., `mongodb://localhost:27017` for a local instance).
4. **Browse:** Visually explore your databases, collections, and documents, and perform CRUD operations with ease.

#### 4.3.2. Using `mongosh` (CLI)

`mongosh` is the MongoDB Shell, a command-line interface for interacting with MongoDB.

```bash
# Connect to MongoDB
mongosh

# Show all databases
show dbs

# Switch to your database
use jabal_eatery

# Show all collections in the current database
show collections

# View documents in a collection (e.g., orders)
db.orders.find().pretty()

# Count documents in a collection
db.orders.countDocuments()

# Find a specific order by orderId
db.orders.findOne({ orderId: "ORD-ABC123" })

# Update an order's status
db.orders.updateOne(
  { orderId: "ORD-ABC123" },
  { $set: { status: "delivered" } }
)

# Delete old orders (e.g., before a specific date)
db.orders.deleteMany({ date: { $lt: new Date("2024-01-01") } })

# Create a backup of your database
mongodump --uri="mongodb://localhost:27017/jabal_eatery" --out=./backup

# Restore a backup to your database
mongorestore --uri="mongodb://localhost:27017" ./backup
```

#### 4.3.3. Backup and Restore with `mongoexport`/`mongoimport`

For more granular control over data export and import, you can use `mongoexport` and `mongoimport` to work with JSON files.

```bash
# Backup a collection to a JSON file
mongoexport --uri="mongodb://localhost:27017/jabal_eatery" \
  --collection=orders \
  --out=orders.json

# Restore a collection from a JSON file
mongoimport --uri="mongodb://localhost:27017/jabal_eatery" \
  --collection=orders \
  --file=orders.json
```

---

## 5. Email Notification System (EmailJS & NodeMailer)

This section details the implementation of email notifications using both frontend (EmailJS) and backend (NodeMailer/SMTP) solutions.

### 5.1. EmailJS Setup (Frontend)

EmailJS enables sending emails directly from client-side JavaScript without requiring a dedicated backend server. It's suitable for simple notifications or development testing.

#### 5.1.1. EmailJS Account and Service Setup

1. **Create Account:** Visit [EmailJS](https://www.emailjs.com) and sign up for a new account.
2. **Create Email Service:** In your EmailJS dashboard, navigate to "Email Services" and add a new service. You can choose "Gmail" or configure a custom SMTP server. If using Gmail, ensure 2FA is enabled and generate an App Password for authentication.
3. **Copy Service ID:** Note down the generated Service ID (e.g., `service_rgour2a`).

#### 5.1.2. Email Template Creation

1. **Create Template:** Go to "Email Templates" in the EmailJS dashboard and create a new template. Name it "Order Notification" or similar.
2. **Define Template Content:** Use variables (e.g., `{{orderId}}`, `{{customerName}}`) to dynamically populate email content. An example template is provided below:

   ```html
   <h2>New Order Received</h2>
   <p><strong>Order ID:</strong> {{orderId}}</p>
   <p><strong>Customer:</strong> {{customerName}}</p>
   <p><strong>Email:</strong> {{customerEmail}}</p>
   <p><strong>Phone:</strong> {{customerPhone}}</p>

   <h3>Items:</h3>
   <p>{{items}}</p>

   <h3>Total: GH₵{{total}}</h3>
   <p><strong>Address:</strong> {{address}}</p>
   ```

3. **Copy Template ID:** Save the template and copy its Template ID (e.g., `template_mcvnz2d`).

#### 5.1.3. Integrate EmailJS into Frontend

1. **Include EmailJS Library:** Add the EmailJS SDK to your HTML file:
   ```html
   <script src="https://cdn.jsdelivr.net/npm/@emailjs/browser@4/dist/email.min.js"></script>
   ```

2. **Initialize EmailJS:** Initialize the SDK with your Public Key (found in your EmailJS "Account" settings).
   ```javascript
   emailjs.init({ publicKey: "YOUR_PUBLIC_KEY_HERE" });
   ```

3. **Send Email Function:** Implement a function to send emails using `emailjs.send()`:
   ```javascript
   function sendOrderEmail(order) {
     emailjs.send("YOUR_SERVICE_ID", "YOUR_TEMPLATE_ID", {
       to_email: "admin@example.com", // Admin's email
       to_name: "Admin",
       orderId: order.orderId,
       customerName: order.customerName,
       customerEmail: order.customerEmail,
       customerPhone: order.customerPhone,
       items: order.items.map(i => `${i.name} x${i.quantity}`).join(", "),
       total: order.total,
       address: order.address
     }).then(() => {
       console.log("Email sent successfully via EmailJS");
     }).catch((error) => {
       console.error("EmailJS failed to send email:", error);
     });
   }
   ```

#### 5.1.4. EmailJS Limitations

While convenient, EmailJS has certain limitations:

- **Free Tier Limits:** The free tier typically restricts usage to 200 emails per month.
- **No Backend Processing:** It cannot perform complex server-side logic or integrate with databases.
- **Exposed Credentials:** Your Public Key is exposed in the frontend, which is generally less secure for sensitive operations.
- **Best for:** Rapid prototyping, simple contact forms, or non-critical notifications.

### 5.2. SMTP/NodeMailer Setup (Backend) - **RECOMMENDED for Production**

NodeMailer is a powerful Node.js library for sending emails via SMTP, offering greater control, security, and scalability. It is the recommended solution for production environments.

#### 5.2.1. Advantages Over EmailJS

- **Unlimited Emails:** Not subject to free tier limits of third-party services.
- **Enhanced Security:** SMTP credentials are kept on the backend, preventing exposure to client-side code.
- **Robust Error Handling:** Provides more detailed error reporting and control over email delivery.
- **Advanced Features:** Supports email queuing, attachments, embedded images, and custom headers.
- **Production-Ready:** Designed for high-volume and critical email operations.

#### 5.2.2. NodeMailer Installation

Install NodeMailer and `dotenv` (for managing environment variables) in your backend project:

```bash
npm install nodemailer dotenv
```

#### 5.2.3. SMTP Configuration

NodeMailer requires SMTP server details for sending emails. Gmail is a popular choice due to its reliability.

##### Gmail SMTP Setup (Recommended)

1. **Enable 2-Factor Authentication (2FA):**
   - Go to your Google Account Security page: [myaccount.google.com/security](https://myaccount.google.com/security)
   - Enable "2-Step Verification" if it's not already active.

2. **Generate App Password:**
   - After enabling 2FA, go to [myaccount.google.com/apppasswords](https://myaccount.google.com/apppasswords).
   - Select "Mail" for the app and "Windows Computer" for the device (or any other relevant options).
   - A 16-character app password will be generated. **Copy this password immediately**, as it will not be shown again.

3. **Update `.env` File:** Add the following variables to your `.env` file, replacing placeholders with your actual credentials:
   ```env
   EMAIL_HOST=smtp.gmail.com
   EMAIL_PORT=587
   EMAIL_USER=your_email@gmail.com
   EMAIL_PASS=xxxx xxxx xxxx xxxx  # Your 16-character app password
   EMAIL_FROM=noreply@jabaleatery.com
   ADMIN_EMAIL=admin@jabaleatery.com
   ```

##### Other SMTP Providers

If you prefer other email services, configure your `.env` file accordingly:

- **SendGrid:**
  ```env
  EMAIL_HOST=smtp.sendgrid.net
  EMAIL_PORT=587
  EMAIL_USER=apikey
  EMAIL_PASS=SG.xxxxxxxxxxxxx # Your SendGrid API Key
  ```

- **Mailgun:**
  ```env
  EMAIL_HOST=smtp.mailgun.org
  EMAIL_PORT=587
  EMAIL_USER=postmaster@your-domain.com
  EMAIL_PASS=your_mailgun_password
  ```

- **AWS SES:**
  ```env
  EMAIL_HOST=email-smtp.region.amazonaws.com
  EMAIL_PORT=587
  EMAIL_USER=your_ses_username
  EMAIL_PASS=your_ses_password
  ```

#### 5.2.4. Create Email Service (`emailService.js`)

Create a dedicated file, `emailService.js`, to encapsulate your email sending logic:

```javascript
const nodemailer = require(\'nodemailer\');
require(\'dotenv\').config();

// Create a Nodemailer transporter using your SMTP details
const transporter = nodemailer.createTransport({
  host: process.env.EMAIL_HOST,
  port: process.env.EMAIL_PORT,
  secure: false, // Use true for port 465 (SSL/TLS), false for 587 (STARTTLS)
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS
  },
  tls: {
    rejectUnauthorized: false // Required for some self-signed certs, use with caution in production
  }
});

// Verify the transporter connection
transporter.verify((error, success) => {
  if (error) {
    console.error(\'✗ Email service error:\', error.message);
  } else {
    console.log(\'✓ Email service ready\');
  }
});

// Function to send order notification to admin
async function sendOrderNotification(order, adminEmail) {
  try {
    if (!adminEmail) {
      console.warn(\'⚠ Admin email not configured\');
      return false;
    }

    const mailOptions = {
      from: process.env.EMAIL_FROM || process.env.EMAIL_USER,
      to: adminEmail,
      subject: `🍽️ New Order - ${order.orderId}`,
      html: getAdminOrderTemplate(order), // HTML template for admin
      text: `New Order: ${order.orderId}\nCustomer: ${order.customerName}\nTotal: GH₵${order.total}`
    };

    const info = await transporter.sendMail(mailOptions);
    console.log(\'✓ Admin notification sent:\', info.messageId);
    return true;
  } catch (error) {
    console.error(\'✗ Failed to send admin notification:\', error.message);
    return false;
  }
}

// Function to send order confirmation to customer
async function sendOrderConfirmation(order, customerEmail) {
  try {
    if (!customerEmail) {
      console.warn(\'⚠ Customer email not provided\');
      return false;
    }

    const mailOptions = {
      from: process.env.EMAIL_FROM || process.env.EMAIL_USER,
      to: customerEmail,
      subject: `✅ Order Confirmed - ${order.orderId}`,
      html: getCustomerOrderTemplate(order), // HTML template for customer
      text: `Order Confirmed: ${order.orderId}\nTotal: GH₵${order.total}\nThank you for your order!`
    };

    const info = await transporter.sendMail(mailOptions);
    console.log(\'✓ Customer confirmation sent:\', info.messageId);
    return true;
  } catch (error) {
    console.error(\'✗ Failed to send customer confirmation:\', error.message);
    return false;
  }
}

// Placeholder for SMS functionality (e.g., using Twilio)
async function sendSMS(phoneNumber, message) {
  console.log(`📱 SMS to ${phoneNumber}: ${message}`);
  // TODO: Integrate with a real SMS API like Twilio
  return true;
}

module.exports = {
  sendOrderNotification,
  sendOrderConfirmation,
  sendSMS
};

// HTML Templates (defined within emailService.js or imported)
function getAdminOrderTemplate(order) { /* ... (content from emailService.js) ... */ return `<!DOCTYPE html><html><head><meta charset="UTF-8"><style>body{font-family:Arial,sans-serif;color:#333;}.container{max-width:600px;margin:0 auto;background:#f9fafb;padding:20px;}.header{background:#f59e0b;color:white;padding:20px;text-align:center;border-radius:8px 8px 0 0;}.content{background:white;padding:20px;}.section{margin-bottom:20px;}.section-title{font-size:14px;font-weight:bold;color:#f59e0b;text-transform:uppercase;margin-bottom:10px;}table{width:100%;border-collapse:collapse;}th{background:#f3f4f6;padding:10px;text-align:left;font-weight:bold;border-bottom:2px solid #e5e7eb;}.total-row{background:#f9fafb;font-weight:bold;}.total-row td{padding:12px;border-top:2px solid #e5e7eb;}.footer{background:#f3f4f6;padding:15px;text-align:center;color:#6b7280;font-size:12px;border-radius:0 0 8px 8px;}.badge{display:inline-block;background:#dbeafe;color:#1e40af;padding:4px 8px;border-radius:4px;font-size:12px;}</style></head><body><div class="container"><div class="header"><h1 style="margin:0;">🍽️ New Order Received</h1><p style="margin:5px 0 0 0;font-size:14px;">Jabal Eatery</p></div><div class="content"><div class="section"><div class="section-title">Order Information</div><table><tr><td style="padding:5px 0;"><strong>Order ID:</strong></td><td style="padding:5px 0;font-family:monospace;">${order.orderId}</td></tr><tr><td style="padding:5px 0;"><strong>Date & Time:</strong></td><td style="padding:5px 0;">${new Date(order.date).toLocaleString()}</td></tr><tr><td style="padding:5px 0;"><strong>Status:</strong></td><td style="padding:5px 0;"><span class="badge">${order.status || 'ordered'}</span></td></tr></table></div><div class="section"><div class="section-title">Customer Details</div><table><tr><td style="padding:5px 0;"><strong>Name:</strong></td><td style="padding:5px 0;">${order.customerName || 'N/A'}</td></tr><tr><td style="padding:5px 0;"><strong>Email:</strong></td><td style="padding:5px 0;">${order.customerEmail || 'N/A'}</td></tr><tr><td style="padding:5px 0;"><strong>Phone:</strong></td><td style="padding:5px 0;">${order.customerPhone || 'N/A'}</td></tr></table></div><div class="section"><div class="section-title">Order Items</div><table><thead><tr><th>Item</th><th style="text-align:center;">Qty</th><th style="text-align:right;">Amount</th></tr></thead><tbody>${order.items.map(i => `<tr><td style="padding:8px;border-bottom:1px solid #eee;">${i.name}</td><td style="padding:8px;border-bottom:1px solid #eee;text-align:center;">x${i.quantity}</td><td style="padding:8px;border-bottom:1px solid #eee;text-align:right;">GH₵${(i.price * i.quantity).toFixed(2)}</td></tr>`).join('')}</tbody></table></div><div class="section"><div class="section-title">Order Summary</div><table><tr><td style="padding:8px 0;"><strong>Subtotal:</strong></td><td style="padding:8px 0;text-align:right;">GH₵${order.subtotal.toFixed(2)}</td></tr><tr><td style="padding:8px 0;"><strong>Tax (1%):</strong></td><td style="padding:8px 0;text-align:right;">GH₵${(order.subtotal * 0.01).toFixed(2)}</td></tr><tr><td style="padding:8px 0;"><strong>Delivery Fee:</strong></td><td style="padding:8px 0;text-align:right;">GH₵${order.deliveryFee.toFixed(2)}</td></tr>${order.discount ? `<tr><td style="padding:8px 0;"><strong>Discount:</strong></td><td style="padding:8px 0;text-align:right;">-GH₵${order.discount.toFixed(2)}</td></tr>` : ''}<tr class="total-row"><td style="padding:12px 0;">TOTAL:</td><td style="padding:12px 0;text-align:right;font-size:18px;">GH₵${order.total.toFixed(2)}</td></tr></table></div><div class="section"><div class="section-title">Delivery Details</div><table><tr><td style="padding:5px 0;"><strong>Address:</strong></td><td style="padding:5px 0;">${order.address || 'Pickup at store'}</td></tr><tr><td style="padding:5px 0;"><strong>Payment Method:</strong></td><td style="padding:5px 0;text-transform:uppercase;">${order.paymentMethod || 'N/A'}</td></tr></table></div></div><div class="footer"><p>This is an automated email from Jabal Eatery. Please do not reply to this email.</p><p>© 2026 Jabal Eatery. All rights reserved.</p></div></div></body></html>`; }
function getCustomerOrderTemplate(order) { /* ... (content from emailService.js) ... */ return `<!DOCTYPE html><html><head><meta charset="UTF-8"><style>body{font-family:Arial,sans-serif;color:#333;}.container{max-width:600px;margin:0 auto;background:#f9fafb;padding:20px;}.header{background:#10b981;color:white;padding:20px;text-align:center;border-radius:8px 8px 0 0;}.content{background:white;padding:20px;}.section{margin-bottom:20px;}.section-title{font-size:14px;font-weight:bold;color:#10b981;text-transform:uppercase;margin-bottom:10px;}table{width:100%;border-collapse:collapse;}th{background:#f3f4f6;padding:10px;text-align:left;font-weight:bold;border-bottom:2px solid #e5e7eb;}.total-row{background:#f0fdf4;font-weight:bold;}.total-row td{padding:12px;border-top:2px solid #e5e7eb;}.footer{background:#f3f4f6;padding:15px;text-align:center;color:#6b7280;font-size:12px;border-radius:0 0 8px 8px;}.cta-button{display:inline-block;background:#10b981;color:white;padding:12px 24px;text-decoration:none;border-radius:6px;margin-top:15px;}</style></head><body><div class="container"><div class="header"><h1 style="margin:0;">✅ Order Confirmed</h1><p style="margin:5px 0 0 0;font-size:14px;">Thank you for your order!</p></div><div class="content"><p>Hi ${order.customerName || 'Valued Customer'},</p><p>Your order has been successfully placed and confirmed. Here are your order details:</p><div class="section"><div class="section-title">Order Information</div><table><tr><td style="padding:5px 0;"><strong>Order ID:</strong></td><td style="padding:5px 0;font-family:monospace;">${order.orderId}</td></tr><tr><td style="padding:5px 0;"><strong>Order Date:</strong></td><td style="padding:5px 0;">${new Date(order.date).toLocaleString()}</td></tr></table></div><div class="section"><div class="section-title">Your Items</div><table><thead><tr><th>Item</th><th style="text-align:center;">Qty</th><th style="text-align:right;">Amount</th></tr></thead><tbody>${order.items.map(i => `<tr><td style="padding:8px;border-bottom:1px solid #eee;">${i.name}</td><td style="padding:8px;border-bottom:1px solid #eee;text-align:center;">x${i.quantity}</td><td style="padding:8px;border-bottom:1px solid #eee;text-align:right;">GH₵${(i.price * i.quantity).toFixed(2)}</td></tr>`).join('')}</tbody></table></div><div class="section"><div class="section-title">Order Total</div><table><tr><td style="padding:8px 0;"><strong>Subtotal:</strong></td><td style="padding:8px 0;text-align:right;">GH₵${order.subtotal.toFixed(2)}</td></tr><tr><td style="padding:8px 0;"><strong>Tax:</strong></td><td style="padding:8px 0;text-align:right;">GH₵${(order.subtotal * 0.01).toFixed(2)}</td></tr><tr><td style="padding:8px 0;"><strong>Delivery:</strong></td><td style="padding:8px 0;text-align:right;">GH₵${order.deliveryFee.toFixed(2)}</td></tr><tr class="total-row"><td style="padding:12px 0;">TOTAL:</td><td style="padding:12px 0;text-align:right;font-size:18px;">GH₵${order.total.toFixed(2)}</td></tr></table></div><div class="section"><div class="section-title">Delivery Address</div><p>${order.address || 'Pickup at store'}</p></div><p>Your order will be prepared and delivered shortly. You can track your order status on our website using your Order ID.</p><p style="text-align:center;"><a href="https://jabaleatery.com/order-tracking/${order.orderId}" class="cta-button">Track Your Order</a></p><p>If you have any questions, please contact us at support@jabaleatery.com or call us.</p></div><div class="footer"><p>Thank you for choosing Jabal Eatery!</p><p>© 2026 Jabal Eatery. All rights reserved.</p></div></div></body></html>`; }
```

#### 5.2.5. Integrate NodeMailer into Express Server (`server.js`)

Modify your `server.js` to use the `emailService.js` for sending notifications:

```javascript
const express = require(\'express\');
const mongoose = require(\'mongoose\');
const cors = require(\'cors\');
require(\'dotenv\').config();
const { sendOrderNotification, sendOrderConfirmation } = require(\'./emailService\');

const app = express();

// ... (middleware and database connection setup) ...

// Order Schema (example - full schema in server.js)
const orderSchema = new mongoose.Schema({ /* ... */ });
const Order = mongoose.model(\'Order\', orderSchema);

// Route to create a new order
app.post(\'/api/orders\', async (req, res) => {
  try {
    const order = new Order(req.body);
    await order.save();
    
    // Send email notifications
    const adminEmail = process.env.ADMIN_EMAIL || \'admin@jabaleatery.com\';
    await sendOrderNotification(order.toObject(), adminEmail);
    if (order.customerEmail) {
      await sendOrderConfirmation(order.toObject(), order.customerEmail);
    }
    
    res.json({ success: true, orderId: order._id, message: \'Order created successfully\' });
  } catch (error) {
    console.error(\'Order creation error:\', error);
    res.status(500).json({ error: error.message });
  }
});

// ... (other routes and server start) ...
```

### 5.3. Frontend to Backend Integration for Orders

To ensure that order placement triggers the backend email notifications, modify your frontend JavaScript (`app-main.js`) to send order data to your new backend API endpoint.

**Frontend (`app-main.js` - relevant snippet):**

```javascript
async function placeOrder(orderData) {
  try {
    const response = await fetch(\'http://localhost:5000/api/orders\', { // Adjust URL for deployment
      method: \'POST\',
      headers: { \'Content-Type\': \'application/json\' },
      body: JSON.stringify(orderData)
    });
    
    const result = await response.json();
    
    if (result.success) {
      alert(`Order placed! ID: ${result.orderId}`);
      // Admin and customer will receive emails automatically from the backend
    } else {
      alert(`Order failed: ${result.error}`);
    }
  } catch (error) {
    console.error(\'Order placement failed:\', error);
    alert(\'Failed to place order. Please try again.\');
  }
}

// Call placeOrder function when checkout form is submitted
// (This logic is already integrated into the fixed app-main.js)
```

---

## 6. Backend API Endpoints

The new backend server (`server.js`) provides a comprehensive set of RESTful API endpoints for managing users, orders, products, and coupons.

### 6.1. Health Check
- `GET /api/health`
  - **Description:** Checks if the server is running.
  - **Response:** `{ status: 'OK', message: 'Server is running' }`

### 6.2. Orders
- `POST /api/orders`
  - **Description:** Creates a new order and triggers email notifications.
  - **Request Body:** `{ orderId, userId, items, subtotal, tax, deliveryFee, total, address, paymentMethod, customerName, customerEmail, customerPhone }`
  - **Response:** `{ success: true, orderId: '...', message: 'Order created successfully' }`
- `GET /api/orders`
  - **Description:** Retrieves all orders, with optional filtering by `userId` and `status`.
  - **Query Params:** `userId`, `status`, `limit`, `skip`
  - **Response:** `{ success: true, orders: [...], total: N, limit: N, skip: N }`
- `GET /api/orders/:orderId`
  - **Description:** Retrieves a single order by its `orderId`.
  - **Response:** `{ success: true, order: {...} }`
- `PUT /api/orders/:orderId/status`
  - **Description:** Updates the status of an order.
  - **Request Body:** `{ status: 'ordered' | 'movement' | 'delivered' | 'cancelled' }`
  - **Response:** `{ success: true, order: {...} }`
- `DELETE /api/orders/:orderId`
  - **Description:** Deletes an order by its `orderId`.
  - **Response:** `{ success: true, message: 'Order deleted' }`

### 6.3. Users
- `POST /api/users`
  - **Description:** Creates a new user account.
  - **Request Body:** `{ id, name, email, phone, password, isAdmin }`
  - **Response:** `{ success: true, user: {...} }`
- `GET /api/users`
  - **Description:** Retrieves all registered users.
  - **Query Params:** `limit`, `skip`
  - **Response:** `{ success: true, users: [...], total: N }`
- `GET /api/users/:userId`
  - **Description:** Retrieves a single user by their `userId`.
  - **Response:** `{ success: true, user: {...} }`
- `PUT /api/users/:userId/balance`
  - **Description:** Adjusts a user's wallet balance.
  - **Request Body:** `{ amount: Number, type: 'set' | 'add' | 'subtract' }`
  - **Response:** `{ success: true, user: {...} }`

### 6.4. Products
- `POST /api/products`
  - **Description:** Creates a new menu product.
  - **Request Body:** `{ id, name, price, category, description, image }`
  - **Response:** `{ success: true, product: {...} }`
- `GET /api/products`
  - **Description:** Retrieves all products, with optional filtering by `category`.
  - **Query Params:** `category`, `limit`, `skip`
  - **Response:** `{ success: true, products: [...], total: N }`
- `PUT /api/products/:productId`
  - **Description:** Updates an existing product.
  - **Request Body:** `{ name, price, category, description, image }`
  - **Response:** `{ success: true, product: {...} }`
- `DELETE /api/products/:productId`
  - **Description:** Deletes a product by its `productId`.
  - **Response:** `{ success: true, message: 'Product deleted' }`

### 6.5. Coupons
- `POST /api/coupons`
  - **Description:** Creates a new coupon code.
  - **Request Body:** `{ code, discount, maxUses, expiresAt }`
  - **Response:** `{ success: true, coupon: {...} }`
- `GET /api/coupons`
  - **Description:** Retrieves all active coupons.
  - **Response:** `{ success: true, coupons: [...] }`
- `POST /api/coupons/validate`
  - **Description:** Validates a coupon code.
  - **Request Body:** `{ code }`
  - **Response:** `{ success: true, coupon: {...} }`
- `POST /api/coupons/:couponId/use`
  - **Description:** Increments the usage count for a coupon.
  - **Response:** `{ success: true, coupon: {...} }`

### 6.6. Statistics
- `GET /api/stats`
  - **Description:** Retrieves various dashboard statistics (total orders, revenue, users, etc.).
  - **Response:** `{ success: true, stats: {...} }`

---

## 7. Troubleshooting

This section provides solutions to common issues you might encounter during setup and operation.

### 7.1. Frontend Issues

- **Checkout Not Working:**
  - Check the browser console for JavaScript errors.
  - Ensure the cart is not empty before attempting checkout.
  - Verify that the user is logged in (if required for checkout).
  - Inspect `localStorage` for cart data consistency.

- **OTP Not Sending/Verifying:**
  - Confirm that the entered email/phone number exists in the user database.
  - Review the OTP generation and verification logic in `app-main.js`.
  - Ensure `localStorage` is enabled and accessible for OTP storage.
  - Check for any JavaScript errors in the console related to OTP functions.

- **Admin Panel Not Loading:**
  - Verify that you are logging in with the correct admin credentials (`admin@gmail.com` / `#Dollart1`).
  - Check `localStorage` for the `jabalAdmin` flag.
  - Clear browser cache and cookies.
  - Inspect the browser console for errors.

### 7.2. Backend and Email Issues

- **"Cannot find module 'nodemailer'" or other package errors:**
  - Ensure all dependencies are installed: `npm install` in your backend directory.

- **"MongoDB connection error" or `MongooseError`:**
  - **Verify MongoDB is Running:** Check the status of your MongoDB service: `sudo systemctl status mongod`.
  - **Start MongoDB:** If not running, start it: `sudo systemctl start mongod`.
  - **Connection String:** Double-check the `MONGODB_URI` in your `.env` file for correctness (username, password, cluster address, database name).
  - **IP Whitelist (MongoDB Atlas):** Ensure your server's IP address is whitelisted in your MongoDB Atlas project.
  - **Firewall:** Check if any firewall rules are blocking the connection to MongoDB (default port 27017).

- **"Email not sending" (NodeMailer):**
  - **`.env` Configuration:** Verify that `EMAIL_HOST`, `EMAIL_PORT`, `EMAIL_USER`, `EMAIL_PASS`, and `ADMIN_EMAIL` are correctly set in your `.env` file.
  - **Gmail App Password:** If using Gmail, ensure you are using the 16-character App Password, not your regular Gmail password. Confirm 2FA is enabled for your Gmail account.
  - **Sender Email:** The `EMAIL_USER` in `.env` must match the email address used for authentication with the SMTP server.
  - **Spam Folder:** Check the recipient's spam or junk folder.
  - **Server Logs:** Review the backend server logs for any error messages from NodeMailer.

- **CORS Errors:**
  - If you encounter Cross-Origin Resource Sharing (CORS) errors when the frontend tries to communicate with the backend, ensure your `server.js` has appropriate CORS configuration. The provided `server.js` includes a basic CORS setup, but you might need to adjust the `origin` array to include your frontend's URL (e.g., `http://localhost:3000`, `http://localhost:5173`).

- **"Port 5000 already in use" (or similar port error):**
  - Another process is likely using the specified port. You can either:
    - Kill the process: `lsof -ti:5000 | xargs kill -9` (on Linux/macOS).
    - Change the `PORT` environment variable in your `.env` file to a different number (e.g., `PORT=5001`).

### 7.3. Common Email Errors (NodeMailer)

| Error Code / Message | Common Cause | Solution |
|----------------------|--------------|----------|
| `EAUTH`              | Authentication failed. | Incorrect `EMAIL_USER` or `EMAIL_PASS`. Verify credentials, especially Gmail App Password. |
| `ECONNREFUSED`       | Connection refused by SMTP server. | SMTP server is not running or is unreachable. Check `EMAIL_HOST` and `EMAIL_PORT`. Verify server status. |
| `ENOTFOUND`          | Hostname not found. | Incorrect `EMAIL_HOST`. Double-check the SMTP server address. |
| `ETIMEDOUT`          | Connection timed out. | Network or firewall issues blocking connection to SMTP server. Check internet connectivity and firewall rules. |
| `535-5.7.8 Username and Password not accepted` | Gmail specific authentication error. | Ensure you are using a Gmail App Password, not your regular password. |

---

## 8. Best Practices and Next Steps

To ensure the long-term success, security, and performance of your Jabal Eatery application, consider the following best practices and future steps.

### 8.1. Security Best Practices

- **Environment Variables:** Always use environment variables (`.env` file) for sensitive information like API keys, database credentials, and secrets. **Never commit your `.env` file to version control.**
- **Strong Passwords:** Enforce strong password policies for users and administrators. For the admin account, change the default password (`#Dollart1`) immediately.
- **JWT Secret:** Generate a strong, random `JWT_SECRET` for token signing and keep it secure.
- **HTTPS:** Deploy your application with HTTPS enabled in production to encrypt all communication between clients and the server.
- **CORS Configuration:** Restrict CORS `origin` to only your frontend's domain(s) in production.
- **Input Validation and Sanitization:** Continuously validate and sanitize all user inputs to prevent common web vulnerabilities like XSS and SQL injection.
- **Regular Updates:** Keep all Node.js packages and MongoDB up to date to benefit from security patches.

### 8.2. Performance Best Practices

- **Database Indexing:** Ensure appropriate indexes are created on frequently queried fields in your MongoDB collections to speed up read operations (already included in `server.js`).
- **Email Queueing:** For high-volume email sending, implement an email queue (e.g., using a message broker like RabbitMQ or a library like Bull for Redis) to avoid blocking your main application thread.
- **Caching:** Implement caching mechanisms (e.g., Redis) for frequently accessed data to reduce database load and improve response times.
- **CDN for Static Assets:** Use a Content Delivery Network (CDN) for serving static files (images, CSS, JavaScript) to improve loading speeds for users globally.
- **Load Balancing:** For high traffic, deploy multiple instances of your backend server behind a load balancer.

### 8.3. Reliability Best Practices

- **Error Logging and Monitoring:** Implement a robust error logging system (e.g., Winston, Sentry) to capture and monitor application errors in real-time.
- **Automated Testing:** Write unit, integration, and end-to-end tests to ensure the application functions as expected after changes.
- **Backup Strategy:** Regularly back up your MongoDB database. For MongoDB Atlas, backups are automated.
- **Uptime Monitoring:** Use external services to monitor your application's uptime and receive alerts for downtime.

### 8.4. Next Steps for Deployment

1. **Choose a Hosting Provider:**
   - **Backend:** Consider platforms like Heroku, Railway, Vercel (for serverless functions), or AWS EC2/Lightsail for deploying your Node.js backend.
   - **Frontend:** Static site hosting services like Netlify, Vercel, or GitHub Pages are suitable for your HTML/CSS/JS frontend.

2. **Set Up Production Database:** Migrate from local MongoDB to a cloud-hosted solution like MongoDB Atlas for production data persistence and scalability.

3. **Configure Production Environment Variables:** Ensure all sensitive `.env` variables are set correctly on your hosting platform.

4. **Domain and SSL:** Configure your custom domain and enable SSL/TLS for secure access.

5. **Continuous Integration/Continuous Deployment (CI/CD):** Set up CI/CD pipelines to automate testing and deployment processes.

---

## 9. References

- [1] **MongoDB Atlas Documentation:** [https://www.mongodb.com/docs/atlas/](https://www.mongodb.com/docs/atlas/)
- [2] **NodeMailer Documentation:** [https://nodemailer.com/](https://nodemailer.com/)
- [3] **EmailJS Documentation:** [https://www.emailjs.com/docs/](https://www.emailjs.com/docs/)
- [4] **Express.js Documentation:** [https://expressjs.com/](https://expressjs.com/)
- [5] **Mongoose Documentation:** [https://mongoosejs.com/](https://mongoosejs.com/)
- [6] **Google Account Security - 2-Step Verification:** [https://myaccount.google.com/security](https://myaccount.google.com/security)
- [7] **Google Account - App Passwords:** [https://myaccount.google.com/apppasswords](https://myaccount.google.com/apppasswords)

---

**Last Updated:** March 4, 2026
**Status:** Ready for Implementation and Deployment
