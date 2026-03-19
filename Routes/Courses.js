import { Router } from 'express'
import * as coursesController from '../controllers/Courses.js'
import sequelize from '../Configuration/Sequelize.js'
import { addCoursesValidators, getCoursesValidators } from '../validators/coursesValidators.js'

const coursesRouter = Router()


coursesRouter.route('/')
.get(getCoursesValidators, coursesController.getCourses)
.post(addCoursesValidators, coursesController.addCourse)
.patch(coursesController.editCourse)
.delete(coursesController.deleteCourse)

coursesRouter.route('/track').get(
    coursesController.getTracks
)

coursesRouter.route('/:id').get(
    coursesController.getCourse
)

export default coursesRouter