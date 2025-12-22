import React, { useState, useEffect, useCallback } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { useNotifications } from '../../contexts/NotificationContext';
import { supabase, PlacementDrive } from '../../lib/supabase';
import { 
  Plus, 
  Briefcase, 
  Calendar, 
  Users, 
  Edit,
  Trash2,
  XCircle
} from 'lucide-react';

const DriveManagement: React.FC = () => {
  const { user } = useAuth();
  const { addNotification } = useNotifications();
  const [drives, setDrives] = useState<PlacementDrive[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingDrive, setEditingDrive] = useState<PlacementDrive | null>(null);
  const [formData, setFormData] = useState({
    company_name: '',
    position: '',
    description: '',
    requirements: '',
    eligibility_criteria: '',
    application_deadline: '',
    drive_date: '',
  });

  const fetchDrives = useCallback(async () => {
    try {
      const { data, error } = await supabase
        .from('placement_drives')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw error;
      setDrives(data || []);
    } catch (error) {
      console.error('Error fetching drives:', error);
      addNotification({
        type: 'error',
        title: 'Error',
        message: 'Failed to fetch placement drives',
      });
    } finally {
      setLoading(false);
    }
  }, [addNotification]);

  useEffect(() => {
    fetchDrives();
  }, [fetchDrives]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user?.id) return;

    try {
      const requirementsArray = formData.requirements
        .split('\n')
        .filter(req => req.trim() !== '');

      if (editingDrive) {
        const { error } = await supabase
          .from('placement_drives')
          .update({
            company_name: formData.company_name,
            position: formData.position,
            description: formData.description,
            requirements: requirementsArray,
            eligibility_criteria: formData.eligibility_criteria,
            application_deadline: formData.application_deadline,
            drive_date: formData.drive_date,
          })
          .eq('id', editingDrive.id);

        if (error) throw error;

        addNotification({
          type: 'success',
          title: 'Drive Updated',
          message: 'Placement drive updated successfully!',
        });
      } else {
        const { error } = await supabase
          .from('placement_drives')
          .insert({
            company_name: formData.company_name,
            position: formData.position,
            description: formData.description,
            requirements: requirementsArray,
            eligibility_criteria: formData.eligibility_criteria,
            application_deadline: formData.application_deadline,
            drive_date: formData.drive_date,
            created_by: user.id,
            status: 'active',
          });

        if (error) throw error;

        addNotification({
          type: 'success',
          title: 'Drive Created',
          message: 'Placement drive created successfully!',
        });
      }

      setShowForm(false);
      setEditingDrive(null);
      setFormData({
        company_name: '',
        position: '',
        description: '',
        requirements: '',
        eligibility_criteria: '',
        application_deadline: '',
        drive_date: '',
      });
      fetchDrives();
    } catch (error: any) {
      addNotification({
        type: 'error',
        title: 'Operation Failed',
        message: error.message || 'Failed to save placement drive',
      });
    }
  };

  const handleEdit = (drive: PlacementDrive) => {
    setEditingDrive(drive);
    setFormData({
      company_name: drive.company_name,
      position: drive.position,
      description: drive.description,
      requirements: drive.requirements.join('\n'),
      eligibility_criteria: drive.eligibility_criteria,
      application_deadline: drive.application_deadline.split('T')[0],
      drive_date: drive.drive_date.split('T')[0],
    });
    setShowForm(true);
  };

  const handleDelete = async (driveId: string) => {
    if (!window.confirm('Are you sure you want to delete this placement drive?')) return;

    try {
      const { error } = await supabase
        .from('placement_drives')
        .delete()
        .eq('id', driveId);

      if (error) throw error;

      addNotification({
        type: 'success',
        title: 'Drive Deleted',
        message: 'Placement drive deleted successfully!',
      });

      fetchDrives();
    } catch (error: any) {
      addNotification({
        type: 'error',
        title: 'Delete Failed',
        message: error.message || 'Failed to delete placement drive',
      });
    }
  };

  const handleStatusChange = async (driveId: string, status: 'active' | 'closed' | 'completed') => {
    try {
      const { error } = await supabase
        .from('placement_drives')
        .update({ status })
        .eq('id', driveId);

      if (error) throw error;

      addNotification({
        type: 'success',
        title: 'Status Updated',
        message: `Drive status changed to ${status}`,
      });

      fetchDrives();
    } catch (error: any) {
      addNotification({
        type: 'error',
        title: 'Update Failed',
        message: error.message || 'Failed to update drive status',
      });
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active':
        return 'bg-green-100 text-green-800';
      case 'closed':
        return 'bg-yellow-100 text-yellow-800';
      case 'completed':
        return 'bg-blue-100 text-blue-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center p-8">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white rounded-lg shadow p-6">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-bold text-gray-900">Placement Drive Management</h2>
            <p className="text-gray-600 mt-1">
              Create and manage placement drives for students
            </p>
          </div>
          <button
            onClick={() => setShowForm(true)}
            className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-primary-600 hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500"
          >
            <Plus className="h-4 w-4 mr-2" />
            New Drive
          </button>
        </div>
      </div>

      {/* Drives List */}
      <div className="bg-white shadow overflow-hidden sm:rounded-md">
        <div className="px-4 py-5 sm:px-6">
          <h3 className="text-lg leading-6 font-medium text-gray-900">
            Placement Drives
          </h3>
          <p className="mt-1 max-w-2xl text-sm text-gray-500">
            Manage all placement drives and their status
          </p>
        </div>
        <ul className="divide-y divide-gray-200">
          {drives.length === 0 ? (
            <li className="px-4 py-5 sm:px-6">
              <div className="text-center text-gray-500">
                <Briefcase className="mx-auto h-12 w-12 text-gray-400" />
                <h3 className="mt-2 text-sm font-medium text-gray-900">No placement drives</h3>
                <p className="mt-1 text-sm text-gray-500">
                  Create your first placement drive to get started.
                </p>
              </div>
            </li>
          ) : (
            drives.map((drive) => (
              <li key={drive.id} className="px-4 py-5 sm:px-6">
                <div className="flex items-center justify-between">
                  <div className="flex items-center">
                    <div className="flex-shrink-0">
                      <Briefcase className="h-8 w-8 text-primary-500" />
                    </div>
                    <div className="ml-4">
                      <div className="flex items-center">
                        <h4 className="text-lg font-medium text-gray-900">
                          {drive.company_name} - {drive.position}
                        </h4>
                        <span className={`ml-2 inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(drive.status)}`}>
                          {drive.status}
                        </span>
                      </div>
                      <p className="text-sm text-gray-500 mt-1">
                        {drive.description}
                      </p>
                      <div className="mt-2 flex items-center text-sm text-gray-500 space-x-4">
                        <div className="flex items-center">
                          <Calendar className="h-4 w-4 mr-1" />
                          Application Deadline: {new Date(drive.application_deadline).toLocaleDateString()}
                        </div>
                        <div className="flex items-center">
                          <Calendar className="h-4 w-4 mr-1" />
                          Drive Date: {new Date(drive.drive_date).toLocaleDateString()}
                        </div>
                        <div className="flex items-center">
                          <Users className="h-4 w-4 mr-1" />
                          {drive.requirements.length} requirements
                        </div>
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center space-x-2">
                    <select
                      value={drive.status}
                      onChange={(e) => handleStatusChange(drive.id, e.target.value as any)}
                      className="text-sm border border-gray-300 rounded-md px-2 py-1"
                    >
                      <option value="active">Active</option>
                      <option value="closed">Closed</option>
                      <option value="completed">Completed</option>
                    </select>
                    <button
                      onClick={() => handleEdit(drive)}
                      className="text-gray-400 hover:text-gray-600"
                    >
                      <Edit className="h-4 w-4" />
                    </button>
                    <button
                      onClick={() => handleDelete(drive.id)}
                      className="text-gray-400 hover:text-red-600"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              </li>
            ))
          )}
        </ul>
      </div>

      {/* Drive Form Modal */}
      {showForm && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
          <div className="relative top-20 mx-auto p-5 border w-11/12 md:w-3/4 lg:w-1/2 shadow-lg rounded-md bg-white">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-medium text-gray-900">
                {editingDrive ? 'Edit Placement Drive' : 'Create New Placement Drive'}
              </h3>
              <button
                onClick={() => {
                  setShowForm(false);
                  setEditingDrive(null);
                  setFormData({
                    company_name: '',
                    position: '',
                    description: '',
                    requirements: '',
                    eligibility_criteria: '',
                    application_deadline: '',
                    drive_date: '',
                  });
                }}
                className="text-gray-400 hover:text-gray-600"
              >
                <XCircle className="h-6 w-6" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="company_name" className="block text-sm font-medium text-gray-700">
                    Company Name *
                  </label>
                  <input
                    type="text"
                    name="company_name"
                    id="company_name"
                    required
                    className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-primary-500 focus:border-primary-500 sm:text-sm"
                    value={formData.company_name}
                    onChange={(e) => setFormData({ ...formData, company_name: e.target.value })}
                  />
                </div>
                <div>
                  <label htmlFor="position" className="block text-sm font-medium text-gray-700">
                    Position *
                  </label>
                  <input
                    type="text"
                    name="position"
                    id="position"
                    required
                    className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-primary-500 focus:border-primary-500 sm:text-sm"
                    value={formData.position}
                    onChange={(e) => setFormData({ ...formData, position: e.target.value })}
                  />
                </div>
              </div>

              <div>
                <label htmlFor="description" className="block text-sm font-medium text-gray-700">
                  Description *
                </label>
                <textarea
                  name="description"
                  id="description"
                  rows={3}
                  required
                  className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-primary-500 focus:border-primary-500 sm:text-sm"
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                />
              </div>

              <div>
                <label htmlFor="requirements" className="block text-sm font-medium text-gray-700">
                  Requirements (one per line) *
                </label>
                <textarea
                  name="requirements"
                  id="requirements"
                  rows={4}
                  required
                  className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-primary-500 focus:border-primary-500 sm:text-sm"
                  placeholder="Enter each requirement on a new line"
                  value={formData.requirements}
                  onChange={(e) => setFormData({ ...formData, requirements: e.target.value })}
                />
              </div>

              <div>
                <label htmlFor="eligibility_criteria" className="block text-sm font-medium text-gray-700">
                  Eligibility Criteria *
                </label>
                <textarea
                  name="eligibility_criteria"
                  id="eligibility_criteria"
                  rows={3}
                  required
                  className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-primary-500 focus:border-primary-500 sm:text-sm"
                  value={formData.eligibility_criteria}
                  onChange={(e) => setFormData({ ...formData, eligibility_criteria: e.target.value })}
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="application_deadline" className="block text-sm font-medium text-gray-700">
                    Application Deadline *
                  </label>
                  <input
                    type="date"
                    name="application_deadline"
                    id="application_deadline"
                    required
                    className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-primary-500 focus:border-primary-500 sm:text-sm"
                    value={formData.application_deadline}
                    onChange={(e) => setFormData({ ...formData, application_deadline: e.target.value })}
                  />
                </div>
                <div>
                  <label htmlFor="drive_date" className="block text-sm font-medium text-gray-700">
                    Drive Date *
                  </label>
                  <input
                    type="date"
                    name="drive_date"
                    id="drive_date"
                    required
                    className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-primary-500 focus:border-primary-500 sm:text-sm"
                    value={formData.drive_date}
                    onChange={(e) => setFormData({ ...formData, drive_date: e.target.value })}
                  />
                </div>
              </div>

              <div className="flex justify-end space-x-3 pt-4">
                <button
                  type="button"
                  onClick={() => {
                    setShowForm(false);
                    setEditingDrive(null);
                    setFormData({
                      company_name: '',
                      position: '',
                      description: '',
                      requirements: '',
                      eligibility_criteria: '',
                      application_deadline: '',
                      drive_date: '',
                    });
                  }}
                  className="px-4 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 border border-transparent rounded-md text-sm font-medium text-white bg-primary-600 hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500"
                >
                  {editingDrive ? 'Update Drive' : 'Create Drive'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default DriveManagement;
