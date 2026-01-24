import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router';
import { useAuth } from '../../context/AuthContext';
import { Card, Button, Badge, Loader, EmptyState } from '../../components/common';
import examService from '../../services/examService';
import { formatDate, getGradeColor, getGradeBgColor, getGradeLabel } from '../../utils/helpers';
import toast from 'react-hot-toast';

const ExamListPage = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [exams, setExams] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all'); // 'all', 'completed', 'pending'

  useEffect(() => {
    fetchExams();
  }, []);

  const fetchExams = async () => {
    if (!user?.id) {
    setLoading(false);
      return;
    }
    
    try {
      const response = await examService.getStudentExams(user.id);
      if (response.success) {
        setExams(response.data || []);
      } else {
        toast.error('Failed to load exams');
      }
    } catch (error) {
      console.error('Failed to fetch exams:', error);
      toast.error('Failed to load exams');
    } finally {
      setLoading(false);
    }
  };

  const getStatusBadge = (exam) => {
    if (exam.grade !== null && exam.grade !== undefined) {
      const passed = exam.grade >= 50;
      return (
        <Badge variant={passed ? 'success' : 'danger'}>
          {passed ? 'Passed' : 'Failed'}
        </Badge>
      );
    }
    return <Badge variant="warning">Pending</Badge>;
  };

  const filteredExams = exams.filter(exam => {
    if (filter === 'completed') return exam.grade !== null && exam.grade !== undefined;
    if (filter === 'pending') return exam.grade === null || exam.grade === undefined;
    return true;
  });

  const completedCount = exams.filter(e => e.grade !== null && e.grade !== undefined).length;
  const pendingCount = exams.length - completedCount;

  if (loading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <Loader size="lg" />
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">My Exams</h1>
          <p className="text-gray-500 mt-1">View your exam history and results</p>
        </div>
        <div className="flex items-center gap-3">
          <Badge variant="success" size="lg">{completedCount} Completed</Badge>
          <Badge variant="warning" size="lg">{pendingCount} Pending</Badge>
        </div>
      </div>

      {/* Filters */}
      <div className="flex gap-2 mb-6">
        <Button
          variant={filter === 'all' ? 'primary' : 'outline'}
          size="sm"
          onClick={() => setFilter('all')}
        >
          All ({exams.length})
        </Button>
        <Button
          variant={filter === 'completed' ? 'primary' : 'outline'}
          size="sm"
          onClick={() => setFilter('completed')}
        >
          Completed ({completedCount})
        </Button>
        <Button
          variant={filter === 'pending' ? 'primary' : 'outline'}
          size="sm"
          onClick={() => setFilter('pending')}
        >
          Pending ({pendingCount})
        </Button>
      </div>

      {/* Quick Action */}
      <Card className="mb-8 bg-gradient-to-r from-blue-500 to-indigo-600 text-white" padding="md">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h3 className="text-lg font-semibold">Ready to take a new exam?</h3>
            <p className="text-blue-100 mt-1">Select a course to start a new exam</p>
          </div>
          <Link to="/student/courses">
            <Button variant="outline" className="bg-white text-blue-600 hover:bg-blue-50 border-white">
              Browse Courses
            </Button>
          </Link>
        </div>
      </Card>

      {/* Exams Grid */}
      {filteredExams.length === 0 ? (
        <EmptyState
          icon={
            <svg className="w-12 h-12" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={1.5}
                d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2"
              />
            </svg>
          }
          title={filter === 'all' ? "No exams yet" : `No ${filter} exams`}
          description={
            filter === 'all' 
              ? "You haven't taken any exams yet. Start by selecting a course."
              : `No ${filter} exams to display.`
          }
          action={
            filter === 'all' && (
              <Link to="/student/courses">
                <Button>Browse Courses</Button>
              </Link>
            )
          }
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredExams.map((exam) => {
            const hasGrade = exam.grade !== null && exam.grade !== undefined;
            const gradeColor = hasGrade ? getGradeColor(exam.grade) : '';
            const gradeBgColor = hasGrade ? getGradeBgColor(exam.grade) : '';
            
            return (
              <Card key={exam.examid} padding="none" hoverable>
                <div className="p-6">
                  {/* Header with Grade Circle */}
                  <div className="flex items-start justify-between mb-4">
                    <div className="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center">
                      <svg
                        className="w-6 h-6 text-blue-600"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
                        />
                      </svg>
                    </div>
                    {hasGrade ? (
                      <div className={`w-14 h-14 rounded-full flex items-center justify-center ${gradeBgColor}`}>
                        <span className={`text-xl font-bold ${gradeColor}`}>
                          {exam.grade}%
                        </span>
                      </div>
                    ) : (
                      getStatusBadge(exam)
                    )}
                  </div>

                  {/* Course Name */}
                  <h3 className="text-lg font-semibold text-gray-900 mb-2">
                    {exam.coursename || `Exam #${exam.examid}`}
                  </h3>

                  {/* Exam Details */}
                  <div className="space-y-2 text-sm text-gray-500 mb-4">
                    <div className="flex items-center gap-2">
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"
                        />
                      </svg>
                      <span>{formatDate(exam.examdate || exam.ExamStartedAt)}</span>
                    </div>
                    {hasGrade && (
                      <>
                        <div className="flex items-center gap-2">
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              strokeWidth={2}
                              d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"
                            />
                          </svg>
                          <span className={gradeColor}>{getGradeLabel(exam.grade)}</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              strokeWidth={2}
                              d="M5 13l4 4L19 7"
                            />
                          </svg>
                          <span>{exam.grade >= 50 ? 'Passed' : 'Failed'}</span>
                        </div>
                      </>
                    )}
                    <div className="flex items-center gap-2">
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M7 20l4-16m2 16l4-16M6 9h14M4 15h14"
                        />
                      </svg>
                      <span>Exam ID: {exam.examid}</span>
                    </div>
                  </div>

                  {/* Action Button */}
                  {hasGrade ? (
                    <Link to={`/student/exams/${exam.examid}/result`} state={{ exam }}>
                      <Button variant="outline" fullWidth>
                        <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"
                          />
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"
                          />
                        </svg>
                        View Results
                      </Button>
                    </Link>
                  ) : (
                    <Link to={`/student/exams/${exam.examid}/retake`} state={{exam }}>
                      <Button fullWidth>
                        <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z"
                          />
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                          />
                        </svg>
                        Continue Exam
                      </Button>
                    </Link>
                  )}
                </div>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default ExamListPage;
