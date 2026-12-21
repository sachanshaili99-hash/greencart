import { v2 as cloudinary } from 'cloudinary';

export const isCloudinaryConfigured = () => {
    return Boolean(
        process.env.CLOUDINARY_CLOUD_NAME &&
        process.env.CLOUDINARY_API_KEY &&
        process.env.CLOUDINARY_API_SECRET
    );
};

export const connectCloudinary = () => {
    if (!isCloudinaryConfigured()) {
        console.warn('Cloudinary credentials not configured; image uploads are disabled until set.');
        return false;
    }

    cloudinary.config({
        cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
        api_key: process.env.CLOUDINARY_API_KEY,
        api_secret: process.env.CLOUDINARY_API_SECRET,
        secure: true,
    });

    console.log('Cloudinary Configured');
    return true;
};

export const uploadBufferToCloudinary = (buffer, folder = 'greencart/products') => {
    return new Promise((resolve, reject) => {
        const stream = cloudinary.uploader.upload_stream(
            { folder, resource_type: 'image' },
            (error, result) => {
                if (error) return reject(error);
                resolve(result.secure_url);
            }
        );
        stream.end(buffer);
    });
};

export default cloudinary;
