import express from "express"
import { getProjects,getProjectById ,createProject} from "../controllers/project.controllers.js"
import { isLoggedIn } from "../middlewares/loggedin.middleware.js"

const projectRouter = express.Router()


projectRouter.get("/all",isLoggedIn,getProjects)
projectRouter.get("/:id",isLoggedIn,getProjectById)
projectRouter.post("/create",isLoggedIn,createProject)

export default projectRouter