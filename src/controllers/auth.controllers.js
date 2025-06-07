import { validationResult } from "express-validator"
import { ApiError } from "../utils/ApiError.js"
import { statusCodes } from "../utils/status.js"
import { validationMessages } from "../validators/validationMessages.js"
import { LOGGER } from "../utils/logger.js"
import { User } from "../models/user.models.js"
import { sendEmailNodeMailer } from "../utils/mail.js"
import { ApiResponse } from "../utils/ApiResponse.js"
import { CONSTANTS_VALUES } from "../utils/constants.js"
import bcrypt from "bcryptjs"
import jwt from "jsonwebtoken"

export const registerUser =  async (req,res) => {
    
    console.log(LOGGER.INFO + "Inside register user, User has passed all validations")

    const {email, username, password} = req.body
    console.log(LOGGER.INFO,email,username,password);

    try {

        // find by email if user already exists
        const user  = await User.findOne({email})
        if(user) {
            console.log(LOGGER.INFO,user);
            res.status(statusCodes.FORBIDDEN).json(new ApiError(statusCodes.FORBIDDEN,{message: validationMessages.USER_ALREADY_REGISTERED},validationMessages.USER_ALREADY_REGISTERED))
        }


        // create a new user
        const createUser = await User.create({username,email,password})
        if(createUser) {
            console.log(LOGGER.INFO + validationMessages.USER_REGISTERED_SUCCESSFULLY);
            
            const verificationToken = createUser.generateTemporaryToken()
            console.log(LOGGER.INFO , "Set userVerification token " + verificationToken + " and token expiry to 10 minutes");
            
            createUser.emailVerificationToken = verificationToken
            
            // set 10 minutes expiry, after that can't verify the user
            createUser.emailVerificationExpiry = Date.now() + 10*60*1000
            await createUser.save()

            // send email using mailTrap
            const emailVerificationLink = `${process.env.BASE_URL}/v1/user/verify?token=${verificationToken}`
            console.log(LOGGER.INFO,email,emailVerificationLink);
            
            await sendEmailNodeMailer(email,emailVerificationLink) 

            res.status(statusCodes.CREATED).json(new ApiResponse(statusCodes.CREATED,{message :validationMessages.USER_REGISTERED_SUCCESSFULLY },validationMessages.USER_REGISTERED_SUCCESSFULLY))
        } else {
            res.status(statusCodes.INTERNAL_SERVER_ERROR).json(new ApiError(statusCodes.INTERNAL_SERVER_ERROR,{message: validationMessages.USER_REGISTRATION_FAILED},validationMessages.USER_REGISTRATION_FAILED))
        }   

    } catch (error) {
        console.log(LOGGER.ERROR + error);
        res.status(statusCodes.INTERNAL_SERVER_ERROR).json(new ApiError(statusCodes.INTERNAL_SERVER_ERROR,{message: validationMessages.USER_REGISTRATION_FAILED},validationMessages.USER_REGISTRATION_FAILED))
    }
}

export const verifyEmail = async(req,res) => {
    
    const {token} = req.query
    console.log(LOGGER.INFO + "Token recieved: ",token);

    try {
        // fetch user by token
        const fetchUser = await User.findOne({
            emailVerificationToken: token , 
            emailVerificationExpiry : {$gt : Date.now()}
        })
        console.log(fetchUser);
        
        if(fetchUser) {
            if(fetchUser.emailVerificationToken === token) {
                
                // reset the fields and save the user
                fetchUser.emailVerificationToken = undefined
                fetchUser.emailVerificationExpiry = undefined
                fetchUser.isEmailVerified = true
                await fetchUser.save()
                console.log(fetchUser)

                res.status(statusCodes.SUCCESS).json(new ApiResponse(statusCodes.SUCCESS,{message : validationMessages.USER_VERIFIED_SUCCESSFULLY},validationMessages.USER_VERIFIED_SUCCESSFULLY))

            }else {
                res.status(statusCodes.NOT_FOUND).json(new ApiError(statusCodes.NOT_FOUND,{message: validationMessages.USER_EMAIL_VERIFICATION_FAILED},validationMessages.USER_EMAIL_VERIFICATION_FAILED))
            }

        } else {
            res.status(statusCodes.NOT_FOUND).json(new ApiError(statusCodes.NOT_FOUND,{message: validationMessages.EMAIL_VERIFICATION_TOKEN_EXPIRED},validationMessages.EMAIL_VERIFICATION_TOKEN_EXPIRED))
        }

    } catch (error) {
        console.log(LOGGER.ERROR + error);
        res.status(statusCodes.INTERNAL_SERVER_ERROR).json(new ApiError(statusCodes.INTERNAL_SERVER_ERROR,{message: validationMessages.USER_EMAIL_VERIFICATION_FAILED},validationMessages.USER_EMAIL_VERIFICATION_FAILED))
    }
}


