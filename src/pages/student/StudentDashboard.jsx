import { useState, useEffect } from 'react';
import { Link } from 'react-router';
import { useAuth } from '../../context/AuthContext';
import { Card, Badge, Button, Loader } from '../../components/common';
import examService from '../../services/examService';
import studentService from '../../services/studentService';
import { formatDate, getGradeColor, isPassed } from '../../utils/helpers';
import ProgressChart from '../../components/student/ProgressChart';
import TopicStrengthsChart from '../../components/student/TopicStrengthsChart';

const StudentDashboard = () => {
  const { user } = useAuth();
  const [exams, setExams] = useState([]);
  const [metrics, setMetrics] = useState(null);
  const [loading, setLoading] = useState(true);
  const [exporting, setExporting] = useState(false);

  useEffect(() => {
    fetchDashboardData();
  }, [user]);

  const fetchDashboardData = async () => {
    if (!user?.id) {
      setLoading(false);
      return;
    }
    try {
      const [examsRes, metricsRes] = await Promise.all([
        examService.getStudentExams(user.id),
        studentService.getStudentMetrics(user.id)
      ]);
      
      if (examsRes.success) setExams(examsRes.data || []);
      if (metricsRes.success) setMetrics(metricsRes.data);
    } catch (error) {
      console.error('Failed to fetch dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleExport = async () => {
    try {
      setExporting(true);
      const blob = await studentService.exportStudentReport(user.id);
      const url = window.URL.createObjectURL(new Blob([blob]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `Student_${user.id}_Report.csv`);
      document.body.appendChild(link);
      link.click();
      link.parentNode.removeChild(link);
    } catch (error) {
      console.error('Failed to export report:', error);
      alert('Failed to export report. Please try again.');
    } finally {
      setExporting(false);
    }
  };

  // Calculate real stats from exams
  const completedExams = exams.filter(e => e.grade !== null);
  
  const averageScore = completedExams.length > 0
    ? Math.round(completedExams.reduce((sum, e) => sum + parseFloat(e.grade), 0) / completedExams.length)
    : 0;
  const pendingExams = exams.filter(e => e.grade === null);

  // Stats based on real data
  const stats = [
    {
      label: 'Enrolled Courses',
      value: user?.courses?.length || 0,
      icon: (
        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
        </svg>
      ),
      color: 'bg-blue-100 text-blue-600',
    },
    {
      label: 'Exams Taken',
      value: exams.length,
      icon: (
        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
      ),
      color: 'bg-green-100 text-green-600',
    },
    {
      label: 'Pending Exams',
      value: pendingExams.length,
      icon: (
        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
      ),
      color: 'bg-amber-100 text-amber-600',
    },
    {
      label: 'Average Score',
      value: `${averageScore}%`,
      icon: (
        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
        </svg>
      ),
      color: 'bg-purple-100 text-purple-600',
    },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Welcome Section */}
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">
            Welcome back, {user?.name || 'Student'}! 👋
          </h1>
          <p className="text-gray-500 mt-1">
            Here's an overview of your learning progress
          </p>
        </div>
        <Button 
          onClick={handleExport} 
          disabled={exporting || !metrics}
          variant="outline"
        >
          {exporting ? (
            <span className="flex items-center">
              <Loader size="sm" className="mr-2" /> Exporting...
            </span>
          ) : (
            <span className="flex items-center">
              <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
              </svg>
              Export Report (Excel)
            </span>
          )}
        </Button>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        {stats.map((stat, index) => (
          <Card key={index} padding="md" hoverable>
            <div className="flex items-center gap-4">
              <div className={`p-3 rounded-xl ${stat.color}`}>{stat.icon}</div>
              <div>
                <p className="text-2xl font-bold text-gray-900">{stat.value}</p>
                <p className="text-sm text-gray-500">{stat.label}</p>
              </div>
            </div>
          </Card>
        ))}
      </div>

      {/* Analytics Charts */}
      {metrics && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
          <Card title="Grade Progress" padding="md">
            <ProgressChart data={metrics.progress} />
          </Card>
          <Card title="Topic Strengths" padding="md">
            <TopicStrengthsChart data={metrics.topicStrength} />
          </Card>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Enrolled Courses */}
        <div className="lg:col-span-2">
          <Card
            title="My Courses"
            headerAction={
              <Link to="/student/courses" className="text-sm text-blue-600 hover:text-blue-800 font-medium hover:underline cursor-pointer">
                View all
              </Link>
            }
            padding="none"
          >
            <div className="divide-y divide-gray-100">
              {user?.courses && user.courses.length > 0 ? (
                user.courses.slice(0, 10).map((course, index) => (
                  <Link 
                    to={`/student/courses/${course.courseid}`} 
                    key={course.courseid || index}
                    className="flex items-center justify-between p-4 hover:bg-gray-50 transition-colors cursor-pointer block"
                  >
                    <div className="flex items-center gap-4">
                      <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center text-blue-600 font-semibold">
                        {(course.coursename || 'C')[0].toUpperCase()}
                      </div>
                      <div>
                        <p className="font-medium text-black hover:text-blue-600 transition-colors">{course.coursename}</p>
                        <p className="text-sm text-gray-500">Course ID: {course.courseid}</p>
                      </div>
                    </div>
                    <span className="text-black hover:text-white bg-gray-100 hover:bg-blue-600 px-3 py-1 rounded-md text-sm font-medium transition-colors cursor-pointer">
                      View
                    </span>
                  </Link>
                ))
              ) : (
                <div className="p-8 text-center text-gray-500">
                  <p>No courses enrolled yet.</p>
                  <Link to="/student/courses" className="text-blue-600 hover:underline mt-2 inline-block">
                    Browse courses
                  </Link>
                </div>
              )}
            </div>
          </Card>
        </div>

        {/* Recent Exams */}
        <div>
          <Card
            title="Recent Exams"
            headerAction={
              <Link to="/student/exams" state={user?.courses || []} className="text-sm text-blue-600 hover:text-blue-800 font-medium hover:underline cursor-pointer">
                View all
              </Link>
            }
            padding="none"
          >
            <div className="divide-y divide-gray-100">
              {loading ? (
                <div className="p-8 flex justify-center">
                  <Loader size="sm" />
                </div>
              ) : exams.length > 0 ? (
                exams.slice(0, 5).map((exam) => {
                  const isCompleted = exam.grade !== null;
                  const passed = isCompleted && isPassed(exam.grade);
                  
                  return (
                    <div key={exam.examid} className="p-4">
                      <div className="flex items-center justify-between mb-2">
                        <Badge 
                          variant={isCompleted ? (passed ? 'success' : 'danger') : 'warning'} 
                          size="sm"
                        >
                          {isCompleted ? (passed ? 'Passed' : 'Failed') : 'Pending'}
                        </Badge>
                        <span className="text-xs text-gray-500">
                          {formatDate(exam.ExamStartedAt)}
                        </span>
                      </div>
                      <p className="font-medium text-gray-900">{exam.coursename}</p>
                      <p className="text-sm text-gray-500">
                        Exam #{exam.examid}
                        {isCompleted && (
                          <span className={`ml-2 font-medium ${getGradeColor(exam.grade)}`}>
                            • Grade: {exam.grade}%
                          </span>
                        )}
                      </p>
                      {isCompleted ? (
                        <Link to={`/student/exams/${exam.examid}/result`}>
                          <Button size="sm" variant="outline" fullWidth className="mt-3">
                            View Results
                          </Button>
                        </Link>
                      ) : (
                        <Link to={`/student/exams/${exam.examid}/retake`}>
                          <Button size="sm" fullWidth className="mt-3">
                            Continue Exam
                          </Button>
                        </Link>
                      )}
                    </div>
                  );
                })
              ) : (
                <div className="p-8 text-center text-gray-500">
                  <p>No exams taken yet.</p>
                  <Link to="/student/courses" className="text-blue-600 hover:underline mt-2 inline-block">
                    Browse courses to take exams
                  </Link>
                </div>
              )}
            </div>
          </Card>

          {/* Quick Actions */}
          <Card title="Quick Actions" className="mt-6" padding="md">
            <div className="space-y-3">
              <Link to="/student/exams" className="block">
                <Button variant="outline" fullWidth className="justify-start">
                  <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                  </svg>
                  Take an Exam
                </Button>
              </Link>
              <Link to="/student/courses" className="block">
                <Button variant="outline" fullWidth className="justify-start">
                  <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
                  </svg>
                  Browse Courses
                </Button>
              </Link>
              <Link to="/student/profile" className="block">
                <Button variant="outline" fullWidth className="justify-start">
                  <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                  </svg>
                  View Profile
                </Button>
              </Link>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default StudentDashboard;
