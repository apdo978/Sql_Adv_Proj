import { body } from "express-validator"
const RegisterInstructorValidationSchema = [
    body('instructorname').notEmpty().trim().isLength({ min: 3 }).withMessage('instructorname must be at least 3 characters long'),
    body('email').notEmpty().trim().isEmail().withMessage('Please provide a valid email address'),
    body('deptid').optional().isInt().withMessage('Department ID must be an integer'),
    body('password').notEmpty().isLength({ min: 6 }).withMessage('Password must be at least 6 characters long')
]
const LoginInstructorValidationSchema = [
    body('email').notEmpty().trim().isEmail().withMessage('Please provide a valid email address'),
    body('password').notEmpty().isLength({ min: 6 }).withMessage('Password must be at least 6 characters long')
]
const EditInstructorValidationSchema = [
   body('studentid').trim().notEmpty().isInt().withMessage('Student ID must be an integer'),
   body('trackid').trim().notEmpty().isInt().withMessage('Track ID must be an integer'),
]
export  {RegisterInstructorValidationSchema, LoginInstructorValidationSchema, EditInstructorValidationSchema};