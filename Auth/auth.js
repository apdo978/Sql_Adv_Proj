import { Router } from "express";
import { LoginValidationSchema, RegisterValidationSchema } from "../validators/ValidationSchemaForStudent.js";

import { loginStudent, registerStudent } from "../controllers/Students.js";
const authRouter = Router();

authRouter.route("/register")
.post(RegisterValidationSchema,registerStudent)
authRouter.route("/login")
.post(LoginValidationSchema,loginStudent)
export default authRouter