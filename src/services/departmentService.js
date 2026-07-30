import axiosInstance from '../api/axios';
import { API_ENDPOINTS } from '../utils/constants';

const departmentService = {
  getDepartments: async () => {
    const response = await axiosInstance.get(API_ENDPOINTS.DEPARTMENTS);
    return response.data;
  },

  getDepartment: async (id) => {
    const response = await axiosInstance.get(API_ENDPOINTS.DEPARTMENT_BY_ID(id));
    return response.data;
  }
};

export default departmentService;
