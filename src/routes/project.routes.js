import express from "express"
import { getProjects,getProjectById ,createProject,updateProject,deleteProject,addMemberToProject,getProjectMembers,deleteProjectMember} from "../controllers/project.controllers.js"
import { isLoggedIn } from "../middlewares/loggedin.middleware.js"
import { createProjectValidator ,updateProjectValidator,addMemberToProjectValidator,deleteMemberFromProjectValidator} from "../validators/index.js"
import { validate } from "../middlewares/validator.middleware.js"

const projectRouter = express.Router()


projectRouter.get("/all",isLoggedIn,getProjects)
projectRouter.get("/:id",isLoggedIn,getProjectById)
projectRouter.post("/create",createProjectValidator(),validate,isLoggedIn,createProject)
projectRouter.post("/update", updateProjectValidator(),validate,isLoggedIn,updateProject)
projectRouter.delete("/delete/:id",isLoggedIn,deleteProject)
projectRouter.post("/add/member",addMemberToProjectValidator(),validate,isLoggedIn,addMemberToProject)
projectRouter.get("/members/:id",isLoggedIn,getProjectMembers)
projectRouter.post("/delete/member",deleteMemberFromProjectValidator(),validate,isLoggedIn,deleteProjectMember)

export default projectRouter