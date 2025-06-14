export const userRolesEnum = {
    ADMIN: "admin",
    PROJECT_ADMIN: "project_admin",
    MEMBER: "member"
}

export const userRoles = Object.values(userRolesEnum)

export const taskStatusEnum = {
    TODO: "todo",
    IN_PROGRESS : "in_progress",
    DONE: "done"
}

export const taskStatus = Object.values(taskStatusEnum)

export const CONSTANTS_VALUES = {
   EMAIL : "email",
   USERNAME : "username",
   PASSWORD : "password",
   CONFIRM_PASSWORD : "confirmPassword",
   TOKEN: "token",
   NAME: "name",
   DESCRIPTION: "description",
   ID:"id",
   ROLE:"role",
   PROJECT_ID : "projectId",
   PROJECT_MEMBER_ID: "projectMemberId",

   SERVER_IS_RUNNING : "Server is running"
}
