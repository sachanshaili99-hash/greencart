import 'dotenv/config';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import mongoose from 'mongoose';

import connectDB from '../configs/db.js';
import {
    connectCloudinary,
    isCloudinaryConfigured,
    uploadBufferToCloudinary,
} from '../configs/cloudinary.js';
import Product from '../models/Product.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const assetsDir = path.resolve(__dirname, '../../client/src/assets');
const assetsJsPath = path.join(assetsDir, 'assets.js');

/**
 * Reads existing dummyProducts directly from client/src/assets/assets.js
 * without duplicating product data or images.
 */
const loadDummyProductsFromClient = () => {
    const source = fs.readFileSync(assetsJsPath, 'utf8');

    // Extract ES import variable -> relative filename map
    const importMap = {};
    const importRegex = /^import\s+(\w+)\s+from\s+["']\.\/([^"']+)["'];?/gm;
    let match;
    while ((match = importRegex.exec(source)) !== null) {
        importMap[match[1]] = match[2];
    }

    // Extract dummyProducts array literal
    const marker = 'export const dummyProducts =';
    const startIdx = source.indexOf(marker);
    if (startIdx === -1) {
        throw new Error('Could not locate dummyProducts in client/src/assets/assets.js');
    }

    const arrayStart = source.indexOf('[', startIdx);
    const nextExportIdx = source.indexOf('export const dummyAddress', arrayStart);
    const arrayBlock = source
        .slice(arrayStart, nextExportIdx === -1 ? source.length : nextExportIdx)
        .replace(/;\s*$/, '')
        .trim();

    // Parse object entries safely by replacing known image identifiers with JSON strings
    const jsonLike = arrayBlock.replace(/\b([a-zA-Z_]\w*)\b/g, (token, _p1, offset, full) => {
        if (token in importMap) {
            // Avoid replacing property keys followed by ':'
            const prevChar = full[offset - 1];
            const afterSlice = full.slice(offset + token.length).trimStart();
            if (prevChar !== '"' && !afterSlice.startsWith(':')) {
                return JSON.stringify(importMap[token]);
            }
        }
        return token;
    });

    // eslint-disable-next-line no-new-func
    const parsed = new Function(`"use strict"; return (${jsonLike});`)();
    if (!Array.isArray(parsed) || parsed.length === 0) {
        throw new Error('Parsed dummyProducts array is empty');
    }
    return parsed;
};

const isDryRun = process.argv.includes('--dry-run');

const seedProducts = async () => {
    const products = loadDummyProductsFromClient();

    if (isDryRun) {
        console.log(`Dry run OK: parsed ${products.length} products.`);
        return;
    }

    await connectDB();
    const useCloudinary = connectCloudinary() && isCloudinaryConfigured();

    const uploadedCache = new Map();

    console.log(
        `Seeding ${products.length} products (${useCloudinary ? 'uploading images to Cloudinary' : 'preserving bundled asset filenames'})...`
    );

    let created = 0;
    let updated = 0;

    for (const item of products) {
        const resolvedImages = [];

        for (const imgName of item.image) {
            if (useCloudinary) {
                if (uploadedCache.has(imgName)) {
                    resolvedImages.push(uploadedCache.get(imgName));
                } else {
                    const localPath = path.join(assetsDir, imgName);
                    if (!fs.existsSync(localPath)) {
                        throw new Error(`Missing asset file: ${localPath}`);
                    }
                    const buffer = fs.readFileSync(localPath);
                    const secureUrl = await uploadBufferToCloudinary(
                        buffer,
                        'greencart/products'
                    );
                    uploadedCache.set(imgName, secureUrl);
                    resolvedImages.push(secureUrl);
                }
            } else {
                resolvedImages.push(imgName);
            }
        }

        const existing = await Product.findOne({ seedKey: item._id });
        const doc = {
            name: item.name,
            category: item.category,
            price: item.price,
            offerPrice: item.offerPrice,
            description: item.description,
            inStock: item.inStock ?? true,
            seedKey: item._id,
        };

        // Do not overwrite already-uploaded Cloudinary URLs when running without Cloudinary keys
        if (useCloudinary || !existing || !existing.image?.some((url) => url.startsWith('http'))) {
            doc.image = resolvedImages;
        }

        if (existing) {
            await Product.updateOne({ _id: existing._id }, { $set: doc });
            updated += 1;
        } else {
            await Product.create(doc);
            created += 1;
        }
    }

    console.log(`Seed complete: ${created} created, ${updated} updated.`);
};

seedProducts()
    .catch((err) => {
        console.error('Seeding failed:', err.message);
        process.exitCode = 1;
    })
    .finally(async () => {
        await mongoose.disconnect();
    });
