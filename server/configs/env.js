import Stripe from 'stripe';

export const isProduction = () => process.env.NODE_ENV === 'production';

export const getJwtSecret = () => {
    const secret = process.env.JWT_SECRET;
    if (!secret) {
        const err = new Error('JWT_SECRET is not configured on the server');
        err.statusCode = 500;
        throw err;
    }
    return secret;
};

export const getCookieOptions = () => ({
    httpOnly: true,
    secure: isProduction(),
    sameSite: isProduction() ? 'none' : 'lax',
    maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
    path: '/',
});

export const getClearCookieOptions = () => ({
    httpOnly: true,
    secure: isProduction(),
    sameSite: isProduction() ? 'none' : 'lax',
    path: '/',
});

export const getAllowedOrigins = () => {
    const raw = process.env.CLIENT_URL || 'http://localhost:5173';
    return raw
        .split(',')
        .map((origin) => origin.trim().replace(/\/+$/, ''))
        .filter(Boolean);
};

export const getPrimaryClientUrl = (req) => {
    const originHeader = req?.headers?.origin;
    const allowed = getAllowedOrigins();
    if (originHeader && allowed.includes(originHeader.replace(/\/+$/, ''))) {
        return originHeader.replace(/\/+$/, '');
    }
    return allowed[0] || 'http://localhost:5173';
};

export const isStripeConfigured = () => Boolean(process.env.STRIPE_SECRET_KEY);

export const getStripeClient = () => {
    if (!isStripeConfigured()) {
        return null;
    }
    return new Stripe(process.env.STRIPE_SECRET_KEY);
};
