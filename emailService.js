/**
 * Email Service for Jabal Eatery
 * Handles all email notifications using NodeMailer
 * 
 * Features:
 * - Order notifications to admin
 * - Order confirmations to customer
 * - SMS support (Twilio ready)
 * - HTML email templates
 * - Error handling and logging
 */

const nodemailer = require('nodemailer');
require('dotenv').config();

// ==================== TRANSPORTER SETUP ====================

const transporter = nodemailer.createTransport({
  host: process.env.EMAIL_HOST || 'smtp.gmail.com',
  port: process.env.EMAIL_PORT || 587,
  secure: false, // true for 465, false for 587
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS
  },
  tls: {
    rejectUnauthorized: false
  }
});

// Verify connection
transporter.verify((error, success) => {
  if (error) {
    console.error('✗ Email service error:', error.message);
  } else {
    console.log('✓ Email service ready');
  }
});

// ==================== EMAIL TEMPLATES ====================

/**
 * HTML Template for Admin Order Notification
 */
function getAdminOrderTemplate(order) {
  const itemsList = order.items
    .map(i => `
      <tr>
        <td style="padding: 8px; border-bottom: 1px solid #eee;">${i.name}</td>
        <td style="padding: 8px; border-bottom: 1px solid #eee; text-align: center;">x${i.quantity}</td>
        <td style="padding: 8px; border-bottom: 1px solid #eee; text-align: right;">GH₵${(i.price * i.quantity).toFixed(2)}</td>
      </tr>
    `)
    .join('');

  return `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="UTF-8">
      <style>
        body { font-family: Arial, sans-serif; color: #333; }
        .container { max-width: 600px; margin: 0 auto; background: #f9fafb; padding: 20px; }
        .header { background: #f59e0b; color: white; padding: 20px; text-align: center; border-radius: 8px 8px 0 0; }
        .content { background: white; padding: 20px; }
        .section { margin-bottom: 20px; }
        .section-title { font-size: 14px; font-weight: bold; color: #f59e0b; text-transform: uppercase; margin-bottom: 10px; }
        table { width: 100%; border-collapse: collapse; }
        th { background: #f3f4f6; padding: 10px; text-align: left; font-weight: bold; border-bottom: 2px solid #e5e7eb; }
        .total-row { background: #f9fafb; font-weight: bold; }
        .total-row td { padding: 12px; border-top: 2px solid #e5e7eb; }
        .footer { background: #f3f4f6; padding: 15px; text-align: center; color: #6b7280; font-size: 12px; border-radius: 0 0 8px 8px; }
        .badge { display: inline-block; background: #dbeafe; color: #1e40af; padding: 4px 8px; border-radius: 4px; font-size: 12px; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h1 style="margin: 0;">🍽️ New Order Received</h1>
          <p style="margin: 5px 0 0 0; font-size: 14px;">Jabal Eatery</p>
        </div>
        
        <div class="content">
          <div class="section">
            <div class="section-title">Order Information</div>
            <table>
              <tr>
                <td style="padding: 5px 0;"><strong>Order ID:</strong></td>
                <td style="padding: 5px 0; font-family: monospace;">${order.orderId}</td>
              </tr>
              <tr>
                <td style="padding: 5px 0;"><strong>Date & Time:</strong></td>
                <td style="padding: 5px 0;">${new Date(order.date).toLocaleString()}</td>
              </tr>
              <tr>
                <td style="padding: 5px 0;"><strong>Status:</strong></td>
                <td style="padding: 5px 0;"><span class="badge">${order.status || 'ordered'}</span></td>
              </tr>
            </table>
          </div>

          <div class="section">
            <div class="section-title">Customer Details</div>
            <table>
              <tr>
                <td style="padding: 5px 0;"><strong>Name:</strong></td>
                <td style="padding: 5px 0;">${order.customerName || 'N/A'}</td>
              </tr>
              <tr>
                <td style="padding: 5px 0;"><strong>Email:</strong></td>
                <td style="padding: 5px 0;">${order.customerEmail || 'N/A'}</td>
              </tr>
              <tr>
                <td style="padding: 5px 0;"><strong>Phone:</strong></td>
                <td style="padding: 5px 0;">${order.customerPhone || 'N/A'}</td>
              </tr>
            </table>
          </div>

          <div class="section">
            <div class="section-title">Order Items</div>
            <table>
              <thead>
                <tr>
                  <th>Item</th>
                  <th style="text-align: center;">Qty</th>
                  <th style="text-align: right;">Amount</th>
                </tr>
              </thead>
              <tbody>
                ${itemsList}
              </tbody>
            </table>
          </div>

          <div class="section">
            <div class="section-title">Order Summary</div>
            <table>
              <tr>
                <td style="padding: 8px 0;"><strong>Subtotal:</strong></td>
                <td style="padding: 8px 0; text-align: right;">GH₵${order.subtotal.toFixed(2)}</td>
              </tr>
              <tr>
                <td style="padding: 8px 0;"><strong>Tax (1%):</strong></td>
                <td style="padding: 8px 0; text-align: right;">GH₵${(order.subtotal * 0.01).toFixed(2)}</td>
              </tr>
              <tr>
                <td style="padding: 8px 0;"><strong>Delivery Fee:</strong></td>
                <td style="padding: 8px 0; text-align: right;">GH₵${order.deliveryFee.toFixed(2)}</td>
              </tr>
              ${order.discount ? `
              <tr>
                <td style="padding: 8px 0;"><strong>Discount:</strong></td>
                <td style="padding: 8px 0; text-align: right;">-GH₵${order.discount.toFixed(2)}</td>
              </tr>
              ` : ''}
              <tr class="total-row">
                <td style="padding: 12px 0;">TOTAL:</td>
                <td style="padding: 12px 0; text-align: right; font-size: 18px;">GH₵${order.total.toFixed(2)}</td>
              </tr>
            </table>
          </div>

          <div class="section">
            <div class="section-title">Delivery Details</div>
            <table>
              <tr>
                <td style="padding: 5px 0;"><strong>Address:</strong></td>
                <td style="padding: 5px 0;">${order.address || 'Pickup at store'}</td>
              </tr>
              <tr>
                <td style="padding: 5px 0;"><strong>Payment Method:</strong></td>
                <td style="padding: 5px 0; text-transform: uppercase;">${order.paymentMethod || 'N/A'}</td>
              </tr>
            </table>
          </div>
        </div>

        <div class="footer">
          <p>This is an automated email from Jabal Eatery. Please do not reply to this email.</p>
          <p>© 2026 Jabal Eatery. All rights reserved.</p>
        </div>
      </div>
    </body>
    </html>
  `;
}

