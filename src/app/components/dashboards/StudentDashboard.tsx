import React from 'react';
import { Bell, Calendar, Check, FileText, Send, Video } from 'lucide-react';
import type { Document, Meeting, Page, StudentType } from '../../types';
import { getLevelBadge } from '../../utils';

interface StudentDashboardProps {
  studentData: any;
  studentType: StudentType;
  notifications: Array<{ id: string; read: boolean }>;
  setShowNotifications: (show: boolean) => void;
  setSelectedChat: (id: string | null) => void;
  setCurrentPage: (page: any) => void;
  meetings: Meeting[];
  documents: Document[];
  openChatForSupervisor: (supervisorName: string, role: string, supervisorId?: string) => void;
  onJoinMeeting?: (meeting: Meeting) => void;
}

export const StudentDashboard: React.FC<StudentDashboardProps> = ({
  studentData,
  studentType,
  notifications,
  setShowNotifications,
  setSelectedChat,
  setCurrentPage,
  meetings,
  documents,
  openChatForSupervisor,
  onJoinMeeting,
}) => {
  const studentDocuments = documents.filter(document => document.studentId === studentData.studentId);
  const pendingDocuments = studentDocuments.filter(document => document.status === 'Pending');
  const upcomingMeeting = [...meetings]
    .filter(meeting => meeting.status === 'upcoming' && (meeting.studentId === studentData.studentId || !meeting.studentId))
    .sort((a, b) => `${a.date} ${a.time}`.localeCompare(`${b.date} ${b.time}`))[0];

  return (
    <div className="pb-20">
      {/* Header */}
      <div className="bg-gradient-to-br from-blue-600 to-blue-500 text-white p-6 rounded-b-3xl">
        <div className="flex justify-between items-start mb-6">
          <div>
            <h1 className="text-2xl mb-1">Welcome Back, {studentData.name}!</h1>
            <p className="text-blue-100 text-sm mb-1.5">Student ID: {studentData.studentId}</p>
            <div className="flex items-center gap-1.5 flex-wrap">
              {getLevelBadge(studentData.level)}
              <span className="text-xs bg-white/20 text-white px-2 py-0.5 rounded-full">{studentType === 'project' ? 'Project Student' : 'Seminar Student'}</span>
            </div>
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

        {/* Progress Card */}
        <div className="bg-white/10 backdrop-blur-sm rounded-2xl p-4">
          <div className="flex justify-between items-center mb-2">
            <span className="text-sm">Project Progress</span>
            <span className="text-sm font-semibold">{studentData.progress || 0}%</span>
          </div>
          <div className="w-full bg-white/20 rounded-full h-2">
            <div
              className="bg-white rounded-full h-2 transition-all duration-300"
              style={{ width: `${studentData.progress || 0}%` }}
            />
          </div>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-3 p-4">
        <div className="bg-white rounded-2xl p-4 shadow-sm text-center">
          <div className="text-2xl mb-1">{studentData.progress || 0}%</div>
          <div className="text-gray-600 text-sm">Completed</div>
        </div>
        <div className="bg-white rounded-2xl p-4 shadow-sm text-center">
          <div className="text-2xl mb-1">{studentDocuments.length}</div>
          <div className="text-gray-600 text-sm">Submissions</div>
        </div>
        <div className="bg-white rounded-2xl p-4 shadow-sm text-center">
          <div className="text-2xl mb-1">{pendingDocuments.length}</div>
          <div className="text-gray-600 text-sm">Pending Tasks</div>
        </div>
      </div>

      {/* Project Title */}
      <div className="mx-4 mb-4 bg-white rounded-2xl p-4 shadow-sm">
        <div className="flex items-center gap-2 mb-2">
          <FileText className="w-5 h-5 text-blue-600" />
          <h2 className="font-semibold">Project Title</h2>
        </div>
        <p className="text-sm text-gray-600">{studentData.project?.title || 'Project Topic Not Set'}</p>
      </div>

      {/* Next Meeting */}
      <div className="mx-4 mb-4 bg-white rounded-2xl p-4 shadow-sm">
        <div className="flex justify-between items-center mb-3">
          <h2 className="font-semibold">Next Meeting</h2>
          <Calendar className="w-5 h-5 text-blue-600" />
        </div>
        <div className="flex items-start gap-3">
          <div className="flex-1">
            <div className="flex items-center gap-2 mb-1">
              <Calendar className="w-4 h-4 text-gray-400" />
              <span className="text-sm font-medium">{upcomingMeeting?.title || 'No meeting scheduled yet'}</span>
            </div>
            <div className="text-xs text-gray-500 mb-1">{upcomingMeeting ? `${upcomingMeeting.date} • ${upcomingMeeting.time}` : 'Your supervisor will add a meeting here'}</div>
            <div className="flex items-center gap-2 mb-2">
              <div className="w-4 h-4 text-gray-400">📍</div>
              <span className="text-xs text-gray-500">{upcomingMeeting?.location || 'Location to be confirmed'}</span>
            </div>
            <div className="flex items-center justify-between mt-2 pt-2 border-t border-gray-100">
              <span className="text-xs font-medium text-blue-600">
                {upcomingMeeting ? (upcomingMeeting.type === 'virtual' ? '🌐 Online Video Meeting' : '📍 Physical Meeting') : 'Awaiting schedule'}
              </span>
              {upcomingMeeting && upcomingMeeting.type === 'virtual' && onJoinMeeting && (
                <button
                  onClick={() => onJoinMeeting(upcomingMeeting)}
                  className="px-3 py-1.5 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-xs font-semibold flex items-center gap-1.5 shadow-sm transition-all active:scale-95"
                >
                  <Video className="w-3.5 h-3.5" />
                  <span>Join Video Call</span>
                </button>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Supervisor */}
      <div className="mx-4 mb-4 bg-white rounded-2xl p-4 shadow-sm">
        <h2 className="font-semibold mb-3">Project Supervisor</h2>
        {studentData?.supervisor && studentData.supervisor.name ? (
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 bg-blue-600 rounded-full flex items-center justify-center text-white">
                {studentData.supervisor.initials}
              </div>
              <div>
                <div className="font-medium">{studentData.supervisor.name}</div>
                <div className="text-sm text-gray-500">{studentData.supervisor.department}</div>
              </div>
            </div>
            <button
              onClick={() => openChatForSupervisor(studentData.supervisor.name, 'Project Supervisor', studentData.supervisor.id)}
              className="w-10 h-10 bg-blue-600 rounded-full flex items-center justify-center text-white"
            >
              <Send className="w-5 h-5" />
            </button>
          </div>
        ) : (
          <div className="text-sm text-gray-600">
            Project Supervisor has not been assigned. Please contact the department project supervisor admin.
          </div>
        )}
      </div>

      {/* Upcoming Deadlines */}
      <div className="mx-4 mb-4 bg-white rounded-2xl p-4 shadow-sm">
        <div className="flex justify-between items-center mb-3">
          <h2 className="font-semibold">Upcoming Deadlines</h2>
          {pendingDocuments.length > 0 && (
            <span className="bg-red-500 text-white text-xs px-2 py-1 rounded-full">{pendingDocuments.length} Urgent</span>
          )}
        </div>
        <div className="space-y-3">
          {pendingDocuments.length > 0 ? pendingDocuments.slice(0, 2).map(document => (
            <div key={document.id} className="flex items-center gap-3 p-3 bg-red-50 rounded-lg">
              <div className="w-2 h-2 bg-red-500 rounded-full"></div>
              <div className="flex-1">
                <div className="text-sm">{document.title}</div>
                <div className="text-xs text-gray-500">{document.date ? `Uploaded: ${document.date}` : 'Pending review'}</div>
              </div>
              <div className="text-xs text-red-600">Pending</div>
            </div>
          )) : (
            <div className="text-sm text-gray-500">No pending submissions right now.</div>
          )}
        </div>
      </div>
    </div>
  );
};
