// PUT /api/product/update (Seller)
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
            productData =
                typeof req.body?.productData === 'string'
                    ? JSON.parse(req.body.productData)
                    : req.body?.productData || req.body;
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
            ? productData.name.trim() : product.name;
        const category = typeof productData.category === 'string'
            ? productData.category.trim() : product.category;
        const price = Number(productData.price ?? product.price);
        const offerPrice = Number(productData.offerPrice ?? product.offerPrice);

        if (!name || !category || !Number.isFinite(price) ||
            !Number.isFinite(offerPrice) || price < 0 ||
            offerPrice < 0 || offerPrice > price) {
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
                : String(productData.description).split('\n').filter(Boolean);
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
                    uploadBufferToCloudinary(file.buffer, 'greencart/products')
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

// DELETE /api/product/delete (Seller)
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