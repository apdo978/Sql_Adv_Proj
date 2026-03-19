import { Router } from "express";
import { assignStudentToTrack, showStudents, getInstructorDashboardMetrics, exportInstructorReportExcel } from "../controllers/instructors.js";
import { EditInstructorValidationSchema } from "../validators/validationSchemaForInstructors.js";


const instructorrouter = Router();

instructorrouter.route('/metrics/:instructorId').get(getInstructorDashboardMetrics)
instructorrouter.route('/export/:instructorId').get(exportInstructorReportExcel)

instructorrouter.route('/students').get(showStudents)
.patch(EditInstructorValidationSchema,assignStudentToTrack)

instructorrouter.route('/students/:studentId')
.get(showStudents)




export default instructorrouter;