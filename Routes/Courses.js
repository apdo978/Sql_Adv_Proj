import { Router } from 'express'
import * as coursesController from '../controllers/Courses.js'
import sequelize from '../Configuration/Sequelize.js'

const coursesRouter = Router()


coursesRouter.route('/')
.get(coursesController.getCourses)
.post(coursesController.addCourse)
.patch(coursesController.editCourse)
.delete(coursesController.deleteCourse)

coursesRouter.route('/:id').get(
    coursesController.getCourse
)
export default coursesRouter