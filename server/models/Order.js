import mongoose from 'mongoose';

const orderItemSchema = new mongoose.Schema({
    product: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Product',
        required: true,
    },
    quantity: {
        type: Number,
        required: true,
        min: [1, 'Quantity must be at least 1'],
    },
});

const orderSchema = new mongoose.Schema(
    {
        userId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User',
            required: true,
            index: true,
        },
        items: {
            type: [orderItemSchema],
            required: true,
            validate: {
                validator: (arr) => Array.isArray(arr) && arr.length > 0,
                message: 'Order must contain at least one item',
            },
        },
        amount: {
            type: Number,
            required: true,
            min: [0, 'Order amount must be non-negative'],
        },
        address: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Address',
            required: true,
        },
        status: {
            type: String,
            enum: ['Order Placed', 'Packing', 'Shipped', 'Out for Delivery', 'Delivered', 'Cancelled'],
            default: 'Order Placed',
        },
        paymentType: {
            type: String,
            enum: ['COD', 'Online'],
            required: true,
        },
        isPaid: {
            type: Boolean,
            default: false,
        },
        stripeSessionId: {
            type: String,
            sparse: true,
        },
    },
    {
        timestamps: true,
    }
);

const Order = mongoose.models.Order || mongoose.model('Order', orderSchema);

export default Order;
