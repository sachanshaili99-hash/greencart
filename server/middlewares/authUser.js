import jwt from 'jsonwebtoken';
import { getJwtSecret } from '../configs/env.js';

const authUser = async (req, res, next) => {
    const token = req.cookies?.token;

    if (!token) {
        return res.status(401).json({
            success: false,
            message: 'Not authorized. Please log in.',
        });
    }

    try {
        const decoded = jwt.verify(token, getJwtSecret());

        if (!decoded?.id || decoded.role !== 'user') {
            return res.status(401).json({
                success: false,
                message: 'Invalid authentication token.',
            });
        }

        req.userId = decoded.id;
        return next();
    } catch (error) {
        return res.status(401).json({
            success: false,
            message: error.name === 'TokenExpiredError'
                ? 'Session expired. Please log in again.'
                : 'Invalid authentication token.',
        });
    }
};

export default authUser;
