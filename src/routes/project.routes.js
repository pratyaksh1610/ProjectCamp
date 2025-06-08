import express from "express"
import { getProjects } from "../controllers/project.controllers.js"
import { isLoggedIn } from "../middlewares/loggedin.middleware.js"

const projectRouter = express.Router()


projectRouter.get("/all",isLoggedIn,getProjects)

export default projectRouter