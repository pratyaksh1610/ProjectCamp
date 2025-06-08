import { Project } from "../models/project.models.js";
import { LOGGER } from "../utils/logger.js";
import jwt from "jsonwebtoken"
import { validationMessages } from "../validators/validationMessages.js";
import { statusCodes } from "../utils/status.js";
import { ApiError } from "../utils/ApiError.js";
import { ApiResponse } from "../utils/ApiResponse.js";

export const getProjects = async(req,res) => {
    console.log(LOGGER.INFO, "Inside getProjects");
    
    try {
        const decodedData = jwt.verify(req.cookies.token,process.env.REFRESH_TOKEN_SECRET)
        console.log(LOGGER.INFO,"User data",decodedData);

        const userId = decodedData?._id

        // fetch all projects of the user
        const allProjects = await Project({createdBy : userId})
        console.log(allProjects);
        
        if(allProjects) {

            res.status(statusCodes.SUCCESS).json(new ApiResponse(statusCodes.SUCCESS,
                allProjects,
            validationMessages.PROJECTS_FOUND_SUCCESSFULLY))

        }else {
            res.status(statusCodes.NOT_FOUND).json(new ApiError(statusCodes.NOT_FOUND,
            {message: validationMessages.PROJECTS_NOT_FOUND},validationMessages.PROJECTS_NOT_FOUND))
        }

    } catch (error) {
        console.log(LOGGER.ERROR,"Error fetching projects",error);
        res.status(statusCodes.INTERNAL_SERVER_ERROR).json(new ApiError(statusCodes.INTERNAL_SERVER_ERROR,
            {message: validationMessages.PROJECTS_NOT_FOUND},validationMessages.PROJECTS_NOT_FOUND))
    }
}

export const getProjectById = async(req,res) => {

    const {id} = req.params
    console.log(LOGGER.INFO,"Fetch project by id:",id);
    

    try {
        const project = await Project({_id:id})

        if(project) {
            
            res.status(statusCodes.SUCCESS).json(new ApiResponse(statusCodes.SUCCESS,
                project,
            validationMessages.PROJECTS_FOUND_SUCCESSFULLY))
        }else {
            res.status(statusCodes.NOT_FOUND).json(new ApiError(statusCodes.NOT_FOUND,
                {message: validationMessages.PROJECTS_NOT_FOUND},validationMessages.PROJECTS_NOT_FOUND))
        }
        
    } catch (error) {
        console.log(LOGGER.ERROR,"No project found for id: "+ id,error);
        res.status(statusCodes.INTERNAL_SERVER_ERROR).json(new ApiError(statusCodes.INTERNAL_SERVER_ERROR,
            {message: validationMessages.PROJECTS_NOT_FOUND},validationMessages.PROJECTS_NOT_FOUND))
        
    }

}

export const createProject = (req,res) => {}

export const updateProject = (req,res) => {}

export const deleteProject = (req,res) => {}

export const addMemberToProject = (req,res) => {}

export const getProjectMembers = (req,res) => {}

export const updateProjectMembers = (req,res) => {}

export const updateProjectMemberRole = (req,res) => {}

export const deleteProjectMember = (req,res) => {}
