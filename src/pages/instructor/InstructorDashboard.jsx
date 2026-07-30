import { useState, useEffect } from 'react';
import { Link } from 'react-router';
import { useAuth } from '../../context/AuthContext';
import { Card, Badge, Button, EmptyState, Loader } from '../../components/common';
import studentService from '../../services/studentService';
import courseService from '../../services/courseService';
import instructorService from '../../services/instructorService';
import toast from 'react-hot-toast';

import CourseComparisonChart from '../../components/instructor/CourseComparisonChart';
import RecentGradesChart from '../../components/instructor/RecentGradesChart';

const InstructorDashboard = () => {
  const { user } = useAuth();
  const [students, setStudents] = useState([]);
  const [tracks, setTracks] = useState([]);
  const [metrics, setMetrics] = useState(null);
  const [loading, setLoading] = useState(true);
  const [exporting, setExporting] = useState(false);

  useEffect(() => {
    fetchDashboardData();
  }, [user]);

  const fetchDashboardData = async () => {
    try {
      const [studentsRes, tracksRes] = await Promise.all([
        studentService.getAllStudents(),
        courseService.getTracks()
      ]);

      if (studentsRes.success) setStudents(studentsRes.data || []);

      if (tracksRes.success && tracksRes.data) {
        const tracksData = Array.isArray(tracksRes.data) ? tracksRes.data : tracksRes.data[0] || [];
        const validTracks = tracksData.filter(item => item.trackid !== undefined || item.TrackID !== undefined);
        setTracks(validTracks);
      }

      if (user?.id) {
        const metricsRes = await instructorService.getInstructorMetrics(user.id);
        if (metricsRes.success) setMetrics(metricsRes.data);
      }
    } catch (error) {
      console.error('Failed to fetch dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleExport = async () => {
    try {
      setExporting(true);
      const blob = await instructorService.exportInstructorReport(user.id);
      const url = window.URL.createObjectURL(new Blob([blob]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `Instructor_${user.id}_Report.xlsx`);
      document.body.appendChild(link);
      link.click();
      link.parentNode.removeChild(link);
    } catch (error) {
      console.error('Failed to export report:', error);
      toast.error('Failed to export report.');
    } finally {
      setExporting(false);
    }
  };

  const getTrackName = (trackId) => {
    const track = tracks.find(t => (t.trackid || t.TrackID) === trackId);
    return track ? (track.trackname || track.TrackName) : null;
  };

  // Stats
  const stats = [
    {
      label: 'Total Courses',
      value: user?.courses?.length || metrics?.metrics?.total_courses || 0,
      icon: (
        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
        </svg>
      ),
      color: 'bg-blue-100 text-blue-600',
    },
    {
      label: 'Total Students',
      value: metrics?.metrics?.total_students_taught || students.length,
      icon: (
        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />
        </svg>
      ),
      color: 'bg-green-100 text-green-600',
    },
    {
      label: 'Exams Conducted',
      value: metrics?.metrics?.total_exams_conducted || 0,
      icon: (
        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
      ),
      color: 'bg-amber-100 text-amber-600',
    },
    {
      label: 'Average Grade',
      value: metrics?.metrics?.overall_average_grade ? `${Number(metrics.metrics.overall_average_grade).toFixed(1)}%` : 'N/A',
      icon: (
        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
        </svg>
      ),
      color: 'bg-purple-100 text-purple-600',
    },
  ];

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-[400px]">
        <Loader size="lg" />
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Welcome Section */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-8 gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">
            Welcome, {user?.name || 'Instructor'}! 👋
          </h1>
          <p className="text-gray-500 mt-1">
            Manage your courses, students, and exams analytics
          </p>
        </div>
        <Button onClick={handleExport} disabled={exporting || loading} className="flex items-center gap-2">
          {exporting ? (
            <>
              <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
              </svg>
              Exporting...
            </>
          ) : (
             <>
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
              Export Report
             </>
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
          <Card title="Course Comparison" padding="md">
            <CourseComparisonChart data={metrics.coursePerformance} />
          </Card>
          <Card title="Recent Grades" padding="md">
            <RecentGradesChart data={metrics.recentExams} />
          </Card>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* My Courses */}
        <div className="lg:col-span-2">
          <Card
            title="My Courses"
            headerAction={
              <Link to="/instructor/courses" className="text-sm text-blue-600 hover:text-blue-700">
                Manage all
              </Link>
            }
            padding="none"
          >
            <div className="divide-y divide-gray-100">
              {user?.courses && user.courses.length > 0 ? (
                user.courses.slice(0, 5).map((course, index) => (
                  <div
                    key={course.courseid || index}
                    className="flex items-center justify-between p-4 hover:bg-gray-50 transition-colors"
                  >
                    <div className="flex items-center gap-4">
                      <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center text-blue-600 font-semibold">
                        {(course.coursename || 'C')[0].toUpperCase()}
                      </div>
                      <div>
                        <p className="font-medium text-gray-900">{course.coursename}</p>
                        <p className="text-sm text-gray-500">Course ID: {course.courseid}</p>
                      </div>
                    </div>
                    <Button variant="ghost" size="sm">
                      Edit
                    </Button>
                  </div>
                ))
              ) : (
                <div className="p-8 text-center text-gray-500">
                  <p>No courses assigned yet.</p>
                </div>
              )}
            </div>
          </Card>

          {/* Recent Students */}
          <Card
            title="Recent Students"
            headerAction={
              <Link to="/instructor/students" className="text-sm text-blue-600 hover:text-blue-700">
                View all
              </Link>
            }
            padding="none"
            className="mt-6"
          >
            {students.length > 0 ? (
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                        Student
                      </th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                        Email
                      </th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                        Track
                      </th>
                      <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase">
                        Actions
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {students.slice(0, 5).map((student, index) => (
                      <tr key={student.studentid || index} className="hover:bg-gray-50">
                        <td className="px-4 py-3 whitespace-nowrap">
                          <div className="flex items-center gap-3">
                            <div className="w-8 h-8 bg-gray-200 rounded-full flex items-center justify-center text-sm font-medium">
                              {(student.studentname || 'S')[0].toUpperCase()}
                            </div>
                            <span className="font-medium text-gray-900">
                              {student.studentname}
                            </span>
                          </div>
                        </td>
                        <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-500">
                          {student.email}
                        </td>
                        <td className="px-4 py-3 whitespace-nowrap">
                          {student.trackid ? (
                            <Badge variant="primary" size="sm">
                              {getTrackName(student.trackid) || `Track ${student.trackid}`}
                            </Badge>
                          ) : (
                            <Badge variant="default" size="sm">
                              Unassigned
                            </Badge>
                          )}
                        </td>
                        <td className="px-4 py-3 whitespace-nowrap text-right">
                          <Button variant="ghost" size="sm">
                            View
                          </Button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <EmptyState
                title="No students yet"
                description="Students will appear here once they register."
              />
            )}
          </Card>
        </div>

        {/* Quick Actions */}
        <div>
          <Card title="Quick Actions" padding="md">
            <div className="space-y-3">
              <Link to="/instructor/courses" className="block">
                <Button variant="primary" fullWidth className="justify-start">
                  <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                  </svg>
                  Create Course
                </Button>
              </Link>
              <Link to="/instructor/students" className="block">
                <Button variant="outline" fullWidth className="justify-start">
                  <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />
                  </svg>
                  Manage Students
                </Button>
              </Link>
              <Link to="/instructor/exams" className="block">
                <Button variant="outline" fullWidth className="justify-start">
                  <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                  </svg>
                  Create Exam
                </Button>
              </Link>
            </div>
          </Card>

          {/* Available Tracks */}
          <Card title="Available Tracks" className="mt-6" padding="md">
            {tracks.length > 0 ? (
              <div className="space-y-2">
                {tracks.map((track, index) => (
                  <div 
                    key={track.trackid || track.TrackID || index}
                    className="flex items-center justify-between p-2 rounded-lg hover:bg-gray-50"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 bg-purple-100 rounded-lg flex items-center justify-center text-purple-600 font-semibold text-sm">
                        {(track.trackname || track.TrackName || 'T')[0].toUpperCase()}
                      </div>
                      <span className="font-medium text-gray-900">
                        {track.trackname || track.TrackName}
                      </span>
                    </div>
                    <Badge variant="info" size="sm">
                      ID: {track.trackid || track.TrackID}
                    </Badge>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-gray-500 text-sm text-center">No tracks available</p>
            )}
          </Card>
        </div>
      </div>
    </div>
  );
};

export default InstructorDashboard;
