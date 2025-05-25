import mongoose, { Schema } from "mongoose"
import { taskStatus, taskStatusEnum } from "../utils/constants.js"


const taskSchema = new mongoose.Schema({
    title : {
        type: String,
        required: true
    },
    description : {
        type: String
    },
    project : {
        type : Schema.Types.ObjectId,
        ref: "Project",
        required: true
    },
    assignedTo : {
        type : Schema.Types.ObjectId,
        ref:"User",
    },
    assignedBy : {
        type : Schema.Types.ObjectId,
        ref:"User",
    },
    status : {
       type: String,
       // enum is an array
       enum :  taskStatus,
       default : taskStatusEnum.TODO
    },
    // file will be on fileService, will be storing URL
    // S3, cloudinary, imagekit, Azure bucket
    // will be an array of attachments
    attachments : {
        // storing array of object
        type: [
            {
                url: String,
                // png, jpeg
                mimetype: String,
                size: Number
            }
        ],
        default: []
    }

},{timestamps:true})


export const Task = mongoose.model("Task",taskSchema)