import mongoose from "mongoose"
import dotenv from "dotenv"
import { LOGGER } from "../utils/logger.js"

dotenv.config()

const connectToDB = async () => {
    try {
        await mongoose.connect(process.env.MONGODB_URL)
        console.log(`${LOGGER.INFO}Successfully connected to mongoDB`);
    } catch (error) {
        console.log(`${LOGGER.ERROR}Error connecting to mongoDB: `,error);
        process.exit(1)
    }
}

export default connectToDB