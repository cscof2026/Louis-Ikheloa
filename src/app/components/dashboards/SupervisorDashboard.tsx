import React from 'react';
import { Bell, Users, FileText, Calendar, Video, Archive, ChevronRight } from 'lucide-react';

interface SupervisorDashboardProps {
  supervisorData: any;
  notifications: Array<{ id: string; read: boolean }>;
  setShowNotifications: (show: boolean) => void;
  setShowStartMeetingModal: (show: boolean) => void;
  setShowBroadcast: (show: boolean) => void;
  setCurrentPage: (page: string) => void;
}

export const SupervisorDashboard: React.FC<SupervisorDashboardProps> = ({
  supervisorData,
  notifications,
  setShowNotifications,
  setShowStartMeetingModal,
  setShowBroadcast,
  setCurrentPage
}) => {
  return (
    <div className="pb-20">
      {/* Header */}
      <div className="bg-gradient-to-br from-blue-600 to-blue-500 text-white p-6 rounded-b-3xl">
        <div className="flex justify-between items-start mb-6">
          <div>
            <h1 className="text-2xl mb-1">{supervisorData.name}</h1>
            <p className="text-blue-100 text-sm">{supervisorData.department}</p>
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

        {/* Student Type Summary */}
        <div className="grid grid-cols-2 gap-3">
          <div className="bg-white/10 backdrop-blur-sm rounded-xl p-3">
            <div className="flex items-center gap-2 mb-1">
              <FileText className="w-4 h-4" />
              <span className="text-sm">Project Students</span>
            </div>
            <div className="text-2xl">{supervisorData.projectStudents}</div>
          </div>
          <div className="bg-white/10 backdrop-blur-sm rounded-xl p-3">
            <div className="flex items-center gap-2 mb-1">
              <Users className="w-4 h-4" />
              <span className="text-sm">Seminar Students</span>
            </div>
            <div className="text-2xl">{supervisorData.seminarStudents}</div>
          </div>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-3 p-4">
        <div className="bg-white rounded-2xl p-4 shadow-sm text-center">
          <div className="text-2xl mb-1">{supervisorData.totalStudents}</div>
          <div className="text-gray-600 text-xs">Total Students</div>
        </div>
        <div className="bg-white rounded-2xl p-4 shadow-sm text-center">
          <div className="text-2xl mb-1">{supervisorData.pendingReviews}</div>
          <div className="text-gray-600 text-xs">Reviews</div>
        </div>
        <div className="bg-white rounded-2xl p-4 shadow-sm text-center">
          <div className="text-2xl mb-1">{supervisorData.upcomingMeetings}</div>
          <div className="text-gray-600 text-xs">Meetings</div>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="mx-4 mb-4 bg-white rounded-2xl p-4 shadow-sm">
        <h2 className="font-semibold mb-3">Quick Actions</h2>
        <div className="grid grid-cols-2 gap-3">
          <button
            onClick={() => setShowStartMeetingModal(true)}
            className="flex items-center gap-2 p-3 bg-blue-50 rounded-lg text-blue-600 hover:bg-blue-100"
          >
            <Video className="w-5 h-5" />
            <span className="text-sm">Start Meeting</span>
          </button>
          <button
            onClick={() => setShowBroadcast(true)}
            className="flex items-center gap-2 p-3 bg-green-50 rounded-lg text-green-600 hover:bg-green-100"
          >
            <Users className="w-5 h-5" />
            <span className="text-sm">Broadcast</span>
          </button>
          <button
            onClick={() => setCurrentPage('schedule')}
            className="flex items-center gap-2 p-3 bg-blue-50 rounded-lg text-blue-600 hover:bg-blue-100"
          >
            <Calendar className="w-5 h-5" />
            <span className="text-sm">Schedule</span>
          </button>
          <button
            onClick={() => setCurrentPage('archive')}
            className="flex items-center gap-2 p-3 bg-gray-50 rounded-lg text-gray-600 hover:bg-gray-100"
          >
            <Archive className="w-5 h-5" />
            <span className="text-sm">Archive</span>
          </button>
        </div>
      </div>

      {/* Pending Reviews */}
      <div className="mx-4 mb-4 bg-white rounded-2xl p-4 shadow-sm">
        <div className="flex justify-between items-center mb-3">
          <h2 className="font-semibold">Pending Reviews</h2>
          <span className="bg-red-500 text-white text-xs px-2 py-1 rounded-full">{supervisorData.pendingReviews}</span>
        </div>
        <div className="space-y-3">
          <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
            <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center text-blue-600 text-sm">TJ</div>
            <div className="flex-1">
              <div className="flex items-center gap-2">
                <span className="text-sm">Tim Johnson - Chapter 3</span>
                <span className="bg-blue-100 text-blue-700 text-xs px-2 py-0.5 rounded">Project</span>
              </div>
              <div className="text-xs text-gray-500">Uploaded 2 hours ago</div>
            </div>
            <ChevronRight className="w-5 h-5 text-gray-400" />
          </div>
          <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
            <div className="w-10 h-10 bg-green-100 rounded-full flex items-center justify-center text-green-600 text-sm">SK</div>
            <div className="flex-1">
              <div className="flex items-center gap-2">
                <span className="text-sm">Sarah Kim - Paper Review</span>
                <span className="bg-purple-100 text-purple-700 text-xs px-2 py-0.5 rounded">Seminar</span>
              </div>
              <div className="text-xs text-gray-500">Uploaded 5 hours ago</div>
            </div>
            <ChevronRight className="w-5 h-5 text-gray-400" />
          </div>
          <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
            <div className="w-10 h-10 bg-orange-100 rounded-full flex items-center justify-center text-orange-600 text-sm">AO</div>
            <div className="flex-1">
              <div className="flex items-center gap-2">
                <span className="text-sm">Amaka O. - Literature Survey</span>
                <span className="bg-purple-100 text-purple-700 text-xs px-2 py-0.5 rounded">Seminar</span>
              </div>
              <div className="text-xs text-gray-500">Uploaded yesterday</div>
            </div>
            <ChevronRight className="w-5 h-5 text-gray-400" />
          </div>
        </div>
      </div>

      {/* Upcoming Meetings */}
      <div className="mx-4 mb-4 bg-white rounded-2xl p-4 shadow-sm">
        <h2 className="font-semibold mb-3">Upcoming Meetings</h2>
        <div className="space-y-3">
          <div className="flex items-center gap-3 p-3 bg-blue-50 rounded-lg">
            <Calendar className="w-5 h-5 text-blue-600" />
            <div className="flex-1">
              <div className="text-sm">Tim - Chapter 4 Review</div>
              <div className="text-xs text-gray-500">Nov 15, 2:00 PM</div>
            </div>
            <button className="text-blue-600">
              <Video className="w-5 h-5" />
            </button>
          </div>
          <div className="flex items-center gap-3 p-3 bg-blue-50 rounded-lg">
            <Calendar className="w-5 h-5 text-blue-600" />
            <div className="flex-1">
              <div className="text-sm">Sarah - Defense Prep</div>
              <div className="text-xs text-gray-500">Nov 16, 10:00 AM</div>
            </div>
            <button className="text-blue-600">
              <Video className="w-5 h-5" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};