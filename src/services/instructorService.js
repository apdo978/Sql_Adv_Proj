import api from '../api/axios';
import { API_ENDPOINTS } from '../utils/constants';

export const instructorService = {
  // Get instructor dashboard metrics
  getInstructorMetrics: async (id) => {
    try {
      const response = await api.get(API_ENDPOINTS.INSTRUCTOR_METRICS(id));
      return response.data;
    } catch (error) {
      console.error('Error fetching instructor metrics:', error);
      throw error;
    }
  },

  // Get instructor exams
  getInstructorExams: async () => {
    try {
      const response = await api.get(API_ENDPOINTS.INSTRUCTOR_EXAMS);
      return response.data;
    } catch (error) {
      console.error('Error fetching instructor exams:', error);
      throw error;
    }
  },

  // Download export as blob
  exportInstructorReport: async (instructorId) => {
    const response = await api.get(API_ENDPOINTS.INSTRUCTOR_EXPORT(instructorId), {
      responseType: 'blob'
    });
    return response.data;
  }
};

export default instructorService;