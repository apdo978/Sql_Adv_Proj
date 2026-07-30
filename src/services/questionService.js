import axiosInstance from '../api/axios';
import { API_ENDPOINTS } from '../utils/constants';

const questionService = {
  getQuestions: async (courseId = '') => {
    const url = courseId ? `${API_ENDPOINTS.QUESTIONS}?courseId=${courseId}` : API_ENDPOINTS.QUESTIONS;
    const response = await axiosInstance.get(url);
    return response.data;
  },

  addQuestion: async (data) => {
    const response = await axiosInstance.post(API_ENDPOINTS.QUESTIONS, data);
    return response.data;
  },

  updateQuestion: async (data) => {
    const response = await axiosInstance.patch(API_ENDPOINTS.QUESTIONS, data);
    return response.data;
  },

  deleteQuestion: async (questionid) => {
    const response = await axiosInstance.delete(API_ENDPOINTS.QUESTIONS, { data: { questionid } });
    return response.data;
  },
  
  getChoices: async (questionId) => {
    const response = await axiosInstance.get(API_ENDPOINTS.QUESTION_CHOICES(questionId));
    return response.data;
  },
  
  addChoice: async (questionId, data) => {
    const response = await axiosInstance.post(API_ENDPOINTS.QUESTION_CHOICES(questionId), data);
    return response.data;
  }
};

export default questionService;
