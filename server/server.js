import 'dotenv/config';
import express from 'express';
import cookieParser from 'cookie-parser';
import cors from 'cors';
import helmet from 'helmet';
import { rateLimit } from 'express-rate-limit';
import mongoose from 'mongoose';
import path from 'path';
import { fileURLToPath } from 'url';

import connectDB from './configs/db.js';
import { connectCloudinary } from './configs/cloudinary.js';
import { getAllowedOrigins } from './configs/env.js';
import { errorHandler, notFoundHandler } from './middlewares/errorHandler.js';

import userRouter from './routes/userRoute.js';
import sellerRouter from './routes/sellerRoute.js';
import productRouter from './routes/productRoute.js';
import cartRouter from './routes/cartRoute.js';
import addressRouter from './routes/addressRoute.js';
import orderRouter from './routes/orderRoute.js';
import newsletterRouter from './routes/newsletterRoute.js';
import { stripeWebhook } from './controllers/orderController.js';

const app = express();
const port = process.env.PORT || 4000;

app.set('trust proxy', 1);

// Security headers
app.use(
    helmet({
        crossOriginResourcePolicy: { policy: 'cross-origin' },
    })
);

// CORS configuration
const allowedOrigins = getAllowedOrigins();
app.use(
    cors({
        origin(origin, callback) {
            if (!origin) return callback(null, true);
            const normalized = origin.replace(/\/+$/, '');
            if (allowedOrigins.includes(normalized)) {
                return callback(null, true);
            }
            const err = new Error('Not allowed by CORS');
            err.statusCode = 403;
            return callback(err);
        },
        credentials: true,
    })
);

// Stripe webhook MUST receive raw body before express.json()
app.post(
    '/api/order/webhook',
    express.raw({ type: 'application/json' }),
    stripeWebhook
);

// Body & cookie parsing
app.use(express.json({ limit: '1mb' }));
app.use(express.urlencoded({ extended: true, limit: '1mb' }));
app.use(cookieParser());

// Rate limiters
const authLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 50,
    standardHeaders: true,
    legacyHeaders: false,
    message: {
        success: false,
        message: 'Too many authentication attempts. Please try again later.',
    },
});

const apiLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 500,
    standardHeaders: true,
    legacyHeaders: false,
    message: {
        success: false,
        message: 'Too many requests. Please slow down.',
    },
});

app.use('/api', apiLimiter);

// Health checks
app.get('/', (_req, res) => res.send('API is working'));
app.get('/api/health', (_req, res) => {
    const dbState = mongoose.connection.readyState === 1 ? 'connected' : 'disconnected';
    res.status(dbState === 'connected' ? 200 : 503).json({
        success: dbState === 'connected',
        status: 'ok',
        database: dbState,
    });
});

// API Routes
app.use('/api/user/login', authLimiter);
app.use('/api/user/register', authLimiter);
app.use('/api/user/forgot-password', authLimiter);
app.use('/api/user/reset-password', authLimiter);
app.use('/api/seller/login', authLimiter);
app.use('/api/newsletter/subscribe', authLimiter);

app.use('/api/user', userRouter);
app.use('/api/seller', sellerRouter);
app.use('/api/product', productRouter);
app.use('/api/cart', cartRouter);
app.use('/api/address', addressRouter);
app.use('/api/order', orderRouter);
app.use('/api/newsletter', newsletterRouter);

// 404 & global error handling
app.use(notFoundHandler);
app.use(errorHandler);

const startServer = async () => {
    try {
        await connectDB();
        connectCloudinary();
        app.listen(port, () => {
            console.log(`Server is running on http://localhost:${port}`);
        });
    } catch (error) {
        console.error('Failed to start server:', error.message);
        process.exit(1);
    }
};

const currentFile = fileURLToPath(import.meta.url);
if (process.argv[1] && path.resolve(process.argv[1]) === path.resolve(currentFile)) {
    startServer();
}

export default app;
