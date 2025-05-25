import mongoose from "mongoose"
import { userRoles, userRolesEnum } from "../utils/constants.js"
import bcrypt from "bcryptjs"
import jwt from "jsonwebtoken"
import dotenv from "dotenv"
import crypto from "crypto"

dotenv.config()

const userSchema = new mongoose.Schema({
    avatar : {
        type : {
            url: String,
            localpath: String
        },
        default : {
            url : `https://placehold.co/600x400`,
            localpath: ""
        }
    },
    username: {
        type: String,
        required: true,
        lowercase : true,
        trim: true,
    },
    
    fullname: {
        type: String,
        required: true,
        lowercase : true,
        // remove white spaces from right and left
        trim: true,
        index: true
    },
    email:  {
        type: String,
        required: true,
        unique: true,
        lowecase: true,
        trim:true,
    },
    password:  {
        type: String,
        required: true
    },
    role: {
        type:String,
        enum: userRoles,
        default: userRolesEnum.MEMBER
    },
    isEmailVerified: {
        type: Boolean,
        default: false
    },
    refreshToken : {
        type: String
    },
    forgotPasswordToken : {
        type: String
    },
    forgotPasswordExpiry : {
        type: Date
    },
    emailVerificationToken : {
        type: String
    },
    emailVerificationExpiry : {
        type: Date
    }

},{timestamps: true})


// hook to hash password before saving to DB
userSchema.pre("save", async function(next) {
    if(this.isModified("password")){
        this.password = await bcrypt.hash(this.password,10)
    }
    next()
})


userSchema.methods.isPasswordCorrect = async (password) => {
    return await bcrypt.compare(password,this.password)
}

userSchema.methods.generateAccessToken = async () => {
    return jwt.sign({
        _id : this.id,
        username : this.username,
        email: this.email
    },process.env.ACCESS_TOKEN_SECRET ,
    {
        expiresIn : process.env.ACCESS_TOKEN_EXPIRY
    } )
}

userSchema.methods.generateRefreshToken = async () => {
    return jwt.sign({
        _id : this.id
    },process.env.REFRESH_TOKEN_SECRET ,
    {
        expiresIn : process.env.REFRESH_TOKEN_EXPIRY
    } )
}

userSchema.methods.generateTemporaryToken = () => {
    return crypto.randomBytes(32).toString("hex")
}


export const User = mongoose.model("User",userSchema)