// if verification link/token expired
export const resendVerificationEmail = async(req,res) => {

    // if token expired
    const {email} = req.body

    try {
        const fetchUser = await User.findOne({email})
        if(fetchUser) {
            const token = fetchUser.generateTemporaryToken()
            console.log(LOGGER.INFO,"Token generated: ",token);

            fetchUser.emailVerificationToken = token
            fetchUser.emailVerificationExpiry = Date.now() + 10*60*1000

            await fetchUser.save()

            // send email using mailTrap
            const emailVerificationLink = `${process.env.BASE_URL}/v1/user/verify?token=${token}`
            console.log(LOGGER.INFO,email,emailVerificationLink);
            
            await sendEmailNodeMailer(email,emailVerificationLink) 

            res.status(statusCodes.SUCCESS).json(new ApiResponse(statusCodes.SUCCESS,
                {message :validationMessages.VERIFICATION_EMAIL_SENT },
                validationMessages.VERIFICATION_EMAIL_SENT))

        }else {
            res.status(statusCodes.NOT_FOUND).json(new ApiError(statusCodes.NOT_FOUND,{message: validationMessages.USER_NOT_REGISTERED},validationMessages.USER_NOT_REGISTERED))
        }
    } catch (error) {
        console.log(LOGGER.ERROR + error);
        res.status(statusCodes.INTERNAL_SERVER_ERROR).json(new ApiError(statusCodes.INTERNAL_SERVER_ERROR,{message: validationMessages.RESEND_VERIFICATION_EMAIL_FAILED},validationMessages.RESEND_VERIFICATION_EMAIL_FAILED))
    }

}

export const loginUser = async (req,res) => {

    const {email, password} = req.body

    console.log(LOGGER.INFO,"Inside loginUser route");
    
    try {
        // fetch by email
        const fetchUser = await User.findOne({email})
        
        if(!fetchUser || !fetchUser.isEmailVerified) {
            console.log(LOGGER.INFO ,"User is verified: ",fetchUser.isEmailVerified);
            
            // user not found / verified
            res.status(statusCodes.NOT_FOUND).json(new ApiError(statusCodes.NOT_FOUND,
                {message: validationMessages.USER_NOT_REGISTERED},
                validationMessages.USER_NOT_REGISTERED))
        }
        

        // match user password
        const isMatch = await bcrypt.compare(password,fetchUser.password)
        console.log(LOGGER.INFO + isMatch);
        
        if(isMatch) {

            const token = await fetchUser.generateAccessToken()
            
            fetchUser.refreshToken = token
            await fetchUser.save()
            
            // cookie-parser to control cookies
            const cookieOptions = {
            httpOnly: true,
            secure: true,
            maxAge: 24*60*60*1000
            }
            res.cookie(CONSTANTS_VALUES.TOKEN,token,cookieOptions)
            
            res.status(statusCodes.SUCCESS).json(new ApiResponse(statusCodes.SUCCESS,{
                user : {
                id : fetchUser._id,
                name: fetchUser.username
            }},
            validationMessages.USER_LOGGEDIN))

        }else {
            res.status(statusCodes.FORBIDDEN).json(new ApiError(statusCodes.FORBIDDEN,
                {message: validationMessages.USER_PASSWORD_INVALID},validationMessages.USER_PASSWORD_INVALID))
        }
        
    } catch (error) {
        console.log(LOGGER.ERROR + error);
        res.status(statusCodes.INTERNAL_SERVER_ERROR).json(new ApiError(statusCodes.INTERNAL_SERVER_ERROR,{message: validationMessages.USER_LOGIN_FAILED},validationMessages.USER_LOGIN_FAILED))
    }
}


