import express from 'express';
import { upload } from '../configs/multer.js';
import authSeller from '../middlewares/authSeller.js';

import {
    addProduct,
    changeStock,
    productById,
    productList,
    updateProduct,
    deleteProduct,
} from '../controllers/productController.js';

const productRouter = express.Router();

// Add Product
productRouter.post(
    '/add',
    authSeller,
    upload.array('images', 4),
    addProduct
);

// Get Product List
productRouter.get('/list', productList);

// Change Product Stock
productRouter.post('/stock', authSeller, changeStock);

// Update Product
productRouter.post(
    '/update',
    authSeller,
    upload.array('images', 4),
    updateProduct
);

// Delete Product
productRouter.post('/delete', authSeller, deleteProduct);

// Get Product By ID
productRouter.get('/:id', productById);

export default productRouter;