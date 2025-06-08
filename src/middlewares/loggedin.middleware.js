import { ApiError } from "../utils/ApiError.js";
import { LOGGER } from "../utils/logger.js";
import { statusCodes } from "../utils/status.js";
import { validationMessages } from "../validators/validationMessages.js";
import jwt from "jsonwebtoken"
import { User } from "../models/user.models.js"

export const isLoggedIn = async(req,res,next) => {

    try {
        if(req.cookies) {
            if(req.cookies.token){
                console.log(LOGGER.INFO,"Token is present, check if the user is logged in or not.");

                const token = req.cookies.token
                const decodedData = jwt.verify(token,process.env.REFRESH_TOKEN_SECRET)
                console.log(LOGGER.INFO,"User data",decodedData);
                
                // fetch logged in user
                const fetchUser = await User.findOne({_id : decodedData?._id})
                    if(fetchUser && fetchUser.refreshToken === token) {
                        console.log(LOGGER.INFO,"User found",fetchUser);
                        next()
                    }else {
                        console.log(LOGGER.INFO,"User not found",fetchUser);
                        res.status(statusCodes.NOT_FOUND).json(new ApiError(statusCodes.NOT_FOUND,
                            {message: validationMessages.USER_NOT_REGISTERED},validationMessages.USER_NOT_REGISTERED))
                    }
            }else {
                console.log(LOGGER.INFO,"Token not found.");
                  res.status(statusCodes.NOT_FOUND).json(new ApiError(statusCodes.NOT_FOUND,
            {message: validationMessages.USER_NOT_LOGGED_IN},validationMessages.USER_NOT_LOGGED_IN))
            }
        }else {
            console.log(LOGGER.INFO,"Token not found.");
              res.status(statusCodes.NOT_FOUND).json(new ApiError(statusCodes.NOT_FOUND,
            {message: validationMessages.USER_NOT_LOGGED_IN},validationMessages.USER_NOT_LOGGED_IN))
        }
   
    } catch (error) {
        console.log(LOGGER.ERROR,"Failed to fetch token.",error);
        
        res.status(statusCodes.INTERNAL_SERVER_ERROR).json(new ApiError(statusCodes.INTERNAL_SERVER_ERROR,
            {message: validationMessages.USER_NOT_LOGGED_IN},validationMessages.USER_NOT_LOGGED_IN))
        
    }

}