export const logoutUser = async(req,res) => {
    console.log(LOGGER.INFO,"Inside logoutUser.");
    
    try {
        const token = req.cookies.token

        const decodedData = jwt.verify(token,process.env.REFRESH_TOKEN_SECRET)
        console.log(LOGGER.INFO,"User data",decodedData);

        const userId = decodedData?._id

        const fetchUser = await User.findOne({_id: userId})
        console.log(fetchUser);
        

        if(fetchUser) {
            console.log(fetchUser);
        
            if(fetchUser.refreshToken === token) {
                console.log(LOGGER.INFO,"Token matched successfully.");
            
                res.cookie("token",undefined,{})

                fetchUser.refreshToken = undefined
                
                console.log(LOGGER.INFO,"Saving the user after logout.",fetchUser);
                
                await fetchUser.save()
                
                res.status(statusCodes.SUCCESS).json(new ApiResponse(statusCodes.SUCCESS,
                    {message :validationMessages.USER_LOGGED_OUT},
                    validationMessages.USER_LOGGED_OUT))

            }else {
                console.log(LOGGER.INFO,"Token mismatch found.");
                res.status(statusCodes.NOT_FOUND).json(new ApiError(statusCodes.NOT_FOUND,
                {message: validationMessages.USER_LOGOUT_FAILED},validationMessages.USER_LOGOUT_FAILED))
            }
        
        } else {
                res.status(statusCodes.NOT_FOUND).json(new ApiError(statusCodes.NOT_FOUND,
                {message: validationMessages.USER_NOT_REGISTERED},validationMessages.USER_NOT_REGISTERED))
        }

    } catch (error) {
         console.log(LOGGER.ERROR,"Failed to fetch login details of the user.",error);
        
        res.status(statusCodes.INTERNAL_SERVER_ERROR).json(new ApiError(statusCodes.INTERNAL_SERVER_ERROR,
            {message: validationMessages.USER_NOT_LOGGED_IN},validationMessages.USER_NOT_LOGGED_IN))
    }
}


export const refreshAccessToken = (req,res) => {}

export const forgotPasswordRequest = async(req,res) => {

    const {email} = req.body

    try {

        const user = await User.findOne({email})

        if(user && user.isEmailVerified) {

            const forgotPasswordToken = user.generateTemporaryToken()
            user.forgotPasswordToken = forgotPasswordToken
            
            // set 10 minutes expiry, after that can't verify the user
            user.forgotPasswordExpiry = Date.now() + 10*60*1000
            await user.save()

            // send email using mailTrap
            const emailVerificationLink = `${process.env.BASE_URL}/v1/user/reset/password?token=${forgotPasswordToken}`
            console.log(LOGGER.INFO,email,emailVerificationLink);
            
            await sendEmailNodeMailer(email,emailVerificationLink) 

            res.status(statusCodes.SUCCESS).json(new ApiResponse(statusCodes.SUCCESS,{message :validationMessages.FORGOT_PASSWORD_REQUEST_SENT }
                ,validationMessages.FORGOT_PASSWORD_REQUEST_SENT))

        }else {
            console.log(LOGGER.INFO,"User not found.");
            
            res.status(statusCodes.NOT_FOUND)
            .json(new ApiError(statusCodes.NOT_FOUND,{message: validationMessages.USER_NOT_REGISTERED},
                validationMessages.USER_NOT_REGISTERED))
        }
        
    } catch (error) {
        console.log(LOGGER.ERROR,"Failed to serve forgot password request: ",error);
        
        res.status(statusCodes.INTERNAL_SERVER_ERROR).json(new ApiError(statusCodes.INTERNAL_SERVER_ERROR,
            {message: validationMessages.USER_FORGOT_PASSWORD_REQUEST_FAILED},validationMessages.USER_FORGOT_PASSWORD_REQUEST_FAILED))
    }


}

