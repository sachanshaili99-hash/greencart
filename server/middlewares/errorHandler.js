import { isProduction } from '../configs/env.js';

export const notFoundHandler = (req, res) => {
    res.status(404).json({
        success: false,
        message: `Route not found: ${req.method} ${req.originalUrl}`,
    });
};

// eslint-disable-next-line no-unused-vars
export const errorHandler = (err, _req, res, _next) => {
    // Handle Multer upload errors cleanly
    if (err.name === 'MulterError') {
        const message =
            err.code === 'LIMIT_FILE_SIZE'
                ? 'Each image must be 5 MB or smaller.'
                : err.code === 'LIMIT_FILE_COUNT'
                  ? 'You can upload at most 4 images per product.'
                  : err.message;
        return res.status(400).json({ success: false, message });
    }

    // Handle Mongoose validation / cast / duplicate key errors
    if (err.name === 'ValidationError') {
        const message = Object.values(err.errors)
            .map((e) => e.message)
            .join(', ');
        return res.status(400).json({ success: false, message });
    }

    if (err.name === 'CastError') {
        return res.status(400).json({ success: false, message: 'Invalid resource ID.' });
    }

    if (err.code === 11000) {
        const field = Object.keys(err.keyPattern || {})[0] || 'field';
        return res.status(409).json({
            success: false,
            message: `A record with that ${field} already exists.`,
        });
    }

    const statusCode = err.statusCode || 500;
    const message =
        statusCode >= 500 && isProduction()
            ? 'Internal server error'
            : err.message || 'Internal server error';

    if (statusCode >= 500) {
        console.error('Server Error:', err.message);
    }

    return res.status(statusCode).json({ success: false, message });
};
