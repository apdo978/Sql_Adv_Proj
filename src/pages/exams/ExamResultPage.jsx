import { useState, useEffect } from 'react';
import { useLocation, useNavigate, useParams } from 'react-router';
import { useAuth } from '../../context/AuthContext';
import { Card, Button, Badge, Loader } from '../../components/common';
import examService from '../../services/examService';
import { getGrade, isPassed, getGradeLabel, getGradeColor, getGradeBgColor, formatDate } from '../../utils/helpers';
import toast from 'react-hot-toast';

const ExamResultPage = () => {
  const { examId } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const { user } = useAuth();
  
  const [loading, setLoading] = useState(true);
  const [review, setReview] = useState([]);
  const [examData, setExamData] = useState(null);
  const [showDetails, setShowDetails] = useState(false);

  // Get result from navigation state
  const resultFromState = location.state?.result;
  const examFromState = location.state?.exam;

  useEffect(() => {
    fetchExamReview();
  }, [examId, user]);

  const fetchExamReview = async () => {
    if (!examId || !user?.id) {
      setLoading(false);
      return;
    }

    try {
      const response = await examService.getExamReview(examId, user.id);

      if (response.success) {
        setReview(response.data || []);
        
        // Calculate stats from review data
        const correctCount = response.data.filter(q => q.selectedLabel?.toLowerCase() === q.correctLabel?.toLowerCase()).length;
        const totalMarks = response.data.length;
        const earnedMarks =  correctCount ;
        
          
        setExamData({
          grade: Math.round((earnedMarks / totalMarks) * 100),
          totalQuestions: response.data.length,
          correctAnswers: correctCount,
          wrongAnswers: response.data.length - correctCount,
          totalMarks,
          earnedMarks,
          coursename: examFromState?.coursename || 'Exam',
          examid: examId,
        });
      }
    } catch (error) {
      console.error('Failed to fetch exam review:', error);
      toast.error('Failed to load exam results');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <Loader size="lg" />
          <p className="mt-4 text-gray-600">Loading results...</p>
        </div>
      </div>
    );
  }

  if (!examData) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <Card padding="lg" className="text-center max-w-md">
          <h2 className="text-xl font-semibold text-gray-900 mb-2">Results Not Found</h2>
          <p className="text-gray-500 mb-6">Could not load exam results.</p>
          <Button onClick={() => navigate('/student/exams')}>
            Back to Exams
          </Button>
        </Card>
      </div>
    );
  }

  const percentage = examData.grade;
  const grade = getGrade(percentage);
  const passed = isPassed(percentage);
  const gradeLabel = getGradeLabel(percentage);
  const gradeColor = getGradeColor(percentage);
  const gradeBgColor = getGradeBgColor(percentage);

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-4xl mx-auto px-4">
        {/* Result Card */}
        <Card padding="none" className="overflow-hidden mb-6">
          {/* Header */}
          <div
            className={`p-8 text-center text-white ${
              passed
                ? 'bg-gradient-to-br from-green-500 to-emerald-600'
                : 'bg-gradient-to-br from-red-500 to-rose-600'
            }`}
          >
            <div className="mb-4">
              {passed ? (
                <svg
                  className="w-20 h-20 mx-auto text-white/90"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={1.5}
                    d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
                  />
                </svg>
              ) : (
                <svg
                  className="w-20 h-20 mx-auto text-white/90"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={1.5}
                    d="M10 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2m7-2a9 9 0 11-18 0 9 9 0 0118 0z"
                  />
                </svg>
              )}
            </div>
            <h1 className="text-3xl font-bold mb-2">
              {passed ? 'Congratulations!' : 'Keep Practicing!'}
            </h1>
            <p className="text-white/80">
              {passed
                ? 'You have successfully passed the exam!'
                : 'Review your answers and try again.'}
            </p>
          </div>

          {/* Score Display */}
          <div className="p-8 text-center border-b border-gray-100">
            <div className={`text-7xl font-bold mb-3 ${gradeColor}`}>
              {percentage}%
            </div>
            <div className="flex items-center justify-center gap-3">
              <Badge
                variant={passed ? 'success' : 'danger'}
                size="lg"
                className="text-lg px-4 py-1"
              >
                Grade: {grade}
              </Badge>
              <Badge
                variant="default"
                size="lg"
                className="text-lg px-4 py-1"
              >
                {gradeLabel}
              </Badge>
            </div>
          </div>

          {/* Statistics */}
          <div className="p-8">
            <h2 className="text-lg font-semibold text-gray-900 mb-6 text-center">
              Exam Summary
            </h2>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="text-center p-4 bg-gray-50 rounded-xl">
                <div className="text-1xl font-bold text-gray-900">
                  {examData.coursename}
                </div>
                <div className="text-sm text-gray-500 mt-1">Course</div>
              </div>
              <div className="text-center p-4 bg-green-50 rounded-xl">
                <div className="text-3xl font-bold text-green-600">
                  {examData.correctAnswers}
                </div>
                <div className="text-sm text-gray-500 mt-1">Correct</div>
              </div>
              <div className="text-center p-4 bg-red-50 rounded-xl">
                <div className="text-3xl font-bold text-red-600">
                  {examData.wrongAnswers}
                </div>
                <div className="text-sm text-gray-500 mt-1">Wrong</div>
              </div>
              <div className="text-center p-4 bg-blue-50 rounded-xl">
                <div className="text-3xl font-bold text-blue-600">
                  {examData.earnedMarks}/{examData.totalMarks}
                </div>
                <div className="text-sm text-gray-500 mt-1">Marks Earned</div>
              </div>
            </div>
          </div>

          {/* Actions */}
          <div className="px-8 pb-8 flex flex-col sm:flex-row gap-4">
            <Button
              variant="outline"
              fullWidth
              onClick={() => setShowDetails(!showDetails)}
            >
              <svg
                className={`w-5 h-5 mr-2 transition-transform ${showDetails ? 'rotate-180' : ''}`}
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M19 9l-7 7-7-7"
                />
              </svg>
              {showDetails ? 'Hide Details' : 'View Detailed Review'}
            </Button>
            <Button
              variant="outline"
              fullWidth
              onClick={() => navigate('/student/exams')}
            >
              <svg
                className="w-5 h-5 mr-2"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M10 19l-7-7m0 0l7-7m-7 7h18"
                />
              </svg>
              Back to Exams
            </Button>
            <Button
              fullWidth
              onClick={() => navigate('/student/courses')}
            >
              <svg
                className="w-5 h-5 mr-2"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253"
                />
              </svg>
              Take Another Exam
            </Button>
          </div>
        </Card>

        {/* Detailed Review */}
        {showDetails && review.length > 0 && (
          <Card>
            <h2 className="text-xl font-semibold text-gray-900 mb-6">
              Question Review
            </h2>
            
            <div className="space-y-6">
              {review.map((question, index) => {
                const isCorrect = question.selectedLabel?.toLowerCase() == question.correctLabel?.toLowerCase();
                
                return (
                  <div 
                    key={question.questionid}
                    className={`p-5 rounded-xl border-2 ${
                      isCorrect ? 'border-green-200 bg-green-50/50' : 'border-red-200 bg-red-50/50'
                    }`}
                  >
                    {/* Question Header */}
                    <div className="flex items-start justify-between mb-4">
                      <div className="flex items-center gap-3">
                        <div className={`w-8 h-8 rounded-full flex items-center justify-center text-white font-medium ${
                          isCorrect ? 'bg-green-500' : 'bg-red-500'
                        }`}>
                          {index + 1}
                        </div>
                        <Badge variant={isCorrect ? 'success' : 'danger'} size="sm">
                          {isCorrect ? (
                            <span className="flex items-center gap-1">
                              <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 24 24">
                                <path d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41L9 16.17z" />
                              </svg>
                              Correct
                            </span>
                          ) : (
                            <span className="flex items-center gap-1">
                              <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 24 24">
                                <path d="M19 6.41L17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12 19 6.41z" />
                              </svg>
                              Incorrect
                            </span>
                          )}
                        </Badge>
                      </div>
                      <Badge variant="default" size="sm">
                        {question.mark || 0} marks
                      </Badge>
                    </div>

                    {/* Question Text */}
                    <p className="text-gray-900 font-medium mb-4">
                      {question.questiontext}
                    </p>

                    {/* Choices */}
                    <div className="space-y-2">
                      {question.choices?.map((choice) => {
                        const isStudentAnswer = question.selectedLabel?.toLowerCase() === choice.label?.toLowerCase();
                        const isCorrectAnswer = question.correctLabel?.toLowerCase() === choice.label?.toLowerCase();
                        
                        let choiceStyle = 'bg-white border-gray-200';
                        if (isCorrectAnswer) {
                          choiceStyle = 'bg-green-100 border-green-400';
                        } else if (isStudentAnswer && !isCorrect) {
                          choiceStyle = 'bg-red-100 border-red-400';
                        }
                        
                        return (
                          <div
                            key={choice.label}
                            className={`p-3 rounded-lg border-2 ${choiceStyle} transition-all`}
                          >
                            <div className="flex items-center gap-3">
                              <div className={`w-7 h-7 rounded-full flex items-center justify-center font-medium text-sm ${
                                isCorrectAnswer 
                                  ? 'bg-green-500 text-white' 
                                  : isStudentAnswer && !isCorrect
                                  ? 'bg-red-500 text-white'
                                  : 'bg-gray-100 text-gray-600'
                              }`}>
                                {choice.label}
                              </div>
                              <span className={`flex-1 ${
                                isCorrectAnswer ? 'text-green-800 font-medium' : 
                                isStudentAnswer && !isCorrect ? 'text-red-800' : 'text-gray-700'
                              }`}>
                                {choice.text}
                              </span>
                              {isCorrectAnswer && (
                                <svg className="w-5 h-5 text-green-600" fill="currentColor" viewBox="0 0 24 24">
                                  <path d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41L9 16.17z" />
                                </svg>
                              )}
                              {isStudentAnswer && !isCorrect && (
                                <svg className="w-5 h-5 text-red-600" fill="currentColor" viewBox="0 0 24 24">
                                  <path d="M19 6.41L17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12 19 6.41z" />
                                </svg>
                              )}
                            </div>
                          </div>
                        );
                      })}
                    </div>

                    {/* Answer Summary */}
                    {!isCorrect && (
                      <div className="mt-4 p-3 bg-white rounded-lg border border-gray-200">
                        <div className="flex items-center gap-4 text-sm">
                          <div className="flex items-center gap-2">
                            <span className="text-gray-500">Your answer:</span>
                            <Badge variant="danger" size="sm">{question.selectedLabel || 'No answer'}</Badge>
                          </div>
                          <div className="flex items-center gap-2">
                            <span className="text-gray-500">Correct answer:</span>
                            <Badge variant="success" size="sm">{question.correctLabel}</Badge>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </Card>
        )}
      </div>
    </div>
  );
};

export default ExamResultPage;
