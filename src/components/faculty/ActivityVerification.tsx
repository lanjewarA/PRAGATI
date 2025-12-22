import React, { useState, useEffect, useCallback } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { useNotifications } from '../../contexts/NotificationContext';
import { supabase, Activity } from '../../lib/supabase';
import { 
  CheckCircle, 
  XCircle, 
  Clock, 
  FileText, 
  Eye, 
  User,
  Calendar
} from 'lucide-react';

interface ActivityWithProfile extends Activity {
  user_profiles?: {
    first_name: string;
    last_name: string;
    student_id: string;
    department: string;
  };
}

const ActivityVerification: React.FC = () => {
  const { user } = useAuth();
  const { addNotification } = useNotifications();
  const [activities, setActivities] = useState<ActivityWithProfile[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedActivity, setSelectedActivity] = useState<ActivityWithProfile | null>(null);
  const [reviewComment, setReviewComment] = useState('');
  const [reviewing, setReviewing] = useState(false);

  const fetchPendingActivities = useCallback(async () => {
    try {
      const { data, error } = await supabase
        .from('activities')
        .select(`
          *,
          user_profiles!activities_student_id_fkey (
            first_name,
            last_name,
            student_id,
            department
          )
        `)
        .eq('status', 'pending')
        .order('submitted_at', { ascending: false });

      if (error) throw error;
      setActivities(data || []);
    } catch (error) {
      console.error('Error fetching activities:', error);
      addNotification({
        type: 'error',
        title: 'Error',
        message: 'Failed to fetch pending activities',
      });
    } finally {
      setLoading(false);
    }
  }, [addNotification]);

  useEffect(() => {
    fetchPendingActivities();
  }, [fetchPendingActivities]);

  const handleReview = async (activityId: string, status: 'approved' | 'rejected') => {
    setReviewing(true);
    try {
      const { error } = await supabase
        .from('activities')
        .update({
          status,
          reviewed_at: new Date().toISOString(),
          reviewed_by: user?.id,
          comments: reviewComment || null,
        })
        .eq('id', activityId);

      if (error) throw error;

      addNotification({
        type: 'success',
        title: 'Activity Reviewed',
        message: `Activity ${status} successfully`,
      });

      // Refresh the list
      fetchPendingActivities();
      setSelectedActivity(null);
      setReviewComment('');
    } catch (error: any) {
      addNotification({
        type: 'error',
        title: 'Review Failed',
        message: error.message || 'Failed to review activity',
      });
    } finally {
      setReviewing(false);
    }
  };

  const getCategoryIcon = (category: string) => {
    const icons: { [key: string]: string } = {
      conference: '🎯',
      workshop: '🔧',
      certification: '🏆',
      club_activity: '👥',
      competition: '🥇',
      internship: '💼',
      community_service: '🤝',
    };
    return icons[category] || '📋';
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
            <h2 className="text-2xl font-bold text-gray-900">Activity Verification</h2>
            <p className="text-gray-600 mt-1">
              Review and approve student activity submissions
            </p>
          </div>
          <div className="flex items-center space-x-4">
            <div className="text-sm text-gray-500">
              {activities.length} pending review
            </div>
          </div>
        </div>
      </div>

      {/* Activities List */}
      <div className="bg-white shadow overflow-hidden sm:rounded-md">
        <div className="px-4 py-5 sm:px-6">
          <h3 className="text-lg leading-6 font-medium text-gray-900">
            Pending Activities
          </h3>
          <p className="mt-1 max-w-2xl text-sm text-gray-500">
            Student activities awaiting your review and approval
          </p>
        </div>
        <ul className="divide-y divide-gray-200">
          {activities.length === 0 ? (
            <li className="px-4 py-5 sm:px-6">
              <div className="text-center text-gray-500">
                <CheckCircle className="mx-auto h-12 w-12 text-gray-400" />
                <h3 className="mt-2 text-sm font-medium text-gray-900">No pending activities</h3>
                <p className="mt-1 text-sm text-gray-500">
                  All activities have been reviewed.
                </p>
              </div>
            </li>
          ) : (
            activities.map((activity) => (
              <li key={activity.id} className="px-4 py-5 sm:px-6">
                <div className="flex items-center justify-between">
                  <div className="flex items-center">
                    <div className="flex-shrink-0">
                      <span className="text-2xl">
                        {getCategoryIcon(activity.category)}
                      </span>
                    </div>
                    <div className="ml-4">
                      <div className="flex items-center">
                        <h4 className="text-lg font-medium text-gray-900">
                          {activity.title}
                        </h4>
                        <span className="ml-2 inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-yellow-100 text-yellow-800">
                          <Clock className="h-3 w-3 mr-1" />
                          Pending
                        </span>
                      </div>
                      <p className="text-sm text-gray-500 mt-1">
                        {activity.description}
                      </p>
                      <div className="mt-2 flex items-center text-sm text-gray-500 space-x-4">
                        <div className="flex items-center">
                          <User className="h-4 w-4 mr-1" />
                          {activity.user_profiles?.first_name} {activity.user_profiles?.last_name}
                        </div>
                        <div className="flex items-center">
                          <span className="capitalize">{activity.category.replace('_', ' ')}</span>
                        </div>
                        <div className="flex items-center">
                          <Calendar className="h-4 w-4 mr-1" />
                          {new Date(activity.submitted_at).toLocaleDateString()}
                        </div>
                        {activity.proof_documents && activity.proof_documents.length > 0 && (
                          <div className="flex items-center">
                            <FileText className="h-4 w-4 mr-1" />
                            {activity.proof_documents.length} document(s)
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center space-x-2">
                    <button
                      onClick={() => setSelectedActivity(activity)}
                      className="inline-flex items-center px-3 py-2 border border-gray-300 shadow-sm text-sm leading-4 font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500"
                    >
                      <Eye className="h-4 w-4 mr-1" />
                      Review
                    </button>
                  </div>
                </div>
              </li>
            ))
          )}
        </ul>
      </div>

      {/* Review Modal */}
      {selectedActivity && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
          <div className="relative top-20 mx-auto p-5 border w-11/12 md:w-3/4 lg:w-1/2 shadow-lg rounded-md bg-white">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-medium text-gray-900">
                Review Activity
              </h3>
              <button
                onClick={() => {
                  setSelectedActivity(null);
                  setReviewComment('');
                }}
                className="text-gray-400 hover:text-gray-600"
              >
                <XCircle className="h-6 w-6" />
              </button>
            </div>

            <div className="space-y-4">
              <div>
                <h4 className="text-lg font-semibold text-gray-900">
                  {selectedActivity.title}
                </h4>
                <p className="text-sm text-gray-500 mt-1">
                  by {selectedActivity.user_profiles?.first_name} {selectedActivity.user_profiles?.last_name}
                </p>
              </div>

              <div>
                <h5 className="text-sm font-medium text-gray-700">Description</h5>
                <p className="text-sm text-gray-600 mt-1">
                  {selectedActivity.description}
                </p>
              </div>

              {selectedActivity.proof_documents && selectedActivity.proof_documents.length > 0 && (
                <div>
                  <h5 className="text-sm font-medium text-gray-700 mb-2">Proof Documents</h5>
                  <div className="space-y-2">
                    {selectedActivity.proof_documents.map((doc, index) => (
                      <div key={index} className="flex items-center justify-between bg-gray-50 p-2 rounded">
                        <div className="flex items-center">
                          <FileText className="h-4 w-4 text-gray-400 mr-2" />
                          <span className="text-sm text-gray-700">
                            Document {index + 1}
                          </span>
                        </div>
                        <a
                          href={doc}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-primary-600 hover:text-primary-500 text-sm"
                        >
                          View
                        </a>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div>
                <label htmlFor="comment" className="block text-sm font-medium text-gray-700">
                  Review Comment (Optional)
                </label>
                <textarea
                  id="comment"
                  rows={3}
                  className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-primary-500 focus:border-primary-500 sm:text-sm"
                  placeholder="Add any comments for the student..."
                  value={reviewComment}
                  onChange={(e) => setReviewComment(e.target.value)}
                />
              </div>

              <div className="flex justify-end space-x-3 pt-4">
                <button
                  onClick={() => {
                    setSelectedActivity(null);
                    setReviewComment('');
                  }}
                  className="px-4 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500"
                >
                  Cancel
                </button>
                <button
                  onClick={() => handleReview(selectedActivity.id, 'rejected')}
                  disabled={reviewing}
                  className="px-4 py-2 border border-transparent rounded-md text-sm font-medium text-white bg-red-600 hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500 disabled:opacity-50"
                >
                  <XCircle className="h-4 w-4 mr-1 inline" />
                  Reject
                </button>
                <button
                  onClick={() => handleReview(selectedActivity.id, 'approved')}
                  disabled={reviewing}
                  className="px-4 py-2 border border-transparent rounded-md text-sm font-medium text-white bg-green-600 hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500 disabled:opacity-50"
                >
                  <CheckCircle className="h-4 w-4 mr-1 inline" />
                  Approve
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ActivityVerification;
