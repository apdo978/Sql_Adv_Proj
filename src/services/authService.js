import api from '../api/axios';
import { API_ENDPOINTS } from '../utils/constants';

export const authService = {
  // Student Authentication
  registerStudent: async (userData) => {
    const response = await api.post(API_ENDPOINTS.STUDENT_REGISTER, {
      studentname: userData.name,
      email: userData.email,
      password: userData.password,
      trackid: userData.trackId || null,
    });
    return response.data;
  },

  loginStudent: async (email, password) => {
    const response = await api.post(API_ENDPOINTS.STUDENT_LOGIN, {
      email,
      password,
    });
    return response.data;
  },

  // Instructor Authentication
  registerInstructor: async (userData) => {
    const response = await api.post(API_ENDPOINTS.INSTRUCTOR_REGISTER, {
      instructorname: userData.name,
      email: userData.email,
      password: userData.password,
      deptid: userData.deptId || null,
    });
    return response.data;
  },

  loginInstructor: async (email, password) => {
    const response = await api.post(API_ENDPOINTS.INSTRUCTOR_LOGIN, {
      email,
      password,
    });
    return response.data;
  },
};

export default authService;
