import mongoose from "mongoose"
import dotenv from "dotenv"

dotenv.config()

const connectToDB = async () => {
    try {
        await mongoose.connect(process.env.MONGODB_URL)
        console.log("Successfully connected to mongoDB");
    } catch (error) {
        console.log("Error connecting to mongoDB: ",error);
        process.exit(1)
    }
}

export default connectToDB