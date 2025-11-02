import { useParams, useNavigate } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import axios from 'axios';
import { useAuth } from '../contexts/AuthContext';
import { ArrowLeft, Calendar, MapPin, Globe, CheckCircle, XCircle } from 'lucide-react';
import { format } from 'date-fns';
import toast from 'react-hot-toast';

const CompanyDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const queryClient = useQueryClient();

  const { data, isLoading } = useQuery({
    queryKey: ['company', id],
    queryFn: async () => {
      const res = await axios.get(`/companies/${id}`);
      return res.data;
    },
  });

  const applyMutation = useMutation({
    mutationFn: async () => {
      const res = await axios.post('/students/applications', { companyId: id });
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['company', id] });
      queryClient.invalidateQueries({ queryKey: ['student-applications'] });
      toast.success('Application submitted successfully!');
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || 'Failed to submit application');
    },
  });

  const company = data?.company;
  const userApplication = data?.userApplication;

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  if (!company) {
    return (
      <div className="text-center py-12">
        <p className="text-xl text-gray-600 dark:text-gray-400">Company not found</p>
      </div>
    );
  }

  const canApply = user?.role === 'student' && company.status === 'active' && !userApplication;

  return (
    <div className="max-w-4xl mx-auto">
      <button
        onClick={() => navigate(-1)}
        className="flex items-center space-x-2 text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-100 mb-6"
      >
        <ArrowLeft className="w-5 h-5" />
        <span>Back</span>
      </button>

      <div className="card mb-6">
        <div className="flex items-start space-x-6 mb-6">
          {company.logo ? (
            <img
              src={company.logo}
              alt={company.name}
              className="w-24 h-24 rounded-lg object-cover"
            />
          ) : (
            <div className="w-24 h-24 bg-primary-600 rounded-lg flex items-center justify-center">
              <span className="text-white font-bold text-3xl">
                {company.name.charAt(0)}
              </span>
            </div>
          )}
          <div className="flex-1">
            <h1 className="text-3xl font-bold mb-2">{company.name}</h1>
            <div className="flex flex-wrap items-center gap-4 text-sm text-gray-600 dark:text-gray-400">
              {company.industry && (
                <span className="flex items-center space-x-1">
                  <span>{company.industry}</span>
                </span>
              )}
              {company.location && (
                <span className="flex items-center space-x-1">
                  <MapPin className="w-4 h-4" />
                  <span>{company.location}</span>
                </span>
              )}
              {company.website && (
                <a
                  href={company.website}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center space-x-1 text-primary-600 hover:text-primary-700"
                >
                  <Globe className="w-4 h-4" />
                  <span>Website</span>
                </a>
              )}
            </div>
          </div>
          <div className="flex flex-col items-end space-y-2">
            <span className={`px-3 py-1 rounded-full text-sm font-medium ${
              company.driveType === 'internship'
                ? 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400'
                : company.driveType === 'fulltime'
                ? 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400'
                : 'bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-400'
            }`}>
              {company.driveType}
            </span>
            <span className={`px-3 py-1 rounded-full text-sm font-medium ${
              company.status === 'active'
                ? 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400'
                : 'bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-300'
            }`}>
              {company.status}
            </span>
          </div>
        </div>

        {userApplication && (
          <div className={`p-4 rounded-lg mb-6 ${
            userApplication.status === 'selected'
              ? 'bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800'
              : userApplication.status === 'shortlisted'
              ? 'bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800'
              : userApplication.status === 'rejected'
              ? 'bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800'
              : 'bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800'
          }`}>
            <div className="flex items-center space-x-2">
              {userApplication.status === 'selected' ? (
                <CheckCircle className="w-5 h-5 text-green-600" />
              ) : userApplication.status === 'rejected' ? (
                <XCircle className="w-5 h-5 text-red-600" />
              ) : null}
              <div>
                <p className="font-medium">
                  Your application status: <span className="capitalize">{userApplication.status}</span>
                </p>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  Applied on {format(new Date(userApplication.appliedAt), 'PPp')}
                </p>
              </div>
            </div>
          </div>
        )}

        {canApply && (
          <button
            onClick={() => applyMutation.mutate()}
            disabled={applyMutation.isPending}
            className="w-full btn-primary py-3 text-lg mb-6 disabled:opacity-50"
          >
            {applyMutation.isPending ? 'Applying...' : 'Apply Now'}
          </button>
        )}

        <div className="grid md:grid-cols-2 gap-4 mb-6">
          <div className="p-4 bg-gray-50 dark:bg-gray-800 rounded-lg">
            <div className="flex items-center space-x-2 mb-2">
              <Calendar className="w-5 h-5 text-primary-600" />
              <span className="font-medium">Application Deadline</span>
            </div>
            <p className="text-gray-700 dark:text-gray-300">
              {format(new Date(company.applicationDeadline), 'PPPP')}
            </p>
          </div>
          <div className="p-4 bg-gray-50 dark:bg-gray-800 rounded-lg">
            <div className="flex items-center space-x-2 mb-2">
              <Calendar className="w-5 h-5 text-primary-600" />
              <span className="font-medium">Drive Date</span>
            </div>
            <p className="text-gray-700 dark:text-gray-300">
              {format(new Date(company.driveDate), 'PPPP')}
            </p>
          </div>
        </div>

        {company.ctcRange && (
          <div className="mb-6 p-4 bg-primary-50 dark:bg-primary-900/20 rounded-lg">
            <h3 className="font-semibold mb-1">Compensation</h3>
            <p className="text-lg">
              {company.ctcRange.min} - {company.ctcRange.max} {company.ctcRange.currency}
            </p>
          </div>
        )}

        {company.eligibilityCriteria && (
          <div className="mb-6">
            <h3 className="text-xl font-semibold mb-4">Eligibility Criteria</h3>
            <div className="grid md:grid-cols-2 gap-4">
              {company.eligibilityCriteria.minCGPA && (
                <div className="p-3 bg-gray-50 dark:bg-gray-800 rounded-lg">
                  <p className="text-sm text-gray-600 dark:text-gray-400">Minimum CGPA</p>
                  <p className="font-semibold">{company.eligibilityCriteria.minCGPA}</p>
                </div>
              )}
              {company.eligibilityCriteria.maxBacklogs !== undefined && (
                <div className="p-3 bg-gray-50 dark:bg-gray-800 rounded-lg">
                  <p className="text-sm text-gray-600 dark:text-gray-400">Max Backlogs</p>
                  <p className="font-semibold">{company.eligibilityCriteria.maxBacklogs}</p>
                </div>
              )}
              {company.eligibilityCriteria.minAttendance && (
                <div className="p-3 bg-gray-50 dark:bg-gray-800 rounded-lg">
                  <p className="text-sm text-gray-600 dark:text-gray-400">Minimum Attendance</p>
                  <p className="font-semibold">{company.eligibilityCriteria.minAttendance}%</p>
                </div>
              )}
              {company.eligibilityCriteria.allowedBranches && company.eligibilityCriteria.allowedBranches.length > 0 && (
                <div className="p-3 bg-gray-50 dark:bg-gray-800 rounded-lg">
                  <p className="text-sm text-gray-600 dark:text-gray-400">Allowed Branches</p>
                  <p className="font-semibold">
                    {company.eligibilityCriteria.allowedBranches.join(', ')}
                  </p>
                </div>
              )}
            </div>
          </div>
        )}

        <div>
          <h3 className="text-xl font-semibold mb-4">Job Description</h3>
          <div className="prose dark:prose-invert max-w-none">
            <p className="whitespace-pre-wrap text-gray-700 dark:text-gray-300">
              {company.jobDescription}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CompanyDetails;

