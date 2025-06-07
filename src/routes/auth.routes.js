import express from "express"
import { registerUserValidator,verifyEmailValidator ,resendEmailValidator,loginUserValidator,resetPasswordValidator} from "../validators/index.js"
import { validate } from "../middlewares/validator.middleware.js"
import { registerUser, verifyEmail,resendVerificationEmail,loginUser,logoutUser,getUserProfile,forgotPasswordRequest, changeCurrentPassword } from "../controllers/auth.controllers.js"
import { isLoggedIn } from "../middlewares/loggedin.middleware.js"

const userRouter = express.Router()

// return value of registerUserValidator() will be passed to the validator : validate middleware
userRouter.post("/register",registerUserValidator(),validate,registerUser)
userRouter.get("/verify" , verifyEmailValidator(), validate, verifyEmail)
userRouter.post("/resend/email",resendEmailValidator(),validate, resendVerificationEmail)
userRouter.post("/login",loginUserValidator(),validate, loginUser)
userRouter.post("/logout",isLoggedIn,logoutUser)
userRouter.get("/profile",isLoggedIn,getUserProfile)
userRouter.post("/forgot/password",resendEmailValidator(),validate,forgotPasswordRequest)
userRouter.post("/reset/password",resetPasswordValidator(),validate,changeCurrentPassword)

export default userRouter