/**
 * HTML Template for Customer Order Confirmation
 */
function getCustomerOrderTemplate(order) {
  const itemsList = order.items
    .map(i => `
      <tr>
        <td style="padding: 8px; border-bottom: 1px solid #eee;">${i.name}</td>
        <td style="padding: 8px; border-bottom: 1px solid #eee; text-align: center;">x${i.quantity}</td>
        <td style="padding: 8px; border-bottom: 1px solid #eee; text-align: right;">GH₵${(i.price * i.quantity).toFixed(2)}</td>
      </tr>
    `)
    .join('');

  return `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="UTF-8">
      <style>
        body { font-family: Arial, sans-serif; color: #333; }
        .container { max-width: 600px; margin: 0 auto; background: #f9fafb; padding: 20px; }
        .header { background: #10b981; color: white; padding: 20px; text-align: center; border-radius: 8px 8px 0 0; }
        .content { background: white; padding: 20px; }
        .section { margin-bottom: 20px; }
        .section-title { font-size: 14px; font-weight: bold; color: #10b981; text-transform: uppercase; margin-bottom: 10px; }
        table { width: 100%; border-collapse: collapse; }
        th { background: #f3f4f6; padding: 10px; text-align: left; font-weight: bold; border-bottom: 2px solid #e5e7eb; }
        .total-row { background: #f0fdf4; font-weight: bold; }
        .total-row td { padding: 12px; border-top: 2px solid #e5e7eb; }
        .footer { background: #f3f4f6; padding: 15px; text-align: center; color: #6b7280; font-size: 12px; border-radius: 0 0 8px 8px; }
        .cta-button { display: inline-block; background: #10b981; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; margin-top: 15px; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h1 style="margin: 0;">✅ Order Confirmed</h1>
          <p style="margin: 5px 0 0 0; font-size: 14px;">Thank you for your order!</p>
        </div>
        
        <div class="content">
          <p>Hi ${order.customerName || 'Valued Customer'},</p>
          <p>Your order has been successfully placed and confirmed. Here are your order details:</p>

          <div class="section">
            <div class="section-title">Order Information</div>
            <table>
              <tr>
                <td style="padding: 5px 0;"><strong>Order ID:</strong></td>
                <td style="padding: 5px 0; font-family: monospace;">${order.orderId}</td>
              </tr>
              <tr>
                <td style="padding: 5px 0;"><strong>Order Date:</strong></td>
                <td style="padding: 5px 0;">${new Date(order.date).toLocaleString()}</td>
              </tr>
            </table>
          </div>

          <div class="section">
            <div class="section-title">Your Items</div>
            <table>
              <thead>
                <tr>
                  <th>Item</th>
                  <th style="text-align: center;">Qty</th>
                  <th style="text-align: right;">Amount</th>
                </tr>
              </thead>
              <tbody>
                ${itemsList}
              </tbody>
            </table>
          </div>

          <div class="section">
            <div class="section-title">Order Total</div>
            <table>
              <tr>
                <td style="padding: 8px 0;"><strong>Subtotal:</strong></td>
                <td style="padding: 8px 0; text-align: right;">GH₵${order.subtotal.toFixed(2)}</td>
              </tr>
              <tr>
                <td style="padding: 8px 0;"><strong>Tax:</strong></td>
                <td style="padding: 8px 0; text-align: right;">GH₵${(order.subtotal * 0.01).toFixed(2)}</td>
              </tr>
              <tr>
                <td style="padding: 8px 0;"><strong>Delivery:</strong></td>
                <td style="padding: 8px 0; text-align: right;">GH₵${order.deliveryFee.toFixed(2)}</td>
              </tr>
              <tr class="total-row">
                <td style="padding: 12px 0;">TOTAL:</td>
                <td style="padding: 12px 0; text-align: right; font-size: 18px;">GH₵${order.total.toFixed(2)}</td>
              </tr>
            </table>
          </div>

          <div class="section">
            <div class="section-title">Delivery Address</div>
            <p>${order.address || 'Pickup at store'}</p>
          </div>

          <p>Your order will be prepared and delivered shortly. You can track your order status on our website using your Order ID.</p>
          
          <p style="text-align: center;">
            <a href="https://jabaleatery.com/order-tracking/${order.orderId}" class="cta-button">Track Your Order</a>
          </p>

          <p>If you have any questions, please contact us at support@jabaleatery.com or call us.</p>
        </div>

        <div class="footer">
          <p>Thank you for choosing Jabal Eatery!</p>
          <p>© 2026 Jabal Eatery. All rights reserved.</p>
        </div>
      </div>
    </body>
    </html>
  `;
}

