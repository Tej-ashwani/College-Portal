import { useQuery } from '@tanstack/react-query';
import axios from 'axios';
import { Users, Building2, FileText, TrendingUp, Award } from 'lucide-react';
import { Link } from 'react-router-dom';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';

const AdminDashboard = () => {
  const { data: analytics, isLoading } = useQuery({
    queryKey: ['admin-analytics'],
    queryFn: async () => {
      const res = await axios.get('/admin/analytics');
      return res.data;
    },
  });

  const COLORS = ['#2563eb', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6'];

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  const overview = analytics?.overview || {};
  const statsByBranch = analytics?.statsByBranch || [];
  const applicationStatus = analytics?.applicationStatus || [];

  return (
    <div className="max-w-7xl mx-auto">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 dark:text-gray-100 mb-2">
          Admin Dashboard
        </h1>
        <p className="text-gray-600 dark:text-gray-400">
          Overview of placement portal statistics and activities
        </p>
      </div>

      {/* Stats Grid */}
      <div className="grid md:grid-cols-2 lg:grid-cols-5 gap-6 mb-8">
        <div className="card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600 dark:text-gray-400 mb-1">Total Students</p>
              <p className="text-3xl font-bold text-gray-900 dark:text-gray-100">
                {overview.totalStudents || 0}
              </p>
            </div>
            <Users className="w-12 h-12 text-primary-600 opacity-50" />
          </div>
        </div>

        <div className="card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600 dark:text-gray-400 mb-1">Total Companies</p>
              <p className="text-3xl font-bold text-gray-900 dark:text-gray-100">
                {overview.totalCompanies || 0}
              </p>
            </div>
            <Building2 className="w-12 h-12 text-blue-600 opacity-50" />
          </div>
        </div>

        <div className="card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600 dark:text-gray-400 mb-1">Applications</p>
              <p className="text-3xl font-bold text-gray-900 dark:text-gray-100">
                {overview.totalApplications || 0}
              </p>
            </div>
            <FileText className="w-12 h-12 text-green-600 opacity-50" />
          </div>
        </div>

        <div className="card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600 dark:text-gray-400 mb-1">Shortlisted</p>
              <p className="text-3xl font-bold text-blue-600">
                {overview.totalShortlisted || 0}
              </p>
            </div>
            <TrendingUp className="w-12 h-12 text-blue-600 opacity-50" />
          </div>
        </div>

        <div className="card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600 dark:text-gray-400 mb-1">Selected</p>
              <p className="text-3xl font-bold text-green-600">
                {overview.totalSelected || 0}
              </p>
            </div>
            <Award className="w-12 h-12 text-green-600 opacity-50" />
          </div>
        </div>
      </div>

      {/* Charts */}
      <div className="grid md:grid-cols-2 gap-6 mb-8">
        <div className="card">
          <h2 className="text-xl font-semibold mb-4">Students by Branch</h2>
          {statsByBranch.length > 0 ? (
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={statsByBranch}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="_id" />
                <YAxis />
                <Tooltip />
                <Bar dataKey="count" fill="#2563eb" />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <p className="text-gray-500 text-center py-12">No data available</p>
          )}
        </div>

        <div className="card">
          <h2 className="text-xl font-semibold mb-4">Application Status</h2>
          {applicationStatus.length > 0 ? (
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={applicationStatus}
                  dataKey="count"
                  nameKey="_id"
                  cx="50%"
                  cy="50%"
                  outerRadius={100}
                  label
                >
                  {applicationStatus.map((entry: any, index: number) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          ) : (
            <p className="text-gray-500 text-center py-12">No data available</p>
          )}
        </div>
      </div>

      {/* Quick Actions */}
      <div className="card">
        <h2 className="text-xl font-semibold mb-4">Quick Actions</h2>
        <div className="grid md:grid-cols-3 gap-4">
          <Link
            to="/admin/students"
            className="p-4 bg-primary-50 dark:bg-primary-900/20 rounded-lg hover:bg-primary-100 dark:hover:bg-primary-900/30 transition-colors"
          >
            <Users className="w-6 h-6 text-primary-600 mb-2" />
            <p className="font-medium">Manage Students</p>
            <p className="text-sm text-gray-600 dark:text-gray-400">View and manage student data</p>
          </Link>
          <Link
            to="/admin/companies"
            className="p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg hover:bg-blue-100 dark:hover:bg-blue-900/30 transition-colors"
          >
            <Building2 className="w-6 h-6 text-blue-600 mb-2" />
            <p className="font-medium">Manage Companies</p>
            <p className="text-sm text-gray-600 dark:text-gray-400">Create and manage placement drives</p>
          </Link>
          <Link
            to="/admin/analytics"
            className="p-4 bg-green-50 dark:bg-green-900/20 rounded-lg hover:bg-green-100 dark:hover:bg-green-900/30 transition-colors"
          >
            <TrendingUp className="w-6 h-6 text-green-600 mb-2" />
            <p className="font-medium">View Analytics</p>
            <p className="text-sm text-gray-600 dark:text-gray-400">Detailed reports and insights</p>
          </Link>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;

