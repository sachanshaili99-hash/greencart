import jwt from 'jsonwebtoken';
import { getJwtSecret } from '../configs/env.js';

const authSeller = async (req, res, next) => {
    const sellerToken = req.cookies?.sellerToken;

    if (!sellerToken) {
        return res.status(401).json({
            success: false,
            message: 'Seller authentication required.',
        });
    }

    try {
        const decoded = jwt.verify(sellerToken, getJwtSecret());

        if (
            !decoded?.email ||
            decoded.role !== 'seller' ||
            !process.env.SELLER_EMAIL ||
            decoded.email !== process.env.SELLER_EMAIL.trim().toLowerCase()
        ) {
            return res.status(401).json({
                success: false,
                message: 'Not authorized as seller.',
            });
        }

        req.sellerEmail = decoded.email;
        return next();
    } catch (error) {
        return res.status(401).json({
            success: false,
            message: error.name === 'TokenExpiredError'
                ? 'Seller session expired. Please log in again.'
                : 'Invalid seller authentication token.',
        });
    }
};

export default authSeller;
