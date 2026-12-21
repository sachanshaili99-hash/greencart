import Order from '../models/Order.js';
import Product from '../models/Product.js';
import Address from '../models/Address.js';
import User from '../models/User.js';
import { getPrimaryClientUrl, getStripeClient } from '../configs/env.js';
import { isValidObjectId } from '../utils/validators.js';

const TAX_RATE = 0.02;

const roundCurrency = (value) => Math.round(value * 100) / 100;

const buildValidatedOrder = async (userId, rawItems, addressId) => {
    if (!isValidObjectId(addressId)) {
        const err = new Error('Please select a valid delivery address.');
        err.statusCode = 400;
        throw err;
    }

    const addressDoc = await Address.findOne({ _id: addressId, userId });
    if (!addressDoc) {
        const err = new Error('Selected delivery address was not found.');
        err.statusCode = 404;
        throw err;
    }

    if (!Array.isArray(rawItems) || rawItems.length === 0) {
        const err = new Error('Your cart is empty.');
        err.statusCode = 400;
        throw err;
    }

    const quantityByProductId = new Map();
    for (const item of rawItems) {
        const productId = String(item?.product || '');
        const qty = Math.floor(Number(item?.quantity));

        if (!isValidObjectId(productId) || !Number.isFinite(qty) || qty < 1 || qty > 999) {
            const err = new Error('Invalid order item or quantity.');
            err.statusCode = 400;
            throw err;
        }

        quantityByProductId.set(productId, (quantityByProductId.get(productId) || 0) + qty);
    }

    const productIds = Array.from(quantityByProductId.keys());
    const products = await Product.find({ _id: { $in: productIds } });
    const productMap = new Map(products.map((p) => [String(p._id), p]));

    const validatedItems = [];
    const lineData = [];
    let subtotal = 0;

    for (const [productId, quantity] of quantityByProductId.entries()) {
        const product = productMap.get(productId);
        if (!product) {
            const err = new Error('One or more products in your cart no longer exist.');
            err.statusCode = 404;
            throw err;
        }

        if (!product.inStock) {
            const err = new Error(`${product.name} is currently out of stock.`);
            err.statusCode = 400;
            throw err;
        }

        subtotal += product.offerPrice * quantity;
        validatedItems.push({ product: product._id, quantity });
        lineData.push({
            name: product.name,
            unitPrice: product.offerPrice,
            quantity,
        });
    }

    const tax = roundCurrency(subtotal * TAX_RATE);
    const amount = roundCurrency(subtotal + tax);

    return {
        addressDoc,
        validatedItems,
        lineData,
        subtotal: roundCurrency(subtotal),
        tax,
        amount,
    };
};

// POST /api/order/cod (User)
export const placeOrderCOD = async (req, res, next) => {
    try {
        const { items, address } = req.body || {};

        const { validatedItems, amount, addressDoc } = await buildValidatedOrder(
            req.userId,
            items,
            address
        );

        const order = await Order.create({
            userId: req.userId,
            items: validatedItems,
            amount,
            address: addressDoc._id,
            paymentType: 'COD',
            isPaid: false,
            status: 'Order Placed',
        });

        await User.findByIdAndUpdate(req.userId, { cartItems: {} });

        return res.status(201).json({
            success: true,
            message: 'Order placed successfully.',
            order,
        });
    } catch (error) {
        return next(error);
    }
};

