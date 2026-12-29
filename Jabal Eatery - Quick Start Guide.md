# Jabal Eatery - Quick Start Guide

## 🚀 Get Started in 5 Minutes

### Prerequisites
- Node.js 14+ installed
- MongoDB (local or Atlas account)
- Gmail account with 2FA enabled

---

## Step 1: Frontend Setup (2 minutes)

### Replace Files
```bash
# Backup originals
cp admin-dashboard.html admin-dashboard.backup.html
cp app-main.js app-main.backup.js

# Copy fixed versions
cp admin-dashboard-FIXED.html admin-dashboard.html
cp app-main-FIXED.js app-main.js
```

### Test in Browser
```bash
# Open in browser
open home.html
# or
firefox home.html
```

---

## Step 2: Backend Setup (3 minutes)

### Install Dependencies
```bash
npm install
```

### Configure Environment
```bash
# Copy example to .env
cp .env.example .env

# Edit .env with your credentials
nano .env
```

### Required .env Values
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

### Start Server
```bash
npm run dev
# Output: ✓ Server running on port 5000
```

---

## Step 3: Test Everything

### Test Checkout Flow
1. Open home.html
2. Add item to cart
3. Click "Checkout"
4. Fill form and submit
5. Check admin email for order notification

### Test OTP Login
1. Click "Sign In"
2. Enter email or phone
3. Click "Send OTP"
4. Copy OTP from alert
5. Enter 6-digit code
6. Login successful ✓

### Test Admin Panel
1. Go to admin.html
2. Login with: admin@gmail.com / #Dollart1
3. Check Dashboard, Menu Items, Orders tabs
4. Add unlimited items to menu

---

## Gmail App Password Setup (Required)

### Step 1: Enable 2FA
1. Go to https://myaccount.google.com/security
2. Click "2-Step Verification"
3. Follow steps to enable

### Step 2: Generate App Password
1. Go to https://myaccount.google.com/apppasswords
2. Select "Mail" and "Windows Computer"
3. Copy 16-character password
4. Paste in .env as EMAIL_PASS

---

## MongoDB Setup (Choose One)

### Option A: Local MongoDB (Development)

```bash
# Install MongoDB
sudo apt-get install -y mongodb-org

# Start service
sudo systemctl start mongod

# Verify
mongosh
# Type: use jabal_eatery
# Type: show collections
# Type: exit
```

### Option B: MongoDB Atlas (Production)

1. Go to https://www.mongodb.com/cloud/atlas
2. Create account
3. Create cluster (free tier)
4. Get connection string
5. Add to .env:
   ```env
   MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/jabal_eatery
   ```

---

## Verify Everything Works

### Checklist
- [ ] Frontend files replaced
- [ ] Backend dependencies installed
- [ ] .env file configured
- [ ] MongoDB running
- [ ] Server started on port 5000
- [ ] Can add items to cart
- [ ] Checkout form works
- [ ] OTP login works
- [ ] Admin panel accessible
- [ ] Order email received

---

## Troubleshooting

### "Cannot find module 'nodemailer'"
```bash
npm install nodemailer
```

### "MongoDB connection error"
```bash
# Check if MongoDB is running
sudo systemctl status mongod

# Start if not running
sudo systemctl start mongod
```

### "Email not sending"
1. Check .env has correct credentials
2. Verify Gmail app password (not regular password)
3. Check spam folder
4. Review server logs

### "Port 5000 already in use"
```bash
# Kill process on port 5000
lsof -ti:5000 | xargs kill -9

# Or use different port
PORT=5001 npm run dev
```

---

## File Structure

```
jabal-eatery/
├── Frontend Files
│   ├── home.html (UPDATED)
│   ├── menu.html
│   ├── admin.html
│   ├── admin-dashboard.html (UPDATED)
│   ├── app-main.js (UPDATED)
│   └── style.css
│
├── Backend Files
│   ├── server.js (NEW)
│   ├── emailService.js (NEW)
│   ├── package.json (NEW)
│   ├── .env (NEW - configure this)
│   └── .env.example (NEW - reference)
│
└── Documentation
    ├── QUICK_START.md (THIS FILE)
    ├── CHANGES_SUMMARY.md
    └── DATABASE_HOSTING_AND_NODEMAILER_GUIDE.md
```

---

## What's Fixed

✅ **Reviews Removed** - No review functionality
✅ **Prices Fixed** - Consistent pricing across pages
✅ **Checkout Unified** - Same flow on home and menu
✅ **Unlimited Items** - Admin can add any number of items
✅ **Email Notifications** - Admin receives order emails
✅ **OTP Login Fixed** - Proper error handling and validation
✅ **Database Ready** - MongoDB integration
✅ **Backend API** - Full REST API for orders, users, products

---

## Next Steps

### For Development
1. Test all features locally
2. Check browser console for errors
3. Review server logs
4. Test with different browsers

### For Production
1. Deploy backend to Heroku/Railway
2. Set up MongoDB Atlas
3. Configure production email service
4. Enable HTTPS
5. Set NODE_ENV=production

---

## API Endpoints (Backend)

### Orders
- `POST /api/orders` - Create order
- `GET /api/orders` - Get all orders
- `GET /api/orders/:orderId` - Get single order
- `PUT /api/orders/:orderId/status` - Update status
- `DELETE /api/orders/:orderId` - Delete order

### Users
- `POST /api/users` - Create user
- `GET /api/users` - Get all users
- `GET /api/users/:userId` - Get user
- `PUT /api/users/:userId/balance` - Update balance

### Products
- `POST /api/products` - Create product
- `GET /api/products` - Get all products
- `PUT /api/products/:productId` - Update product
- `DELETE /api/products/:productId` - Delete product

### Stats
- `GET /api/stats` - Get dashboard statistics

---

## Support

### Common Issues
1. **Email not sending** → Check Gmail app password
2. **MongoDB error** → Ensure MongoDB is running
3. **Port error** → Change PORT in .env
4. **CORS error** → Check CORS_ORIGIN in .env

### Documentation
- See `DATABASE_HOSTING_AND_NODEMAILER_GUIDE.md` for detailed setup
- See `CHANGES_SUMMARY.md` for all changes made

---

## Testing Credentials

### Admin Login
- **Email:** admin@gmail.com
- **Password:** #Dollart1

### Test User (Create via signup)
- **Email:** test@example.com
- **Phone:** 0501234567
- **Password:** TestPass123

---

## Performance Tips

1. **Database Indexing** - Already configured in server.js
2. **Email Queue** - Consider Bull for production
3. **Caching** - Add Redis for session storage
4. **CDN** - Use CloudFlare for static files
5. **Monitoring** - Set up error tracking with Sentry

---

## Security Checklist

- [ ] Change JWT_SECRET in .env
- [ ] Use strong admin password
- [ ] Enable HTTPS in production
- [ ] Set secure CORS origins
- [ ] Use environment variables for secrets
- [ ] Add rate limiting
- [ ] Validate all user inputs
- [ ] Use HTTPS for API calls

---

**You're all set! 🎉**

Start with `npm run dev` and open home.html in your browser.

For detailed information, see the other documentation files.
