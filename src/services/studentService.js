import api from '../api/axios';
import { API_ENDPOINTS } from '../utils/constants';

export const studentService = {
  // Get all students (instructor access)
  getAllStudents: async () => {
    const response = await api.get(API_ENDPOINTS.STUDENTS);
    return response.data;
  },

  // Get single student by ID
  getStudent: async (studentId) => {
    const response = await api.get(API_ENDPOINTS.STUDENT_BY_ID(studentId));
    return response.data;
  },

  // Assign student to track (instructor only)
  assignTrack: async (studentId, trackId) => {
    const response = await api.patch(API_ENDPOINTS.STUDENTS, {
      studentid: studentId,
      trackid: trackId,
    });
    return response.data;
  },

  // Get student dashboard metrics
  getStudentMetrics: async (studentId) => {
    const response = await api.get(API_ENDPOINTS.STUDENT_METRICS(studentId));
    return response.data;
  },

  // Download export as blob
  exportStudentReport: async (studentId) => {
    const response = await api.get(API_ENDPOINTS.STUDENT_EXPORT(studentId), {
      responseType: 'blob'
    });
    return response.data;
  }
};

export default studentService;
