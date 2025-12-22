import React from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { useNavigate } from 'react-router-dom';
import { 
  User, 
  GraduationCap, 
  Briefcase, 
  Users, 
  Settings,
  LogOut,
  BookOpen,
  Trophy,
  FileText,
  BarChart3
} from 'lucide-react';

const Dashboard: React.FC = () => {
  const { user, signOut } = useAuth();
  const navigate = useNavigate();

  const handleSignOut = async () => {
    await signOut();
  };

  const getDashboardContent = () => {
    if (!user) return null;

    switch (user.role) {
      case 'student':
        return (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <DashboardCard
              icon={<BookOpen className="h-8 w-8" />}
              title="My Activities"
              description="Submit and track your achievements"
              onClick={() => navigate('/student')}
              color="bg-blue-500"
            />
            <DashboardCard
              icon={<Briefcase className="h-8 w-8" />}
              title="Placement Drives"
              description="Browse and apply for job opportunities"
              onClick={() => navigate('/student')}
              color="bg-green-500"
            />
            <DashboardCard
              icon={<FileText className="h-8 w-8" />}
              title="LOR Requests"
              description="Request letters of recommendation"
              onClick={() => navigate('/student')}
              color="bg-purple-500"
            />
            <DashboardCard
              icon={<Trophy className="h-8 w-8" />}
              title="Events & Competitions"
              description="Participate in college events"
              onClick={() => navigate('/student')}
              color="bg-yellow-500"
            />
            <DashboardCard
              icon={<Users className="h-8 w-8" />}
              title="Alumni Connect"
              description="Connect with alumni for mentorship"
              onClick={() => navigate('/student')}
              color="bg-indigo-500"
            />
            <DashboardCard
              icon={<User className="h-8 w-8" />}
              title="My Portfolio"
              description="View and download your digital portfolio"
              onClick={() => navigate('/student')}
              color="bg-pink-500"
            />
          </div>
        );
      case 'faculty':
        return (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <DashboardCard
              icon={<FileText className="h-8 w-8" />}
              title="Activity Verification"
              description="Review and approve student activities"
              onClick={() => navigate('/faculty')}
              color="bg-blue-500"
            />
            <DashboardCard
              icon={<BookOpen className="h-8 w-8" />}
              title="LOR Management"
              description="Manage letter of recommendation requests"
              onClick={() => navigate('/faculty')}
              color="bg-green-500"
            />
            <DashboardCard
              icon={<Trophy className="h-8 w-8" />}
              title="Event Management"
              description="Create and manage college events"
              onClick={() => navigate('/faculty')}
              color="bg-purple-500"
            />
          </div>
        );
      case 'placement_officer':
        return (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <DashboardCard
              icon={<Briefcase className="h-8 w-8" />}
              title="Drive Management"
              description="Create and manage placement drives"
              onClick={() => navigate('/placement')}
              color="bg-blue-500"
            />
            <DashboardCard
              icon={<Users className="h-8 w-8" />}
              title="Student Applications"
              description="Review and shortlist applications"
              onClick={() => navigate('/placement')}
              color="bg-green-500"
            />
            <DashboardCard
              icon={<FileText className="h-8 w-8" />}
              title="Training Resources"
              description="Manage placement training materials"
              onClick={() => navigate('/placement')}
              color="bg-purple-500"
            />
          </div>
        );
      case 'super_admin':
        return (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <DashboardCard
              icon={<BarChart3 className="h-8 w-8" />}
              title="Analytics Dashboard"
              description="View comprehensive institutional analytics"
              onClick={() => navigate('/admin')}
              color="bg-blue-500"
            />
            <DashboardCard
              icon={<FileText className="h-8 w-8" />}
              title="Report Generation"
              description="Generate reports for accreditation"
              onClick={() => navigate('/admin')}
              color="bg-green-500"
            />
            <DashboardCard
              icon={<Users className="h-8 w-8" />}
              title="User Management"
              description="Manage users and permissions"
              onClick={() => navigate('/admin')}
              color="bg-purple-500"
            />
            <DashboardCard
              icon={<Settings className="h-8 w-8" />}
              title="System Settings"
              description="Configure system-wide settings"
              onClick={() => navigate('/admin')}
              color="bg-yellow-500"
            />
          </div>
        );
      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-6">
            <div className="flex items-center">
              <GraduationCap className="h-8 w-8 text-primary-600" />
              <h1 className="ml-2 text-2xl font-bold text-gray-900">PRAGATI</h1>
            </div>
            <div className="flex items-center space-x-4">
              <span className="text-sm text-gray-700">
                Welcome, {user?.profile?.first_name} {user?.profile?.last_name}
              </span>
              <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-primary-100 text-primary-800">
                {user?.role?.replace('_', ' ').toUpperCase()}
              </span>
              <button
                onClick={handleSignOut}
                className="inline-flex items-center px-3 py-2 border border-transparent text-sm leading-4 font-medium rounded-md text-white bg-red-600 hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500"
              >
                <LogOut className="h-4 w-4 mr-1" />
                Sign Out
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
        <div className="px-4 py-6 sm:px-0">
          <div className="mb-8">
            <h2 className="text-3xl font-bold text-gray-900">
              {user?.role === 'student' && 'Student Dashboard'}
              {user?.role === 'faculty' && 'Faculty Dashboard'}
              {user?.role === 'placement_officer' && 'Placement Officer Dashboard'}
              {user?.role === 'super_admin' && 'Super Admin Dashboard'}
            </h2>
            <p className="mt-2 text-gray-600">
              {user?.role === 'student' && 'Manage your academic achievements and career development'}
              {user?.role === 'faculty' && 'Review student activities and manage academic processes'}
              {user?.role === 'placement_officer' && 'Manage placement drives and student applications'}
              {user?.role === 'super_admin' && 'Oversee institutional analytics and system management'}
            </p>
          </div>

          {getDashboardContent()}
        </div>
      </main>
    </div>
  );
};

interface DashboardCardProps {
  icon: React.ReactNode;
  title: string;
  description: string;
  onClick: () => void;
  color: string;
}

const DashboardCard: React.FC<DashboardCardProps> = ({ icon, title, description, onClick, color }) => {
  return (
    <div
      onClick={onClick}
      className="bg-white rounded-lg shadow-md p-6 cursor-pointer hover:shadow-lg transition-shadow duration-200"
    >
      <div className={`${color} rounded-lg p-3 w-fit mb-4`}>
        <div className="text-white">{icon}</div>
      </div>
      <h3 className="text-lg font-semibold text-gray-900 mb-2">{title}</h3>
      <p className="text-gray-600 text-sm">{description}</p>
    </div>
  );
};

export default Dashboard;
