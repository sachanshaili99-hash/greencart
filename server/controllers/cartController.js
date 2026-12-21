import User from '../models/User.js';
import Product from '../models/Product.js';
import { isValidObjectId } from '../utils/validators.js';

// POST /api/cart/update (User)
export const updateCart = async (req, res, next) => {
    try {
        const rawCart = req.body?.cartItems;

        if (!rawCart || typeof rawCart !== 'object' || Array.isArray(rawCart)) {
            return res.status(400).json({
                success: false,
                message: 'cartItems must be an object mapping productId to quantity.',
            });
        }

        const sanitizedEntries = [];
        for (const [productId, quantity] of Object.entries(rawCart)) {
            if (!isValidObjectId(productId)) continue;
            const qty = Math.floor(Number(quantity));
            if (Number.isFinite(qty) && qty > 0 && qty <= 999) {
                sanitizedEntries.push([productId, qty]);
            }
        }

        const candidateIds = sanitizedEntries.map(([id]) => id);
        let validCart = {};

        if (candidateIds.length > 0) {
            const existingProducts = await Product.find({
                _id: { $in: candidateIds },
            }).select('_id');
            const validIdSet = new Set(existingProducts.map((p) => String(p._id)));

            for (const [productId, qty] of sanitizedEntries) {
                if (validIdSet.has(productId)) {
                    validCart[productId] = qty;
                }
            }
        }

        await User.findByIdAndUpdate(req.userId, { cartItems: validCart });

        return res.json({
            success: true,
            message: 'Cart updated.',
            cartItems: validCart,
        });
    } catch (error) {
        return next(error);
    }
};
