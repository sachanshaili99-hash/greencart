// Maps existing bundled product images by filename so seeded MongoDB records
// work identically before and after Cloudinary URLs are uploaded.
const assetModules = import.meta.glob('../assets/*.{png,jpg,jpeg,webp,gif,avif,svg}', {
    eager: true,
    import: 'default',
});

const assetByFilename = Object.entries(assetModules).reduce((acc, [filePath, url]) => {
    const filename = filePath.split('/').pop();
    if (filename) acc[filename] = url;
    return acc;
}, {});

export const resolveImage = (image) => {
    if (!image || typeof image !== 'string') return '';
    if (
        image.startsWith('http://') ||
        image.startsWith('https://') ||
        image.startsWith('data:') ||
        image.startsWith('blob:') ||
        image.startsWith('/')
    ) {
        return image;
    }
    return assetByFilename[image] || image;
};
