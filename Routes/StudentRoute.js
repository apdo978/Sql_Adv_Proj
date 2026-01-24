import { Router } from 'express'
import { getAllStudents } from '../controllers/StudentsController.js'

const studentrouter = Router()


// studentrouter.route('/').get(SudentsTrackCourses) //.all .get .post .put .delete .patch .options .head as chainning 

export default studentrouter