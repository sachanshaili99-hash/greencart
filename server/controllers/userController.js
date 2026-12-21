import crypto from 'crypto';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import {
    getClearCookieOptions,
    getCookieOptions,
    getJwtSecret,
    getPrimaryClientUrl,
} from '../configs/env.js';
import { isMailerConfigured, sendPasswordResetEmail } from '../configs/mailer.js';
import { isValidEmail, normalizeEmail } from '../utils/validators.js';

const RESET_TOKEN_TTL_MS = 15 * 60 * 1000; // 15 minutes
const GENERIC_RESET_MESSAGE =
    'If an account with that email exists, a password reset link has been sent.';

const signUserToken = (userId) =>
    jwt.sign({ id: userId, role: 'user' }, getJwtSecret(), { expiresIn: '7d' });

const sanitizeUser = (user) => ({
    _id: user._id,
    name: user.name,
    email: user.email,
    cartItems: user.cartItems || {},
});

// POST /api/user/register
export const register = async (req, res, next) => {
    try {
        const name = typeof req.body?.name === 'string' ? req.body.name.trim() : '';
        const email = normalizeEmail(req.body?.email);
        const password = typeof req.body?.password === 'string' ? req.body.password : '';

        if (!name || !email || !password) {
            return res.status(400).json({
                success: false,
                message: 'Name, email, and password are required.',
            });
        }

        if (name.length < 2) {
            return res.status(400).json({
                success: false,
                message: 'Name must be at least 2 characters.',
            });
        }

        if (!isValidEmail(email)) {
            return res.status(400).json({
                success: false,
                message: 'Please enter a valid email address.',
            });
        }

        if (password.length < 6) {
            return res.status(400).json({
                success: false,
                message: 'Password must be at least 6 characters.',
            });
        }

        const existingUser = await User.findOne({ email });
        if (existingUser) {
            return res.status(409).json({
                success: false,
                message: 'An account with this email already exists.',
            });
        }

        const hashedPassword = await bcrypt.hash(password, 10);
        const user = await User.create({
            name,
            email,
            password: hashedPassword,
        });

        const token = signUserToken(user._id);
        res.cookie('token', token, getCookieOptions());

        return res.status(201).json({
            success: true,
            user: sanitizeUser(user),
        });
    } catch (error) {
        return next(error);
    }
};

// POST /api/user/login
export const login = async (req, res, next) => {
    try {
        const email = normalizeEmail(req.body?.email);
        const password = typeof req.body?.password === 'string' ? req.body.password : '';

        if (!email || !password) {
            return res.status(400).json({
                success: false,
                message: 'Email and password are required.',
            });
        }

        const user = await User.findOne({ email }).select('+password');
        if (!user) {
            return res.status(401).json({
                success: false,
                message: 'Invalid email or password.',
            });
        }

        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) {
            return res.status(401).json({
                success: false,
                message: 'Invalid email or password.',
            });
        }

        const token = signUserToken(user._id);
        res.cookie('token', token, getCookieOptions());

        return res.json({
            success: true,
            user: sanitizeUser(user),
        });
    } catch (error) {
        return next(error);
    }
};

// GET /api/user/is-auth
export const isAuth = async (req, res, next) => {
    try {
        const user = await User.findById(req.userId);
        if (!user) {
            return res.status(401).json({
                success: false,
                message: 'User not found.',
            });
        }

        return res.json({
            success: true,
            user: sanitizeUser(user),
        });
    } catch (error) {
        return next(error);
    }
};

// POST /api/user/logout
export const logout = async (_req, res, next) => {
    try {
        res.clearCookie('token', getClearCookieOptions());
        return res.json({
            success: true,
            message: 'Logged out successfully.',
        });
    } catch (error) {
        return next(error);
    }
};

// POST /api/user/forgot-password
export const forgotPassword = async (req, res, next) => {
    try {
        const email = normalizeEmail(req.body?.email);

        if (!isValidEmail(email)) {
            return res.status(400).json({
                success: false,
                message: 'Please enter a valid email address.',
            });
        }

        if (!isMailerConfigured()) {
            return res.status(503).json({
                success: false,
                message: 'Email service is not configured on the server.',
            });
        }

        const user = await User.findOne({ email });
        if (!user) {
            return res.json({
                success: true,
                message: GENERIC_RESET_MESSAGE,
            });
        }

        const rawToken = crypto.randomBytes(32).toString('hex');
        const hashedToken = crypto
            .createHash('sha256')
            .update(rawToken)
            .digest('hex');

        user.resetPasswordToken = hashedToken;
        user.resetPasswordExpires = new Date(Date.now() + RESET_TOKEN_TTL_MS);
        await user.save();

        const resetUrl = `${getPrimaryClientUrl(req)}/reset-password/${rawToken}`;

        try {
            await sendPasswordResetEmail({ to: user.email, resetUrl });
        } catch (mailError) {
            user.resetPasswordToken = undefined;
            user.resetPasswordExpires = undefined;
            await user.save();

            console.error('Password reset email error:', mailError.message);
            return res.status(502).json({
                success: false,
                message: 'Unable to send password reset email. Please try again later.',
            });
        }

        return res.json({
            success: true,
            message: GENERIC_RESET_MESSAGE,
        });
    } catch (error) {
        return next(error);
    }
};

// POST /api/user/reset-password
export const resetPassword = async (req, res, next) => {
    try {
        const token = typeof req.body?.token === 'string' ? req.body.token.trim() : '';
        const password = typeof req.body?.password === 'string' ? req.body.password : '';

        if (!token || !password) {
            return res.status(400).json({
                success: false,
                message: 'Reset token and new password are required.',
            });
        }

        if (password.length < 6) {
            return res.status(400).json({
                success: false,
                message: 'Password must be at least 6 characters.',
            });
        }

        const hashedToken = crypto
            .createHash('sha256')
            .update(token)
            .digest('hex');

        const user = await User.findOne({
            resetPasswordToken: hashedToken,
            resetPasswordExpires: { $gt: new Date() },
        }).select('+resetPasswordToken +resetPasswordExpires');

        if (!user) {
            return res.status(400).json({
                success: false,
                message: 'Password reset link is invalid or has expired.',
            });
        }

        user.password = await bcrypt.hash(password, 10);
        user.resetPasswordToken = undefined;
        user.resetPasswordExpires = undefined;
        await user.save();

        return res.json({
            success: true,
            message: 'Password reset successfully. You can now log in.',
        });
    } catch (error) {
        return next(error);
    }
};
