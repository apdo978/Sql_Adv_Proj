import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router';
import toast from 'react-hot-toast';
import authService from '../services/authService';
import { USER_ROLES, STORAGE_KEYS } from '../utils/constants';
import { getStoredUser, setStoredUser, removeStoredUser } from '../utils/helpers';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  // Check auth status on mount
  useEffect(() => {
    checkAuthStatus();
  }, []);

  // Check if user is already logged in
  const checkAuthStatus = useCallback(() => {
    try {
      const storedUser = getStoredUser();
      if (storedUser) {
        setUser(storedUser);
        setIsAuthenticated(true);
      }
    } catch (err) {
      console.error('Auth check failed:', err);
      removeStoredUser();
    } finally {
      setIsLoading(false);
    }
  }, []);

  // Login function
  const login = async (email, password, role = USER_ROLES.STUDENT) => {
    setIsLoading(true);
    setError(null);

    try {
      let response;
      let userData;

      if (role === USER_ROLES.STUDENT) {
        response = await authService.loginStudent(email, password);
        if (response.success) {
          userData = {
            id: response.data.student.studentid,
            name: response.data.student.studentname,
            email: response.data.student.email,
            trackId: response.data.student.trackid,
            role: USER_ROLES.STUDENT,
            courses: response.data.courses || [],
          };
        }
      } else {
        response = await authService.loginInstructor(email, password);
        if (response.success) {
          userData = {
            id: response.data.InstructorData.instructorid,
            name: response.data.InstructorData.instructorname,
            email: response.data.InstructorData.email,
            deptId: response.data.InstructorData.deptid,
            role: USER_ROLES.INSTRUCTOR,
            courses: response.data.courses || [],
            track: response.data.track || null,
          };
        }
      }

      if (userData) {
        setUser(userData);
        setIsAuthenticated(true);
        setStoredUser(userData);
        toast.success(`Welcome back, ${userData.name}!`);
        return { success: true, user: userData };
      }

      throw new Error('Login failed');
    } catch (err) {
      let errorMessage = err.response?.data?.data || err.response?.data?.error || err.message || 'Login failed';
      if (Array.isArray(errorMessage)) {
        errorMessage = errorMessage.map(e => e.msg || e.message).join(', ');
      } else if (typeof errorMessage === 'object') {
        errorMessage = errorMessage.msg || errorMessage.message || JSON.stringify(errorMessage);
      }
      setError(errorMessage);
      return { success: false, error: errorMessage };
    } finally {
      setIsLoading(false);
    }
  };

  // Register function
  const register = async (userData, role = USER_ROLES.STUDENT) => {
    setIsLoading(true);
    setError(null);

    try {
      let response;

      if (role === USER_ROLES.STUDENT) {
        response = await authService.registerStudent(userData);
      } else {
        response = await authService.registerInstructor(userData);
      }

      if (response.success) {
        toast.success('Registration successful! Please login.');
        return { success: true };
      }

      throw new Error('Registration failed');
    } catch (err) {
      let errorMessage = err.response?.data?.data || err.response?.data?.error || err.message || 'Registration failed';
      if (Array.isArray(errorMessage)) {
        errorMessage = errorMessage.map(e => e.msg || e.message).join(', ');
      } else if (typeof errorMessage === 'object') {
        errorMessage = JSON.stringify(errorMessage);
      }
      setError(errorMessage);
      return { success: false, error: errorMessage };
    } finally {
      setIsLoading(false);
    }
  };

  // Logout function
  const logout = useCallback(() => {
    setUser(null);
    setIsAuthenticated(false);
    removeStoredUser();
    toast.success('Logged out successfully');
  }, []);

  // Clear error
  const clearError = useCallback(() => {
    setError(null);
  }, []);

  const value = {
    user,
    isAuthenticated,
    isLoading,
    error,
    login,
    register,
    logout,
    checkAuthStatus,
    clearError,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

// Custom hook to use auth context
export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}

export default AuthContext;
