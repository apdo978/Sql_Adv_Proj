import { Router } from "express";
import { assignStudentToTrack, showStudents } from "../controllers/instructors.js";
import { EditInstructorValidationSchema } from "../validators/validationSchemaForInstructors.js";


const instructorrouter = Router();

instructorrouter.route('/students').get(showStudents)
.patch(EditInstructorValidationSchema,assignStudentToTrack)

instructorrouter.route('/students/:studentId')
.get(showStudents)




export default instructorrouter;