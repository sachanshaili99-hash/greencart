import Address from '../models/Address.js';
import { isValidEmail, normalizeEmail } from '../utils/validators.js';

// POST /api/address/add (User)
export const addAddress = async (req, res, next) => {
    try {
        const payload = req.body?.address || req.body || {};

        const fields = {
            firstName: typeof payload.firstName === 'string' ? payload.firstName.trim() : '',
            lastName: typeof payload.lastName === 'string' ? payload.lastName.trim() : '',
            email: normalizeEmail(payload.email),
            street: typeof payload.street === 'string' ? payload.street.trim() : '',
            city: typeof payload.city === 'string' ? payload.city.trim() : '',
            state: typeof payload.state === 'string' ? payload.state.trim() : '',
            zipcode: payload.zipcode !== undefined && payload.zipcode !== null
                ? String(payload.zipcode).trim()
                : '',
            country: typeof payload.country === 'string' ? payload.country.trim() : '',
            phone: typeof payload.phone === 'string' ? payload.phone.trim() : '',
        };

        const missing = Object.entries(fields)
            .filter(([, value]) => !value)
            .map(([key]) => key);

        if (missing.length > 0) {
            return res.status(400).json({
                success: false,
                message: `Missing required address fields: ${missing.join(', ')}.`,
            });
        }

        if (!isValidEmail(fields.email)) {
            return res.status(400).json({
                success: false,
                message: 'Please provide a valid email address.',
            });
        }

        const address = await Address.create({
            ...fields,
            userId: req.userId,
        });

        return res.status(201).json({
            success: true,
            message: 'Address added successfully.',
            address,
        });
    } catch (error) {
        return next(error);
    }
};

// GET /api/address/get (User)
export const getAddresses = async (req, res, next) => {
    try {
        const addresses = await Address.find({ userId: req.userId }).sort({
            createdAt: -1,
        });

        return res.json({
            success: true,
            addresses,
        });
    } catch (error) {
        return next(error);
    }
};
