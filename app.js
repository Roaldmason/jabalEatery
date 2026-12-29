/* ============================================================
   NOTE (see CHANGES_DOCUMENTATION.md §B): this file is an unused
   ESM skeleton. It imports ./routes, ./config and ./middleware
   files that do not exist in this repo, and package.json runs
   server.js instead — so this file is never executed by any
   page. It was left in place (not deleted) pending the backend
   restructure; do not run it as-is.
   ============================================================ */
import express from 'express';
import helmet from 'helmet';
import cors from 'cors';
import morgan from 'morgan';
import twilioRoutes from "./routes/twilio.js";
import cookieParser from 'cookie-parser';
import passport from 'passport';
import { env } from './config/env.js';
import { connectDb } from './config/db.js';
import apiRoutes from './routes/index.js';
import { errorHandler } from './middleware/error.middleware.js';

const app = express();
app.use('/api/sms', twilioRoutes);
app.use(passport.initialize());

// Paystack webhook needs raw body for signature verification
app.use((req, res, next) => {
  if (req.originalUrl === '/api/payments/paystack/webhook') {
    let data = '';
    req.setEncoding('utf8');
    req.on('data', (chunk) => { data += chunk; });
    req.on('end', () => {
      req.rawBody = data;
      try {
        req.body = data ? JSON.parse(data) : {};
      } catch (_) {
        req.body = {};
      }
      next();
    });
  } else {
    next();
  }
});

app.use(helmet());
app.use(
  cors({
    origin: env.frontendUrl,
    credentials: true
  })
);
app.use(morgan(env.nodeEnv === 'production' ? 'combined' : 'dev'));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser(env.cookieSecret));

app.get('/health', (req, res) => {
  res.json({ ok: true });
});

app.use('/api', apiRoutes);

app.use(errorHandler);

export async function createApp() {
  await connectDb();
  return app;
}