// ==================== EMAIL FUNCTIONS ====================

/**
 * Send Order Notification Email to Admin
 * @param {Object} order - Order object
 * @param {String} adminEmail - Admin email address
 * @returns {Promise<Boolean>}
 */
async function sendOrderNotification(order, adminEmail) {
  try {
    if (!adminEmail) {
      console.warn('⚠ Admin email not configured');
      return false;
    }

    const mailOptions = {
      from: process.env.EMAIL_FROM || process.env.EMAIL_USER,
      to: adminEmail,
      subject: `🍽️ New Order - ${order.orderId}`,
      html: getAdminOrderTemplate(order),
      text: `New Order: ${order.orderId}\nCustomer: ${order.customerName}\nTotal: GH₵${order.total}`
    };

    const info = await transporter.sendMail(mailOptions);
    console.log('✓ Admin notification sent:', info.messageId);
    return true;
  } catch (error) {
    console.error('✗ Failed to send admin notification:', error.message);
    return false;
  }
}

/**
 * Send Order Confirmation Email to Customer
 * @param {Object} order - Order object
 * @param {String} customerEmail - Customer email address
 * @returns {Promise<Boolean>}
 */
async function sendOrderConfirmation(order, customerEmail) {
  try {
    if (!customerEmail) {
      console.warn('⚠ Customer email not provided');
      return false;
    }

    const mailOptions = {
      from: process.env.EMAIL_FROM || process.env.EMAIL_USER,
      to: customerEmail,
      subject: `✅ Order Confirmed - ${order.orderId}`,
      html: getCustomerOrderTemplate(order),
      text: `Order Confirmed: ${order.orderId}\nTotal: GH₵${order.total}\nThank you for your order!`
    };

    const info = await transporter.sendMail(mailOptions);
    console.log('✓ Customer confirmation sent:', info.messageId);
    return true;
  } catch (error) {
    console.error('✗ Failed to send customer confirmation:', error.message);
    return false;
  }
}

