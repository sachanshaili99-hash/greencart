import crypto from 'crypto';
import mongoose from 'mongoose';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const isValidEmail = (email) =>
    typeof email === 'string' && EMAIL_REGEX.test(email.trim());

export const normalizeEmail = (email) =>
    typeof email === 'string' ? email.trim().toLowerCase() : '';

export const isValidObjectId = (id) =>
    typeof id === 'string' && mongoose.Types.ObjectId.isValid(id);

export const safeEqual = (a, b) => {
    if (typeof a !== 'string' || typeof b !== 'string') return false;
    const bufA = Buffer.from(a);
    const bufB = Buffer.from(b);
    if (bufA.length !== bufB.length) return false;
    return crypto.timingSafeEqual(bufA, bufB);
};

export const escapeRegex = (str) =>
    str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
