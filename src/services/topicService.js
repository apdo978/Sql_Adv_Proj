import axiosInstance from '../api/axios';
import { API_ENDPOINTS } from '../utils/constants';

const topicService = {
  getTopics: async () => {
    const response = await axiosInstance.get(API_ENDPOINTS.TOPICS);
    return response.data;
  },

  getTopic: async (id) => {
    const response = await axiosInstance.get(API_ENDPOINTS.TOPIC_BY_ID(id));
    return response.data;
  }
};

export default topicService;