// POST /api/order/stripe (User)
export const placeOrderStripe = async (req, res, next) => {
    try {
        const stripe = getStripeClient();
        if (!stripe) {
            return res.status(503).json({
                success: false,
                message: 'Online payments are not configured yet. Please use Cash on Delivery or configure STRIPE_SECRET_KEY.',
            });
        }

        const { items, address } = req.body || {};
        const { validatedItems, lineData, tax, amount, addressDoc } = await buildValidatedOrder(
            req.userId,
            items,
            address
        );

        const currency = (process.env.STRIPE_CURRENCY || 'usd').trim().toLowerCase();
        const origin = getPrimaryClientUrl(req);

        const order = await Order.create({
            userId: req.userId,
            items: validatedItems,
            amount,
            address: addressDoc._id,
            paymentType: 'Online',
            isPaid: false,
            status: 'Order Placed',
        });

        const lineItems = lineData.map((item) => ({
            price_data: {
                currency,
                product_data: {
                    name: item.name,
                },
                unit_amount: Math.round(item.unitPrice * 100),
            },
            quantity: item.quantity,
        }));

        if (tax > 0) {
            lineItems.push({
                price_data: {
                    currency,
                    product_data: {
                        name: 'Tax (2%)',
                    },
                    unit_amount: Math.round(tax * 100),
                },
                quantity: 1,
            });
        }

        try {
            const session = await stripe.checkout.sessions.create({
                line_items: lineItems,
                mode: 'payment',
                success_url: `${origin}/my-orders`,
                cancel_url: `${origin}/cart`,
                metadata: {
                    orderId: String(order._id),
                    userId: String(req.userId),
                },
            });

            order.stripeSessionId = session.id;
            await order.save();

            return res.json({
                success: true,
                url: session.url,
            });
        } catch (stripeError) {
            await Order.findByIdAndDelete(order._id);
            throw stripeError;
        }
    } catch (error) {
        return next(error);
    }
};

// POST /api/order/webhook (Stripe Raw Body)
export const stripeWebhook = async (req, res) => {
    const stripe = getStripeClient();
    const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;

    if (!stripe || !webhookSecret) {
        return res.status(503).json({
            success: false,
            message: 'Stripe webhook is not configured.',
        });
    }

    const sig = req.headers['stripe-signature'];
    if (!sig) {
        return res.status(400).send('Missing stripe-signature header');
    }

    let event;
    try {
        event = stripe.webhooks.constructEvent(req.body, sig, webhookSecret);
    } catch (err) {
        console.error('Stripe webhook signature verification failed:', err.message);
        return res.status(400).send(`Webhook Error: ${err.message}`);
    }

    try {
        switch (event.type) {
            case 'checkout.session.completed': {
                const session = event.data.object;
                const { orderId, userId } = session.metadata || {};

                if (orderId && isValidObjectId(orderId)) {
                    await Order.findByIdAndUpdate(orderId, { isPaid: true });
                }
                if (userId && isValidObjectId(userId)) {
                    await User.findByIdAndUpdate(userId, { cartItems: {} });
                }
                break;
            }
            case 'checkout.session.expired': {
                const session = event.data.object;
                const { orderId } = session.metadata || {};
                if (orderId && isValidObjectId(orderId)) {
                    await Order.findOneAndDelete({ _id: orderId, isPaid: false });
                }
                break;
            }
            case 'payment_intent.payment_failed': {
                const paymentIntent = event.data.object;
                const sessions = await stripe.checkout.sessions.list({
                    payment_intent: paymentIntent.id,
                    limit: 1,
                });
                const orderId = sessions.data[0]?.metadata?.orderId;
                if (orderId && isValidObjectId(orderId)) {
                    await Order.findOneAndDelete({ _id: orderId, isPaid: false });
                }
                break;
            }
            default:
                break;
        }

        return res.json({ received: true });
    } catch (err) {
        console.error('Stripe webhook processing error:', err.message);
        return res.status(500).json({ error: 'Webhook handler failed' });
    }
};

// GET /api/order/user (User)
export const getUserOrders = async (req, res, next) => {
    try {
        const orders = await Order.find({
            userId: req.userId,
            $or: [{ paymentType: 'COD' }, { isPaid: true }],
        })
            .populate('items.product address')
            .sort({ createdAt: -1 });

        return res.json({ success: true, orders });
    } catch (error) {
        return next(error);
    }
};

// GET /api/order/seller (Seller)
export const getAllOrders = async (_req, res, next) => {
    try {
        const orders = await Order.find({
            $or: [{ paymentType: 'COD' }, { isPaid: true }],
        })
            .populate('items.product address')
            .sort({ createdAt: -1 });

        return res.json({ success: true, orders });
    } catch (error) {
        return next(error);
    }
};
