import api from '../api/axios';
import { API_ENDPOINTS } from '../utils/constants';

export const examService = {
  // Generate a new exam for a student
  generateExam: async (courseId, studentId, mcqCount = 5, tfCount = 5) => {
    const response = await api.post(API_ENDPOINTS.GENERATE_EXAM, {
      courseId,
      studentId,
      mcqCount,
      tfCount,
    });
    return response.data;
  },

  // Submit exam answers
  submitExamAnswers: async (examID, studentID, answers) => {
    const response = await api.post(API_ENDPOINTS.SUBMIT_EXAM_ANSWERS, {
      examID,
      studentID,
      answers,
    });
    return response.data;
  },

  // Get exam review with all questions and answers
  getExamReview: async (examID, studentID) => {
    const response = await api.get(API_ENDPOINTS.EXAM_REVIEW(examID, studentID));
    return response.data;
  },

  // Get all exams for a student
  getStudentExams: async (studentID) => {
    const response = await api.get(API_ENDPOINTS.STUDENT_EXAMS(studentID));
    return response.data;
  },

  // Check exam status (active, submitted, timeout)
  checkExamStatus: async (examId, studentID) => {
    
    const response = await api.get(API_ENDPOINTS.EXAM_STATUS(examId, studentID));
    return response.data;
  },

  // Legacy methods for compatibility
  getAvailableExams: async () => {
    const response = await api.get(API_ENDPOINTS.AVAILABLE_EXAMS);
    return response.data;
  },

  startExam: async (examId) => {
    const response = await api.post(API_ENDPOINTS.START_EXAM(examId));
    return response.data;
  },

  getQuestions: async (examId) => {
    const response = await api.get(API_ENDPOINTS.EXAM_QUESTIONS(examId));
    return response.data;
  },

  submitAnswer: async (examId, questionId, answerId) => {
    const response = await api.post(API_ENDPOINTS.SUBMIT_ANSWER(examId), {
      questionId,
      answerId,
    });
    return response.data;
  },

  submitExam: async (examId, answers) => {
    const response = await api.post(API_ENDPOINTS.SUBMIT_EXAM(examId), {
      answers,
    });
    return response.data;
  },

  getResult: async (examId) => {
    const response = await api.get(API_ENDPOINTS.EXAM_RESULT(examId));
    return response.data;
  },
};

export default examService;
