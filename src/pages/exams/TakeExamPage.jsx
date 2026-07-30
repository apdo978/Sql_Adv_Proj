import { useState, useEffect } from 'react';
import { useNavigate, useParams, useLocation } from 'react-router';
import { useAuth } from '../../context/AuthContext';
import { useExam } from '../../context/ExamContext';
import { Card, Button, Badge, Loader, Modal } from '../../components/common';
import { formatTime } from '../../utils/helpers';
import toast from 'react-hot-toast';
import examService from '../../services/examService';

const TakeExamPage = () => {
  const navigate = useNavigate();
  const location = useLocation();
  // courseId is for new exams, examId is for retake/resume
  const { courseId, examId } = useParams();
  
  // Determine if this is a retake (resume) or new exam
  const isRetake = location.pathname.includes('/retake');
  
  const { user } = useAuth();
  const {
    currentExam,
    answers,
    timeRemaining,
    examStatus,
    flaggedQuestions,
    isSubmitting,
    isLoading,
    questions,
    currentQuestionIndex: contextQuestionIndex,
    generateExam,
    resumeExamFromServer,
    setAnswer,
    goToQuestion,
    toggleFlag,
    submitExam,
    resetExam,
  } = useExam();

  const [localLoading, setLocalLoading] = useState(true);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [showSubmitModal, setShowSubmitModal] = useState(false);

  // Initialize exam
  useEffect(() => {
    initializeExam();
  }, [courseId, examId, user]);

  // Redirect when exam is submitted or timed out
  useEffect(() => {
    if (!localLoading && (examStatus === 'SUBMITTED' || examStatus === 'TIMEOUT')) {
      if (currentExam?.examId) {
        // Only redirect if we are currently taking THIS exam
        if (isRetake && currentExam.examId === parseInt(examId)) {
          navigate(`/student/exams/${currentExam.examId}/result`);
        } else if (!isRetake && currentExam.courseId === parseInt(courseId)) {
          navigate(`/student/exams/${currentExam.examId}/result`);
        }
      }
    }
  }, [examStatus, currentExam?.examId, localLoading, isRetake, examId, courseId, navigate]);

  // Warn before leaving
  useEffect(() => {
    const handleBeforeUnload = (e) => {
      if (examStatus === 'IN_PROGRESS') {
        e.preventDefault();
        e.returnValue = '';
      }
    };

    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => window.removeEventListener('beforeunload', handleBeforeUnload);
  }, [examStatus]);

  const initializeExam = async () => {
    if (!user?.id) {
      toast.error('Please log in to take an exam');
      navigate('/login');
      return;
    }

    // Check if we have an active exam in context that matches
    if (currentExam?.examId && questions?.length > 0 && examStatus === 'IN_PROGRESS') {
      // If retaking, verify it's the same exam
      if (isRetake && currentExam.examId === parseInt(examId)) {
        setLocalLoading(false);
        return;
      }
      // If new exam, verify it's for the same course
      if (!isRetake && currentExam.courseId === parseInt(courseId)) {
        setLocalLoading(false);
        return;
      }
    }

    // Clear any previous exam state before fetching
    if (currentExam?.examId) {
      resetExam();
    }

    try {
      if (isRetake && examId) {
          
          // Resume existing exam
          const result = await resumeExamFromServer(examId, user.id, courseId);
        console.log("here");
        
        if (!result.success) {
          if (result.status === 'TIMEOUT') {
              await examService.submitExamAnswers(examId, user.id, " , , , , , , , , , ");
            toast.error('Exam time has expired! if you did not submit, it has been auto-submitted.');
            navigate(`/student/exams/${examId}/result`);
          } else if (result.status === 'SUBMITTED') {
            toast('This exam has already been submitted');
            navigate(`/student/exams/${examId}/result`);
          } else {
          console.log(result);

            throw new Error(result.message || 'Failed to resume exam');
          }
          return;
        }
      } else if (courseId) {
        // Generate new exam
        const result = await generateExam(courseId, user.id, 5, 5);
        
        if (!result.success) {
          throw new Error(result.error || 'Failed to generate exam');
        }
      } else {
        toast.error('No course or exam selected');
        navigate('/student/exams');
        return;
      }
    } catch (error) {
      console.error('Failed to initialize exam:', error);
      toast.error(error.message || 'Failed to start exam');
      navigate('/student/exams');
    } finally {
      setLocalLoading(false);
    }
  };

  const handleSubmitExam = async () => {
    setShowSubmitModal(false);

    try {
      const result = await submitExam();

      if (result.success) {
        const grade = result.result?.grade;
        toast.success(`Exam submitted! Your grade: ${Math.round((grade / questions?.length) * 10)}%`);
        
        // Navigate to results
        navigate(`/student/exams/${currentExam.examId}/result`, {
          state: { 
            result: result.result,
            exam: { ...currentExam, grade }
          }
        });
      } else {
        throw new Error(result.error || 'Failed to submit exam');
      }
    } catch (error) {
      console.error('Failed to submit exam:', error);
      toast.error(error.message || 'Failed to submit exam');
    }
  };

  const handleAnswerSelect = (questionId, label) => {
    setAnswer(questionId, label);
  };

  const handlePrevious = () => {
    if (currentQuestionIndex > 0) {
      setCurrentQuestionIndex(currentQuestionIndex - 1);
    }
  };

  const handleNext = () => {
    if (currentQuestionIndex < questions.length - 1) {
      setCurrentQuestionIndex(currentQuestionIndex + 1);
    }
  };

  const handleSubmitClick = () => {
    const unansweredCount = questions.filter(q => !answers[q.questionid]).length;
    if (unansweredCount > 0) {
      toast(`You have ${unansweredCount} unanswered question(s)`, { icon: '⚠️' });
    }
    setShowSubmitModal(true);
  };

  const answeredCount = questions?.filter(q => answers[q.questionid]).length || 0;

  if (localLoading || isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <Loader size="lg" />
          <p className="mt-4 text-gray-600">Preparing your exam...</p>
        </div>
      </div>
    );
  }

  if (!questions || questions.length === 0) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <Card padding="lg" className="text-center max-w-md">
          <h2 className="text-xl font-semibold text-gray-900 mb-2">No Questions Available</h2>
          <p className="text-gray-500 mb-6">Could not load exam questions.</p>
          <Button onClick={() => navigate('/student/exams')}>
            Back to Exams
          </Button>
        </Card>
      </div>
    );
  }

  const currentQuestion = questions?.[currentQuestionIndex];
  const isAnswered = !!answers[currentQuestion?.questionid];
  const isFlagged = flaggedQuestions?.includes(currentQuestion?.questionid);

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header with Timer */}
      <div className="sticky top-0 z-10 bg-white border-b border-gray-200 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 py-3">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-lg font-semibold text-gray-900">Exam in Progress</h1>
              <p className="text-sm text-gray-500">
                Question {currentQuestionIndex + 1} of {questions.length}
              </p>
            </div>

            {/* Timer */}
            <div
              className={`flex items-center gap-2 px-4 py-2 rounded-lg font-mono text-lg ${
                timeRemaining < 120
                  ? 'bg-red-100 text-red-600 animate-pulse'
                  : timeRemaining < 300
                  ? 'bg-yellow-100 text-yellow-600'
                  : 'bg-blue-100 text-blue-600'
              }`}
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
                />
              </svg>
              <span>{formatTime(timeRemaining)}</span>
            </div>

            <Button
              onClick={handleSubmitClick}
              disabled={isSubmitting}
              className="bg-green-600 hover:bg-green-700"
            >
              {isSubmitting ? 'Submitting...' : 'Submit Exam'}
            </Button>
          </div>

          {/* Progress bar */}
          <div className="mt-3 h-2 bg-gray-200 rounded-full overflow-hidden">
            <div
              className="h-full bg-blue-600 transition-all duration-300"
              style={{ width: `${(answeredCount / questions.length) * 100}%` }}
            />
          </div>
          <p className="text-xs text-gray-500 mt-1">
            {answeredCount} of {questions.length} answered
          </p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-6">
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          {/* Question Panel */}
          <div className="lg:col-span-3">
            <Card padding="lg">
              {/* Question Header */}
              <div className="flex items-center justify-between mb-6">
                <div className="flex items-center gap-3">
                  <Badge
                    variant={currentQuestion.questiontype === 'MCQ' ? 'primary' : 'secondary'}
                    size="sm"
                  >
                    {currentQuestion.questiontype}
                  </Badge>
                  <Badge variant="default" size="sm">
                    {currentQuestion.degree} marks
                  </Badge>
                </div>
                <button
                  onClick={() => toggleFlag(currentQuestion.questionid)}
                  className={`flex items-center gap-1 px-3 py-1 rounded-lg text-sm transition-colors ${
                    isFlagged
                      ? 'bg-yellow-100 text-yellow-700'
                      : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                  }`}
                >
                  <svg
                    className="w-4 h-4"
                    fill={isFlagged ? 'currentColor' : 'none'}
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M3 21v-4m0 0V5a2 2 0 012-2h6.5l1 1H21l-3 6 3 6h-8.5l-1-1H5a2 2 0 00-2 2zm9-13.5V9"
                    />
                  </svg>
                  {isFlagged ? 'Flagged' : 'Flag'}
                </button>
              </div>

              {/* Question Text */}
              <h2 className="text-xl font-medium text-gray-900 mb-6">
                {currentQuestion.questiontext}
              </h2>

              {/* Choices */}
              <div className="space-y-3">
                {currentQuestion.choices?.map((choice) => {
                  const isSelected = answers[currentQuestion.questionid] === choice.label;
                  
                  return (
                    <button
                      key={choice.label}
                      onClick={() => handleAnswerSelect(currentQuestion.questionid, choice.label)}
                      className={`w-full p-4 rounded-xl border-2 text-left transition-all ${
                        isSelected
                          ? 'border-blue-500 bg-blue-50 ring-2 ring-blue-200'
                          : 'border-gray-200 hover:border-gray-300 hover:bg-gray-50'
                      }`}
                    >
                      <div className="flex items-center gap-4">
                        <div
                          className={`w-10 h-10 rounded-full flex items-center justify-center font-semibold ${
                            isSelected
                              ? 'bg-blue-600 text-white'
                              : 'bg-gray-100 text-gray-600'
                          }`}
                        >
                          {choice.label}
                        </div>
                        <span
                          className={`flex-1 ${
                            isSelected ? 'text-blue-900 font-medium' : 'text-gray-700'
                          }`}
                        >
                          {choice.text}
                        </span>
                        {isSelected && (
                          <svg
                            className="w-6 h-6 text-blue-600"
                            fill="currentColor"
                            viewBox="0 0 24 24"
                          >
                            <path d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41L9 16.17z" />
                          </svg>
                        )}
                      </div>
                    </button>
                  );
                })}
              </div>

              {/* Navigation Buttons */}
              <div className="flex items-center justify-between mt-8 pt-6 border-t border-gray-100">
                <Button
                  variant="outline"
                  onClick={handlePrevious}
                  disabled={currentQuestionIndex === 0}
                >
                  <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                  </svg>
                  Previous
                </Button>

                <span className="text-sm text-gray-500">
                  {currentQuestionIndex + 1} / {questions.length}
                </span>

                <Button
                  variant={currentQuestionIndex === questions.length - 1 ? 'primary' : 'outline'}
                  onClick={
                    currentQuestionIndex === questions.length - 1
                      ? handleSubmitClick
                      : handleNext
                  }
                >
                  {currentQuestionIndex === questions.length - 1 ? (
                    <>
                      Submit
                      <svg className="w-5 h-5 ml-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                      </svg>
                    </>
                  ) : (
                    <>
                      Next
                      <svg className="w-5 h-5 ml-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                      </svg>
                    </>
                  )}
                </Button>
              </div>
            </Card>
          </div>

          {/* Question Navigation Sidebar */}
          <div className="lg:col-span-1">
            <Card padding="md" className="sticky top-28">
              <h3 className="font-semibold text-gray-900 mb-4">Questions</h3>
              
              <div className="grid grid-cols-5 gap-2">
                {questions.map((q, index) => {
                  const isAnsweredQ = !!answers[q.questionid];
                  const isFlaggedQ = flaggedQuestions?.includes(q.questionid);
                  const isCurrent = currentQuestionIndex === index;

                  return (
                    <button
                      key={q.questionid}
                      onClick={() => setCurrentQuestionIndex(index)}
                      className={`
                        w-10 h-10 rounded-lg font-medium text-sm transition-all
                        ${isCurrent ? 'bg-blue-600 text-white ring-2 ring-blue-300' : ''}
                        ${!isCurrent && isAnsweredQ ? 'bg-green-100 text-green-700' : ''}
                        ${!isCurrent && !isAnsweredQ ? 'bg-gray-100 text-gray-600 hover:bg-gray-200' : ''}
                        ${isFlaggedQ ? 'ring-2 ring-yellow-400' : ''}
                      `}
                    >
                      {index + 1}
                    </button>
                  );
                })}
              </div>

              {/* Legend */}
              <div className="mt-6 space-y-2 text-xs text-gray-500">
                <div className="flex items-center gap-2">
                  <div className="w-4 h-4 rounded bg-green-100 border border-green-300" />
                  <span>Answered</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-4 h-4 rounded bg-gray-100 border border-gray-300" />
                  <span>Unanswered</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-4 h-4 rounded bg-blue-600" />
                  <span>Current</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-4 h-4 rounded bg-gray-100 ring-2 ring-yellow-400" />
                  <span>Flagged</span>
                </div>
              </div>

              {/* Quick Stats */}
              <div className="mt-6 pt-4 border-t border-gray-100">
                <div className="flex justify-between text-sm">
                  <span className="text-gray-500">Answered:</span>
                  <span className="font-medium text-green-600">
                    {answeredCount}/{questions?.length || 0}
                  </span>
                </div>
                <div className="flex justify-between text-sm mt-1">
                  <span className="text-gray-500">Flagged:</span>
                  <span className="font-medium text-yellow-600">
                    {flaggedQuestions?.length || 0}
                  </span>
                </div>
              </div>
            </Card>
          </div>
        </div>
      </div>

      {/* Submit Confirmation Modal */}
      <Modal
        isOpen={showSubmitModal}
        onClose={() => setShowSubmitModal(false)}
        title="Submit Exam?"
      >
        <div className="p-6">
          <div className="mb-6">
            <div className="flex items-center justify-center w-16 h-16 mx-auto mb-4 rounded-full bg-blue-100">
              <svg className="w-8 h-8 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
            <p className="text-center text-gray-600">
              Are you sure you want to submit your exam?
            </p>
          </div>

          <div className="bg-gray-50 rounded-lg p-4 mb-6">
            <div className="flex justify-between text-sm mb-2">
              <span className="text-gray-500">Questions Answered:</span>
              <span className="font-medium">
                {answeredCount} of {questions.length}
              </span>
            </div>
            <div className="flex justify-between text-sm mb-2">
              <span className="text-gray-500">Unanswered:</span>
              <span className={`font-medium ${questions.length - answeredCount > 0 ? 'text-red-600' : 'text-green-600'}`}>
                {questions.length - answeredCount}
              </span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-gray-500">Time Remaining:</span>
              <span className="font-medium">{formatTime(timeRemaining)}</span>
            </div>
          </div>

          {questions.length - answeredCount > 0 && (
            <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-3 mb-6">
              <div className="flex gap-2">
                <svg className="w-5 h-5 text-yellow-600 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                </svg>
                <p className="text-sm text-yellow-700">
                  You have unanswered questions. Submitting now will mark them as incorrect.
                </p>
              </div>
            </div>
          )}

          <div className="flex gap-3">
            <Button
              variant="outline"
              fullWidth
              onClick={() => setShowSubmitModal(false)}
            >
              Continue Exam
            </Button>
            <Button
              fullWidth
              onClick={handleSubmitExam}
              disabled={isSubmitting}
              className="bg-green-600 hover:bg-green-700"
            >
              {isSubmitting ? (
                <span className="flex items-center justify-center gap-2">
                  <Loader size="sm" />
                  Submitting...
                </span>
              ) : (
                'Submit Exam'
              )}
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
};

export default TakeExamPage;
