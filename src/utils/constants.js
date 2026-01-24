// API Endpoints
export const API_ENDPOINTS = {
  // Auth
  STUDENT_REGISTER: '/auth/register',
  STUDENT_LOGIN: '/auth/login',
  INSTRUCTOR_REGISTER: '/auth/instructor/register',
  INSTRUCTOR_LOGIN: '/auth/instructor/login',
  
  // Courses
  COURSES: '/course',
  COURSE_BY_ID: (id) => `/course/${id}`,
  
  // Instructor
  STUDENTS: '/instructor/students',
  STUDENT_BY_ID: (id) => `/instructor/students/${id}`,
  
  // Exams - New API endpoints
  GENERATE_EXAM: '/exams/generate',
  SUBMIT_EXAM_ANSWERS: '/exams/submit',
  EXAM_REVIEW: (examID, studentID) => `/exams/review/${examID}/${studentID}`,
  STUDENT_EXAMS: (studentID) => `/exams/${studentID}`,
  EXAM_STATUS: (examId, studentID) => `/exams/${examId}/${studentID}`,
  
  // Exams - Legacy endpoints
  AVAILABLE_EXAMS: '/exam/available',
  START_EXAM: (examId) => `/exam/${examId}/start`,
  EXAM_QUESTIONS: (examId) => `/exam/${examId}/questions`,
  SUBMIT_ANSWER: (examId) => `/exam/${examId}/answer`,
  SUBMIT_EXAM: (examId) => `/exam/${examId}/submit`,
  EXAM_RESULT: (examId) => `/exam/${examId}/result`,
};

// User Roles
export const USER_ROLES = {
  STUDENT: 'student',
  INSTRUCTOR: 'instructor',
};

// Exam Status
export const EXAM_STATUS = {
  PENDING: 'pending',
  IN_PROGRESS: 'in_progress',
  COMPLETED: 'completed',
  GRADED: 'graded',
};

// Colors
export const COLORS = {
  PRIMARY: '#3B82F6',
  SUCCESS: '#10B981',
  WARNING: '#F59E0B',
  ERROR: '#EF4444',
  BACKGROUND: '#F9FAFB',
};

// Pagination defaults
export const PAGINATION = {
  DEFAULT_PAGE: 1,
  DEFAULT_SIZE: 50,
};

// Local Storage Keys
export const STORAGE_KEYS = {
  USER: 'user',
  EXAM_STATE: 'exam_state',
};
