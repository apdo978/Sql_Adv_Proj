import { createContext, useContext, useState, useCallback, useEffect, useRef } from 'react';
import toast from 'react-hot-toast';
import examService from '../services/examService';
import { STORAGE_KEYS } from '../utils/constants';
import { groupQuestionsByChoices, calculateRemainingTime, formatAnswersForSubmission } from '../utils/helpers';

const ExamContext = createContext(null);

const EXAM_TIME_LIMIT = 15; // minutes

const initialExamState = {
  currentExam: {
    examId: null,
    studentId: null,
    courseId: null,
    questions: [],
    startedAt: null,
    timeLimit: EXAM_TIME_LIMIT * 60, // 15 minutes in seconds
  },
  answers: {}, // { questionId: selectedLabel }
  currentQuestionIndex: 0,
  flaggedQuestions: [],
  timeRemaining: 0,
  isSubmitting: false,
  examStatus: 'IDLE', // 'IDLE' | 'IN_PROGRESS' | 'SUBMITTED' | 'TIMEOUT'
  result: null,
  isLoading: false,
};

export function ExamProvider({ children }) {
  const [examState, setExamState] = useState(initialExamState);
  const timerRef = useRef(null);

  // Restore exam state from localStorage on mount
  useEffect(() => {
    const savedState = localStorage.getItem(STORAGE_KEYS.EXAM_STATE);
    if (savedState) {
      try {
        const parsed = JSON.parse(savedState);
        // Recalculate remaining time based on server start time
        if (parsed.currentExam?.startedAt) {
          const remaining = calculateRemainingTime(parsed.currentExam.startedAt, EXAM_TIME_LIMIT);
          if (remaining > 0 && parsed.examStatus === 'IN_PROGRESS') {
            parsed.timeRemaining = remaining;
            setExamState(parsed);
          } else if (remaining <= 0 && parsed.examStatus === 'IN_PROGRESS') {
            // Time expired while away - auto submit
            parsed.examStatus = 'TIMEOUT';
            setExamState(parsed);
          }
        }
      } catch (err) {
        console.error('Failed to restore exam state:', err);
        localStorage.removeItem(STORAGE_KEYS.EXAM_STATE);
      }
    }
  }, []);

  // Save exam state to localStorage whenever it changes
//   useEffect(() => {
//     if (examState.currentExam?.examId && examState.examStatus === 'IN_PROGRESS') {
//       localStorage.setItem(STORAGE_KEYS.EXAM_STATE, JSON.stringify(examState));
//     }
//   }, [examState]);

  // Timer effect
  useEffect(() => {
    if (examState.examStatus === 'IN_PROGRESS' && examState.timeRemaining > 0) {
      timerRef.current = setInterval(() => {
        setExamState((prev) => {
          if (prev.timeRemaining <= 1) {
            clearInterval(timerRef.current);
            // Auto-submit when time runs out
            handleAutoSubmit();
            return { ...prev, timeRemaining: 0, examStatus: 'TIMEOUT' };
          }
          return { ...prev, timeRemaining: prev.timeRemaining - 1 };
        });
      }, 1000);

      return () => {
        if (timerRef.current) {
          clearInterval(timerRef.current);
        }
      };
    }
  }, [examState.examStatus, examState.currentExam?.examId]);

  // Auto-submit function for timeout
  const handleAutoSubmit = async () => {
    const { currentExam, answers } = examState;
    if (!currentExam?.examId) return;

    try {
      const answersString = formatAnswersForSubmission(answers, currentExam.questions);
      await examService.submitExamAnswers(currentExam.examId, currentExam.studentId, answersString);
      toast.error('Time expired! Exam auto-submitted.');
      localStorage.removeItem(STORAGE_KEYS.EXAM_STATE);
    } catch (err) {
      console.error('Auto-submit failed:', err);
    }
  };

  // Generate and start a new exam
  const generateExam = useCallback(async (courseId, studentId, mcqCount = 5, tfCount = 5) => {
    setExamState((prev) => ({ ...prev, isLoading: true }));

    try {
      const response = await examService.generateExam(courseId, studentId, mcqCount, tfCount);

      if (response.success) {
        const { examDetails, questions, ExamStartedAt } = response.data;
        const groupedQuestions = groupQuestionsByChoices(questions);
        const remaining = calculateRemainingTime(ExamStartedAt, EXAM_TIME_LIMIT);

        setExamState({
          currentExam: {
            examId: examDetails.ExamID,
            studentId: examDetails.StudentID,
            courseId: courseId,
            questions: groupedQuestions,
            startedAt: ExamStartedAt,
            timeLimit: EXAM_TIME_LIMIT * 60,
          },
          answers: {},
          currentQuestionIndex: 0,
          flaggedQuestions: [],
          timeRemaining: remaining,
          isSubmitting: false,
          examStatus: 'IN_PROGRESS',
          result: null,
          isLoading: false,
        });

        toast.success('Exam started! Good luck!');
        return { success: true, examId: examDetails.ExamID };
      }

      throw new Error(response.data?.StatusMessage || 'Failed to generate exam');
    } catch (err) {
      setExamState((prev) => ({ ...prev, isLoading: false }));
      toast.error(err.message || 'Failed to start exam');
      return { success: false, error: err.message };
    }
  }, []);

  // Check exam status
  const checkExamStatus = useCallback(async (examId, studentId) => {
    try {
      const response = await examService.checkExamStatus(examId, studentId);
      return response;
    } catch (err) {
      return { success: false, error: err.message };
    }
  }, []);

  // Select answer
  const selectAnswer = useCallback((questionId, choiceLabel) => {
    setExamState((prev) => ({
      ...prev,
      answers: {
        ...prev.answers,
        [questionId]: choiceLabel,
      },
    }));
  }, []);

  // Navigate to question
  const goToQuestion = useCallback((index) => {
    setExamState((prev) => ({
      ...prev,
      currentQuestionIndex: Math.max(0, Math.min(index, prev.currentExam.questions.length - 1)),
    }));
  }, []);

  // Next question
  const nextQuestion = useCallback(() => {
    setExamState((prev) => ({
      ...prev,
      currentQuestionIndex: Math.min(prev.currentQuestionIndex + 1, prev.currentExam.questions.length - 1),
    }));
  }, []);

  // Previous question
  const previousQuestion = useCallback(() => {
    setExamState((prev) => ({
      ...prev,
      currentQuestionIndex: Math.max(prev.currentQuestionIndex - 1, 0),
    }));
  }, []);

  // Toggle flag question
  const toggleFlag = useCallback((questionId) => {
    setExamState((prev) => {
      const flagged = [...prev.flaggedQuestions];
      const index = flagged.indexOf(questionId);
      if (index > -1) {
        flagged.splice(index, 1);
      } else {
        flagged.push(questionId);
      }
      return { ...prev, flaggedQuestions: flagged };
    });
  }, []);

  // Submit exam
  const submitExam = useCallback(async () => {
    if (timerRef.current) {
      clearInterval(timerRef.current);
    }

    setExamState((prev) => ({ ...prev, isSubmitting: true }));

    try {
      const { currentExam, answers } = examState;
      const answersString = formatAnswersForSubmission(answers, currentExam.questions);
      
      const response = await examService.submitExamAnswers(
        currentExam.examId, 
        currentExam.studentId, 
        answersString
      );

      if (response.success) {
        setExamState((prev) => ({
          ...prev,
          isSubmitting: false,
          examStatus: 'SUBMITTED',
          result: response.data,
        }));

        localStorage.removeItem(STORAGE_KEYS.EXAM_STATE);
        toast.success('Exam submitted successfully!');
        return { success: true, result: response.data };
      }

      throw new Error('Failed to submit exam');
    } catch (err) {
      setExamState((prev) => ({ ...prev, isSubmitting: false }));
      toast.error(err.message || 'Failed to submit exam');
      return { success: false, error: err.message };
    }
  }, [examState]);

  // Get exam review
  const getExamReview = useCallback(async (examId, studentId) => {
    try {
      const response = await examService.getExamReview(examId, studentId);
      if (response.success) {
        return { success: true, data: response.data };
      }
      throw new Error('Failed to get exam review');
    } catch (err) {
      toast.error(err.message || 'Failed to get exam review');
      return { success: false, error: err.message };
    }
  }, []);

  // Get student exams history
  const getStudentExams = useCallback(async (studentId) => {
    try {
      const response = await examService.getStudentExams(studentId);
      if (response.success) {
        return { success: true, data: response.data };
      }
      throw new Error('Failed to get exams history');
    } catch (err) {
      return { success: false, error: err.message };
    }
  }, []);

  // Reset exam state
  const resetExam = useCallback(() => {
    if (timerRef.current) {
      clearInterval(timerRef.current);
    }
    localStorage.removeItem(STORAGE_KEYS.EXAM_STATE);
    setExamState(initialExamState);
  }, []);

  // Get current question
  const getCurrentQuestion = useCallback(() => {
    return examState.currentExam.questions[examState.currentQuestionIndex] || null;
  }, [examState.currentExam.questions, examState.currentQuestionIndex]);

  // Get answered count
  const getAnsweredCount = useCallback(() => {
    return Object.keys(examState.answers).length;
  }, [examState.answers]);

  // Check if question is answered
  const isQuestionAnswered = useCallback(
    (questionId) => {
      return examState.answers[questionId] !== undefined;
    },
    [examState.answers]
  );

  // Check if question is flagged
  const isQuestionFlagged = useCallback(
    (questionId) => {
      return examState.flaggedQuestions.includes(questionId);
    },
    [examState.flaggedQuestions]
  );

  // Resume exam from localStorage
  const resumeExam = useCallback((savedState) => {
    const remaining = calculateRemainingTime(savedState.currentExam.startedAt, EXAM_TIME_LIMIT);
    if (remaining > 0) {
      setExamState({
        ...savedState,
        timeRemaining: remaining,
        examStatus: 'IN_PROGRESS',
      });
      return { success: true };
    }
    return { success: false, reason: 'TIMEOUT' };
  }, []);

  // Resume exam from server (for retake route)
  const resumeExamFromServer = useCallback(async (examId, studentId, courseId = null) => {
    setExamState((prev) => ({ ...prev, isLoading: true }));

    try {
      const response = await examService.checkExamStatus(examId, studentId);

      if (response.success && response.status === 'ACTIVE') {
        // Exam is still active - resume it
        const groupedQuestions = groupQuestionsByChoices(response.questions);
        
        // Calculate remaining time based on startTime from API
        const startTime = new Date(response.startTime);
        const now = new Date();
        const elapsedSeconds = Math.floor((now - startTime) / 1000);
        const totalExamTimeSeconds = EXAM_TIME_LIMIT * 60; // 15 minutes
        const remainingSeconds = Math.max(0, totalExamTimeSeconds - elapsedSeconds);

        if (remainingSeconds <= 0) {
          // Time has expired, auto-submit
          setExamState((prev) => ({ ...prev, isLoading: false }));
          return { 
            success: false, 
            status: 'TIMEOUT', 
            message: 'Exam time has expired' 
          };
        }

        setExamState({
          currentExam: {
            examId: parseInt(examId),
            studentId: parseInt(studentId),
            courseId: courseId ? parseInt(courseId) : null,
            questions: groupedQuestions,
            startedAt: response.startTime,
            timeLimit: EXAM_TIME_LIMIT * 60,
          },
          answers: {},
          currentQuestionIndex: 0,
          flaggedQuestions: [],
          timeRemaining: remainingSeconds,
          isSubmitting: false,
          examStatus: 'IN_PROGRESS',
          result: null,
          isLoading: false,
        });

        toast.success('Exam resumed! Continue where you left off.');
        return { success: true, status: 'ACTIVE', examId: parseInt(examId) };
      }

      // Exam is not active (SUBMITTED or TIMEOUT)
      setExamState((prev) => ({ ...prev, isLoading: false }));
      return { 
        success: false, 
        status: response.status || 'EXPIRED', 
        message: response.message || 'Exam is no longer active' 
      };
    } catch (err) {
      setExamState((prev) => ({ ...prev, isLoading: false }));
      toast.error(err.message || 'Failed to resume exam');
      return { success: false, error: err.message };
    }
  }, []);

  const value = {
    ...examState,
    exam: examState.currentExam,
    questions: examState.currentExam.questions,
    isExamActive: examState.examStatus === 'IN_PROGRESS',
    generateExam,
    checkExamStatus,
    selectAnswer,
    setAnswer: selectAnswer, // alias for compatibility
    goToQuestion,
    nextQuestion,
    previousQuestion,
    toggleFlag,
    submitExam,
    getExamReview,
    getStudentExams,
    resetExam,
    resumeExam,
    resumeExamFromServer,
    getCurrentQuestion,
    getAnsweredCount,
    isQuestionAnswered,
    isQuestionFlagged,
    startExam: generateExam, // alias for compatibility
    endExam: resetExam, // alias for compatibility
  };

  return <ExamContext.Provider value={value}>{children}</ExamContext.Provider>;
}

// Custom hook to use exam context
export function useExam() {
  const context = useContext(ExamContext);
  if (!context) {
    throw new Error('useExam must be used within an ExamProvider');
  }
  return context;
}

export default ExamContext;
