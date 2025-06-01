import express from "express"
import { registerUserValidator } from "../validators/index.js"
import { validate } from "../middlewares/validator.middleware.js"
import { registerUser } from "../controllers/auth.controllers.js"

const userRouter = express.Router()

// return value of registerUserValidator() will be passed to the validator : validate middleware
userRouter.post("/register",registerUserValidator(),validate,registerUser)

export default userRouter