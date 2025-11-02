import { useQuery } from '@tanstack/react-query';
import axios from 'axios';
import { FileText, Clock, CheckCircle, XCircle, TrendingUp } from 'lucide-react';
import { Link } from 'react-router-dom';
import { format } from 'date-fns';

const StudentApplications = () => {
  const { data, isLoading } = useQuery({
    queryKey: ['student-applications'],
    queryFn: async () => {
      const res = await axios.get('/students/applications');
      return res.data;
    },
  });

  const applications = data?.applications || [];

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'pending':
        return <Clock className="w-5 h-5 text-yellow-600" />;
      case 'shortlisted':
        return <TrendingUp className="w-5 h-5 text-blue-600" />;
      case 'selected':
        return <CheckCircle className="w-5 h-5 text-green-600" />;
      case 'rejected':
        return <XCircle className="w-5 h-5 text-red-600" />;
      default:
        return <FileText className="w-5 h-5 text-gray-600" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pending':
        return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400';
      case 'shortlisted':
        return 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400';
      case 'selected':
        return 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400';
      case 'rejected':
        return 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400';
      default:
        return 'bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-300';
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 dark:text-gray-100 mb-2">
          My Applications
        </h1>
        <p className="text-gray-600 dark:text-gray-400">
          Track all your placement applications
        </p>
      </div>

      {applications.length === 0 ? (
        <div className="card text-center py-12">
          <FileText className="w-16 h-16 text-gray-400 mx-auto mb-4" />
          <h3 className="text-xl font-semibold mb-2">No Applications Yet</h3>
          <p className="text-gray-600 dark:text-gray-400 mb-6">
            Start applying to companies to see your applications here
          </p>
          <Link to="/companies" className="btn-primary">
            Browse Companies
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {applications.map((application: any) => (
            <Link
              key={application._id}
              to={`/companies/${application.company._id}`}
              className="block card hover:shadow-xl transition-shadow"
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-4 flex-1">
                  {application.company.logo ? (
                    <img
                      src={application.company.logo}
                      alt={application.company.name}
                      className="w-16 h-16 rounded-lg object-cover"
                    />
                  ) : (
                    <div className="w-16 h-16 bg-primary-600 rounded-lg flex items-center justify-center">
                      <span className="text-white font-bold text-xl">
                        {application.company.name.charAt(0)}
                      </span>
                    </div>
                  )}
                  <div className="flex-1">
                    <h3 className="text-xl font-semibold mb-1">
                      {application.company.name}
                    </h3>
                    <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">
                      {application.company.industry} • {application.company.driveType}
                    </p>
                    <p className="text-xs text-gray-500">
                      Applied on {format(new Date(application.appliedAt), 'PPp')}
                    </p>
                  </div>
                </div>
                <div className="flex items-center space-x-4">
                  <div className="flex items-center space-x-2">
                    {getStatusIcon(application.status)}
                    <span className={`px-3 py-1 rounded-full text-sm font-medium ${getStatusColor(application.status)}`}>
                      {application.status.charAt(0).toUpperCase() + application.status.slice(1)}
                    </span>
                  </div>
                </div>
              </div>
              {application.eligibilityCheck && (
                <div className="mt-4 pt-4 border-t border-gray-200 dark:border-gray-700">
                  <p className="text-sm">
                    <span className="font-medium">Eligibility:</span>{' '}
                    {application.eligibilityCheck.passed ? (
                      <span className="text-green-600 dark:text-green-400">
                        ✓ You meet all eligibility criteria
                      </span>
                    ) : (
                      <span className="text-red-600 dark:text-red-400">
                        ✗ {application.eligibilityCheck.reasons.join(', ')}
                      </span>
                    )}
                  </p>
                </div>
              )}
            </Link>
          ))}
        </div>
      )}
    </div>
  );
};

export default StudentApplications;

