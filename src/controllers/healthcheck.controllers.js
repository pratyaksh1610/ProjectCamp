import { ApiResponse } from "../utils/ApiResponse.js"
import { CONSTANTS_VALUES } from "../utils/constants.js";
import { LOGGER } from "../utils/logger.js";
import { statusCodes } from "../utils/status.js";

export const healthCheck = async (req,res) => {
    console.log(LOGGER.INFO + CONSTANTS_VALUES.SERVER_IS_RUNNING);
    res.status(statusCodes.SUCCESS).json(new ApiResponse(statusCodes.SUCCESS,{message: CONSTANTS_VALUES.SERVER_IS_RUNNING}))
}