/**
 * Send Welcome Email to New User
 * @param {String} email - User email
 * @param {String} name - User name
 * @returns {Promise<Boolean>}
 */
async function sendWelcomeEmail(email, name) {
  try {
    const mailOptions = {
      from: process.env.EMAIL_FROM || process.env.EMAIL_USER,
      to: email,
      subject: '🎉 Welcome to Jabal Eatery!',
      html: `
        <h2>Welcome, ${name}!</h2>
        <p>Thank you for joining Jabal Eatery. We're excited to serve you delicious meals.</p>
        <p>Get started by browsing our menu and placing your first order.</p>
        <p>Enjoy 50 GH₵ welcome bonus on your first order!</p>
      `,
      text: `Welcome to Jabal Eatery, ${name}! Enjoy your first order with a 50 GH₵ bonus.`
    };

    const info = await transporter.sendMail(mailOptions);
    console.log('✓ Welcome email sent:', info.messageId);
    return true;
  } catch (error) {
    console.error('✗ Failed to send welcome email:', error.message);
    return false;
  }
}

/**
 * Send Order Status Update Email
 * @param {Object} order - Order object
 * @param {String} customerEmail - Customer email
 * @param {String} newStatus - New status
 * @returns {Promise<Boolean>}
 */
async function sendStatusUpdateEmail(order, customerEmail, newStatus) {
  try {
    const statusMessages = {
      'ordered': '📦 Your order has been received and is being prepared',
      'movement': '🚗 Your order is on the way!',
      'delivered': '✅ Your order has been delivered',
      'cancelled': '❌ Your order has been cancelled'
    };

    const mailOptions = {
      from: process.env.EMAIL_FROM || process.env.EMAIL_USER,
      to: customerEmail,
      subject: `📦 Order Update - ${order.orderId}`,
      html: `
        <h2>Order Status Update</h2>
        <p>Hi ${order.customerName},</p>
        <p>${statusMessages[newStatus] || 'Your order status has been updated'}</p>
        <p><strong>Order ID:</strong> ${order.orderId}</p>
        <p><strong>New Status:</strong> ${newStatus}</p>
      `,
      text: `Order ${order.orderId} status: ${newStatus}`
    };

    const info = await transporter.sendMail(mailOptions);
    console.log('✓ Status update email sent:', info.messageId);
    return true;
  } catch (error) {
    console.error('✗ Failed to send status update email:', error.message);
    return false;
  }
}

/**
 * Send SMS via Email Gateway (Placeholder for Twilio)
 * @param {String} phoneNumber - Phone number
 * @param {String} message - SMS message
 * @returns {Promise<Boolean>}
 */
async function sendSMS(phoneNumber, message) {
  try {
    // This is a placeholder - implement with Twilio for actual SMS
    console.log(`📱 SMS to ${phoneNumber}: ${message}`);
    // TODO: Integrate with Twilio API
    return true;
  } catch (error) {
    console.error('✗ Failed to send SMS:', error.message);
    return false;
  }
}

/**
 * Send Bulk Email
 * @param {Array} recipients - Array of email addresses
 * @param {String} subject - Email subject
 * @param {String} html - HTML content
 * @returns {Promise<Boolean>}
 */
async function sendBulkEmail(recipients, subject, html) {
  try {
    for (const email of recipients) {
      await transporter.sendMail({
        from: process.env.EMAIL_FROM || process.env.EMAIL_USER,
        to: email,
        subject,
        html
      });
    }
    console.log(`✓ Bulk email sent to ${recipients.length} recipients`);
    return true;
  } catch (error) {
    console.error('✗ Failed to send bulk email:', error.message);
    return false;
  }
}

// ==================== EXPORTS ====================

module.exports = {
  sendOrderNotification,
  sendOrderConfirmation,
  sendWelcomeEmail,
  sendStatusUpdateEmail,
  sendSMS,
  sendBulkEmail,
  transporter
};