export const changeCurrentPassword = async(req,res) => {

    const {password,confirmPassword} = req.body 
    const {token} = req.query

    try {

        const user = await User.findOne({forgotPasswordToken : token,
            forgotPasswordExpiry : {$gt : Date.now()}
        })
        console.log(user);
        if(user && user.isEmailVerified) {
            const newPassword = password
            const newConfirmedPassword = confirmPassword
            
            if(newPassword === newConfirmedPassword) {
                
                // compare sent and the one that is already saved
                const oldPassword = user.password
                const isMatch = await bcrypt.compare(newPassword,oldPassword)
                console.log(LOGGER.INFO,isMatch);

                if(!isMatch) {
                    
                    user.password = newPassword
                    user.forgotPasswordToken = undefined
                    user.forgotPasswordExpiry = undefined
                    await user.save()

                    
                 res.status(statusCodes.SUCCESS).json(new ApiResponse(statusCodes.SUCCESS,{message :validationMessages.PASSWORD_RESET_SUCCESSFULLY }
                ,validationMessages.PASSWORD_RESET_SUCCESSFULLY))

                }else {
                    console.log(LOGGER.INFO,"New password and old password are same.");
                    
                    res.status(statusCodes.CLIENT_ERROR)
                    .json(new ApiError(statusCodes.CLIENT_ERROR,{message: validationMessages.NEW_OLD_PASSWORD_MATCH},
                    validationMessages.NEW_OLD_PASSWORD_MATCH))
                }


            }else {
                console.log(LOGGER.INFO,"Password and confirmPassword fields mismatch.");
                
                res.status(statusCodes.CLIENT_ERROR)
               .json(new ApiError(statusCodes.CLIENT_ERROR,{message: validationMessages.PASSWORD_MISMATCH},
                validationMessages.PASSWORD_MISMATCH))
            }

        }else {
            console.log(LOGGER.ERROR,"Error resetting password",error);
            
            res.status(statusCodes.NOT_FOUND)
            .json(new ApiError(statusCodes.NOT_FOUND,{message: validationMessages.USER_EMAIL_VERIFICATION_FAILED},
                validationMessages.USER_EMAIL_VERIFICATION_FAILED))
        }
        

    } catch (error) {
        console.log(LOGGER.ERROR,"Error resetting password",error);

         res.status(statusCodes.INTERNAL_SERVER_ERROR).json(new ApiError(statusCodes.INTERNAL_SERVER_ERROR,
            {message: validationMessages.RESET_PASSWORD_FAILED},validationMessages.RESET_PASSWORD_FAILED))
    }


}

export const getUserProfile = async(req,res) => {

    try {
        
        const token = req.cookies.token
        const decodedData = jwt.verify(token,process.env.REFRESH_TOKEN_SECRET)
        console.log(LOGGER.INFO,"User data",decodedData);

        const fetchUser = await User.findOne({_id : decodedData?._id})
        if(fetchUser && fetchUser.refreshToken === token) {
            console.log(LOGGER.INFO,"User found",fetchUser);
                            
                res.status(statusCodes.SUCCESS).json(new ApiResponse(statusCodes.SUCCESS,
                    fetchUser,
                    validationMessages.USER_PROFILE_FOUND))

        }else {
            
                res.status(statusCodes.NOT_FOUND).json(new ApiError(statusCodes.NOT_FOUND,
                {message: validationMessages.USER_NOT_REGISTERED},validationMessages.USER_NOT_REGISTERED))
        }
        
        
    } catch (error) {
         console.log(LOGGER.ERROR,"Failed to fetch user profile.",error);
         
        res.status(statusCodes.INTERNAL_SERVER_ERROR).json(new ApiError(statusCodes.INTERNAL_SERVER_ERROR,
            {message: validationMessages.USER_NOT_LOGGED_IN},validationMessages.USER_NOT_LOGGED_IN))
    }
}
