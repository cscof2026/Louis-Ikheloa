import React from 'react';
import { FileText, User, Lock, Mail, Archive } from 'lucide-react';
import type { StudentType } from '../../types';

interface LoginPageProps {
  loginType: 'student' | 'supervisor' | 'others' | 'admin';
  setLoginType: (type: 'student' | 'supervisor' | 'others' | 'admin') => void;
  studentType: StudentType;
  setStudentType: (type: StudentType) => void;
  email: string;
  setEmail: (email: string) => void;
  password: string;
  setPassword: (password: string) => void;
  studentId: string;
  setStudentId: (id: string) => void;
  loginError: string;
  onLogin: (e: React.FormEvent) => void;
  onForgotPassword: () => void;
  onRegisterClick: () => void;
}

export function LoginPage({
  loginType,
  setLoginType,
  studentType,
  setStudentType,
  email,
  setEmail,
  password,
  setPassword,
  studentId,
  setStudentId,
  loginError,
  onLogin,
  onRegisterClick,
  onForgotPassword
}: LoginPageProps) {
  const tabs: { value: 'student' | 'supervisor' | 'others' | 'admin'; label: string }[] = [
    { value: 'student', label: 'Student' },
    { value: 'others', label: 'Others' },
    { value: 'supervisor', label: 'Supervisor' },
    { value: 'admin', label: 'Admin' },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-600 to-blue-500 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        {/* Logo/Header */}
        <div className="text-center mb-8">
          <div className="w-20 h-20 bg-white rounded-full flex items-center justify-center mx-auto mb-4 shadow-lg">
            <FileText className="w-10 h-10 text-blue-600" />
          </div>
          <h1 className="text-3xl text-white mb-2">Project Supervision</h1>
          <p className="text-blue-100 text-sm">UNIBEN Computer Science Department</p>
        </div>

        {/* Login Card */}
        <div className="bg-white rounded-2xl shadow-2xl p-6">
          {/* Role Toggle — 3 tabs */}
          <div className="grid grid-cols-3 gap-1.5 mb-6 bg-gray-100 rounded-lg p-1">
            {tabs.map(tab => (
              <button
                key={tab.value}
                onClick={() => setLoginType(tab.value)}
                className={`py-2 rounded-lg text-sm transition-all ${
                  loginType === tab.value
                    ? tab.value === 'others'
                      ? 'bg-purple-500 text-white shadow-sm'
                      : 'bg-blue-600 text-white shadow-sm'
                    : 'text-gray-600'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <form onSubmit={onLogin}>
            {loginType === 'student' && (
              <>
                <div className="mb-4">
                  <label className="text-sm text-gray-600 mb-2 block">Student Type</label>
                  <div className="flex gap-2 bg-gray-100 rounded-lg p-1">
                    <button
                      type="button"
                      onClick={() => setStudentType('project')}
                      className={`flex-1 py-2 rounded-lg text-sm transition-all ${
                        studentType === 'project'
                          ? 'bg-blue-600 text-white shadow-sm'
                          : 'text-gray-600'
                      }`}
                    >
                      Project Student
                    </button>
                    <button
                      type="button"
                      onClick={() => setStudentType('seminar')}
                      className={`flex-1 py-2 rounded-lg text-sm transition-all ${
                        studentType === 'seminar'
                          ? 'bg-purple-600 text-white shadow-sm'
                          : 'text-gray-600'
                      }`}
                    >
                      Seminar Student
                    </button>
                  </div>
                </div>
                <div className="mb-4">
                  <label className="text-sm text-gray-600 mb-2 block">Student ID</label>
                  <div className="relative">
                    <User className="w-5 h-5 absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                    <input
                      type="text"
                      value={studentId}
                      onChange={(e) => setStudentId(e.target.value)}
                      placeholder="PSC2200000"
                      className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:border-blue-600"
                      required
                    />
                  </div>
                </div>
                <div className="mb-6">
                  <label className="text-sm text-gray-600 mb-2 block">Password</label>
                  <div className="relative">
                    <Lock className="w-5 h-5 absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                    <input
                      type="password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Enter your password"
                      className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:border-blue-600"
                      required
                    />
                  </div>
                </div>
              </>
            )}

            {loginType === 'others' && (
              <>
                <div className="mb-4 flex items-center gap-2 bg-purple-50 border border-purple-200 rounded-xl px-3 py-2">
                  <Archive className="w-4 h-4 text-purple-500 flex-shrink-0" />
                  <p className="text-xs text-purple-700">For interns and general researchers</p>
                </div>
                <div className="mb-4">
                  <label className="text-sm text-gray-600 mb-2 block">Email Address</label>
                  <div className="relative">
                    <Mail className="w-5 h-5 absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="intern@example.com"
                      className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:border-purple-500"
                      required
                    />
                  </div>
                </div>
                <div className="mb-6">
                  <label className="text-sm text-gray-600 mb-2 block">Password</label>
                  <div className="relative">
                    <Lock className="w-5 h-5 absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                    <input
                      type="password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Enter your password"
                      className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:border-purple-500"
                      required
                    />
                  </div>
                </div>
              </>
            )}

            {loginType === 'supervisor' && (
              <>
                <div className="mb-4">
                  <label className="text-sm text-gray-600 mb-2 block">Email Address</label>
                  <div className="relative">
                    <Mail className="w-5 h-5 absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="supervisor@uniben.edu"
                      className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:border-blue-600"
                      required
                    />
                  </div>
                </div>
                <div className="mb-6">
                  <label className="text-sm text-gray-600 mb-2 block">Password</label>
                  <div className="relative">
                    <Lock className="w-5 h-5 absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                    <input
                      type="password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Enter your password"
                      className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:border-blue-600"
                      required
                    />
                  </div>
                </div>
              </>
            )}

            {loginType === 'admin' && (
              <>
                <div className="mb-4">
                  <label className="text-sm text-gray-600 mb-2 block">Admin Email</label>
                  <div className="relative">
                    <Mail className="w-5 h-5 absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="admin@uniben.edu"
                      className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:border-slate-700"
                      required
                    />
                  </div>
                </div>
                <div className="mb-6">
                  <label className="text-sm text-gray-600 mb-2 block">Password</label>
                  <div className="relative">
                    <Lock className="w-5 h-5 absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                    <input
                      type="password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Enter your password"
                      className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:border-slate-700"
                      required
                    />
                  </div>
                </div>
              </>
            )}

            {loginError && (
              <p className="text-sm text-red-500 mb-3 text-center">{loginError}</p>
            )}

            {(loginType === 'supervisor' || loginType === 'others' || loginType === 'admin') && (
              <div className="mb-6">
                <p className="text-xs text-gray-500">
                  {loginType === 'admin'
                    ? 'Admins sign in with your staff email and password.'
                    : loginType === 'supervisor'
                      ? 'Supervisors sign in with your department email and password.'
                      : 'Enter the email and password associated with your account.'}
                </p>
              </div>
            )}

            <div className="flex items-center justify-between mb-6">
              <label className="flex items-center gap-2 text-sm text-gray-600">
                <input type="checkbox" className="rounded" />
                Remember me
              </label>
              <button type="button" onClick={onForgotPassword} className="text-sm text-blue-600 hover:underline">
                Forgot password?
              </button>
            </div>

            <button
              type="submit"
              className={`w-full text-white py-3 rounded-lg transition-colors ${
                loginType === 'others'
                  ? 'bg-purple-500 hover:bg-purple-600'
                  : loginType === 'admin'
                    ? 'bg-slate-700 hover:bg-slate-800'
                    : 'bg-blue-600 hover:bg-blue-700'
              }`}
            >
              Sign In
            </button>
          </form>

          <div className="mt-6 text-center">
            <p className="text-sm text-gray-600">
              {"Don't have an account? "}
              <button onClick={onRegisterClick} className="text-blue-600 hover:underline">Register here</button>
            </p>
          </div>
        </div>

        {/* Footer */}
        <div className="text-center mt-6">
          <p className="text-blue-100 text-sm">
            © 2025 UNIBEN CS Department. All rights reserved.
          </p>
        </div>
      </div>
    </div>
  );
}