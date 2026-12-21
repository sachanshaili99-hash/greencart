import Product from '../models/Product.js';

import {
    isCloudinaryConfigured,
    uploadBufferToCloudinary,
} from '../configs/cloudinary.js';

import {
    escapeRegex,
    isValidObjectId,
} from '../utils/validators.js';

// Helper: Parse product data from JSON or FormData
const getProductData = (body) => {
    if (typeof body?.productData === 'string') {
        return JSON.parse(body.productData);
    }

    return body?.productData || body || {};
};

// POST /api/product/add (Seller)
export const addProduct = async (req, res, next) => {
    try {
        let productData;

        try {
            productData = getProductData(req.body);
        } catch {
            return res.status(400).json({
                success: false,
                message: 'Invalid product data.',
            });
        }

        const {
            name,
            description,
            category,
            price,
            offerPrice,
        } = productData;

        const cleanName = typeof name === 'string' ? name.trim() : '';
        const cleanCategory = typeof category === 'string'
            ? category.trim()
            : '';

        const cleanDescription = Array.isArray(description)
            ? description.map(item => String(item).trim()).filter(Boolean)
            : typeof description === 'string'
                ? description.split('\n').map(item => item.trim()).filter(Boolean)
                : [];

        const productPrice = Number(price);
        const productOfferPrice = Number(offerPrice);

        if (
            !cleanName ||
            !cleanCategory ||
            cleanDescription.length === 0 ||
            !Number.isFinite(productPrice) ||
            !Number.isFinite(productOfferPrice) ||
            productPrice < 0 ||
            productOfferPrice < 0 ||
            productOfferPrice > productPrice
        ) {
            return res.status(400).json({
                success: false,
                message: 'Please enter valid product details.',
            });
        }

        if (!req.files?.length) {
            return res.status(400).json({
                success: false,
                message: 'Please upload at least one product image.',
            });
        }

        if (!isCloudinaryConfigured()) {
            return res.status(503).json({
                success: false,
                message: 'Cloudinary is not configured.',
            });
        }

        const imageUrls = await Promise.all(
            req.files.map(file =>
                uploadBufferToCloudinary(file.buffer, 'greencart/products')
            )
        );

        const product = await Product.create({
            name: cleanName,
            description: cleanDescription,
            category: cleanCategory,
            price: productPrice,
            offerPrice: productOfferPrice,
            image: imageUrls,
        });

        return res.status(201).json({
            success: true,
            message: 'Product added successfully.',
            product,
        });
    } catch (error) {
        return next(error);
    }
};

// GET /api/product/list
export const productList = async (req, res, next) => {
    try {
        const filter = {};
        const search = typeof req.query.search === 'string'
            ? req.query.search.trim()
            : '';

        const category = typeof req.query.category === 'string'
            ? req.query.category.trim()
            : '';

        if (search) {
            const safeSearch = escapeRegex(search);

            filter.name = {
                $regex: safeSearch,
                $options: 'i',
            };
        }

        if (category) {
            filter.category = category;
        }

        const products = await Product.find(filter).sort({
            createdAt: -1,
        });

        return res.json({
            success: true,
            products,
        });
    } catch (error) {
        return next(error);
    }
};

// GET /api/product/:id
export const productById = async (req, res, next) => {
    try {
        const { id } = req.params;

        if (!isValidObjectId(id)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid product ID.',
            });
        }

        const product = await Product.findById(id);

        if (!product) {
            return res.status(404).json({
                success: false,
                message: 'Product not found.',
            });
        }

        return res.json({
            success: true,
            product,
        });
    } catch (error) {
        return next(error);
    }
};

// POST /api/product/stock (Seller)
export const changeStock = async (req, res, next) => {
    try {
        const { id, inStock } = req.body || {};

        if (!isValidObjectId(id)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid product ID.',
            });
        }

        if (typeof inStock !== 'boolean') {
            return res.status(400).json({
                success: false,
                message: 'Invalid stock value.',
            });
        }

        const product = await Product.findByIdAndUpdate(
            id,
            { inStock },
            { new: true, runValidators: true }
        );

        if (!product) {
            return res.status(404).json({
                success: false,
                message: 'Product not found.',
            });
        }

        return res.json({
            success: true,
            message: 'Stock updated successfully.',
            product,
        });
    } catch (error) {
        return next(error);
    }
};

// POST /api/product/update (Seller)
export const updateProduct = async (req, res, next) => {
    try {
        const { id } = req.body || {};

        if (!isValidObjectId(id)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid product ID.',
            });
        }

        let productData;

        try {
            productData = getProductData(req.body);
        } catch {
            return res.status(400).json({
                success: false,
                message: 'Invalid product data.',
            });
        }

        const product = await Product.findById(id);

        if (!product) {
            return res.status(404).json({
                success: false,
                message: 'Product not found.',
            });
        }

        const name = typeof productData.name === 'string'
            ? productData.name.trim()
            : product.name;

        const category = typeof productData.category === 'string'
            ? productData.category.trim()
            : product.category;

        const price = Number(productData.price ?? product.price);
        const offerPrice = Number(
            productData.offerPrice ?? product.offerPrice
        );

        if (
            !name ||
            !category ||
            !Number.isFinite(price) ||
            !Number.isFinite(offerPrice) ||
            price < 0 ||
            offerPrice < 0 ||
            offerPrice > price
        ) {
            return res.status(400).json({
                success: false,
                message: 'Please enter valid product details and prices.',
            });
        }

        product.name = name;
        product.category = category;
        product.price = price;
        product.offerPrice = offerPrice;

        if (productData.description !== undefined) {
            product.description = Array.isArray(productData.description)
                ? productData.description
                : String(productData.description)
                    .split('\n')
                    .map(item => item.trim())
                    .filter(Boolean);
        }

        if (req.files?.length) {
            if (!isCloudinaryConfigured()) {
                return res.status(503).json({
                    success: false,
                    message: 'Cloudinary is not configured.',
                });
            }

            product.image = await Promise.all(
                req.files.map(file =>
                    uploadBufferToCloudinary(
                        file.buffer,
                        'greencart/products'
                    )
                )
            );
        }

        await product.save();

        return res.json({
            success: true,
            message: 'Product updated successfully.',
            product,
        });
    } catch (error) {
        return next(error);
    }
};

// POST /api/product/delete (Seller)
export const deleteProduct = async (req, res, next) => {
    try {
        const { id } = req.body || {};

        if (!isValidObjectId(id)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid product ID.',
            });
        }

        const product = await Product.findByIdAndDelete(id);

        if (!product) {
            return res.status(404).json({
                success: false,
                message: 'Product not found.',
            });
        }

        return res.json({
            success: true,
            message: 'Product deleted successfully.',
        });
    } catch (error) {
        return next(error);
    }
};