import { ApiError } from "../utils/ApiError.js";
import { LOGGER } from "../utils/logger.js";
import { statusCodes } from "../utils/status.js";
import { validationMessages } from "../validators/validationMessages.js";

export const isLoggedIn = async(req,res,next) => {

    try {
        if(req.cookies) {
            if(req.cookies.token){
                console.log(LOGGER.INFO,"Token is present, check if the user is logged in or not.");
                next()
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