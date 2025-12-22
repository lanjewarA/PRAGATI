import React, { useState, useEffect, useCallback } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { supabase, Activity } from '../../lib/supabase';
import { 
  Plus, 
  FileText, 
  Clock, 
  CheckCircle, 
  XCircle,
  Edit,
  Trash2,
  MessageSquare
} from 'lucide-react';
import ActivityForm from './ActivityForm';
import WalletConnect from '../common/WalletConnect';
import lighthouse from '@lighthouse-web3/sdk';
import { CONTRACT_ADDRESS, CONTRACT_ABI } from '../../lib/contract';
import { ethers } from 'ethers';
import { useEthersSigner } from '../../lib/useEthers';
import PortfolioGenerator from './PortfolioGenerator';
import LORRequestComponent from './LORRequest';

const StudentDashboard: React.FC = () => {
  const { user } = useAuth();
  const [activities, setActivities] = useState<Activity[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingActivity, setEditingActivity] = useState<Activity | null>(null);
  const [activeTab, setActiveTab] = useState('activities');
  const [uploading, setUploading] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const signer = useEthersSigner();

  const fetchActivities = useCallback(async () => {
    if (!user?.profile?.id) return;

    try {
      const { data, error } = await supabase
        .from('activities')
        .select('*')
        .eq('student_id', user.profile.id)
        .order('submitted_at', { ascending: false });

      if (error) throw error;
      setActivities(data || []);
    } catch (error) {
      console.error('Error fetching activities:', error);
    } finally {
      setLoading(false);
    }
  }, [user?.profile?.id]);

  useEffect(() => {
    fetchActivities();
  }, [fetchActivities]);

  const handleActivitySubmit = () => {
    setShowForm(false);
    setEditingActivity(null);
    fetchActivities();
  };

  const handleUploadCertificate = async () => {
    if (!user?.profile?.id || !selectedFile) return;
    try {
      setUploading(true);
      const apiKey = process.env.REACT_APP_LIGHTHOUSE_API_KEY as string;
      if (!apiKey) throw new Error('Missing REACT_APP_LIGHTHOUSE_API_KEY');
      const uploadResponse = await lighthouse.upload([selectedFile], apiKey);
      const cid = uploadResponse?.data?.Hash;
      if (!cid) throw new Error('Failed to get CID from Lighthouse');
      if (!signer) throw new Error('Wallet not connected');

      // Ensure correct network (Filecoin Calibration)
      const network = await signer.provider!.getNetwork();
      if (Number(network.chainId) !== 314159) {
        throw new Error('Wrong network. Switch to Filecoin Calibration (chainId 314159).');
      }

      const contract = new ethers.Contract(CONTRACT_ADDRESS, CONTRACT_ABI, signer);

      // Preflight: estimate gas to catch likely reverts early
      try {
        await contract.store.estimateGas(cid);
      } catch (simErr: any) {
        throw new Error(`Contract call would revert: ${simErr?.reason || simErr?.message || 'unknown reason'}`);
      }

      const tx = await contract.store(cid);
      await tx.wait();
      await supabase.from('certificates').insert({
        student_id: user.profile.id,
        cid,
        filename: selectedFile.name,
      });
      setSelectedFile(null);
      fetchActivities();
      alert('Certificate uploaded');
    } catch (e) {
      console.error(e);
      alert((e as Error).message || 'Upload failed');
    } finally {
      setUploading(false);
    }
  };

  const handleEdit = (activity: Activity) => {
    setEditingActivity(activity);
    setShowForm(true);
  };

  const handleDelete = async (activityId: string) => {
    if (!window.confirm('Are you sure you want to delete this activity?')) return;

    try {
      const { error } = await supabase
        .from('activities')
        .delete()
        .eq('id', activityId);

      if (error) throw error;
      fetchActivities();
    } catch (error) {
      console.error('Error deleting activity:', error);
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'approved':
        return <CheckCircle className="h-5 w-5 text-green-500" />;
      case 'rejected':
        return <XCircle className="h-5 w-5 text-red-500" />;
      default:
        return <Clock className="h-5 w-5 text-yellow-500" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'approved':
        return 'bg-green-100 text-green-800';
      case 'rejected':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-yellow-100 text-yellow-800';
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-6">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">My Activities</h1>
              <p className="mt-2 text-gray-600">Track and manage your academic achievements</p>
            </div>
            <div className="flex items-center gap-3">
              <input type="file" accept="application/pdf,image/*" onChange={(e) => setSelectedFile(e.target.files?.[0] || null)} />
              <button onClick={handleUploadCertificate} disabled={!selectedFile || uploading} className="inline-flex items-center px-3 py-2 rounded-md text-white bg-primary-600 disabled:opacity-50">
                {uploading ? 'Uploading...' : 'Upload Certificate'}
              </button>
              <WalletConnect />
            </div>
            <button
              onClick={() => setShowForm(true)}
              className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-primary-600 hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500"
            >
              <Plus className="h-4 w-4 mr-2" />
              Add Activity
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
        <div className="px-4 py-6 sm:px-0">
          {/* Navigation Tabs */}
          <div className="border-b border-gray-200 mb-8">
            <nav className="-mb-px flex space-x-8">
              <button
                onClick={() => setActiveTab('activities')}
                className={`py-2 px-1 border-b-2 font-medium text-sm ${
                  activeTab === 'activities'
                    ? 'border-primary-500 text-primary-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                <FileText className="h-4 w-4 mr-2 inline" />
                My Activities
              </button>
              <button
                onClick={() => setActiveTab('lor')}
                className={`py-2 px-1 border-b-2 font-medium text-sm ${
                  activeTab === 'lor'
                    ? 'border-primary-500 text-primary-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                <MessageSquare className="h-4 w-4 mr-2 inline" />
                LOR Requests
              </button>
            </nav>
          </div>

          {/* Tab Content */}
          {activeTab === 'activities' && (
            <>
              {/* Stats Cards */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
            <div className="bg-white overflow-hidden shadow rounded-lg">
              <div className="p-5">
                <div className="flex items-center">
                  <div className="flex-shrink-0">
                    <FileText className="h-6 w-6 text-gray-400" />
                  </div>
                  <div className="ml-5 w-0 flex-1">
                    <dl>
                      <dt className="text-sm font-medium text-gray-500 truncate">Total Activities</dt>
                      <dd className="text-lg font-medium text-gray-900">{activities.length}</dd>
                    </dl>
                  </div>
                </div>
              </div>
            </div>

            <div className="bg-white overflow-hidden shadow rounded-lg">
              <div className="p-5">
                <div className="flex items-center">
                  <div className="flex-shrink-0">
                    <CheckCircle className="h-6 w-6 text-green-400" />
                  </div>
                  <div className="ml-5 w-0 flex-1">
                    <dl>
                      <dt className="text-sm font-medium text-gray-500 truncate">Approved</dt>
                      <dd className="text-lg font-medium text-gray-900">
                        {activities.filter(a => a.status === 'approved').length}
                      </dd>
                    </dl>
                  </div>
                </div>
              </div>
            </div>

            <div className="bg-white overflow-hidden shadow rounded-lg">
              <div className="p-5">
                <div className="flex items-center">
                  <div className="flex-shrink-0">
                    <Clock className="h-6 w-6 text-yellow-400" />
                  </div>
                  <div className="ml-5 w-0 flex-1">
                    <dl>
                      <dt className="text-sm font-medium text-gray-500 truncate">Pending</dt>
                      <dd className="text-lg font-medium text-gray-900">
                        {activities.filter(a => a.status === 'pending').length}
                      </dd>
                    </dl>
                  </div>
                </div>
              </div>
            </div>
          </div>

              {/* Portfolio Generator */}
              <div className="mb-8">
                <PortfolioGenerator />
              </div>

              {/* Activities List */}
          <div className="bg-white shadow overflow-hidden sm:rounded-md">
            <div className="px-4 py-5 sm:px-6">
              <h3 className="text-lg leading-6 font-medium text-gray-900">Recent Activities</h3>
              <p className="mt-1 max-w-2xl text-sm text-gray-500">
                Your submitted activities and their current status
              </p>
            </div>
            <ul className="divide-y divide-gray-200">
              {activities.length === 0 ? (
                <li className="px-4 py-5 sm:px-6">
                  <div className="text-center text-gray-500">
                    <FileText className="mx-auto h-12 w-12 text-gray-400" />
                    <h3 className="mt-2 text-sm font-medium text-gray-900">No activities</h3>
                    <p className="mt-1 text-sm text-gray-500">
                      Get started by adding your first activity.
                    </p>
                  </div>
                </li>
              ) : (
                activities.map((activity) => (
                  <li key={activity.id} className="px-4 py-5 sm:px-6">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center">
                        <div className="flex-shrink-0">
                          {getStatusIcon(activity.status)}
                        </div>
                        <div className="ml-4">
                          <div className="flex items-center">
                            <h4 className="text-lg font-medium text-gray-900">
                              {activity.title}
                            </h4>
                            <span className={`ml-2 inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(activity.status)}`}>
                              {activity.status}
                            </span>
                          </div>
                          <p className="text-sm text-gray-500 mt-1">
                            {activity.description}
                          </p>
                          <div className="mt-2 flex items-center text-sm text-gray-500">
                            <span className="capitalize">{activity.category.replace('_', ' ')}</span>
                            <span className="mx-2">•</span>
                            <span>Submitted {new Date(activity.submitted_at).toLocaleDateString()}</span>
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center space-x-2">
                        <button
                          onClick={() => handleEdit(activity)}
                          className="text-gray-400 hover:text-gray-600"
                        >
                          <Edit className="h-4 w-4" />
                        </button>
                        <button
                          onClick={() => handleDelete(activity.id)}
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
            </>
          )}

          {activeTab === 'lor' && <LORRequestComponent />}
        </div>
      </main>

      {/* Activity Form Modal */}
      {showForm && (
        <ActivityForm
          activity={editingActivity}
          onClose={() => {
            setShowForm(false);
            setEditingActivity(null);
          }}
          onSubmit={handleActivitySubmit}
        />
      )}
    </div>
  );
};

export default StudentDashboard;
