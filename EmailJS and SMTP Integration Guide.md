# EmailJS and SMTP Integration Guide

## Overview

This guide explains how to set up email notifications using both:
1. **EmailJS** - Frontend email sending (already in your code)
2. **SMTP/NodeMailer** - Backend email sending (recommended for production)

---

## Part 1: EmailJS Setup (Frontend)

### What is EmailJS?
EmailJS allows you to send emails directly from JavaScript without a backend server.

### Step 1: Create EmailJS Account

1. Go to https://www.emailjs.com
2. Click "Sign Up"
3. Create account with email
4. Verify email
5. Go to Dashboard

### Step 2: Create Email Service

1. Click "Email Services" in left menu
2. Click "Add Service"
3. Choose "Gmail" or "SMTP"
4. For Gmail:
   - Enable 2FA on Gmail
   - Generate app password
   - Enter credentials
5. Click "Create Service"
6. Copy Service ID (e.g., `service_rgour2a`)

### Step 3: Create Email Template

1. Click "Email Templates"
2. Click "Create New Template"
3. Name: "Order Notification"
4. Template content:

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

5. Click "Save"
6. Copy Template ID (e.g., `template_mcvnz2d`)

### Step 4: Get Public Key

1. Click "Account" in left menu
2. Copy "Public Key"
3. Add to your HTML:

```html
<script src="https://cdn.jsdelivr.net/npm/@emailjs/browser@4/dist/email.min.js"></script>
<script>
  emailjs.init({ publicKey: "YOUR_PUBLIC_KEY_HERE" });
</script>
```

### Step 5: Send Email from Frontend

```javascript
// Initialize
emailjs.init({ publicKey: "ExDGCnG3oUz1NCkSb" });

// Send email
function sendOrderEmail(order) {
  emailjs.send("service_rgour2a", "template_mcvnz2d", {
    to_email: "admin@example.com",
    to_name: "Admin",
    orderId: order.orderId,
    customerName: order.customerName,
    customerEmail: order.customerEmail,
    customerPhone: order.customerPhone,
    items: order.items.map(i => `${i.name} x${i.quantity}`).join(", "),
    total: order.total,
    address: order.address
  }).then(() => {
    console.log("Email sent successfully");
  }).catch((error) => {
    console.error("Email failed:", error);
  });
}
```

### EmailJS Limitations
- ❌ Limited to 200 emails/month on free tier
- ❌ No backend processing
- ❌ Exposed credentials in frontend
- ✅ Good for testing

---

## Part 2: SMTP/NodeMailer Setup (Backend) - RECOMMENDED

### What is NodeMailer?
NodeMailer is a Node.js module for sending emails via SMTP servers.

### Advantages Over EmailJS
- ✅ Unlimited emails
- ✅ Secure (credentials on backend)
- ✅ Better error handling
- ✅ Can queue emails
- ✅ Supports attachments
- ✅ Production-ready

### Step 1: Install NodeMailer

```bash
npm install nodemailer dotenv
```

### Step 2: Configure SMTP

#### Gmail Setup (Recommended)

1. **Enable 2-Factor Authentication:**
   - Go to https://myaccount.google.com/security
   - Click "2-Step Verification"
   - Follow steps

2. **Generate App Password:**
   - Go to https://myaccount.google.com/apppasswords
   - Select "Mail" and "Windows Computer"
   - Copy 16-character password

3. **Add to .env:**
   ```env
   EMAIL_HOST=smtp.gmail.com
   EMAIL_PORT=587
   EMAIL_USER=your_email@gmail.com
   EMAIL_PASS=xxxx xxxx xxxx xxxx
   EMAIL_FROM=noreply@jabaleatery.com
   ADMIN_EMAIL=admin@jabaleatery.com
   ```

#### Other SMTP Providers

**SendGrid:**
```env
EMAIL_HOST=smtp.sendgrid.net
EMAIL_PORT=587
EMAIL_USER=apikey
EMAIL_PASS=SG.xxxxxxxxxxxxx
```

**Mailgun:**
```env
EMAIL_HOST=smtp.mailgun.org
EMAIL_PORT=587
EMAIL_USER=postmaster@your-domain.com
EMAIL_PASS=your_mailgun_password
```

**AWS SES:**
```env
EMAIL_HOST=email-smtp.region.amazonaws.com
EMAIL_PORT=587
EMAIL_USER=your_ses_username
EMAIL_PASS=your_ses_password
```

### Step 3: Create Email Service

Create `emailService.js`:

