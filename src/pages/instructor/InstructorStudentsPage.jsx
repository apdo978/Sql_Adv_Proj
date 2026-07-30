import { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { Card, Badge, Button, Loader, EmptyState, Modal, Input } from '../../components/common';
import studentService from '../../services/studentService';
import courseService from '../../services/courseService';
import toast from 'react-hot-toast';

const InstructorStudentsPage = () => {
  const { user } = useAuth();
  const [students, setStudents] = useState([]);
  const [uniqueTracks, setUniqueTracks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterTrack, setFilterTrack] = useState('all');
  const [showAssignModal, setShowAssignModal] = useState(false);
  const [selectedStudent, setSelectedStudent] = useState(null);
  const [selectedTrack, setSelectedTrack] = useState('');
  const [assigning, setAssigning] = useState(false);

  useEffect(() => {
    fetchStudents();
    fetchTracks();
  }, []);

  const fetchStudents = async () => {
    try {
      const response = await studentService.getAllStudents();
      if (response.success) {
        setStudents(response.data || []);
      }
    } catch (error) {
      console.error('Failed to fetch students:', error);
      toast.error('Failed to load students');
    } finally {
      setLoading(false);
    }
  };
  const fetchTracks = async () => {
    try {
      const response = await  courseService.getTracks();
      
      if (response.success) {
        setUniqueTracks(response.data || []);
      }
    } catch (error) {
      console.error('Failed to fetch tracks:', error);
      toast.error('Failed to load tracks');
    }
  };


  const handleAssignTrack = async () => {
    if (!selectedStudent || !selectedTrack) return;
    
    setAssigning(true);
    try {
      const response = await studentService.assignTrack(selectedStudent.studentid, selectedTrack);
      if (response.success) {
        toast.success('Student assigned to track successfully!');
        setShowAssignModal(false);
        setSelectedStudent(null);
        setSelectedTrack('');
        fetchStudents();
      } else {
        toast.error(response.message || 'Failed to assign track');
      }
    } catch (error) {
      console.error('Failed to assign track:', error);
      toast.error('Failed to assign track');
    } finally {
      setAssigning(false);
    }
  };

  const openAssignModal = (student) => {
    setSelectedStudent(student);
    setSelectedTrack(student.trackid || '');
    setShowAssignModal(true);
  };

  // Filter students
  const filteredStudents = students.filter(student => {
    const matchesSearch = student.studentname?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         student.email?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesTrack = filterTrack === 'all' || 
                        (filterTrack === 'unassigned' && !student.trackid) ||
                        student.trackid?.toString() === filterTrack;
    return matchesSearch && matchesTrack;
  });

  // Get unique tracks for filter
  // const uniqueTracks = [...new Set(students.filter(s => s.trackid).map(s => s.trackid))];//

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
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900">Students</h1>
        <p className="text-gray-500 mt-1">View and manage all students</p>
      </div>

      {/* Filters */}
      <Card padding="md" className="mb-6">
        <div className="flex flex-col sm:flex-row gap-4">
          <div className="flex-1">
            <Input
              placeholder="Search students by name or email..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              icon={
                <svg className="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
              }
            />
          </div>
          <div className="sm:w-48">
            <select
              value={filterTrack}
              onChange={(e) => setFilterTrack(e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              <option value="all">All Tracks</option>
              <option value="unassigned">Unassigned</option>
              {uniqueTracks.map(track => (
                <option key={track.trackid} value={track.trackid}>{track.trackname}</option>
              ))}
            </select>
          </div>
        </div>
      </Card>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
        <Card padding="md">
          <div className="text-center">
            <p className="text-2xl font-bold text-gray-900">{students.length}</p>
            <p className="text-sm text-gray-500">Total Students</p>
          </div>
        </Card>
        <Card padding="md">
          <div className="text-center">
            <p className="text-2xl font-bold text-green-600">
              {students.filter(s => s.trackid).length}
            </p>
            <p className="text-sm text-gray-500">Assigned to Track</p>
          </div>
        </Card>
        <Card padding="md">
          <div className="text-center">
            <p className="text-2xl font-bold text-amber-600">
              {students.filter(s => !s.trackid).length}
            </p>
            <p className="text-sm text-gray-500">Unassigned</p>
          </div>
        </Card>
      </div>

      {/* Students Table */}
      {filteredStudents.length > 0 ? (
        <Card padding="none">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Student
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Email
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Track
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Department
                  </th>
                  <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {filteredStudents.map((student, index) => (
                  <tr key={student.studentid || index} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center">
                        <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center text-blue-600 font-semibold">
                          {(student.studentname || 'S')[0].toUpperCase()}
                        </div>
                        <div className="ml-4">
                          <div className="text-sm font-medium text-gray-900">
                            {student.studentname}
                          </div>
                          <div className="text-sm text-gray-500">
                            ID: {student.studentid}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {student.email}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      {student.trackid ? (
                        <Badge variant="primary" size="sm">
                          Track {student.trackname || student.trackid}
                        </Badge>
                      ) : (
                        <Badge variant="warning" size="sm">
                          Unassigned
                        </Badge>
                      )}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {student.departmentname ? `Dept ${student.departmentname}` : 'N/A'}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => openAssignModal(student)}
                      >
                        {student.trackid ? 'Reassign' : 'Assign Track'}
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      ) : (
        <EmptyState
          title="No students found"
          description={searchTerm || filterTrack !== 'all' 
            ? "Try adjusting your search or filters" 
            : "Students will appear here once they register"}
        />
      )}

      {/* Assign Track Modal */}
      <Modal
        isOpen={showAssignModal}
        onClose={() => setShowAssignModal(false)}
        title="Assign Student to Track"
      >
        {selectedStudent && (
          <div className="space-y-4">
            <div className="bg-gray-50 p-4 rounded-lg">
              <p className="font-medium text-gray-900">{selectedStudent.studentname}</p>
              <p className="text-sm text-gray-500">{selectedStudent.email}</p>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Select Track
              </label>
              <select
                value={selectedTrack}
                onChange={(e) => setSelectedTrack(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                <option value="">Select a track...</option>
                {uniqueTracks.map(track => (
                  <option key={track.trackid} value={track.trackid}>
                    {track.trackname}
                  </option>
                ))}
              </select>
            </div>
            <div className="flex gap-3 pt-4">
              <Button
                type="button"
                variant="outline"
                fullWidth
                onClick={() => setShowAssignModal(false)}
              >
                Cancel
              </Button>
              <Button
                type="button"
                variant="primary"
                fullWidth
                onClick={handleAssignTrack}
                disabled={assigning || !selectedTrack}
              >
                {assigning ? 'Assigning...' : 'Assign Track'}
              </Button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};

export default InstructorStudentsPage;
