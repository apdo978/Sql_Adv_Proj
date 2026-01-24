import { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { Card, Badge, Button, Loader, EmptyState, Modal, Input } from '../../components/common';
import examService from '../../services/examService';
import toast from 'react-hot-toast';

const InstructorExamsPage = () => {
  const { user } = useAuth();
  const [exams, setExams] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [newExam, setNewExam] = useState({
    courseId: '',
    duration: 15,
    questionsCount: 10,
  });
  const [creating, setCreating] = useState(false);

  useEffect(() => {
    fetchExams();
  }, []);

  const fetchExams = async () => {
    try {
      // For now, we'll show a placeholder since there's no instructor exams endpoint
      // You can add the API call when the endpoint is available
      setLoading(false);
    } catch (error) {
      console.error('Failed to fetch exams:', error);
      toast.error('Failed to load exams');
      setLoading(false);
    }
  };

  const handleCreateExam = async (e) => {
    e.preventDefault();
    if (!newExam.courseId) {
      toast.error('Please select a course');
      return;
    }
    
    setCreating(true);
    try {
      // Add API call to create exam for instructor
      toast.success('Exam created successfully!');
      setShowCreateModal(false);
      setNewExam({ courseId: '', duration: 15, questionsCount: 10 });
      fetchExams();
    } catch (error) {
      console.error('Failed to create exam:', error);
      toast.error('Failed to create exam');
    } finally {
      setCreating(false);
    }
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
          <h1 className="text-2xl font-bold text-gray-900">Exams</h1>
          <p className="text-gray-500 mt-1">Create and manage exams for your courses</p>
        </div>
        <Button 
          variant="primary" 
          onClick={() => setShowCreateModal(true)}
          className="mt-4 sm:mt-0"
        >
          <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
          </svg>
          Create Exam
        </Button>
      </div>

      {/* Info Card */}
      <Card padding="lg" className="mb-8 bg-gradient-to-r from-blue-50 to-indigo-50 border-blue-200">
        <div className="flex items-start gap-4">
          <div className="p-3 bg-blue-100 rounded-xl">
            <svg className="w-6 h-6 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </div>
          <div>
            <h3 className="font-semibold text-gray-900 mb-1">How Exams Work</h3>
            <p className="text-sm text-gray-600">
              Create exams for your courses. Students will have a time limit to complete the exam.
              Questions are automatically selected from the course's question pool.
            </p>
          </div>
        </div>
      </Card>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
        <Card padding="md">
          <div className="text-center">
            <p className="text-2xl font-bold text-gray-900">{exams.length}</p>
            <p className="text-sm text-gray-500">Total Exams</p>
          </div>
        </Card>
        <Card padding="md">
          <div className="text-center">
            <p className="text-2xl font-bold text-green-600">
              {exams.filter(e => e.isActive).length}
            </p>
            <p className="text-sm text-gray-500">Active Exams</p>
          </div>
        </Card>
        <Card padding="md">
          <div className="text-center">
            <p className="text-2xl font-bold text-blue-600">
              {user?.courses?.length || 0}
            </p>
            <p className="text-sm text-gray-500">Available Courses</p>
          </div>
        </Card>
      </div>

      {/* Exams List */}
      {exams.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {exams.map((exam, index) => (
            <Card key={exam.id || index} hoverable padding="md">
              <div className="flex items-start justify-between mb-4">
                <Badge variant={exam.isActive ? 'success' : 'default'}>
                  {exam.isActive ? 'Active' : 'Inactive'}
                </Badge>
                <span className="text-sm text-gray-500">{exam.duration} mins</span>
              </div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">
                {exam.courseName || 'Course Exam'}
              </h3>
              <p className="text-sm text-gray-500 mb-4">
                {exam.questionsCount || 10} Questions
              </p>
              <div className="flex gap-2">
                <Button variant="outline" size="sm" fullWidth>
                  View Results
                </Button>
                <Button variant="ghost" size="sm" fullWidth>
                  Edit
                </Button>
              </div>
            </Card>
          ))}
        </div>
      ) : (
        <EmptyState
          title="No exams created yet"
          description="Create your first exam to start assessing students"
          action={
            <Button variant="primary" onClick={() => setShowCreateModal(true)}>
              Create Exam
            </Button>
          }
        />
      )}

      {/* Create Exam Modal */}
      <Modal
        isOpen={showCreateModal}
        onClose={() => setShowCreateModal(false)}
        title="Create New Exam"
      >
        <form onSubmit={handleCreateExam} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Select Course
            </label>
            <select
              value={newExam.courseId}
              onChange={(e) => setNewExam({ ...newExam, courseId: e.target.value })}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              required
            >
              <option value="">Select a course...</option>
              {user?.courses?.map(course => (
                <option key={course.courseid} value={course.courseid}>
                  {course.coursename}
                </option>
              ))}
            </select>
          </div>
          <Input
            label="Duration (minutes)"
            type="number"
            min="5"
            max="180"
            value={newExam.duration}
            onChange={(e) => setNewExam({ ...newExam, duration: parseInt(e.target.value) })}
            required
          />
          <Input
            label="Number of Questions"
            type="number"
            min="5"
            max="50"
            value={newExam.questionsCount}
            onChange={(e) => setNewExam({ ...newExam, questionsCount: parseInt(e.target.value) })}
            required
          />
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
              disabled={creating}
            >
              {creating ? 'Creating...' : 'Create Exam'}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default InstructorExamsPage;
