import { Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { ArrowRight, GraduationCap, Briefcase, BarChart3 } from 'lucide-react';

const Home = () => {
  const { user } = useAuth();

  return (
    <div className="max-w-7xl mx-auto">
      <div className="text-center py-12">
        <h1 className="text-5xl font-bold text-gray-900 dark:text-gray-100 mb-4">
          Welcome to Jaypee Placement Portal
        </h1>
        <p className="text-xl text-gray-600 dark:text-gray-400 mb-8">
          Your one-stop platform for placement opportunities and career growth
        </p>

        {user ? (
          <Link
            to="/dashboard"
            className="inline-flex items-center space-x-2 btn-primary text-lg px-8 py-3"
          >
            <span>Go to Dashboard</span>
            <ArrowRight className="w-5 h-5" />
          </Link>
        ) : (
          <div className="flex items-center justify-center space-x-4">
            <Link to="/login" className="btn-primary text-lg px-8 py-3">
              Login
            </Link>
            <Link to="/register" className="btn-secondary text-lg px-8 py-3">
              Register
            </Link>
          </div>
        )}
      </div>

      <div className="grid md:grid-cols-3 gap-6 mt-12">
        <div className="card text-center">
          <GraduationCap className="w-12 h-12 text-primary-600 mx-auto mb-4" />
          <h3 className="text-xl font-semibold mb-2">Student Portal</h3>
          <p className="text-gray-600 dark:text-gray-400">
            View placement drives, apply to companies, and track your applications
          </p>
        </div>

        <div className="card text-center">
          <Briefcase className="w-12 h-12 text-primary-600 mx-auto mb-4" />
          <h3 className="text-xl font-semibold mb-2">Company Drives</h3>
          <p className="text-gray-600 dark:text-gray-400">
            Explore internship and full-time opportunities from top companies
          </p>
        </div>

        <div className="card text-center">
          <BarChart3 className="w-12 h-12 text-primary-600 mx-auto mb-4" />
          <h3 className="text-xl font-semibold mb-2">Analytics & Reports</h3>
          <p className="text-gray-600 dark:text-gray-400">
            Track placement statistics and generate comprehensive reports
          </p>
        </div>
      </div>
    </div>
  );
};

export default Home;

