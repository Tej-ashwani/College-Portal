import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import axios from 'axios';
import { useAuth } from '../../contexts/AuthContext';
import { useForm } from 'react-hook-form';
import { Upload, X, FileText, CheckCircle } from 'lucide-react';
import { useDropzone } from 'react-dropzone';
import toast from 'react-hot-toast';

const StudentProfile = () => {
  const { user, updateUser } = useAuth();
  const queryClient = useQueryClient();
  const [uploading, setUploading] = useState(false);

  const { data: profile } = useQuery({
    queryKey: ['student-profile'],
    queryFn: async () => {
      const res = await axios.get('/students/profile');
      return res.data.user;
    },
  });

  const updateMutation = useMutation({
    mutationFn: async (data: any) => {
      const res = await axios.put('/students/profile', data);
      return res.data;
    },
    onSuccess: (data) => {
      updateUser(data.user);
      queryClient.invalidateQueries({ queryKey: ['student-profile'] });
      toast.success('Profile updated successfully');
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || 'Failed to update profile');
    },
  });

  const uploadMutation = useMutation({
    mutationFn: async (file: File) => {
      const formData = new FormData();
      formData.append('resume', file);
      const res = await axios.post('/students/resume', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['student-profile'] });
      toast.success('Resume uploaded successfully');
      setUploading(false);
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || 'Failed to upload resume');
      setUploading(false);
    },
  });

  const deleteResumeMutation = useMutation({
    mutationFn: async () => {
      await axios.delete('/students/resume');
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['student-profile'] });
      toast.success('Resume deleted successfully');
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || 'Failed to delete resume');
    },
  });

  const { register, handleSubmit, formState: { errors } } = useForm({
    defaultValues: {
      name: profile?.name || user?.name || '',
      phone: profile?.phone || '',
      branch: profile?.branch || user?.branch || '',
      year: profile?.year || user?.year || 1,
    },
  });

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    accept: {
      'application/pdf': ['.pdf'],
      'application/msword': ['.doc'],
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document': ['.docx'],
    },
    maxFiles: 1,
    onDrop: (acceptedFiles) => {
      if (acceptedFiles.length > 0) {
        setUploading(true);
        uploadMutation.mutate(acceptedFiles[0]);
      }
    },
  });

  const onSubmit = (data: any) => {
    updateMutation.mutate(data);
  };

  const branches = [
    'CSE', 'IT', 'ECE', 'ME', 'CE', 'EN', 'EE', 'CHE', 'BT', 'MTECH', 'MBA', 'MCA', 'PHARMACY', 'OTHER'
  ];

  return (
    <div className="max-w-4xl mx-auto">
      <h1 className="text-3xl font-bold text-gray-900 dark:text-gray-100 mb-8">My Profile</h1>

      <div className="grid md:grid-cols-2 gap-6">
        {/* Profile Information */}
        <div className="card">
          <h2 className="text-xl font-semibold mb-4">Personal Information</h2>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div>
              <label className="block text-sm font-medium mb-2">Full Name</label>
              <input
                {...register('name', { required: 'Name is required' })}
                type="text"
                className="input-field"
              />
              {errors.name && (
                <p className="mt-1 text-sm text-red-600 dark:text-red-400">{errors.name.message}</p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">Email</label>
              <input
                type="email"
                value={user?.email || ''}
                disabled
                className="input-field bg-gray-100 dark:bg-gray-700 cursor-not-allowed"
              />
              <p className="mt-1 text-xs text-gray-500">Email cannot be changed</p>
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">Phone</label>
              <input
                {...register('phone', {
                  pattern: {
                    value: /^[6-9]\d{9}$/,
                    message: 'Invalid phone number',
                  },
                })}
                type="tel"
                className="input-field"
              />
              {errors.phone && (
                <p className="mt-1 text-sm text-red-600 dark:text-red-400">{errors.phone.message}</p>
              )}
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium mb-2">Branch</label>
                <select {...register('branch')} className="input-field">
                  <option value="">Select branch</option>
                  {branches.map(branch => (
                    <option key={branch} value={branch}>{branch}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">Year</label>
                <select {...register('year', { valueAsNumber: true })} className="input-field">
                  {[1, 2, 3, 4, 5].map(year => (
                    <option key={year} value={year}>Year {year}</option>
                  ))}
                </select>
              </div>
            </div>

            <button type="submit" className="w-full btn-primary" disabled={updateMutation.isPending}>
              {updateMutation.isPending ? 'Updating...' : 'Update Profile'}
            </button>
          </form>
        </div>

        {/* Academic Information & Resume */}
        <div className="space-y-6">
          {/* Academic Info */}
          <div className="card">
            <h2 className="text-xl font-semibold mb-4">Academic Information</h2>
            <div className="space-y-3">
              <div className="flex justify-between">
                <span className="text-gray-600 dark:text-gray-400">Roll Number</span>
                <span className="font-semibold">{profile?.rollNo || user?.rollNo || 'N/A'}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600 dark:text-gray-400">CGPA</span>
                <span className="font-semibold">{profile?.cgpa || user?.cgpa || 'N/A'}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600 dark:text-gray-400">Attendance</span>
                <span className="font-semibold">{profile?.attendance || user?.attendance || 'N/A'}%</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600 dark:text-gray-400">Backlogs</span>
                <span className="font-semibold">{profile?.backlogs || user?.backlogs || 0}</span>
              </div>
            </div>
            <p className="mt-4 text-sm text-gray-500 italic">
              Academic data is synced from Webkiosk API
            </p>
          </div>

          {/* Resume Upload */}
          <div className="card">
            <h2 className="text-xl font-semibold mb-4">Resume</h2>
            {profile?.resume ? (
              <div className="space-y-4">
                <div className="flex items-center space-x-3 p-4 bg-green-50 dark:bg-green-900/20 rounded-lg">
                  <CheckCircle className="w-6 h-6 text-green-600" />
                  <div className="flex-1">
                    <p className="font-medium">Resume uploaded</p>
                    <p className="text-sm text-gray-600 dark:text-gray-400">
                      {new Date(profile.resume.uploadedAt).toLocaleDateString()}
                    </p>
                  </div>
                  <a
                    href={`${import.meta.env.VITE_API_URL || 'http://localhost:5000'}${profile.resume.url}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="p-2 hover:bg-green-100 dark:hover:bg-green-900/30 rounded"
                  >
                    <FileText className="w-5 h-5 text-green-600" />
                  </a>
                  <button
                    onClick={() => deleteResumeMutation.mutate()}
                    disabled={deleteResumeMutation.isPending}
                    className="p-2 hover:bg-red-100 dark:hover:bg-red-900/20 rounded"
                  >
                    <X className="w-5 h-5 text-red-600" />
                  </button>
                </div>
                {profile.resumeData && (
                  <div className="mt-4 p-4 bg-gray-50 dark:bg-gray-800 rounded-lg">
                    <p className="text-sm font-medium mb-2">Extracted Skills:</p>
                    <div className="flex flex-wrap gap-2">
                      {profile.resumeData.skills?.map((skill: string, idx: number) => (
                        <span
                          key={idx}
                          className="px-2 py-1 bg-primary-100 dark:bg-primary-900/30 text-primary-700 dark:text-primary-300 rounded text-sm"
                        >
                          {skill}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <div
                {...getRootProps()}
                className={`border-2 border-dashed rounded-lg p-8 text-center cursor-pointer transition-colors ${
                  isDragActive
                    ? 'border-primary-500 bg-primary-50 dark:bg-primary-900/20'
                    : 'border-gray-300 dark:border-gray-600 hover:border-primary-500'
                }`}
              >
                <input {...getInputProps()} />
                <Upload className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                {uploading ? (
                  <p className="text-gray-600 dark:text-gray-400">Uploading...</p>
                ) : (
                  <>
                    <p className="text-gray-600 dark:text-gray-400 mb-2">
                      {isDragActive ? 'Drop your resume here' : 'Drag & drop your resume here'}
                    </p>
                    <p className="text-sm text-gray-500">or click to browse</p>
                    <p className="text-xs text-gray-500 mt-2">PDF, DOC, DOCX (Max 5MB)</p>
                  </>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default StudentProfile;

