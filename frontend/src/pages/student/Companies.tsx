import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import axios from 'axios';
import { Search, Filter, Building2 } from 'lucide-react';
import { Link } from 'react-router-dom';
import { format } from 'date-fns';

const StudentCompanies = () => {
  const [search, setSearch] = useState('');
  const [driveType, setDriveType] = useState('all');
  const [industry, setIndustry] = useState('all');

  const { data, isLoading } = useQuery({
    queryKey: ['companies', driveType, industry, search],
    queryFn: async () => {
      const params = new URLSearchParams({
        status: 'active',
        limit: '20',
      });
      if (driveType !== 'all') params.append('driveType', driveType);
      if (industry !== 'all') params.append('industry', industry);
      if (search) params.append('search', search);

      const res = await axios.get(`/companies?${params.toString()}`);
      return res.data;
    },
  });

  const companies = data?.companies || [];

  const industries = [
    'IT/Software', 'Finance', 'Consulting', 'Manufacturing',
    'Healthcare', 'E-commerce', 'Telecommunications', 'Automotive',
    'Energy', 'Education', 'Other'
  ];

  return (
    <div className="max-w-7xl mx-auto">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 dark:text-gray-100 mb-2">
          Placement Drives
        </h1>
        <p className="text-gray-600 dark:text-gray-400">
          Browse and apply to placement opportunities
        </p>
      </div>

      {/* Filters */}
      <div className="card mb-6">
        <div className="grid md:grid-cols-4 gap-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
            <input
              type="text"
              placeholder="Search companies..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="input-field pl-10"
            />
          </div>
          <select
            value={driveType}
            onChange={(e) => setDriveType(e.target.value)}
            className="input-field"
          >
            <option value="all">All Types</option>
            <option value="internship">Internship</option>
            <option value="fulltime">Full-Time</option>
            <option value="both">Both</option>
          </select>
          <select
            value={industry}
            onChange={(e) => setIndustry(e.target.value)}
            className="input-field"
          >
            <option value="all">All Industries</option>
            {industries.map(ind => (
              <option key={ind} value={ind}>{ind}</option>
            ))}
          </select>
          <button className="btn-secondary flex items-center justify-center space-x-2">
            <Filter className="w-5 h-5" />
            <span>More Filters</span>
          </button>
        </div>
      </div>

      {/* Companies List */}
      {isLoading ? (
        <div className="flex items-center justify-center h-64">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary-600"></div>
        </div>
      ) : companies.length === 0 ? (
        <div className="card text-center py-12">
          <Building2 className="w-16 h-16 text-gray-400 mx-auto mb-4" />
          <h3 className="text-xl font-semibold mb-2">No Companies Found</h3>
          <p className="text-gray-600 dark:text-gray-400">
            Try adjusting your filters or check back later
          </p>
        </div>
      ) : (
        <div className="grid md:grid-cols-2 gap-6">
          {companies.map((company: any) => (
            <Link
              key={company._id}
              to={`/companies/${company._id}`}
              className="block card hover:shadow-xl transition-shadow"
            >
              <div className="flex items-start space-x-4 mb-4">
                {company.logo ? (
                  <img
                    src={company.logo}
                    alt={company.name}
                    className="w-16 h-16 rounded-lg object-cover"
                  />
                ) : (
                  <div className="w-16 h-16 bg-primary-600 rounded-lg flex items-center justify-center">
                    <span className="text-white font-bold text-xl">
                      {company.name.charAt(0)}
                    </span>
                  </div>
                )}
                <div className="flex-1">
                  <h3 className="text-xl font-semibold mb-1">{company.name}</h3>
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    {company.industry} • {company.location || 'Location TBD'}
                  </p>
                </div>
              </div>

              <p className="text-sm text-gray-700 dark:text-gray-300 mb-4 line-clamp-3">
                {company.description || company.jobDescription?.substring(0, 150) + '...'}
              </p>

              <div className="flex items-center justify-between pt-4 border-t border-gray-200 dark:border-gray-700">
                <div className="flex items-center space-x-4 text-sm">
                  <span className={`px-3 py-1 rounded-full ${
                    company.driveType === 'internship'
                      ? 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400'
                      : company.driveType === 'fulltime'
                      ? 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400'
                      : 'bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-400'
                  }`}>
                    {company.driveType}
                  </span>
                  {company.ctcRange && (
                    <span className="text-gray-600 dark:text-gray-400">
                      {company.ctcRange.min} - {company.ctcRange.max} {company.ctcRange.currency}
                    </span>
                  )}
                </div>
                <span className="text-xs text-gray-500">
                  Deadline: {format(new Date(company.applicationDeadline), 'MMM dd')}
                </span>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
};

export default StudentCompanies;

