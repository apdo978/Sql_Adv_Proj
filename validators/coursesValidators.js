import { body,query } from "express-validator"



const getCoursesValidators = [
query("page").optional().trim().isInt({ min: 1 }).withMessage("Page number must be a positive integer"),
query("size").optional().trim().isInt({ min: 1 }).withMessage("Page size must be a positive integer")
]
const addCoursesValidators = [
body("coursename").notEmpty().trim().isLength({ min: 3 }).withMessage("Course name must be at least 3 characters long"),
body("instructorid").optional().trim().isInt({ min: 1 }).withMessage("Instructor ID must be a positive integer"),
body("topicid").optional().trim().isInt({ min: 1 }).withMessage("Topic ID must be a positive integer")
]


export {getCoursesValidators, addCoursesValidators}