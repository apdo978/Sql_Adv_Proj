import { body } from "express-validator"
const RegisterValidationSchema = [
    body('studentname').notEmpty().trim().isLength({ min: 3 }).withMessage('studentname must be at least 3 characters long'),
    body('email').notEmpty().trim().isEmail().withMessage('Please provide a valid email address'),
    body('trackid').optional().isInt().withMessage('Track ID must be an integer'),
    body('password').notEmpty().isLength({ min: 6 }).withMessage('Password must be at least 6 characters long')
]
const LoginValidationSchema = [
    body('email').notEmpty().trim().isEmail().withMessage('Please provide a valid email address'),
    body('password').notEmpty().isLength({ min: 6 }).withMessage('Password must be at least 6 characters long')
]
const EditStudentValidationSchema = [
    body('studentname').optional().trim().isLength({ min: 3 }).withMessage('studentname must be at least 3 characters long'),
    body('email').optional().trim().isEmail().withMessage('Please provide a valid email address'),
    body('password').optional().isLength({ min: 6 }).withMessage('Password must be at least 6 characters long'),
]
export  {RegisterValidationSchema, LoginValidationSchema, EditStudentValidationSchema};