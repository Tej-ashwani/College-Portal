import { useQuery } from '@tanstack/react-query';
import axios from 'axios';
import { useAuth } from '../../contexts/AuthContext';
import { Briefcase, FileText, CheckCircle, Clock, TrendingUp, Award } from 'lucide-react';
import { Link } from 'react-router-dom';

const StudentDashboard = () => {
  const { user } = useAuth();

  const { data: stats } = useQuery({
    queryKey: ['student-stats'],
    queryFn: async () => {
      const [applicationsRes, companiesRes] = await Promise.all([
        axios.get('/applications'),
        axios.get('/companies?status=active&limit=5'),
      ]);
      return {
        applications: applicationsRes.data.applications || [],
        companies: companiesRes.data.companies || [],
      };
    },
  });

  const applicationStats = {
    total: stats?.applications.length || 0,
    pending: stats?.applications.filter((app: any) => app.status === 'pending').length || 0,
    shortlisted: stats?.applications.filter((app: any) => app.status === 'shortlisted').length || 0,
    selected: stats?.applications.filter((app: any) => app.status === 'selected').length || 0,
  };

  return (
    <div className="max-w-7xl mx-auto">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 dark:text-gray-100 mb-2">
          Welcome back, {user?.name}!
        </h1>
        <p className="text-gray-600 dark:text-gray-400">
          Here's an overview of your placement activities
        </p>
      </div>

      {/* Stats Grid */}
      <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <div className="card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600 dark:text-gray-400 mb-1">Total Applications</p>
              <p className="text-3xl font-bold text-gray-900 dark:text-gray-100">
                {applicationStats.total}
              </p>
            </div>
            <FileText className="w-12 h-12 text-primary-600 opacity-50" />
          </div>
        </div>

        <div className="card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600 dark:text-gray-400 mb-1">Pending</p>
              <p className="text-3xl font-bold text-yellow-600">{applicationStats.pending}</p>
            </div>
            <Clock className="w-12 h-12 text-yellow-600 opacity-50" />
          </div>
        </div>

        <div className="card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600 dark:text-gray-400 mb-1">Shortlisted</p>
              <p className="text-3xl font-bold text-blue-600">{applicationStats.shortlisted}</p>
            </div>
            <TrendingUp className="w-12 h-12 text-blue-600 opacity-50" />
          </div>
        </div>

        <div className="card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600 dark:text-gray-400 mb-1">Selected</p>
              <p className="text-3xl font-bold text-green-600">{applicationStats.selected}</p>
            </div>
            <CheckCircle className="w-12 h-12 text-green-600 opacity-50" />
          </div>
        </div>
      </div>

      {/* Academic Info */}
      <div className="grid md:grid-cols-2 gap-6 mb-8">
        <div className="card">
          <h2 className="text-xl font-semibold mb-4">Academic Information</h2>
          <div className="space-y-3">
            <div className="flex justify-between">
              <span className="text-gray-600 dark:text-gray-400">CGPA</span>
              <span className="font-semibold">{user?.cgpa || 'N/A'}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600 dark:text-gray-400">Attendance</span>
              <span className="font-semibold">{user?.attendance || 'N/A'}%</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600 dark:text-gray-400">Backlogs</span>
              <span className="font-semibold">{user?.backlogs || 0}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600 dark:text-gray-400">Branch</span>
              <span className="font-semibold">{user?.branch || 'N/A'}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600 dark:text-gray-400">Year</span>
              <span className="font-semibold">Year {user?.year || 'N/A'}</span>
            </div>
          </div>
        </div>

        <div className="card">
          <h2 className="text-xl font-semibold mb-4">Quick Actions</h2>
          <div className="space-y-3">
            <Link
              to="/companies"
              className="block p-4 bg-primary-50 dark:bg-primary-900/20 rounded-lg hover:bg-primary-100 dark:hover:bg-primary-900/30 transition-colors"
            >
              <div className="flex items-center space-x-3">
                <Briefcase className="w-6 h-6 text-primary-600" />
                <span className="font-medium">Browse Companies</span>
              </div>
            </Link>
            <Link
              to="/applications"
              className="block p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg hover:bg-blue-100 dark:hover:bg-blue-900/30 transition-colors"
            >
              <div className="flex items-center space-x-3">
                <FileText className="w-6 h-6 text-blue-600" />
                <span className="font-medium">View Applications</span>
              </div>
            </Link>
            <Link
              to="/profile"
              className="block p-4 bg-green-50 dark:bg-green-900/20 rounded-lg hover:bg-green-100 dark:hover:bg-green-900/30 transition-colors"
            >
              <div className="flex items-center space-x-3">
                <Award className="w-6 h-6 text-green-600" />
                <span className="font-medium">Update Profile</span>
              </div>
            </Link>
          </div>
        </div>
      </div>

      {/* Recent Companies */}
      <div className="card">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-semibold">Recent Placement Drives</h2>
          <Link to="/companies" className="text-primary-600 hover:text-primary-700 font-medium">
            View All
          </Link>
        </div>
        {stats?.companies && stats.companies.length > 0 ? (
          <div className="space-y-4">
            {stats.companies.map((company: any) => (
              <Link
                key={company._id}
                to={`/companies/${company._id}`}
                className="block p-4 border border-gray-200 dark:border-gray-700 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors"
              >
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="font-semibold text-lg">{company.name}</h3>
                    <p className="text-sm text-gray-600 dark:text-gray-400">
                      {company.driveType} • {company.industry} • Deadline: {new Date(company.applicationDeadline).toLocaleDateString()}
                    </p>
                  </div>
                  <span className={`px-3 py-1 rounded-full text-sm ${
                    company.status === 'active' 
                      ? 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400'
                      : 'bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-300'
                  }`}>
                    {company.status}
                  </span>
                </div>
              </Link>
            ))}
          </div>
        ) : (
          <p className="text-gray-600 dark:text-gray-400 text-center py-8">
            No active placement drives at the moment
          </p>
        )}
      </div>
    </div>
  );
};

export default StudentDashboard;

