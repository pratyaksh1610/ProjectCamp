import { ApiResponse } from "../utils/ApiResponse.js"

export const healthCheck = async (req,res) => {
    res.status(200).json(new ApiResponse(200,null,"Server is running"))
}