import { validationResult } from "express-validator"
import { statusCodes } from "../utils/status.js";
import { validationMessages } from "../validators/validationMessages.js";
import { ApiError } from "../utils/ApiError.js";
import { LOGGER } from '../utils/logger.js';

export const validate = (req,res,next) => {

    console.log(LOGGER.INFO + "Inside validate middleware");
    
    const errors = validationResult(req)
    
    if (errors.isEmpty()){
        console.log(LOGGER.INFO + validationMessages.VALIDATIONS_PASSED,errors)
        next()
    } else {
        const errorResults = []
        errors.array().map((err) => errorResults.push({
            [err.path] : err.msg
        }))
        console.log(LOGGER.ERROR + validationMessages.VALIDATIONS_FAILED,errorResults,errors);
        console.log(LOGGER.INFO + "Response sent to the client.");

        res.status(statusCodes.CLIENT_ERROR).json(new ApiError(statusCodes.CLIENT_ERROR,{
            message: validationMessages.VALIDATIONS_FAILED
        },errorResults))
    }
    
}