import mongoose, { Schema } from "mongoose"


const projectSchema = new mongoose.Schema({

    name: {
        type:String,
        required : true,
        unique: true
    },
    description: {
        type:String,
    },
    // will be created by a user, so pass it's reference
    createdBy : {
        type: Schema.Types.ObjectId,
        ref: "User",
        required : true
    }

    // To get createdAt, updatedAt fields from {timeStamps: true}
},{timestamps: true})


export const Project = mongoose.model("Project",projectSchema)