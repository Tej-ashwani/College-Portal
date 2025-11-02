import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from './contexts/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';
import Navbar from './components/layout/Navbar';
import Sidebar from './components/layout/Sidebar';
import Home from './pages/Home';
import Login from './pages/auth/Login';
import Register from './pages/auth/Register';
import VerifyEmail from './pages/auth/VerifyEmail';
import StudentDashboard from './pages/student/Dashboard';
import StudentProfile from './pages/student/Profile';
import StudentApplications from './pages/student/Applications';
import StudentCompanies from './pages/student/Companies';
import AdminDashboard from './pages/admin/Dashboard';
import AdminStudents from './pages/admin/Students';
import AdminCompanies from './pages/admin/Companies';
import AdminAnalytics from './pages/admin/Analytics';
import CompanyDetails from './pages/CompanyDetails';
import NotFound from './pages/NotFound';

function App() {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      <Routes>
        <Route path="/login" element={user ? <Navigate to="/dashboard" /> : <Login />} />
        <Route path="/register" element={user ? <Navigate to="/dashboard" /> : <Register />} />
        <Route path="/verify-email" element={<VerifyEmail />} />
        
        <Route element={<ProtectedRoute />}>
          <Route path="/" element={<Home />} />
          <Route path="/dashboard" element={
            user?.role === 'student' ? <StudentDashboard /> : <AdminDashboard />
          } />
          
          {/* Student Routes */}
          <Route path="/profile" element={<StudentProfile />} />
          <Route path="/applications" element={<StudentApplications />} />
          <Route path="/companies" element={<StudentCompanies />} />
          <Route path="/companies/:id" element={<CompanyDetails />} />
          
          {/* Admin Routes */}
          {user?.role === 'admin' || user?.role === 'placement_officer' ? (
            <>
              <Route path="/admin/students" element={<AdminStudents />} />
              <Route path="/admin/companies" element={<AdminCompanies />} />
              <Route path="/admin/analytics" element={<AdminAnalytics />} />
            </>
          ) : null}
        </Route>
        
        <Route path="*" element={<NotFound />} />
      </Routes>
    </div>
  );
}

export default App;

