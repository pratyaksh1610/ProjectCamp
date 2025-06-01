import express from "express"
import { registerUserValidator,verifyEmailValidator ,resendEmailValidator} from "../validators/index.js"
import { validate } from "../middlewares/validator.middleware.js"
import { registerUser, verifyEmail,resendVerificationEmail } from "../controllers/auth.controllers.js"

const userRouter = express.Router()

// return value of registerUserValidator() will be passed to the validator : validate middleware
userRouter.post("/register",registerUserValidator(),validate,registerUser)
userRouter.get("/verify" , verifyEmailValidator(), validate, verifyEmail)
userRouter.post("/resend/email",resendEmailValidator(),validate, resendVerificationEmail)

export default userRouter