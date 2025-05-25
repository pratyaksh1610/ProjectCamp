import mongoose, { Schema } from "mongoose"


const projectNoteSchema = new mongoose.Schema({

    // to refer to another table/document
    // database relations, projectNote will be a part of a project
    project : {
        type : Schema.Types.ObjectId,
        // reference: name of table
        ref : "Project",
        required :  true
    },
    // created by which user
    createdBy : {
        type : Schema.Types.ObjectId,
        ref : "User",
        required : true
    },
    // content of project note
    content : {
        type: String,
        required: true
    }

},{timestamps:true})


export const ProjectNote = mongoose.model("ProjectNote", projectNoteSchema)