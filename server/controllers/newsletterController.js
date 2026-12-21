import Subscriber from '../models/Subscriber.js';
import { isValidEmail, normalizeEmail } from '../utils/validators.js';

// POST /api/newsletter/subscribe (Public)
export const subscribe = async (req, res, next) => {
    try {
        const email = normalizeEmail(req.body?.email);

        if (!isValidEmail(email)) {
            return res.status(400).json({
                success: false,
                message: 'Please enter a valid email address.',
            });
        }

        const existing = await Subscriber.findOne({ email });
        if (existing) {
            return res.json({
                success: true,
                message: 'You are already subscribed to GreenCart updates.',
            });
        }

        await Subscriber.create({ email });

        return res.status(201).json({
            success: true,
            message: 'Subscribed successfully!',
        });
    } catch (error) {
        return next(error);
    }
};
