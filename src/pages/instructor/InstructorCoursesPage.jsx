import { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { Card, Badge, Button, Loader, EmptyState, Modal, Input } from '../../components/common';
import courseService from '../../services/courseService';
import toast from 'react-hot-toast';

const InstructorCoursesPage = () => {
  const { user } = useAuth();
  const [courses, setCourses] = useState([]);
  const [tracks, setTracks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [selectedCourse, setSelectedCourse] = useState(null);
  const [newCourse, setNewCourse] = useState({ courseName: '', topicId: '' });
  const [editCourse, setEditCourse] = useState({ courseId: '', courseName: '', topicId: '' });
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    fetchCourses();
    fetchTopics();
  }, []);

  const fetchTopics = async () => {
    try {
      const { default: topicService } = await import('../../services/topicService');
      const response = await topicService.getTopics();
      if (response.success && response.data) {
        const topicsData = Array.isArray(response.data) ? response.data : response.data[0] || [];
        const validTopics = topicsData.filter(
          (item) => item.topicid !== undefined || item.TopicID !== undefined
        );
        setTracks(validTopics); // Keeping the variable name 'tracks' but populating with topics
        if (validTopics.length > 0) {
          const firstTopicId = validTopics[0].topicid || validTopics[0].TopicID;
          setNewCourse(prev => ({ ...prev, topicId: firstTopicId }));
        }
      }
    } catch (error) {
      console.error('Failed to fetch topics:', error);
      toast.error('Failed to load topics');
    }
  };

  const fetchCourses = async () => {
    try {
      const response = await courseService.getCourses();
      if (response.success && response.data) {
        // API returns: data: [[...courses, {TotalCount}, {Message}], 0]
        // Extract courses from the nested array, filtering out metadata objects
        const rawData = response.data || [];
        
        const coursesData = rawData.filter(
          (item) => item.courseid !== undefined
        );
        // Filter courses by current instructor if needed
        const instructorCourses = user?.instructorId 
          ? coursesData.filter(c => c.id === user.id)
          : coursesData;
        setCourses(instructorCourses);
      }
    } catch (error) {
      console.error('Failed to fetch courses:', error);
      toast.error('Failed to load courses');
    } finally {
      setLoading(false);
    }
  };

  const handleCreateCourse = async (e) => {
    e.preventDefault();
    if (!newCourse.courseName.trim()) {
      toast.error('Course name is required');
      return;
    }
    setSubmitting(true);
    try {
      const response = await courseService.createCourse({
        courseName: newCourse.courseName,
        instructorId: user?.id,
        topicId: parseInt(newCourse.topicId),
      });
      if (response.success) {
        toast.success('Course created successfully!');
        setShowCreateModal(false);
        setNewCourse({ courseName: '', topicId: 1 });
        fetchCourses();
      } else {
        toast.error(response.message || 'Failed to create course');
      }
    } catch (error) {
      console.error('Failed to create course:', error);
      toast.error('Failed to create course');
    } finally {
      setSubmitting(false);
    }
  };

  const handleEditCourse = async (e) => {
    e.preventDefault();
    if (!editCourse.courseName.trim()) {
      toast.error('Course name is required');
      return;
    }
    setSubmitting(true);
    try {
      console.log(user);
      
      const response = await courseService.updateCourse({
        courseId: editCourse.courseId,
        courseName: editCourse.courseName,
        instructorId: user?.id,
        topicId: parseInt(editCourse.topicId),
      });
      if (response.success) {
        toast.success('Course updated successfully!');
        setShowEditModal(false);
        setEditCourse({ courseId: '', courseName: '', topicId: 1 });
        fetchCourses();
      } else {
        toast.error(response.message || 'Failed to update course');
      }
    } catch (error) {
      console.error('Failed to update course:', error);
      toast.error('Failed to update course');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteCourse = async () => {
    if (!selectedCourse) return;
    setSubmitting(true);
    try {
      const response = await courseService.deleteCourse(selectedCourse.courseid);
      if (response.success) {
        toast.success('Course deleted successfully!');
        setShowDeleteModal(false);
        setSelectedCourse(null);
        fetchCourses();
      } else {
        toast.error(response.message || 'Failed to delete course');
      }
    } catch (error) {
      console.error('Failed to delete course:', error);
      toast.error('Failed to delete course');
    } finally {
      setSubmitting(false);
    }
  };

  const openEditModal = (course) => {
    setEditCourse({
      courseId: course.courseid,
      courseName: course.coursename,
      topicId: course.topicid || (tracks.length > 0 ? (tracks[0].trackid || tracks[0].TrackID) : ''),
    });
    setShowEditModal(true);
  };

  const openDeleteModal = (course) => {
    setSelectedCourse(course);
    setShowDeleteModal(true);
  };

  const getTopicName = (topicId) => {
    const topic = tracks.find(t => (t.topicid || t.TopicID) === topicId);
    return topic ? (topic.topicname || topic.TopicName || 'Unknown') : 'Unknown';
  };

  const getTopicColor = (topicId) => {
    const trackIndex = tracks.findIndex(t => (t.topicid || t.TopicID) === topicId);
    const colors = ['primary', 'success', 'warning', 'info'];
    return colors[trackIndex % colors.length] || 'primary';
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader size="lg" />
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">My Courses</h1>
          <p className="text-gray-500 mt-1">Manage and create courses ({courses.length} total)</p>
        </div>
        <Button 
          variant="primary" 
          onClick={() => setShowCreateModal(true)}
          className="mt-4 sm:mt-0"
        >
          <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
          </svg>
          Create Course
        </Button>
      </div>

      {/* Courses Grid */}
      {courses.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {courses.map((course, index) => (
            <Card key={course.courseid || index} hoverable padding="none">
              <div className="p-6">
                <div className="flex items-start justify-between mb-4">
                  <div className="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center text-blue-600 font-bold text-xl">
                    {(course.coursename || 'C')[0].toUpperCase()}
                  </div>
                  <Badge variant={getTopicColor(course.topicid)} size="sm">
                    {getTopicName(course.topicid)}
                  </Badge>
                </div>
                <h3 className="text-lg font-semibold text-gray-900 mb-2">
                  {course.coursename}
                </h3>
                <p className="text-sm text-gray-500 mb-4">
                  Course ID: {course.courseid}
                </p>
                <div className="flex gap-2">
                  <Button 
                    variant="outline" 
                    size="sm" 
                    fullWidth
                    onClick={() => openEditModal(course)}
                  >
                    <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                    </svg>
                    Edit
                  </Button>
                  <Button 
                    variant="ghost" 
                    size="sm" 
                    fullWidth
                    onClick={() => openDeleteModal(course)}
                    className="text-red-600 hover:bg-red-50"
                  >
                    <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                    </svg>
                    Delete
                  </Button>
                </div>
              </div>
            </Card>
          ))}
        </div>
      ) : (
        <EmptyState
          title="No courses yet"
          description="Create your first course to get started"
          action={
            <Button variant="primary" onClick={() => setShowCreateModal(true)}>
              Create Course
            </Button>
          }
        />
      )}

      {/* Create Course Modal */}
      <Modal
        isOpen={showCreateModal}
        onClose={() => setShowCreateModal(false)}
        title="Create New Course"
      >
        <form onSubmit={handleCreateCourse} className="space-y-4">
          <Input
            label="Course Name"
            placeholder="Enter course name"
            value={newCourse.courseName}
            onChange={(e) => setNewCourse({ ...newCourse, courseName: e.target.value })}
            required
          />
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Topic
            </label>
            <select
              value={newCourse.topicId}
              onChange={(e) => setNewCourse({ ...newCourse, topicId: parseInt(e.target.value) })}
              className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
            >
              {tracks.map(track => (
                <option key={track.trackid || track.TrackID} value={track.trackid || track.TrackID}>
                  {track.trackname || track.TrackName}
                </option>
              ))}
            </select>
          </div>
          <div className="flex gap-3 pt-4">
            <Button
              type="button"
              variant="outline"
              fullWidth
              onClick={() => setShowCreateModal(false)}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              variant="primary"
              fullWidth
              disabled={submitting}
            >
              {submitting ? 'Creating...' : 'Create Course'}
            </Button>
          </div>
        </form>
      </Modal>

      {/* Edit Course Modal */}
      <Modal
        isOpen={showEditModal}
        onClose={() => setShowEditModal(false)}
        title="Edit Course"
      >
        <form onSubmit={handleEditCourse} className="space-y-4">
          <Input
            label="Course Name"
            placeholder="Enter course name"
            value={editCourse.courseName}
            onChange={(e) => setEditCourse({ ...editCourse, courseName: e.target.value })}
            required
          />
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Topic
            </label>
            <select
              value={editCourse.topicId}
              onChange={(e) => setEditCourse({ ...editCourse, topicId: parseInt(e.target.value) })}
              className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
            >
              {tracks.map(track => (
                <option key={track.trackid || track.TrackID} value={track.trackid || track.TrackID}>
                  {track.trackname || track.TrackName}
                </option>
              ))}
            </select>
          </div>
          <div className="flex gap-3 pt-4">
            <Button
              type="button"
              variant="outline"
              fullWidth
              onClick={() => setShowEditModal(false)}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              variant="primary"
              fullWidth
              disabled={submitting}
            >
              {submitting ? 'Saving...' : 'Save Changes'}
            </Button>
          </div>
        </form>
      </Modal>

      {/* Delete Confirmation Modal */}
      <Modal
        isOpen={showDeleteModal}
        onClose={() => setShowDeleteModal(false)}
        title="Delete Course"
      >
        <div className="space-y-4">
          <div className="flex items-center justify-center w-12 h-12 mx-auto bg-red-100 rounded-full">
            <svg className="w-6 h-6 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
            </svg>
          </div>
          <p className="text-center text-gray-600">
            Are you sure you want to delete <strong>{selectedCourse?.coursename}</strong>? 
            This action cannot be undone.
          </p>
          <div className="flex gap-3 pt-4">
            <Button
              type="button"
              variant="outline"
              fullWidth
              onClick={() => setShowDeleteModal(false)}
            >
              Cancel
            </Button>
            <Button
              type="button"
              variant="primary"
              fullWidth
              disabled={submitting}
              onClick={handleDeleteCourse}
              className="bg-red-600 hover:bg-red-700"
            >
              {submitting ? 'Deleting...' : 'Delete Course'}
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
};

export default InstructorCoursesPage;
