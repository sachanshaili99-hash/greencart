import mongoose from 'mongoose';

const connectDB = async () => {
    const uri = process.env.MONGODB_URI;
    if (!uri) {
        throw new Error('MONGODB_URI is not defined in environment variables');
    }

    const dbName = process.env.DB_NAME || 'greencart';

    if (mongoose.connection.listenerCount('connected') === 0) {
        mongoose.connection.on('connected', () => {
            console.log(`Database Connected (${mongoose.connection.name})`);
        });
        mongoose.connection.on('error', (err) => {
            console.error('MongoDB connection error:', err.message);
        });
        mongoose.connection.on('disconnected', () => {
            console.warn('MongoDB disconnected');
        });
    }

    await mongoose.connect(uri, {
        dbName,
        serverSelectionTimeoutMS: 10000,
    });
};

export default connectDB;
