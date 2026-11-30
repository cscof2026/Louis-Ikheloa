import React from 'react';
import { Bell, Users, FileText, Calendar, Video, Archive, ChevronRight } from 'lucide-react';
import type { ActiveStudent, Document, Meeting, Page, StudentWork } from '../../types';

interface SupervisorDashboardProps {
  supervisorData: any;
  notifications: Array<{ id: string; read: boolean }>;
  setShowNotifications: (show: boolean) => void;
  setShowStartMeetingModal: (show: boolean) => void;
  setShowBroadcast: (show: boolean) => void;
  setCurrentPage: (page: any) => void;
  students: ActiveStudent[];
  documents: Document[];
  meetings: Meeting[];
  studentsWork?: StudentWork[];
  setSelectedStudentWork?: (work: StudentWork | null) => void;
  onJoinMeeting?: (meeting: Meeting) => void;
}

export const SupervisorDashboard: React.FC<SupervisorDashboardProps> = ({
  supervisorData,
  notifications,
  setShowNotifications,
  setShowStartMeetingModal,
  setShowBroadcast,
  setCurrentPage,
  students,
  documents,
  meetings,
  studentsWork,
  setSelectedStudentWork,
  onJoinMeeting,
}) => {
  const projectStudents = students.filter(student => student.type === 'project');
  const seminarStudents = students.filter(student => student.type === 'seminar');
  const pendingReviews = documents.filter(document => document.status === 'Pending');
  const upcomingMeetings = meetings.filter(meeting => meeting.status === 'upcoming').slice(0, 3);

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
            <div className="text-2xl">{projectStudents.length}</div>
          </div>
          <div className="bg-white/10 backdrop-blur-sm rounded-xl p-3">
            <div className="flex items-center gap-2 mb-1">
              <Users className="w-4 h-4" />
              <span className="text-sm">Seminar Students</span>
            </div>
            <div className="text-2xl">{seminarStudents.length}</div>
          </div>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-3 p-4">
        <div className="bg-white rounded-2xl p-4 shadow-sm text-center">
          <div className="text-2xl mb-1">{students.length}</div>
          <div className="text-gray-600 text-xs">Total Students</div>
        </div>
        <div className="bg-white rounded-2xl p-4 shadow-sm text-center">
          <div className="text-2xl mb-1">{pendingReviews.length}</div>
          <div className="text-gray-600 text-xs">Reviews</div>
        </div>
        <div className="bg-white rounded-2xl p-4 shadow-sm text-center">
          <div className="text-2xl mb-1">{upcomingMeetings.length}</div>
          <div className="text-gray-600 text-xs">Meetings</div>
        </div>
      </div>

      {/* Assigned Students */}
      <div className="mx-4 mb-4 bg-white rounded-2xl p-4 shadow-sm">
        <div className="flex items-center gap-2 mb-3">
          <FileText className="w-5 h-5 text-blue-600" />
          <h2 className="font-semibold">Assigned Students</h2>
        </div>
        {students.length > 0 ? (
          <div className="space-y-3">
            {students.slice(0, 5).map(student => (
              <div key={student.id} className="border-b border-gray-100 pb-3 last:border-0 last:pb-0">
                <div className="text-sm font-medium">{student.name}</div>
                <div className="text-xs text-gray-500 mt-1">{student.projectTitle || (student.type === 'seminar' ? 'Seminar Topic Not Set' : 'Project Topic Not Set')}</div>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-sm text-gray-500">No students have been assigned yet.</p>
        )}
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
          <span className="bg-red-500 text-white text-xs px-2 py-1 rounded-full">{pendingReviews.length}</span>
        </div>
        <div className="space-y-3">
          {pendingReviews.length > 0 ? pendingReviews.slice(0, 3).map(document => (
            <div
              key={document.id}
              onClick={() => {
                const targetStudent = studentsWork?.find(s => s.id === document.studentId || s.name === document.studentName);
                if (targetStudent && setSelectedStudentWork) {
                  setSelectedStudentWork(targetStudent);
                  setCurrentPage('student-work');
                } else {
                  setCurrentPage('supervisor-students');
                }
              }}
              className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg cursor-pointer hover:bg-gray-100 transition-colors"
            >
              <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center text-blue-600 text-sm">
                {document.studentName?.split(' ').map(part => part[0]).join('').slice(0,2) || 'ST'}
              </div>
              <div className="flex-1">
                <div className="flex items-center gap-2">
                  <span className="text-sm font-medium">{document.studentName ? `${document.studentName} - ${document.title}` : document.title}</span>
                  <span className="bg-blue-100 text-blue-700 text-xs px-2 py-0.5 rounded">{document.studentId ? 'Review' : 'Pending'}</span>
                </div>
                <div className="text-xs text-gray-500">{document.date ? `Uploaded: ${document.date}` : 'Awaiting review'}</div>
              </div>
              <ChevronRight className="w-5 h-5 text-gray-400" />
            </div>
          )) : (
            <div className="text-sm text-gray-500">No pending reviews at the moment.</div>
          )}
        </div>
      </div>

      {/* Upcoming Meetings */}
      <div className="mx-4 mb-4 bg-white rounded-2xl p-4 shadow-sm">
        <h2 className="font-semibold mb-3">Upcoming Meetings</h2>
        <div className="space-y-3">
          {upcomingMeetings.length > 0 ? upcomingMeetings.map(meeting => (
            <div key={meeting.id} className="flex items-center gap-3 p-3 bg-blue-50 rounded-lg">
              <Calendar className="w-5 h-5 text-blue-600" />
              <div className="flex-1">
                <div className="text-sm font-medium">{meeting.with || meeting.title}</div>
                <div className="text-xs text-gray-500">{meeting.date} • {meeting.time}</div>
              </div>
              <button
                onClick={() => onJoinMeeting?.(meeting)}
                className="px-3 py-1.5 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-xs font-medium flex items-center gap-1 shadow-sm transition-all active:scale-95"
                title="Join Video Meeting"
              >
                <Video className="w-4 h-4" />
                <span>Join</span>
              </button>
            </div>
          )) : (
            <div className="text-sm text-gray-500">No upcoming meetings scheduled.</div>
          )}
        </div>
      </div>
    </div>
  );
};