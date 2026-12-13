import mongoose from "mongoose";

const connectDB = async () => {
    try {
        mongoose.connection.on('connected', () => console.log
        ("Database Connected")
        );
        await mongoose.connect(process.env.MONGODB_URI,{serverSelectionTimeoutMS:10000,

        });
    } catch (error) {
        console.error(error);
    }
}

export default connectDB;