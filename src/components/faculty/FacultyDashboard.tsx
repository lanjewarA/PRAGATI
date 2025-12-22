import React, { useEffect, useState } from 'react';
import { FileText, Users, Trophy, CheckCircle, Clock, Eye, MessageSquare } from 'lucide-react';
import ActivityVerification from './ActivityVerification';
import EventManagement from '../events/EventManagement';
import { supabase } from '../../lib/supabase';

const FacultyDashboard: React.FC = () => {
  const [activeTab, setActiveTab] = useState('verification');
  const [certRows, setCertRows] = useState<any[]>([]);

  useEffect(() => {
    const fetchCerts = async () => {
      const { data } = await supabase
        .from('certificates_view')
        .select('*')
        .order('created_at', { ascending: false });
      setCertRows(data || []);
    };
    fetchCerts();
  }, []);

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-6">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Faculty Dashboard</h1>
              <p className="mt-2 text-gray-600">Review student activities and manage academic processes</p>
            </div>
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
                onClick={() => setActiveTab('verification')}
                className={`py-2 px-1 border-b-2 font-medium text-sm ${
                  activeTab === 'verification'
                    ? 'border-primary-500 text-primary-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                <Eye className="h-4 w-4 mr-2 inline" />
                Activity Verification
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
                LOR Management
              </button>
              <button
                onClick={() => setActiveTab('events')}
                className={`py-2 px-1 border-b-2 font-medium text-sm ${
                  activeTab === 'events'
                    ? 'border-primary-500 text-primary-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                <Trophy className="h-4 w-4 mr-2 inline" />
                Event Management
              </button>
            </nav>
          </div>

          {/* Tab Content */}
          {activeTab === 'verification' && <ActivityVerification />}
          {activeTab === 'lor' && (
            <div className="bg-white shadow rounded-md p-6">
              <h3 className="text-lg font-semibold mb-4">Student Certificates</h3>
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Student</th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Wallet</th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Filename</th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">CID</th>
                      <th className="px-4 py-3" />
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {certRows.map((r) => (
                      <tr key={r.id}>
                        <td className="px-4 py-3">{r.first_name} {r.last_name}</td>
                        <td className="px-4 py-3 font-mono text-xs">{r.wallet_address || '-'}</td>
                        <td className="px-4 py-3">{r.filename}</td>
                        <td className="px-4 py-3 font-mono text-xs">{r.cid}</td>
                        <td className="px-4 py-3">
                          <a className="text-primary-600 hover:underline" href={`https://ipfs.io/ipfs/${r.cid}`} target="_blank" rel="noreferrer">View</a>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
          {activeTab === 'events' && <EventManagement />}

          {/* Stats Cards - Only show when not in verification tab */}
          {activeTab !== 'verification' && (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
            <div className="bg-white overflow-hidden shadow rounded-lg">
              <div className="p-5">
                <div className="flex items-center">
                  <div className="flex-shrink-0">
                    <Clock className="h-6 w-6 text-yellow-400" />
                  </div>
                  <div className="ml-5 w-0 flex-1">
                    <dl>
                      <dt className="text-sm font-medium text-gray-500 truncate">Pending Reviews</dt>
                      <dd className="text-lg font-medium text-gray-900">12</dd>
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
                      <dt className="text-sm font-medium text-gray-500 truncate">Approved This Month</dt>
                      <dd className="text-lg font-medium text-gray-900">45</dd>
                    </dl>
                  </div>
                </div>
              </div>
            </div>

            <div className="bg-white overflow-hidden shadow rounded-lg">
              <div className="p-5">
                <div className="flex items-center">
                  <div className="flex-shrink-0">
                    <FileText className="h-6 w-6 text-blue-400" />
                  </div>
                  <div className="ml-5 w-0 flex-1">
                    <dl>
                      <dt className="text-sm font-medium text-gray-500 truncate">LOR Requests</dt>
                      <dd className="text-lg font-medium text-gray-900">8</dd>
                    </dl>
                  </div>
                </div>
              </div>
            </div>
          </div>
          )}

          {/* Quick Actions */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <div className="bg-white rounded-lg shadow-md p-6">
              <div className="flex items-center">
                <div className="flex-shrink-0">
                  <FileText className="h-8 w-8 text-blue-500" />
                </div>
                <div className="ml-4">
                  <h3 className="text-lg font-semibold text-gray-900">Activity Verification</h3>
                  <p className="text-gray-600 text-sm">Review and approve student activities</p>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-lg shadow-md p-6">
              <div className="flex items-center">
                <div className="flex-shrink-0">
                  <Users className="h-8 w-8 text-green-500" />
                </div>
                <div className="ml-4">
                  <h3 className="text-lg font-semibold text-gray-900">LOR Management</h3>
                  <p className="text-gray-600 text-sm">Manage letter of recommendation requests</p>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-lg shadow-md p-6">
              <div className="flex items-center">
                <div className="flex-shrink-0">
                  <Trophy className="h-8 w-8 text-purple-500" />
                </div>
                <div className="ml-4">
                  <h3 className="text-lg font-semibold text-gray-900">Event Management</h3>
                  <p className="text-gray-600 text-sm">Create and manage college events</p>
                </div>
              </div>
            </div>
          </div>

          {/* Coming Soon Notice */}
          <div className="mt-8 bg-blue-50 border border-blue-200 rounded-md p-4">
            <div className="flex">
              <div className="flex-shrink-0">
                <FileText className="h-5 w-5 text-blue-400" />
              </div>
              <div className="ml-3">
                <h3 className="text-sm font-medium text-blue-800">
                  Faculty Features Coming Soon
                </h3>
                <div className="mt-2 text-sm text-blue-700">
                  <p>
                    The faculty dashboard is under development. You'll soon be able to:
                  </p>
                  <ul className="list-disc list-inside mt-2 space-y-1">
                    <li>Review and approve student activity submissions</li>
                    <li>Manage letter of recommendation requests</li>
                    <li>Create and manage college events and competitions</li>
                    <li>View detailed analytics on student participation</li>
                  </ul>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

export default FacultyDashboard;
