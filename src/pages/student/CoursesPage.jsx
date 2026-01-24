import { useState, useEffect } from 'react';
import { Link } from 'react-router';
import { useAuth } from '../../context/AuthContext';
import { Card, Button, Badge, Loader, EmptyState, Input } from '../../components/common';
import courseService from '../../services/courseService';
import toast from 'react-hot-toast';

const CoursesPage = () => {
  const { user } = useAuth();
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filter, setFilter] = useState('all'); // 'all', 'enrolled', 'available'

  useEffect(() => {
    fetchCourses();
  }, []);

  const fetchCourses = async () => {
    try {
      const response = await courseService.getCourses();
        setCourses(response.data[0] || []);
        console.log(response.data);
        

    } catch (error) {
      console.error('Failed to fetch courses:', error);
      toast.error('Failed to load courses');
    } finally {
      setLoading(false);
    }
  };

//   // Get enrolled course IDs from user
  const enrolledCourseIds = user?.courses?.map(c => c.courseid) || [];

  // Filter and search courses
  const filteredCourses = courses.filter(course => {
    const matchesSearch = course.coursename?.toLowerCase().includes(searchTerm.toLowerCase());
    const isEnrolled = enrolledCourseIds.includes(course.courseid);
    
    if (filter === 'enrolled') return matchesSearch && isEnrolled;
    if (filter === 'available') return matchesSearch && !isEnrolled;
    return matchesSearch;
  });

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
      {/* <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Courses</h1>
          <p className="text-gray-500 mt-1">
            Browse and explore available courses
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Badge variant="primary" size="lg">
{courses.length} Enrolled
          </Badge>
          <Badge variant="default" size="lg">
             {enrolledCourseIds.length}  Total
          </Badge>
        </div>
      </div> */}

      {/* Search and Filters */}
      <div className="flex flex-col sm:flex-row gap-4 mb-8">
        <div className="flex-1">
          <Input
            placeholder="Search courses..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            icon={
              <svg className="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
            }
          />
        </div>
        <div className="flex gap-2">
          <Button
            variant={filter === 'all' ? 'primary' : 'outline'}
            size="sm"
            onClick={() => setFilter('all')}
          >
            All
          </Button>
          <Button
            variant={filter === 'enrolled' ? 'primary' : 'outline'}
            size="sm"
            onClick={() => setFilter('enrolled')}
          >
            Enrolled
          </Button>
          <Button
            variant={filter === 'available' ? 'primary' : 'outline'}
            size="sm"
            onClick={() => setFilter('available')}
          >
            Available
          </Button>
        </div>
      </div>

      {/* Courses Grid */}
      {filteredCourses.length === 0 ? (
        <EmptyState
          icon={
            <svg className="w-12 h-12" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
            </svg>
          }
          title="No courses found"
          description={searchTerm ? "Try adjusting your search or filters" : "No courses available at the moment"}
          action={
            searchTerm && (
              <Button variant="primary" className="cursor-pointer " onClick={() => setSearchTerm('')}>
                Clear Search
              </Button>
            )
          }
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredCourses.map((course) => {
            const isEnrolled = enrolledCourseIds.includes(course.courseid);
            
            return (
              <Card key={course.courseid} padding="none" hoverable>
                {/* Course Header Image */}
                <Link to={`/student/courses/${course.courseid}`}>
                  <div className="h-32 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-t-xl flex items-center justify-center">
                    <span className="text-5xl font-bold text-white/30">
                      {(course.coursename || 'C')[0].toUpperCase()}
                    </span>
                  </div>
                </Link>

                <div className="p-5">
                  {/* Status Badge */}
                  <div className="flex items-center justify-between mb-3">
                    {isEnrolled ? (
                      <Badge variant="success" size="sm">Enrolled</Badge>
                    ) : (
                      <Badge variant="primary" size="sm">Available</Badge>
                    )}
                    <span className="text-xs text-gray-500">ID: {course.courseid}</span>
                  </div>

                  {/* Course Name */}
                  <Link to={`/student/courses/${course.courseid}`}>
                    <h3 className="text-lg font-semibold text-gray-900 mb-2 hover:text-blue-600 transition-colors">
                      {course.coursename}
                    </h3>
                  </Link>

                  {/* Course Info */}
                  <div className="space-y-2 text-sm text-gray-500 mb-4">
                    {course.description && (
                      <p className="line-clamp-2">{course.description}</p>
                    )}
                    {course.topics && course.topics.length > 0 && (
                      <div className="flex items-center gap-2">
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                        </svg>
                        <span>{course.topics.length} Topics</span>
                      </div>
                    )}
                  </div>

                  {/* Action Button */}
                  <Link to={isEnrolled ? `/student/exams/take/${course.courseid}` : `/student/courses/${course.courseid}`}>
                    <Button 
                      variant={isEnrolled ? 'primary' : 'outline'} 
                      fullWidth
                      className="cursor-pointer"
                    >
                      {isEnrolled ? 'Take Exam' : 'View Course'}
                    </Button>
                  </Link>
                </div>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default CoursesPage;
