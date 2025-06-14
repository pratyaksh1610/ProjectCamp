import express from "express"
import { getProjects,getProjectById ,createProject,updateProject} from "../controllers/project.controllers.js"
import { isLoggedIn } from "../middlewares/loggedin.middleware.js"
import { createProjectValidator ,updateProjectValidator} from "../validators/index.js"
import { validate } from "../middlewares/validator.middleware.js"

const projectRouter = express.Router()


projectRouter.get("/all",isLoggedIn,getProjects)
projectRouter.get("/:id",isLoggedIn,getProjectById)
projectRouter.post("/create",createProjectValidator(),validate,isLoggedIn,createProject)
projectRouter.post("/update", updateProjectValidator(),validate,isLoggedIn,updateProject)

export default projectRouter