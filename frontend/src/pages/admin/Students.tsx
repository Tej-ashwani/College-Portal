import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import axios from 'axios';
import { Search, Filter, Download, Eye } from 'lucide-react';
import { Link } from 'react-router-dom';

const AdminStudents = () => {
  const [search, setSearch] = useState('');
  const [branch, setBranch] = useState('all');
  const [year, setYear] = useState('all');

  const { data, isLoading } = useQuery({
    queryKey: ['admin-students', search, branch, year],
    queryFn: async () => {
      const params = new URLSearchParams({
        limit: '50',
      });
      if (search) params.append('search', search);
      if (branch !== 'all') params.append('branch', branch);
      if (year !== 'all') params.append('year', year);

      const res = await axios.get(`/admin/students?${params.toString()}`);
      return res.data;
    },
  });

  const handleExport = async () => {
    try {
      const res = await axios.get('/admin/reports/export?format=csv', {
        responseType: 'blob',
      });
      const url = window.URL.createObjectURL(new Blob([res.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', 'students-report.csv');
      document.body.appendChild(link);
      link.click();
      link.remove();
    } catch (error) {
      console.error('Export failed:', error);
    }
  };

  const students = data?.students || [];

  const branches = [
    'CSE', 'IT', 'ECE', 'ME', 'CE', 'EN', 'EE', 'CHE', 'BT', 'MTECH', 'MBA', 'MCA', 'PHARMACY', 'OTHER'
  ];

  return (
    <div className="max-w-7xl mx-auto">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-gray-100 mb-2">
            Student Management
          </h1>
          <p className="text-gray-600 dark:text-gray-400">
            View and manage all registered students
          </p>
        </div>
        <button onClick={handleExport} className="btn-secondary flex items-center space-x-2">
          <Download className="w-5 h-5" />
          <span>Export CSV</span>
        </button>
      </div>

      {/* Filters */}
      <div className="card mb-6">
        <div className="grid md:grid-cols-4 gap-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
            <input
              type="text"
              placeholder="Search students..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="input-field pl-10"
            />
          </div>
          <select
            value={branch}
            onChange={(e) => setBranch(e.target.value)}
            className="input-field"
          >
            <option value="all">All Branches</option>
            {branches.map(b => (
              <option key={b} value={b}>{b}</option>
            ))}
          </select>
          <select
            value={year}
            onChange={(e) => setYear(e.target.value)}
            className="input-field"
          >
            <option value="all">All Years</option>
            {[1, 2, 3, 4, 5].map(y => (
              <option key={y} value={y}>Year {y}</option>
            ))}
          </select>
          <button className="btn-secondary flex items-center justify-center space-x-2">
            <Filter className="w-5 h-5" />
            <span>More Filters</span>
          </button>
        </div>
      </div>

      {/* Students Table */}
      {isLoading ? (
        <div className="flex items-center justify-center h-64">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary-600"></div>
        </div>
      ) : (
        <div className="card overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-gray-200 dark:border-gray-700">
                <th className="text-left p-4 font-semibold">Name</th>
                <th className="text-left p-4 font-semibold">Email</th>
                <th className="text-left p-4 font-semibold">Roll No</th>
                <th className="text-left p-4 font-semibold">Branch</th>
                <th className="text-left p-4 font-semibold">Year</th>
                <th className="text-left p-4 font-semibold">CGPA</th>
                <th className="text-left p-4 font-semibold">Attendance</th>
                <th className="text-left p-4 font-semibold">Backlogs</th>
                <th className="text-left p-4 font-semibold">Actions</th>
              </tr>
            </thead>
            <tbody>
              {students.length === 0 ? (
                <tr>
                  <td colSpan={9} className="text-center p-8 text-gray-500">
                    No students found
                  </td>
                </tr>
              ) : (
                students.map((student: any) => (
                  <tr
                    key={student._id}
                    className="border-b border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors"
                  >
                    <td className="p-4">{student.name}</td>
                    <td className="p-4">{student.email}</td>
                    <td className="p-4">{student.rollNo || 'N/A'}</td>
                    <td className="p-4">{student.branch || 'N/A'}</td>
                    <td className="p-4">Year {student.year || 'N/A'}</td>
                    <td className="p-4">{student.cgpa || 'N/A'}</td>
                    <td className="p-4">{student.attendance || 'N/A'}%</td>
                    <td className="p-4">{student.backlogs || 0}</td>
                    <td className="p-4">
                      <Link
                        to={`/admin/students/${student._id}`}
                        className="p-2 hover:bg-gray-200 dark:hover:bg-gray-700 rounded transition-colors"
                      >
                        <Eye className="w-5 h-5 text-primary-600" />
                      </Link>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default AdminStudents;

