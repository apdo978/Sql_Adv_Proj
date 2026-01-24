import  { Router } from "express";
import { checkExamStatus, generateExam, getStudentExams, showExamDetails, submitExamAnswers } from "../controllers/Exams.js";



const ExamsRoute = Router();
//courseid , studentid,(mcqcount,tf count should be 10 or change the count ), count =10
ExamsRoute.route('/generate')
.post(generateExam)

ExamsRoute.route('/submit')
.post(submitExamAnswers)

ExamsRoute.route('/review/:examID/:studentID')
.get(showExamDetails);

ExamsRoute.route('/:studentID')
.get(getStudentExams);

ExamsRoute.route('/:examId/:studentID')
.get(checkExamStatus);

export default ExamsRoute;