```javascript
const nodemailer = require('nodemailer');
require('dotenv').config();

const transporter = nodemailer.createTransport({
  host: process.env.EMAIL_HOST,
  port: process.env.EMAIL_PORT,
  secure: false,
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS
  }
});

async function sendOrderEmail(order, adminEmail) {
  try {
    const mailOptions = {
      from: process.env.EMAIL_FROM,
      to: adminEmail,
      subject: `New Order - ${order.orderId}`,
      html: `
        <h2>New Order</h2>
        <p><strong>Order ID:</strong> ${order.orderId}</p>
        <p><strong>Customer:</strong> ${order.customerName}</p>
        <p><strong>Total:</strong> GH₵${order.total}</p>
      `
    };

    const info = await transporter.sendMail(mailOptions);
    console.log('Email sent:', info.messageId);
    return true;
  } catch (error) {
    console.error('Email error:', error);
    return false;
  }
}

module.exports = { sendOrderEmail };
```

### Step 4: Use in Express Server

```javascript
const express = require('express');
const { sendOrderEmail } = require('./emailService');

const app = express();

app.post('/api/orders', async (req, res) => {
  try {
    const order = req.body;
    
    // Save to database
    // ...
    
    // Send email
    const adminEmail = process.env.ADMIN_EMAIL;
    await sendOrderEmail(order, adminEmail);
    
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.listen(5000);
```

---

## Part 3: Integration in Your Application

### Frontend to Backend Flow

```
User Places Order
    ↓
Frontend validates form
    ↓
POST /api/orders with order data
    ↓
Backend saves to MongoDB
    ↓
Backend sends email via NodeMailer
    ↓
Admin receives email
    ↓
Response sent to frontend
    ↓
User sees confirmation
```

### Code Implementation

**Frontend (home.html):**
```javascript
async function placeOrder(orderData) {
  try {
    const response = await fetch('http://localhost:5000/api/orders', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(orderData)
    });
    
    const result = await response.json();
    
    if (result.success) {
      alert(`Order placed! ID: ${result.orderId}`);
      // Admin will receive email automatically
    }
  } catch (error) {
    console.error('Order failed:', error);
  }
}
```

**Backend (server.js):**
```javascript
app.post('/api/orders', async (req, res) => {
  try {
    const order = new Order(req.body);
    await order.save();
    
    // Send email to admin
    const adminEmail = process.env.ADMIN_EMAIL;
    await sendOrderNotification(order, adminEmail);
    
    // Send confirmation to customer
    await sendOrderConfirmation(order, order.customerEmail);
    
    res.json({ success: true, orderId: order._id });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});
```

---

## Part 4: Testing

### Test EmailJS

```html
<script src="https://cdn.jsdelivr.net/npm/@emailjs/browser@4/dist/email.min.js"></script>
<script>
  emailjs.init("YOUR_PUBLIC_KEY");
  
  function testEmailJS() {
    emailjs.send("service_id", "template_id", {
      to_email: "test@example.com",
      message: "Test message"
    }).then(() => {
      console.log("✓ EmailJS test passed");
    }).catch(err => {
      console.error("✗ EmailJS test failed:", err);
    });
  }
</script>
<button onclick="testEmailJS()">Test EmailJS</button>
```

### Test NodeMailer

Create `test-email.js`:

```javascript
require('dotenv').config();
const { sendOrderEmail } = require('./emailService');

const testOrder = {
  orderId: 'TEST-001',
  customerName: 'Test Customer',
  customerEmail: 'test@example.com',
  total: 450
};

sendOrderEmail(testOrder, 'admin@example.com')
  .then(() => console.log('✓ Test email sent'))
  .catch(err => console.error('✗ Test failed:', err));
```

Run test:
```bash
node test-email.js
```

---

## Part 5: Email Templates

### Order Notification Template (Admin)

```html
<!DOCTYPE html>
<html>
<head>
  <style>
    body { font-family: Arial; color: #333; }
    .container { max-width: 600px; margin: 0 auto; }
    .header { background: #f59e0b; color: white; padding: 20px; }
    .content { background: white; padding: 20px; }
    .section { margin-bottom: 20px; }
    .total { font-size: 24px; font-weight: bold; color: #f59e0b; }
  </style>
</head>
<body>
  <div class="container">
    <div class="header">
      <h1>🍽️ New Order Received</h1>
    </div>
    <div class="content">
      <div class="section">
        <h3>Order Details</h3>
        <p><strong>Order ID:</strong> {{orderId}}</p>
        <p><strong>Date:</strong> {{date}}</p>
      </div>
      
      <div class="section">
        <h3>Customer</h3>
        <p><strong>Name:</strong> {{customerName}}</p>
        <p><strong>Email:</strong> {{customerEmail}}</p>
        <p><strong>Phone:</strong> {{customerPhone}}</p>
      </div>
      
      <div class="section">
        <h3>Items</h3>
        <ul>
          {{#each items}}
          <li>{{this.name}} x {{this.quantity}} = GH₵{{this.total}}</li>
          {{/each}}
        </ul>
      </div>
      
      <div class="section">
        <p class="total">Total: GH₵{{total}}</p>
      </div>
    </div>
  </div>
</body>
</html>
```

