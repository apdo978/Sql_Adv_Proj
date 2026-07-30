import api from '../api/axios';
import { API_ENDPOINTS, PAGINATION } from '../utils/constants';

 const courseService = {
  // Get all courses with pagination
  getCourses: async (page = PAGINATION.DEFAULT_PAGE, size = PAGINATION.DEFAULT_SIZE) => {
    const response = await api.get(API_ENDPOINTS.COURSES, {
      params: { page, size },
    });
    return response.data;
  },

  // Get single course by ID
  getCourse: async (id) => {
    const response = await api.get(API_ENDPOINTS.COURSE_BY_ID(id));
    return response.data;
  },

  // Create new course (instructor only)
  createCourse: async (courseData) => {
    const response = await api.post(API_ENDPOINTS.COURSES, {
      coursename: courseData.courseName,
      instructorid: courseData.instructorId,
      topicid: courseData.topicId,
    });
    return response.data;
  },

  // Update course (instructor only)
  updateCourse: async (courseData) => {
    const response = await api.patch(API_ENDPOINTS.COURSES, {
      courseid: courseData.courseId,
      coursename: courseData.courseName,
      instructorid: courseData.instructorId,
      topicid: courseData.topicId,
    });
    return response.data;
  },

  // Delete course (instructor only)
  deleteCourse: async (courseId) => {
    const response = await api.delete(API_ENDPOINTS.COURSES, {
      data: { courseid: courseId },
    });
    return response.data;
  },

  // Get all tracks
  getTracks: async () => {
    const response = await api.get(API_ENDPOINTS.TRACKS);
    return response.data;
  },

  // Get single track by ID
  getTrack: async (id) => {
    const response = await api.get(API_ENDPOINTS.TRACK_BY_ID(id));
    return response.data;
  },
};

export default courseService;
