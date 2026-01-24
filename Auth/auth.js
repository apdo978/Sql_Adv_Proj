import { Router } from "express";
import { LoginValidationSchema, RegisterValidationSchema } from "../validators/ValidationSchemaForStudent.js";

import { loginStudent, registerStudent } from "../controllers/Students.js";
import { loginInstructor, registerInstructor } from "../controllers/instructors.js";
import { LoginInstructorValidationSchema, RegisterInstructorValidationSchema } from "../validators/validationSchemaForInstructors.js";
const authRouter = Router();

authRouter.route("/register")
.post(RegisterValidationSchema,registerStudent)
authRouter.route("/login")
.post(LoginValidationSchema,loginStudent)

authRouter.route("/instructor/login")
.post(LoginInstructorValidationSchema,loginInstructor)
authRouter.route("/instructor/register")
.post(RegisterInstructorValidationSchema,registerInstructor)
export default authRouter