### Order Confirmation Template (Customer)

```html
<!DOCTYPE html>
<html>
<head>
  <style>
    body { font-family: Arial; color: #333; }
    .container { max-width: 600px; margin: 0 auto; }
    .header { background: #10b981; color: white; padding: 20px; }
    .content { background: white; padding: 20px; }
    .cta { background: #10b981; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; }
  </style>
</head>
<body>
  <div class="container">
    <div class="header">
      <h1>✅ Order Confirmed</h1>
    </div>
    <div class="content">
      <p>Hi {{customerName}},</p>
      <p>Thank you for your order! Here are your details:</p>
      
      <p><strong>Order ID:</strong> {{orderId}}</p>
      <p><strong>Total:</strong> GH₵{{total}}</p>
      
      <p>Your order will be delivered to:</p>
      <p>{{address}}</p>
      
      <p><a href="https://jabaleatery.com/track/{{orderId}}" class="cta">Track Your Order</a></p>
      
      <p>Thank you for choosing Jabal Eatery!</p>
    </div>
  </div>
</body>
</html>
```

---

## Part 6: Troubleshooting

### EmailJS Issues

**"Email not sending"**
- Check public key is correct
- Verify service ID and template ID
- Check email address format
- Review browser console for errors

**"CORS error"**
- EmailJS handles CORS automatically
- No additional configuration needed

### NodeMailer Issues

**"Authentication failed"**
- Verify Gmail app password (not regular password)
- Ensure 2FA is enabled
- Check EMAIL_USER matches Gmail account

**"Connection timeout"**
- Check EMAIL_HOST and EMAIL_PORT
- Verify firewall allows SMTP
- Try different SMTP provider

**"Email not received"**
- Check spam folder
- Verify recipient email address
- Review server logs for errors

### Common Errors

| Error | Solution |
|-------|----------|
| `EAUTH` | Wrong email credentials |
| `ECONNREFUSED` | SMTP server unreachable |
| `ENOTFOUND` | Wrong SMTP host |
| `ETIMEDOUT` | Network/firewall issue |

---

## Part 7: Best Practices

### Security
- ✅ Never commit .env file
- ✅ Use environment variables for secrets
- ✅ Rotate credentials regularly
- ✅ Use HTTPS for API calls
- ✅ Validate email addresses

### Performance
- ✅ Queue emails for high volume
- ✅ Use connection pooling
- ✅ Implement retry logic
- ✅ Monitor email delivery
- ✅ Cache email templates

### Reliability
- ✅ Handle email failures gracefully
- ✅ Log all email attempts
- ✅ Implement fallback mechanisms
- ✅ Test regularly
- ✅ Monitor bounce rates

---

## Part 8: Production Deployment

### Heroku Deployment

```bash
# Create app
heroku create jabal-eatery-api

# Set environment variables
heroku config:set EMAIL_HOST=smtp.gmail.com
heroku config:set EMAIL_USER=your_email@gmail.com
heroku config:set EMAIL_PASS=your_app_password
heroku config:set MONGODB_URI=your_mongodb_uri

# Deploy
git push heroku main
```

### Railway Deployment

```bash
# Connect GitHub repo
# Set environment variables in dashboard
# Deploy automatically
```

### AWS Deployment

```bash
# Use AWS SES for email
# Set up Lambda function
# Configure API Gateway
```

---

## Summary

| Feature | EmailJS | NodeMailer |
|---------|---------|-----------|
| Setup Time | 5 min | 15 min |
| Cost | Free (200/month) | Free |
| Scalability | Limited | Unlimited |
| Security | Frontend exposed | Backend secure |
| Best For | Testing | Production |
| Ease | Very Easy | Moderate |

**Recommendation:** Use EmailJS for testing, NodeMailer for production.

---

## Next Steps

1. Choose your email service (Gmail recommended)
2. Set up credentials
3. Test email sending
4. Implement in your application
5. Monitor email delivery
6. Scale as needed

For detailed setup, see the main documentation files.
