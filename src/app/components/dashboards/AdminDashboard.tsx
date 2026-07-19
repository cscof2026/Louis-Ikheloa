import React from 'react';
import { Bell, Users, User, Check, X, Archive, ChevronRight, Calendar, MessageSquare, Settings } from 'lucide-react';
import type { Document, ActiveStudent, SupervisorProfile, Page } from '../../types';
import { getLevelBadge } from '../../utils';

interface AdminDashboardProps {
  activeStudents: ActiveStudent[];
  supervisors: SupervisorProfile[];
  documents: Document[];
  notifications: Array<{ id: string; read: boolean }>;
  setShowNotifications: (show: boolean) => void;
  setCurrentPage: (page: any) => void;
  setShowBroadcast: (show: boolean) => void;
  setSelectedStudentForAssign: (student: ActiveStudent | null) => void;
  setShowAssignModal: (show: boolean) => void;
  setSettingsSubPage: (page: any) => void;
}

export const AdminDashboard: React.FC<AdminDashboardProps> = ({
  activeStudents,
  supervisors,
  documents,
  notifications,
  setShowNotifications,
  setCurrentPage,
  setShowBroadcast,
  setSelectedStudentForAssign,
  setShowAssignModal,
  setSettingsSubPage
}) => {
  const pendingReviews = documents.filter(document => document.status === 'Pending');
  const unassignedStudents = activeStudents.filter(student => !student.supervisor);

  return (
    <div className="pb-20">
      {/* Header */}
      <div className="bg-gradient-to-br from-blue-600 to-blue-500 text-white p-6 rounded-b-3xl">
        <div className="flex justify-between items-start mb-6">
          <div>
            <h1 className="text-2xl mb-1">Admin Dashboard</h1>
            <p className="text-blue-100 text-sm">System Overview & Management</p>
          </div>
          <button className="relative" onClick={() => setShowNotifications(true)}>
            <Bell className="w-6 h-6" />
            {notifications.filter(n => !n.read).length > 0 && (
              <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">
                {notifications.filter(n => !n.read).length}
              </span>
            )}
          </button>
        </div>
      </div>

      {/* Main Stats */}
      <div className="grid grid-cols-2 gap-4 p-4">
        <div className="bg-white rounded-2xl p-4 shadow-sm">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
              <Users className="w-5 h-5 text-blue-600" />
            </div>
            <div className="text-2xl">{activeStudents.length}</div>
          </div>
          <div className="text-sm text-gray-600">Total Students</div>
          <div className="flex gap-2 mt-2">
            <span className="text-xs bg-blue-50 text-blue-700 px-2 py-1 rounded">
              {activeStudents.filter(s => s.type === 'project').length} Project
            </span>
            <span className="text-xs bg-purple-50 text-purple-700 px-2 py-1 rounded">
              {activeStudents.filter(s => s.type === 'seminar').length} Seminar
            </span>
          </div>
        </div>

        <div className="bg-white rounded-2xl p-4 shadow-sm">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-10 h-10 bg-green-100 rounded-full flex items-center justify-center">
              <User className="w-5 h-5 text-green-600" />
            </div>
            <div className="text-2xl">{supervisors.length}</div>
          </div>
          <div className="text-sm text-gray-600">Supervisors</div>
          <div className="text-xs text-gray-500 mt-2">
            Active in system
          </div>
        </div>

        <div className="bg-white rounded-2xl p-4 shadow-sm">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-10 h-10 bg-orange-100 rounded-full flex items-center justify-center">
              <Check className="w-5 h-5 text-orange-600" />
            </div>
            <div className="text-2xl">{activeStudents.filter(s => s.supervisor).length}</div>
          </div>
          <div className="text-sm text-gray-600">Assigned</div>
          <div className="text-xs text-gray-500 mt-2">
            Students with supervisors
          </div>
        </div>

        <div className="bg-white rounded-2xl p-4 shadow-sm">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-10 h-10 bg-red-100 rounded-full flex items-center justify-center">
              <X className="w-5 h-5 text-red-600" />
            </div>
            <div className="text-2xl">{unassignedStudents.length}</div>
          </div>
          <div className="text-sm text-gray-600">Unassigned</div>
          <div className="text-xs text-gray-500 mt-2">
            Need supervisors
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="mx-4 mb-4 bg-white rounded-2xl p-4 shadow-sm">
        <h2 className="font-semibold mb-3">Quick Actions</h2>
        <div className="grid grid-cols-2 gap-3">
          <button
            onClick={() => setCurrentPage('admin-students')}
            className="flex items-center gap-2 p-3 bg-blue-50 rounded-lg text-blue-600 hover:bg-blue-100 transition-colors"
          >
            <Users className="w-5 h-5" />
            <span className="text-sm">Manage Students</span>
          </button>
          <button
            onClick={() => setCurrentPage('admin-supervisors')}
            className="flex items-center gap-2 p-3 bg-green-50 rounded-lg text-green-600 hover:bg-green-100 transition-colors"
          >
            <User className="w-5 h-5" />
            <span className="text-sm">Manage Supervisors</span>
          </button>
          <button
            onClick={() => setCurrentPage('admin-assign')}
            className="flex items-center gap-2 p-3 bg-purple-50 rounded-lg text-purple-600 hover:bg-purple-100 transition-colors"
          >
            <ChevronRight className="w-5 h-5" />
            <span className="text-sm">Assign Students</span>
          </button>
          <button
            onClick={() => setCurrentPage('archive')}
            className="flex items-center gap-2 p-3 bg-orange-50 rounded-lg text-orange-600 hover:bg-orange-100 transition-colors"
          >
            <Archive className="w-5 h-5" />
            <span className="text-sm">View Archive</span>
          </button>
          <button
            onClick={() => setShowBroadcast(true)}
            className="flex items-center gap-2 p-3 bg-indigo-50 rounded-lg text-indigo-600 hover:bg-indigo-100 transition-colors"
          >
            <Bell className="w-5 h-5" />
            <span className="text-sm">Broadcast Message</span>
          </button>
          <button
            onClick={() => setCurrentPage('schedule')}
            className="flex items-center gap-2 p-3 bg-teal-50 rounded-lg text-teal-600 hover:bg-teal-100 transition-colors"
          >
            <Calendar className="w-5 h-5" />
            <span className="text-sm">View All Meetings</span>
          </button>
          <button
            onClick={() => setCurrentPage('messages')}
            className="flex items-center gap-2 p-3 bg-pink-50 rounded-lg text-pink-600 hover:bg-pink-100 transition-colors"
          >
            <MessageSquare className="w-5 h-5" />
            <span className="text-sm">All Messages</span>
          </button>
          <button
            onClick={() => { setCurrentPage('settings'); setSettingsSubPage(''); }}
            className="flex items-center gap-2 p-3 bg-gray-100 rounded-lg text-gray-700 hover:bg-gray-200 transition-colors"
          >
            <Settings className="w-5 h-5" />
            <span className="text-sm">System Settings</span>
          </button>
          <button
            onClick={() => setCurrentPage('admin-users')}
            className="flex items-center gap-2 p-3 bg-red-50 rounded-lg text-red-600 hover:bg-red-100 transition-colors col-span-2"
          >
            <Users className="w-5 h-5" />
            <span className="text-sm">User Management</span>
          </button>
        </div>
      </div>

      {/* Recent Unassigned Students */}
      <div className="mx-4 mb-4 bg-white rounded-2xl p-4 shadow-sm">
        <div className="flex justify-between items-center mb-3">
          <h2 className="font-semibold">Unassigned Students</h2>
          <span className="bg-red-500 text-white text-xs px-2 py-1 rounded-full">
            {activeStudents.filter(s => !s.supervisor).length}
          </span>
        </div>
        <div className="space-y-3">
          {unassignedStudents.slice(0, 3).map((student) => (
            <div key={student.id} className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
              <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center text-blue-600 text-sm">
                {student.name.split(' ').map(n => n[0]).join('')}
              </div>
              <div className="flex-1">
                <div className="text-sm">{student.name}</div>
                <div className="text-xs text-gray-500 mb-1">{student.studentId}</div>
                {getLevelBadge(student.level)}
              </div>
              <span className={`text-xs px-2 py-1 rounded ${
                student.type === 'project'
                  ? 'bg-blue-100 text-blue-700'
                  : student.type === 'others' ? 'bg-purple-100 text-purple-700' : 'bg-purple-100 text-purple-700'
              }`}>
                {student.type === 'project' ? 'Project' : student.type === 'others' ? 'Others' : 'Seminar'}
              </span>
              <button
                onClick={() => {
                  setSelectedStudentForAssign(student);
                  setShowAssignModal(true);
                }}
                className="text-blue-600 text-xs"
              >
                Assign
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* Supervisor Capacity Overview */}
      <div className="mx-4 mb-4 bg-white rounded-2xl p-4 shadow-sm">
        <h2 className="font-semibold mb-3">Supervisor Capacity</h2>
        <div className="space-y-3">
          {supervisors.map((sup) => {
            const total = sup.projectStudents + sup.seminarStudents;
            const percentage = (total / sup.maxCapacity) * 100;
            return (
              <div key={sup.id} className="space-y-2">
                <div className="flex justify-between items-center">
                  <div>
                    <div className="text-sm font-medium">{sup.name}</div>
                    <div className="text-xs text-gray-500">
                      {total} / {sup.maxCapacity} students
                    </div>
                  </div>
                  <span className={`text-xs px-2 py-1 rounded ${
                    percentage >= 90 ? 'bg-red-100 text-red-700' :
                    percentage >= 70 ? 'bg-orange-100 text-orange-700' :
                    'bg-green-100 text-green-700'
                  }`}>
                    {percentage.toFixed(0)}%
                  </span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div
                    className={`h-2 rounded-full ${
                      percentage >= 90 ? 'bg-red-500' :
                      percentage >= 70 ? 'bg-orange-500' :
                      'bg-green-500'
                    }`}
                    style={{ width: `${percentage}%` }}
                  ></div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* System Statistics */}
      <div className="mx-4 mb-4 bg-white rounded-2xl p-4 shadow-sm">
        <h2 className="font-semibold mb-3">System Statistics</h2>
        <div className="grid grid-cols-2 gap-3">
          <div className="bg-blue-50 rounded-lg p-3">
            <div className="text-xs text-blue-600 mb-1">Total Submissions</div>
            <div className="text-2xl font-bold text-blue-700">{documents.length * 3}</div>
          </div>
          <div className="bg-green-50 rounded-lg p-3">
            <div className="text-xs text-green-600 mb-1">Approved</div>
            <div className="text-2xl font-bold text-green-700">{documents.filter(d => d.status === 'Approved').length * 2}</div>
          </div>
          <div className="bg-orange-50 rounded-lg p-3">
            <div className="text-xs text-orange-600 mb-1">Pending Review</div>
            <div className="text-2xl font-bold text-orange-700">{documents.filter(d => d.status === 'Pending').length * 2}</div>
          </div>
          <div className="bg-red-50 rounded-lg p-3">
            <div className="text-xs text-red-600 mb-1">Needs Revision</div>
            <div className="text-2xl font-bold text-red-700">{documents.filter(d => d.status === 'Needs Revision').length * 2}</div>
          </div>
        </div>
      </div>

      {/* Academic Level Distribution */}
      <div className="mx-4 mb-4 bg-white rounded-2xl p-4 shadow-sm">
        <h2 className="font-semibold mb-3">Academic Level Distribution</h2>
        <div className="space-y-2">
          <div className="flex justify-between items-center">
            <span className="text-sm">Undergraduate Full-Time</span>
            <span className="bg-blue-100 text-blue-700 text-xs px-2 py-1 rounded-full font-medium">
              {activeStudents.filter(s => s.level === 'undergraduate-ft').length}
            </span>
          </div>
          <div className="flex justify-between items-center">
            <span className="text-sm">Undergraduate Part-Time</span>
            <span className="bg-indigo-100 text-indigo-700 text-xs px-2 py-1 rounded-full font-medium">
              {activeStudents.filter(s => s.level === 'undergraduate-pt').length}
            </span>
          </div>
          <div className="flex justify-between items-center">
            <span className="text-sm">Postgraduate</span>
            <span className="bg-teal-100 text-teal-700 text-xs px-2 py-1 rounded-full font-medium">
              {activeStudents.filter(s => s.level === 'postgraduate').length}
            </span>
          </div>
          <div className="flex justify-between items-center">
            <span className="text-sm">Master's</span>
            <span className="bg-purple-100 text-purple-700 text-xs px-2 py-1 rounded-full font-medium">
              {activeStudents.filter(s => s.level === 'masters').length}
            </span>
          </div>
          <div className="flex justify-between items-center">
            <span className="text-sm">PhD</span>
            <span className="bg-amber-100 text-amber-700 text-xs px-2 py-1 rounded-full font-medium">
              {activeStudents.filter(s => s.level === 'phd').length}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};