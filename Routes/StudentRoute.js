import { Router } from 'express'
import { getAllStudents } from '../controllers/StudentsController.js'
import { getStudentDashboardMetrics, exportStudentReportExcel } from '../controllers/Students.js'

const studentrouter = Router()


// studentrouter.route('/').get(SudentsTrackCourses) //.all .get .post .put .delete .patch .options .head as chainning 

studentrouter.route('/metrics/:studentId').get(getStudentDashboardMetrics)
studentrouter.route('/export/:studentId').get(exportStudentReportExcel)

export default studentrouter