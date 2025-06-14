import { Project } from "../models/project.models.js";
import { LOGGER } from "../utils/logger.js";
import jwt from "jsonwebtoken"
import { validationMessages } from "../validators/validationMessages.js";
import { statusCodes } from "../utils/status.js";
import { ApiError } from "../utils/ApiError.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { User } from "../models/user.models.js";
import { ProjectMember } from "../models/projectmember.models.js";
import { loginUser } from "./auth.controllers.js";

// get all projects of the user
export const getProjects = async(req,res) => {
    console.log(LOGGER.INFO, "Inside getProjects");
    
    try {
        const decodedData = jwt.verify(req.cookies.token,process.env.REFRESH_TOKEN_SECRET)
        console.log(LOGGER.INFO,"User data",decodedData);

        const userId = decodedData?._id

        // fetch all projects of the user
        const allProjects = await Project.find({createdBy : userId})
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

// get specific project of the user , find by id
export const getProjectById = async(req,res) => {

    const {id} = req.params
    console.log(LOGGER.INFO,"Fetch project by id:",id);
    

    try {
        const project = await Project.findById({_id:id})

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

// create project for the user
export const createProject = async(req,res) => {

    const {name,description} = req.body

    try {
         const decodedData = jwt.verify(req.cookies.token,process.env.REFRESH_TOKEN_SECRET)
        console.log(LOGGER.INFO,"User data",decodedData);

        const userId = decodedData?._id
        console.log(LOGGER.INFO,userId);

        const project = await Project.create({createdBy: userId,name,description})
        if(project){
            console.log(LOGGER.INFO,project);
                
            res.status(statusCodes.SUCCESS).json(new ApiResponse(statusCodes.SUCCESS,
                project,
            validationMessages.PROJECT_CREATION_SUCCESS))
            
        }else {
          res.status(statusCodes.CLIENT_ERROR).json(new ApiError(statusCodes.CLIENT_ERROR,
            {message: validationMessages.FAILED_PROJECT_CREATION},validationMessages.FAILED_PROJECT_CREATION))
        }
        
    } catch (error) {
        console.log(LOGGER.ERROR,"Error creating project",error);
          res.status(statusCodes.INTERNAL_SERVER_ERROR).json(new ApiError(statusCodes.INTERNAL_SERVER_ERROR,
            {message: validationMessages.FAILED_PROJECT_CREATION},validationMessages.FAILED_PROJECT_CREATION))
    }

}

// update the project
export const updateProject = async(req,res) => {
    const {name,description,id} = req.body
    console.log(LOGGER.INFO,name,description,id);

    try {
        const decodedData = jwt.verify(req.cookies.token,process.env.REFRESH_TOKEN_SECRET)
        console.log(LOGGER.INFO,"User data",decodedData);

        const userId = decodedData?._id
       
        // find project by id
        const project = await Project.findById({_id:id, createdBy:userId})
        if(project) {
            project.name = name
            project.description = description
            await project.save()
            
            console.log(LOGGER.INFO,"Project updated successfully",name,description,id,project);

            res.status(statusCodes.SUCCESS).json(new ApiResponse(statusCodes.SUCCESS,
                project,
            validationMessages.PROJECT_UPDATE_SUCCESS))

        }else {
            console.log(LOGGER.INFO,"Project with id",id,"not found");
            
          res.status(statusCodes.NOT_FOUND).json(new ApiError(statusCodes.NOT_FOUND,
            {message: validationMessages.PROJECT_UPDATE_FAILED},validationMessages.PROJECT_UPDATE_FAILED))
          }
        
        
    } catch (error) {
        console.log(LOGGER.ERROR,"Failed to update project - id",id,error);
        
          res.status(statusCodes.INTERNAL_SERVER_ERROR).json(new ApiError(statusCodes.INTERNAL_SERVER_ERROR,
            {message: validationMessages.PROJECT_UPDATE_FAILED},validationMessages.PROJECT_UPDATE_FAILED))        
    }
}

// delete project by id
export const deleteProject = async(req,res) => {

    const {id} = req.params
    console.log(LOGGER.INFO,"Id of the project to delete : ",id);

    try {
        const decodedData = jwt.verify(req.cookies.token,process.env.REFRESH_TOKEN_SECRET)
        console.log(LOGGER.INFO,"User data",decodedData);

        const userId = decodedData?._id

        const project = await Project.findOne({_id:id,createdBy:userId})
        
        if(project) {

            await project.deleteOne();
            console.log(LOGGER.INFO,"Project deleted for id: ",id);
            
            res.status(statusCodes.SUCCESS).json(new ApiResponse(statusCodes.SUCCESS,
                project,
            validationMessages.PROJECT_DELETE_SUCCESS))

        }else {
            console.log(LOGGER.INFO,"Project not found to delete id: ",id);
            
            res.status(statusCodes.NOT_FOUND).json(new ApiError(statusCodes.NOT_FOUND,
            {message: validationMessages.PROJECT_DELETE_FAILED},validationMessages.PROJECT_DELETE_FAILED))      
        
        }
        
    } catch (error) {
        console.log(LOGGER.ERROR,"Failed to delete project id : ",id);
        
        res.status(statusCodes.INTERNAL_SERVER_ERROR).json(new ApiError(statusCodes.INTERNAL_SERVER_ERROR,
            {message: validationMessages.PROJECT_DELETE_FAILED},validationMessages.PROJECT_DELETE_FAILED))      
        
    }
    

}

export const addMemberToProject = async(req,res) => {
    // add by email and role to a project 
    const {projectId,role,email} = req.body

    try {

        const decodedData = jwt.verify(req.cookies.token,process.env.REFRESH_TOKEN_SECRET)
        console.log(LOGGER.INFO,"User data",decodedData);

        const userId = decodedData?._id
        
        const findMemberToAdd = await User.findOne({email})
        console.log("Member to add, id : ",findMemberToAdd);

        const findProject = await Project.findOne({_id:projectId,createdBy:userId})

       // check if user already registered
        if(findMemberToAdd) {
            if(!findMemberToAdd.isEmailVerified){
   
                res.status(statusCodes.CLIENT_ERROR).json(new ApiError(statusCodes.CLIENT_ERROR,
                {message: validationMessages.USER_NOT_VERIFIED},validationMessages.USER_NOT_VERIFIED))   
            }
            console.log(LOGGER.INFO,"User is registered on this email",email);
            
            // check if project with projectId exists
            if(findProject) {

                // check if user already added to the project
                const memberExists = await ProjectMember.findOne({user:findMemberToAdd.id})
                console.log(LOGGER.INFO,memberExists);
                
                if(!memberExists) {
                    
                        const projectMember = await ProjectMember.create({
                                user : findMemberToAdd.id,
                                project : projectId,
                                role
                            })
                        console.log(LOGGER.INFO,"User added successfully to the project id: ",projectId);

                            res.status(statusCodes.SUCCESS).json(new ApiResponse(statusCodes.SUCCESS,
                                projectMember,
                            validationMessages.PROJECT_MEMBER_ADDED_SUCCESS))
                }else {
                    console.log(LOGGER.INFO,"User already exists in the project id ",findMemberToAdd);
                    
                    res.status(statusCodes.CLIENT_ERROR).json(new ApiError(statusCodes.CLIENT_ERROR,
                    {message: validationMessages.USER_ALREADY_EXISTS_IN_PROJECT},validationMessages.USER_ALREADY_EXISTS_IN_PROJECT))    
                }

            }else {
                console.log(LOGGER.INFO,"Project with id not found",projectId);

                res.status(statusCodes.NOT_FOUND).json(new ApiError(statusCodes.NOT_FOUND,
                {message: validationMessages.PROJECT_NOT_FOUND},validationMessages.PROJECT_NOT_FOUND))      
            }

        }else {
            
            console.log(LOGGER.INFO,"Email is not registered , email: ",email);
            
            res.status(statusCodes.NOT_FOUND).json(new ApiError(statusCodes.NOT_FOUND,
            {message: validationMessages.USER_NOT_REGISTERED},validationMessages.USER_NOT_REGISTERED))      
        
        }

    } catch (error) {
        console.log(LOGGER.ERROR,"Failed to add member to project, id:",projectId,error);

        res.status(statusCodes.INTERNAL_SERVER_ERROR).json(new ApiError(statusCodes.INTERNAL_SERVER_ERROR,
            {message: validationMessages.ADD_MEMBER_TO_PROJECT_FAILED},validationMessages.ADD_MEMBER_TO_PROJECT_FAILED))      
    }
}

// get all members of a particular project
export const getProjectMembers = async(req,res) => {
    
    const {id} = req.params
    try {

        const members = await ProjectMember.find({project:id})
        if(members) {
            console.log(LOGGER.INFO,"Project members found successfully");
            
              res.status(statusCodes.SUCCESS).json(new ApiResponse(statusCodes.SUCCESS,
                                members,
                            validationMessages.PROJECT_MEMBERS_FOUND))
        }else {
            console.log(LOGGER.INFO,"No project members found for project id : ",id);
             
            res.status(statusCodes.NOT_FOUND).json(new ApiError(statusCodes.NOT_FOUND,
            {message: validationMessages.PROJECT_MEMBERS_NOT_FOUND},validationMessages.PROJECT_MEMBERS_NOT_FOUND))   
        }
        
    } catch (error) {
        console.log(LOGGER.ERROR,"Project members for project id :",id,"not found",error);

         res.status(statusCodes.INTERNAL_SERVER_ERROR).json(new ApiError(statusCodes.INTERNAL_SERVER_ERROR,
            {message: validationMessages.PROJECT_MEMBERS_NOT_FOUND},validationMessages.PROJECT_MEMBERS_NOT_FOUND))      
    }

}


export const updateProjectMemberRole = async(req,res) => {
    
    const {
        projectId,
        projectMemberId,
        role
    } = req.body

    try {
        const projectMember = await ProjectMember.findOne({user:projectMemberId,project:projectId})
        console.log(LOGGER.INFO,"Project member",projectMember);
        
        if(projectMember) {
            
            projectMember.role = role
            await projectMember.save()

           console.log(LOGGER.INFO,"Project member role updated",projectMember);
              
              res.status(statusCodes.SUCCESS).json(new ApiResponse(statusCodes.SUCCESS,
                                projectMember,
                            validationMessages.PROJECT_MEMBER_ROLE_UPDATED_SUCCESSFULLY))
        }else {
           console.log(LOGGER.INFO,"Failed to update project member role",projectMember);

             res.status(statusCodes.NOT_FOUND).json(new ApiError(statusCodes.NOT_FOUND,
            {message: validationMessages.PROJECT_MEMBER_NOT_FOUND},validationMessages.PROJECT_MEMBER_NOT_FOUND))   
        }
        
    } catch (error) {
        console.log(LOGGER.ERROR,"Project member id or project id not found",projectId,projectMemberId,error);
        
        res.status(statusCodes.INTERNAL_SERVER_ERROR).json(new ApiError(statusCodes.INTERNAL_SERVER_ERROR,
            {message: validationMessages.PROJECT_MEMBER_NOT_FOUND},validationMessages.PROJECT_MEMBER_NOT_FOUND))         
    }

}

export const deleteProjectMember = async(req,res) => {

    const {
        projectId,
        projectMemberId
    } = req.body

    try {
        const projectMember = await ProjectMember.findOneAndDelete({user:projectMemberId,project:projectId})
        if(projectMember) {
           console.log(LOGGER.INFO,"Project member deleted",projectMember);
              
              res.status(statusCodes.SUCCESS).json(new ApiResponse(statusCodes.SUCCESS,
                                projectMember,
                            validationMessages.PROJECT_MEMBER_DELETED_SUCCESSFULLY))
        }else {
           console.log(LOGGER.INFO,"Failed to delete project member",projectMember);

             res.status(statusCodes.NOT_FOUND).json(new ApiError(statusCodes.NOT_FOUND,
            {message: validationMessages.PROJECT_MEMBER_NOT_FOUND},validationMessages.PROJECT_MEMBER_NOT_FOUND))   
        }
        
    } catch (error) {
        console.log(LOGGER.ERROR,"Project member id or project id not found",projectId,projectMemberId,error);
        
        res.status(statusCodes.INTERNAL_SERVER_ERROR).json(new ApiError(statusCodes.INTERNAL_SERVER_ERROR,
            {message: validationMessages.PROJECT_MEMBER_NOT_FOUND},validationMessages.PROJECT_MEMBER_NOT_FOUND))         
    }
}


// TODO
export const updateProjectMembers = (req,res) => {}