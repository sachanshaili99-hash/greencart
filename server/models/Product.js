import mongoose from 'mongoose';

const productSchema = new mongoose.Schema(
    {
        name: {
            type: String,
            required: [true, 'Product name is required'],
            trim: true,
            maxlength: [160, 'Product name cannot exceed 160 characters'],
        },
        description: {
            type: [String],
            required: [true, 'Product description is required'],
            validate: {
                validator: (arr) => Array.isArray(arr) && arr.length > 0,
                message: 'At least one description line is required',
            },
        },
        price: {
            type: Number,
            required: [true, 'Price is required'],
            min: [0, 'Price must be non-negative'],
        },
        offerPrice: {
            type: Number,
            required: [true, 'Offer price is required'],
            min: [0, 'Offer price must be non-negative'],
        },
        image: {
            type: [String],
            required: [true, 'At least one product image is required'],
            validate: {
                validator: (arr) => Array.isArray(arr) && arr.length > 0,
                message: 'At least one product image is required',
            },
        },
        category: {
            type: String,
            required: [true, 'Category is required'],
            trim: true,
            index: true,
        },
        inStock: {
            type: Boolean,
            default: true,
        },
        seedKey: {
            type: String,
            unique: true,
            sparse: true,
            select: false,
        },
    },
    {
        timestamps: true,
    }
);

const Product = mongoose.models.Product || mongoose.model('Product', productSchema);

export default Product;
