import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router';
import { useAuth } from '../../context/AuthContext';
import { Card, Button, Badge, Loader, EmptyState } from '../../components/common';
import courseService from '../../services/courseService';
import toast from 'react-hot-toast';

const CourseDetailPage = () => {
  const { courseId } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [course, setCourse] = useState(null);
  const [instructor, setInstructor] = useState(null);
  const [topic, setTopic] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchCourse();
  }, [courseId]);

  const fetchCourse = async () => {
    try {
      const response = await courseService.getCourse(courseId);
      if (response.success) {
        setCourse(response.data.course);
        setInstructor(response.data.instructor?.[0] || null);
        setTopic(response.data.topic || null);
        toast.success('Course loaded successfully');
      } else {
        toast.error('Course not found');
        navigate('/student/courses');
      }
    } catch (error) {
      console.error('Failed to fetch course:', error);
      toast.error('Failed to load course');
      navigate('/student/courses');
    } finally {
      setLoading(false);
    }
  };

  const isEnrolled = user?.courses?.some(c => c.courseid === parseInt(courseId));

  if (loading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <Loader size="lg" />
      </div>
    );
  }

  if (!course) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-8">
        <EmptyState
          title="Course not found"
          description="The course you're looking for doesn't exist."
          action={
            <Link to="/student/courses">
              <Button>Browse Courses</Button>
            </Link>
          }
        />
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Back Button */}
      <button
        onClick={() => navigate('/student/courses')}
        className="flex items-center gap-2 text-gray-600 hover:text-gray-900 mb-6"
      >
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
        </svg>
        Back to Courses
      </button>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Main Content */}
        <div className="lg:col-span-2">
          {/* Course Header */}
          <Card padding="none" className="overflow-hidden">
            <div className="h-48 bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center">
              <span className="text-8xl font-bold text-white/20">
                {(course.coursename || 'C')[0].toUpperCase()}
              </span>
            </div>
            <div className="p-6">
              <div className="flex items-center gap-3 mb-4">
                {isEnrolled ? (
                  <Badge variant="success">Enrolled</Badge>
                ) : (
                  <Badge variant="primary">Available</Badge>
                )}
                <span className="text-sm text-gray-500">Course ID: {course.courseid}</span>
              </div>
              <h1 className="text-2xl font-bold text-gray-900 mb-4">
                {course.coursename}
              </h1>
              {course.description && (
                <p className="text-gray-600 leading-relaxed">
                  {course.description}
                </p>
              )}

              {/* Instructor Info */}
              {instructor && (
                <div className="mt-4 flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
                  <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center text-blue-600 font-semibold">
                    {instructor.instructorname?.[0]?.toUpperCase() || 'I'}
                  </div>
                  <div>
                    <p className="text-sm text-gray-500">Instructor</p>
                    <p className="font-medium text-gray-900">{instructor.instructorname}</p>
                  </div>
                </div>
              )}
            </div>
          </Card>

          {/* Topic Section */}
          <Card title="Course Topic" className="mt-6" padding="none">
            {topic ? (
              <div className="p-4">
                <div className="flex items-center gap-4 hover:bg-gray-50 transition-colors rounded-lg p-2">
                  <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center text-blue-600 font-semibold">
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z" />
                    </svg>
                  </div>
                  <div className="flex-1">
                    <p className="font-medium text-gray-900">{topic.topicname}</p>
                    <p className="text-sm text-gray-500">Topic ID: {topic.topicid}</p>
                  </div>
                  {isEnrolled && (
                    <Badge variant="success" size="sm">
                      <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                      </svg>
                      Available
                    </Badge>
                  )}
                </div>
              </div>
            ) : (
              <div className="p-8 text-center text-gray-500">
                <p>No topic available for this course yet.</p>
              </div>
            )}
          </Card>
        </div>

        {/* Sidebar */}
        <div>
          {/* Course Stats */}
          <Card padding="md">
            <h3 className="font-semibold text-gray-900 mb-4">Course Information</h3>
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-gray-500">Course ID</span>
                <span className="font-medium">{course.courseid}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-gray-500">Topic</span>
                <span className="font-medium">{topic?.topicname || 'N/A'}</span>
              </div>
              {instructor && (
                <div className="flex items-center justify-between">
                  <span className="text-gray-500">Instructor</span>
                  <span className="font-medium">{instructor.instructorname}</span>
                </div>
              )}
              <div className="flex items-center justify-between">
                <span className="text-gray-500">Status</span>
                {isEnrolled ? (
                  <Badge variant="success" size="sm">Enrolled</Badge>
                ) : (
                  <Badge variant="warning" size="sm">Not Enrolled</Badge>
                )}
              </div>
            </div>

            <hr className="my-4" />

            {isEnrolled ? (
                   <Link to={`/student/exams/take/${course.courseid}`} >

                <Button fullWidth>
                  <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                  </svg>
                  Take Exam
                </Button>
              </Link>
            ) : (
              <Button fullWidth disabled>
                <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                </svg>
                Enrollment Required
              </Button>
            )}
          </Card>

          {/* Quick Links */}
          <Card title="Quick Links" className="mt-6" padding="md">
            <div className="space-y-3">
              <Link to="/student/dashboard" className="block">
                <Button variant="outline" fullWidth className="justify-start">
                  <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
                  </svg>
                  Dashboard
                </Button>
              </Link>
              <Link to="/student/courses" className="block">
                <Button variant="outline" fullWidth className="justify-start">
                  <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
                  </svg>
                  All Courses
                </Button>
              </Link>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default CourseDetailPage;
