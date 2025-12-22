import React, { useState, useEffect, useCallback } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { useNotifications } from '../../contexts/NotificationContext';
import { supabase } from '../../lib/supabase';
import { 
  BarChart3, 
  Users, 
  Trophy, 
  Download,
  Award,
  Briefcase
} from 'lucide-react';

interface AnalyticsData {
  totalStudents: number;
  totalFaculty: number;
  totalActivities: number;
  approvedActivities: number;
  pendingActivities: number;
  totalEvents: number;
  totalPlacementDrives: number;
  activitiesByCategory: { [key: string]: number };
  activitiesByMonth: { [key: string]: number };
  recentActivities: any[];
  topDepartments: { [key: string]: number };
}

const AnalyticsDashboard: React.FC = () => {
  const { user } = useAuth();
  const { addNotification } = useNotifications();
  const [analytics, setAnalytics] = useState<AnalyticsData | null>(null);
  const [loading, setLoading] = useState(true);
  const [generatingReport, setGeneratingReport] = useState(false);

  const fetchAnalytics = useCallback(async () => {
    try {
      // Fetch all analytics data
      const [
        studentsResult,
        facultyResult,
        activitiesResult,
        eventsResult,
        drivesResult,
        recentActivitiesResult,
        departmentsResult
      ] = await Promise.all([
        supabase.from('user_profiles').select('id').eq('user_id', user?.id),
        supabase.from('users').select('id').eq('role', 'faculty'),
        supabase.from('activities').select('*'),
        supabase.from('events').select('*'),
        supabase.from('placement_drives').select('*'),
        supabase.from('activities').select('*, user_profiles!activities_student_id_fkey(first_name, last_name)').order('submitted_at', { ascending: false }).limit(10),
        supabase.from('user_profiles').select('department')
      ]);

      // Process data
      const activities = activitiesResult.data || [];
      const activitiesByCategory: { [key: string]: number } = {};
      const activitiesByMonth: { [key: string]: number } = {};
      const topDepartments: { [key: string]: number } = {};

      // Count activities by category
      activities.forEach(activity => {
        activitiesByCategory[activity.category] = (activitiesByCategory[activity.category] || 0) + 1;
      });

      // Count activities by month
      activities.forEach(activity => {
        const month = new Date(activity.submitted_at).toISOString().substring(0, 7);
        activitiesByMonth[month] = (activitiesByMonth[month] || 0) + 1;
      });

      // Count departments
      (departmentsResult.data || []).forEach(profile => {
        if (profile.department) {
          topDepartments[profile.department] = (topDepartments[profile.department] || 0) + 1;
        }
      });

      const analyticsData: AnalyticsData = {
        totalStudents: studentsResult.data?.length || 0,
        totalFaculty: facultyResult.data?.length || 0,
        totalActivities: activities.length,
        approvedActivities: activities.filter(a => a.status === 'approved').length,
        pendingActivities: activities.filter(a => a.status === 'pending').length,
        totalEvents: eventsResult.data?.length || 0,
        totalPlacementDrives: drivesResult.data?.length || 0,
        activitiesByCategory,
        activitiesByMonth,
        recentActivities: recentActivitiesResult.data || [],
        topDepartments
      };

      setAnalytics(analyticsData);
    } catch (error) {
      console.error('Error fetching analytics:', error);
      addNotification({
        type: 'error',
        title: 'Error',
        message: 'Failed to fetch analytics data',
      });
    } finally {
      setLoading(false);
    }
  }, [user?.id, addNotification]);

  useEffect(() => {
    fetchAnalytics();
  }, [fetchAnalytics]);

  const generateReport = async (reportType: 'naac' | 'aicte' | 'nirf') => {
    setGeneratingReport(true);
    
    try {
      // Simulate report generation
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      // Create a simple report
      const reportData = {
        generatedAt: new Date().toISOString(),
        reportType,
        institution: 'PRAGATI University',
        data: analytics,
        period: 'Academic Year 2023-24'
      };

      // Create downloadable report
      const element = document.createElement('a');
      const file = new Blob([generateReportHTML(reportData)], { type: 'text/html' });
      element.href = URL.createObjectURL(file);
      element.download = `${reportType.toUpperCase()}-report-${new Date().toISOString().split('T')[0]}.html`;
      document.body.appendChild(element);
      element.click();
      document.body.removeChild(element);

      addNotification({
        type: 'success',
        title: 'Report Generated',
        message: `${reportType.toUpperCase()} report generated successfully!`,
      });
    } catch (error) {
      addNotification({
        type: 'error',
        title: 'Report Failed',
        message: 'Failed to generate report',
      });
    } finally {
      setGeneratingReport(false);
    }
  };

  const generateReportHTML = (data: any) => {
    return `
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>${data.reportType.toUpperCase()} Report - ${data.institution}</title>
    <style>
        body { font-family: Arial, sans-serif; margin: 0; padding: 20px; background-color: #f5f5f5; }
        .container { max-width: 1000px; margin: 0 auto; background: white; padding: 40px; border-radius: 8px; box-shadow: 0 2px 10px rgba(0,0,0,0.1); }
        .header { text-align: center; margin-bottom: 40px; border-bottom: 2px solid #3b82f6; padding-bottom: 20px; }
        .header h1 { color: #1f2937; margin: 0; font-size: 2.5em; }
        .header p { color: #6b7280; margin: 10px 0 0 0; font-size: 1.1em; }
        .stats-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 20px; margin-bottom: 40px; }
        .stat-card { background: #f8fafc; padding: 20px; border-radius: 8px; text-align: center; }
        .stat-number { font-size: 2em; font-weight: bold; color: #3b82f6; }
        .stat-label { color: #6b7280; margin-top: 5px; }
        .section { margin-bottom: 40px; }
        .section h2 { color: #1f2937; margin-bottom: 20px; font-size: 1.5em; }
        .chart-placeholder { background: #f3f4f6; padding: 40px; text-align: center; border-radius: 8px; color: #6b7280; }
        .footer { text-align: center; margin-top: 40px; padding-top: 20px; border-top: 1px solid #e5e7eb; color: #6b7280; font-size: 0.9em; }
    </style>
</head>
<body>
    <div class="container">
        <div class="header">
            <h1>${data.reportType.toUpperCase()} Report</h1>
            <p>${data.institution} - ${data.period}</p>
            <p>Generated on ${new Date(data.generatedAt).toLocaleDateString()}</p>
        </div>
        
        <div class="stats-grid">
            <div class="stat-card">
                <div class="stat-number">${data.data?.totalStudents || 0}</div>
                <div class="stat-label">Total Students</div>
            </div>
            <div class="stat-card">
                <div class="stat-number">${data.data?.totalFaculty || 0}</div>
                <div class="stat-label">Total Faculty</div>
            </div>
            <div class="stat-card">
                <div class="stat-number">${data.data?.totalActivities || 0}</div>
                <div class="stat-label">Total Activities</div>
            </div>
            <div class="stat-card">
                <div class="stat-number">${data.data?.approvedActivities || 0}</div>
                <div class="stat-label">Approved Activities</div>
            </div>
            <div class="stat-card">
                <div class="stat-number">${data.data?.totalEvents || 0}</div>
                <div class="stat-label">Total Events</div>
            </div>
            <div class="stat-card">
                <div class="stat-number">${data.data?.totalPlacementDrives || 0}</div>
                <div class="stat-label">Placement Drives</div>
            </div>
        </div>
        
        <div class="section">
            <h2>Activities by Category</h2>
            <div class="chart-placeholder">
                ${Object.entries(data.data?.activitiesByCategory || {}).map(([category, count]) => 
                  `<div>${category.replace('_', ' ').toUpperCase()}: ${count}</div>`
                ).join('')}
            </div>
        </div>
        
        <div class="section">
            <h2>Top Departments</h2>
            <div class="chart-placeholder">
                ${Object.entries(data.data?.topDepartments || {}).map(([dept, count]) => 
                  `<div>${dept}: ${count} students</div>`
                ).join('')}
            </div>
        </div>
        
        <div class="footer">
            <p>This report was generated by PRAGATI - Placement & Record Aggregator for Growth And Talent Integration</p>
            <p>For official use only - Confidential Document</p>
        </div>
    </div>
</body>
</html>
    `;
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center p-8">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  if (!analytics) {
    return (
      <div className="text-center py-12">
        <BarChart3 className="mx-auto h-12 w-12 text-gray-400" />
        <h3 className="mt-2 text-sm font-medium text-gray-900">No data available</h3>
        <p className="mt-1 text-sm text-gray-500">Unable to load analytics data.</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white rounded-lg shadow p-6">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-bold text-gray-900">Analytics Dashboard</h2>
            <p className="text-gray-600 mt-1">
              Comprehensive insights and institutional analytics
            </p>
          </div>
          <div className="flex space-x-3">
            <button
              onClick={() => generateReport('naac')}
              disabled={generatingReport}
              className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50"
            >
              <Download className="h-4 w-4 mr-2" />
              {generatingReport ? 'Generating...' : 'NAAC Report'}
            </button>
            <button
              onClick={() => generateReport('aicte')}
              disabled={generatingReport}
              className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-green-600 hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500 disabled:opacity-50"
            >
              <Download className="h-4 w-4 mr-2" />
              {generatingReport ? 'Generating...' : 'AICTE Report'}
            </button>
            <button
              onClick={() => generateReport('nirf')}
              disabled={generatingReport}
              className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-purple-600 hover:bg-purple-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-purple-500 disabled:opacity-50"
            >
              <Download className="h-4 w-4 mr-2" />
              {generatingReport ? 'Generating...' : 'NIRF Report'}
            </button>
          </div>
        </div>
      </div>

      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-white overflow-hidden shadow rounded-lg">
          <div className="p-5">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <Users className="h-6 w-6 text-blue-400" />
              </div>
              <div className="ml-5 w-0 flex-1">
                <dl>
                  <dt className="text-sm font-medium text-gray-500 truncate">Total Students</dt>
                  <dd className="text-lg font-medium text-gray-900">{analytics.totalStudents}</dd>
                </dl>
              </div>
            </div>
          </div>
        </div>

        <div className="bg-white overflow-hidden shadow rounded-lg">
          <div className="p-5">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <Award className="h-6 w-6 text-green-400" />
              </div>
              <div className="ml-5 w-0 flex-1">
                <dl>
                  <dt className="text-sm font-medium text-gray-500 truncate">Total Activities</dt>
                  <dd className="text-lg font-medium text-gray-900">{analytics.totalActivities}</dd>
                </dl>
              </div>
            </div>
          </div>
        </div>

        <div className="bg-white overflow-hidden shadow rounded-lg">
          <div className="p-5">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <Trophy className="h-6 w-6 text-purple-400" />
              </div>
              <div className="ml-5 w-0 flex-1">
                <dl>
                  <dt className="text-sm font-medium text-gray-500 truncate">Total Events</dt>
                  <dd className="text-lg font-medium text-gray-900">{analytics.totalEvents}</dd>
                </dl>
              </div>
            </div>
          </div>
        </div>

        <div className="bg-white overflow-hidden shadow rounded-lg">
          <div className="p-5">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <Briefcase className="h-6 w-6 text-yellow-400" />
              </div>
              <div className="ml-5 w-0 flex-1">
                <dl>
                  <dt className="text-sm font-medium text-gray-500 truncate">Placement Drives</dt>
                  <dd className="text-lg font-medium text-gray-900">{analytics.totalPlacementDrives}</dd>
                </dl>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Activity Status Overview */}
      <div className="bg-white shadow rounded-lg p-6">
        <h3 className="text-lg font-medium text-gray-900 mb-4">Activity Status Overview</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="text-center">
            <div className="text-2xl font-bold text-green-600">{analytics.approvedActivities}</div>
            <div className="text-sm text-gray-500">Approved</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-yellow-600">{analytics.pendingActivities}</div>
            <div className="text-sm text-gray-500">Pending</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-gray-600">
              {analytics.totalActivities - analytics.approvedActivities - analytics.pendingActivities}
            </div>
            <div className="text-sm text-gray-500">Rejected</div>
          </div>
        </div>
      </div>

      {/* Activities by Category */}
      <div className="bg-white shadow rounded-lg p-6">
        <h3 className="text-lg font-medium text-gray-900 mb-4">Activities by Category</h3>
        <div className="space-y-3">
          {Object.entries(analytics.activitiesByCategory).map(([category, count]) => (
            <div key={category} className="flex items-center justify-between">
              <span className="text-sm font-medium text-gray-700 capitalize">
                {category.replace('_', ' ')}
              </span>
              <div className="flex items-center">
                <div className="w-32 bg-gray-200 rounded-full h-2 mr-3">
                  <div 
                    className="bg-primary-600 h-2 rounded-full" 
                    style={{ width: `${(count / analytics.totalActivities) * 100}%` }}
                  ></div>
                </div>
                <span className="text-sm text-gray-500 w-8">{count}</span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Top Departments */}
      <div className="bg-white shadow rounded-lg p-6">
        <h3 className="text-lg font-medium text-gray-900 mb-4">Top Departments</h3>
        <div className="space-y-3">
          {Object.entries(analytics.topDepartments)
            .sort(([,a], [,b]) => b - a)
            .slice(0, 5)
            .map(([department, count]) => (
            <div key={department} className="flex items-center justify-between">
              <span className="text-sm font-medium text-gray-700">{department}</span>
              <span className="text-sm text-gray-500">{count} students</span>
            </div>
          ))}
        </div>
      </div>

      {/* Recent Activities */}
      <div className="bg-white shadow rounded-lg p-6">
        <h3 className="text-lg font-medium text-gray-900 mb-4">Recent Activities</h3>
        <div className="space-y-3">
          {analytics.recentActivities.slice(0, 5).map((activity, index) => (
            <div key={index} className="flex items-center justify-between py-2 border-b border-gray-100 last:border-b-0">
              <div>
                <div className="text-sm font-medium text-gray-900">{activity.title}</div>
                <div className="text-sm text-gray-500">
                  {activity.user_profiles?.first_name} {activity.user_profiles?.last_name} • 
                  {new Date(activity.submitted_at).toLocaleDateString()}
                </div>
              </div>
              <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                activity.status === 'approved' ? 'bg-green-100 text-green-800' :
                activity.status === 'pending' ? 'bg-yellow-100 text-yellow-800' :
                'bg-red-100 text-red-800'
              }`}>
                {activity.status}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default AnalyticsDashboard;
