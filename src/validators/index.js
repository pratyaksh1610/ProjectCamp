import express from 'express';
import { body, query, validationResult,param } from 'express-validator';
import { validationMessages } from './validationMessages.js';
import { CONSTANTS_VALUES ,userRolesEnum} from '../utils/constants.js';
import { LOGGER } from '../utils/logger.js';

export const registerUserValidator = () => {
    console.log(LOGGER.INFO + "Running register user validations in registerUserValidator");
    
    // it forcefully returns array
    return [
        body(CONSTANTS_VALUES.EMAIL)
        .trim()
        .notEmpty().withMessage(validationMessages.EMAIL_REQUIRED)
        .isEmail().withMessage(validationMessages.INVALID_EMAIL),
        
        body(CONSTANTS_VALUES.USERNAME)
        .trim()
        .notEmpty().withMessage(validationMessages.USERNAME_REQUIRED)
        .isLength({min:validationMessages.USENAME_MIN_LENGTH}).withMessage(validationMessages.USERNAME_VALIDATION_FAILED),

        body(CONSTANTS_VALUES.PASSWORD)
        .trim()
        .notEmpty().withMessage(validationMessages.PASSWORD_REQUIRED)
        .isLength({min:validationMessages.PASSWORD_MIN_LENGTH}).withMessage(validationMessages.PASSWORD_VALIDATION_FAILED)
    ]
}

export const verifyEmailValidator = () => {
    console.log(LOGGER.INFO + "Running verify email validations in verifyEmailValidator");

    return [
       query(CONSTANTS_VALUES.TOKEN)
       .notEmpty().withMessage(validationMessages.EMAIL_VERIFICATION_TOKEN_NOT_FOUND)
    ]
}

export const loginUserValidator = () => {
    console.log(LOGGER.INFO + "Running login user validations in loginUserValidator");

    return [
        body(CONSTANTS_VALUES.EMAIL)
        .trim()
        .notEmpty().withMessage(validationMessages.EMAIL_REQUIRED)
        .isEmail().withMessage(validationMessages.INVALID_EMAIL),

        body(CONSTANTS_VALUES.PASSWORD)
        .trim()
        .notEmpty().withMessage(validationMessages.PASSWORD_VALIDATION_FAILED)
    ]
}


export const resendEmailValidator = () => {
    console.log(LOGGER.INFO + "Running resend email to verify user validations in resendEmailValidator");

    return [
        body(CONSTANTS_VALUES.EMAIL)
        .trim()
        .notEmpty().withMessage(validationMessages.EMAIL_REQUIRED)
        .isEmail().withMessage(validationMessages.INVALID_EMAIL)
    ]

}


export const resetPasswordValidator = () => {
    console.log(LOGGER.INFO + "Running validations during resetPassword");

    return [
        
        query(CONSTANTS_VALUES.TOKEN)
          .notEmpty().withMessage(validationMessages.EMAIL_VERIFICATION_TOKEN_NOT_FOUND),

        body(CONSTANTS_VALUES.PASSWORD)
        .trim()
        .notEmpty().withMessage(validationMessages.PASSWORD_REQUIRED)
        .isLength({min:validationMessages.PASSWORD_MIN_LENGTH}).withMessage(validationMessages.PASSWORD_VALIDATION_FAILED),

        body(CONSTANTS_VALUES.CONFIRM_PASSWORD)
        .trim()
        .notEmpty().withMessage(validationMessages.PASSWORD_REQUIRED)
        .isLength({min:validationMessages.PASSWORD_MIN_LENGTH}).withMessage(validationMessages.PASSWORD_VALIDATION_FAILED)
    ]

}

export const createProjectValidator = () => {
    console.log(LOGGER.INFO,"Running validations for creating project for a user in createProjectValidator");

    return [
        
        body(CONSTANTS_VALUES.NAME)
        .trim()
        .notEmpty().withMessage(validationMessages.INVALID_PROJECT_NAME)
        .isLength({min:validationMessages.PROJECT_NAME_MIN_LENGTH}).withMessage(validationMessages.PROJECT_NAME_VALIDATION),

        body(CONSTANTS_VALUES.DESCRIPTION)
        .trim()
        .notEmpty().withMessage(validationMessages.INVALID_PROJECT_DESC)
        .isLength({min:validationMessages.PROJECT_DESC_MIN_LENGTH}).withMessage(validationMessages.PROJECT_DESC_VALIDATION)
    ]
}

export const updateProjectValidator = () => {
    console.log(LOGGER.INFO,"Running validations for creating project for a user in createProjectValidator");

    return [
        body(CONSTANTS_VALUES.ID)
          .trim()
          .notEmpty().withMessage(validationMessages.UPDATE_PROJECT_ID_NOT_FOUND),
        
        body(CONSTANTS_VALUES.NAME)
        .trim()
        .notEmpty().withMessage(validationMessages.INVALID_PROJECT_NAME)
        .isLength({min:validationMessages.PROJECT_NAME_MIN_LENGTH}).withMessage(validationMessages.PROJECT_NAME_VALIDATION),

        body(CONSTANTS_VALUES.DESCRIPTION)
        .trim()
        .notEmpty().withMessage(validationMessages.INVALID_PROJECT_DESC)
        .isLength({min:validationMessages.PROJECT_DESC_MIN_LENGTH}).withMessage(validationMessages.PROJECT_DESC_VALIDATION)
    ]
}

export const addMemberToProjectValidator = () => {
    
    console.log(LOGGER.INFO + "Running add member to project validations in addMemberToProjectValidator");

    return [

        body(CONSTANTS_VALUES.PROJECT_ID)
        .trim()
        .notEmpty().withMessage(validationMessages.PROJECT_NOT_FOUND),

        body(CONSTANTS_VALUES.ROLE)
        .trim()
        .isIn([userRolesEnum.ADMIN,userRolesEnum.MEMBER,userRolesEnum.PROJECT_ADMIN]).withMessage(validationMessages.ROLE_NOT_FOUND),
        
        body(CONSTANTS_VALUES.EMAIL)
        .trim()
        .notEmpty().withMessage(validationMessages.EMAIL_REQUIRED)
        .isEmail().withMessage(validationMessages.INVALID_EMAIL)
    ]

}


export const deleteMemberFromProjectValidator = () => {
    
    console.log(LOGGER.INFO + "Running delete member from project validations in deleteMemberFromProjectValidator");

    return [

        body(CONSTANTS_VALUES.PROJECT_ID)
        .trim()
        .notEmpty().withMessage(validationMessages.PROJECT_NOT_FOUND),

        body(CONSTANTS_VALUES.PROJECT_MEMBER_ID)
        .trim()
        .notEmpty().withMessage(validationMessages.PROJECT_MEMBER_NOT_FOUND),

    ]

}

export const updateProjectMemberRoleValidator = () => {
    
    console.log(LOGGER.INFO + "Running update project member role validations in updateProjectMemberRoleValidator");

    return [

        body(CONSTANTS_VALUES.PROJECT_ID)
        .trim()
        .notEmpty().withMessage(validationMessages.PROJECT_NOT_FOUND),

        body(CONSTANTS_VALUES.PROJECT_MEMBER_ID)
        .trim()
        .notEmpty().withMessage(validationMessages.PROJECT_MEMBER_NOT_FOUND),
            
        body(CONSTANTS_VALUES.ROLE)
        .trim()
        .isIn([userRolesEnum.ADMIN,userRolesEnum.MEMBER,userRolesEnum.PROJECT_ADMIN]).withMessage(validationMessages.ROLE_NOT_FOUND)

    ]

}