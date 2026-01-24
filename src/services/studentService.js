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
  assignToTrack: async (studentId, trackId) => {
    const response = await api.patch(API_ENDPOINTS.STUDENTS, {
      studentid: studentId,
      trackid: trackId,
    });
    return response.data;
  },
};

export default studentService;
