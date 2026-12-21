import jwt from 'jsonwebtoken';
import {
    getClearCookieOptions,
    getCookieOptions,
    getJwtSecret,
} from '../configs/env.js';
import { normalizeEmail, safeEqual } from '../utils/validators.js';

// POST /api/seller/login
export const sellerLogin = async (req, res, next) => {
    try {
        // Temporary diagnostic check
        console.log('Seller env check:', {
            emailLoaded: !!process.env.SELLER_EMAIL,
            passwordLoaded: !!process.env.SELLER_PASSWORD
        });

        const sellerEmail = normalizeEmail(process.env.SELLER_EMAIL);
        const sellerPassword = process.env.SELLER_PASSWORD;

        if (!sellerEmail || !sellerPassword) {
            return res.status(503).json({
                success: false,
                message: 'Seller credentials are not configured on the server.',
            });
        }

        const email = normalizeEmail(req.body?.email);
        const password = typeof req.body?.password === 'string' ? req.body.password : '';

        if (!email || !password) {
            return res.status(400).json({
                success: false,
                message: 'Email and password are required.',
            });
        }

        if (!safeEqual(email, sellerEmail) || !safeEqual(password, sellerPassword)) {
            return res.status(401).json({
                success: false,
                message: 'Invalid seller credentials.',
            });
        }

        const sellerToken = jwt.sign(
            { email: sellerEmail, role: 'seller' },
            getJwtSecret(),
            { expiresIn: '7d' }
        );

        res.cookie('sellerToken', sellerToken, getCookieOptions());

        return res.json({
            success: true,
            message: 'Seller logged in successfully.',
        });
    } catch (error) {
        return next(error);
    }
};

// GET /api/seller/is-auth
export const isSellerAuth = async (_req, res) => {
    return res.json({ success: true });
};

// POST /api/seller/logout
export const sellerLogout = async (_req, res, next) => {
    try {
        res.clearCookie('sellerToken', getClearCookieOptions());
        return res.json({
            success: true,
            message: 'Seller logged out successfully.',
        });
    } catch (error) {
        return next(error);
    }
};