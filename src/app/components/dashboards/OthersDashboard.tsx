import React from 'react';
import { Bell, Calendar, Check, Send, Upload } from 'lucide-react';
import type { Page } from '../../types';

interface OthersDashboardProps {
  notifications: Array<{ id: string; read: boolean }>;
  setShowNotifications: (show: boolean) => void;
  setSelectedChat: (id: string | null) => void;
  setCurrentPage: (page: any) => void;
}

export const OthersDashboard: React.FC<OthersDashboardProps> = ({
  notifications,
  setShowNotifications,
  setSelectedChat,
  setCurrentPage
}) => {
  return (
    <div className="pb-20">
      {/* Header */}
      <div className="bg-gradient-to-br from-purple-600 to-purple-500 text-white p-6 rounded-b-3xl">
        <div className="flex justify-between items-start mb-6">
          <div>
            <h1 className="text-2xl mb-1">Welcome, Researcher!</h1>
            <p className="text-purple-100 text-sm mb-1.5">ID: INT2200000</p>
            <div className="flex items-center gap-1.5 flex-wrap">
              <span className="text-xs bg-white/20 text-white px-2 py-0.5 rounded-full">Intern/Researcher</span>
              <span className="text-xs bg-white/20 text-white px-2 py-0.5 rounded-full">Other</span>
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
            <span className="text-sm">Research Progress</span>
            <span className="text-2xl">70%</span>
          </div>
          <div className="w-full bg-white/20 rounded-full h-2">
            <div className="bg-white rounded-full h-2" style={{ width: '70%' }}></div>
          </div>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 gap-4 p-4">
        <div className="bg-white rounded-2xl p-4 shadow-sm">
          <div className="w-10 h-10 bg-purple-100 rounded-full flex items-center justify-center mb-2">
            <Upload className="w-5 h-5 text-purple-600" />
          </div>
          <div className="text-3xl mb-1">6</div>
          <div className="text-gray-600 text-sm">Documents</div>
        </div>
        <div className="bg-white rounded-2xl p-4 shadow-sm">
          <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center mb-2">
            <Calendar className="w-5 h-5 text-blue-600" />
          </div>
          <div className="text-3xl mb-1">2</div>
          <div className="text-gray-600 text-sm">Meetings</div>
        </div>
      </div>

      {/* Research Project */}
      <div className="mx-4 mb-4 bg-white rounded-2xl p-4 shadow-sm">
        <h2 className="font-semibold mb-3">Current Research</h2>
        <div className="bg-purple-50 rounded-xl p-3 mb-3">
          <h3 className="font-medium text-sm mb-1">Smart Irrigation System Using IoT and ML</h3>
          <p className="text-xs text-gray-600 mb-2">Agricultural Technology Research</p>
          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-xs bg-purple-100 text-purple-700 px-2 py-0.5 rounded">IoT</span>
            <span className="text-xs bg-purple-100 text-purple-700 px-2 py-0.5 rounded">Machine Learning</span>
            <span className="text-xs bg-purple-100 text-purple-700 px-2 py-0.5 rounded">Agriculture</span>
          </div>
        </div>
        <div className="grid grid-cols-2 gap-3 text-xs">
          <div>
            <div className="text-gray-500 mb-0.5">Start Date</div>
            <div className="font-medium">Aug 1, 2025</div>
          </div>
          <div>
            <div className="text-gray-500 mb-0.5">Duration</div>
            <div className="font-medium">6 months</div>
          </div>
        </div>
      </div>

      {/* Supervisor */}
      <div className="mx-4 mb-4 bg-white rounded-2xl p-4 shadow-sm">
        <h2 className="font-semibold mb-3">Research Supervisor</h2>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 bg-purple-600 rounded-full flex items-center justify-center text-white">
              DR
            </div>
            <div>
              <div className="font-medium">Dr. Jane Smith</div>
              <div className="text-sm text-gray-500">Research Coordinator</div>
            </div>
          </div>
          <button
            onClick={() => {
              setSelectedChat('2');
              setCurrentPage('chat');
            }}
            className="w-10 h-10 bg-purple-600 rounded-full flex items-center justify-center text-white"
          >
            <Send className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Next Meeting */}
      <div className="mx-4 mb-4 bg-white rounded-2xl p-4 shadow-sm">
        <div className="flex justify-between items-center mb-3">
          <h2 className="font-semibold">Next Meeting</h2>
          <Calendar className="w-5 h-5 text-purple-600" />
        </div>
        <div className="flex items-start gap-3">
          <div className="flex-1">
            <div className="flex items-center gap-2 mb-1">
              <Calendar className="w-4 h-4 text-gray-400" />
              <span className="text-sm">Research Progress Review</span>
            </div>
            <div className="text-xs text-gray-500 mb-1">November 18, 2025 • 10:30 AM</div>
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 text-gray-400">📹</div>
              <span className="text-xs text-gray-500">In-App Video Call</span>
            </div>
            <div className="mt-2 text-purple-600 text-sm">In 7 days</div>
          </div>
        </div>
      </div>

      {/* Recent Activities */}
      <div className="mx-4 mb-4 bg-white rounded-2xl p-4 shadow-sm">
        <div className="flex justify-between items-center mb-3">
          <h2 className="font-semibold">Recent Activities</h2>
        </div>
        <div className="space-y-3">
          <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
            <div className="w-8 h-8 bg-green-100 rounded-full flex items-center justify-center">
              <Check className="w-4 h-4 text-green-600" />
            </div>
            <div className="flex-1">
              <div className="text-sm">Data Collection Report Approved</div>
              <div className="text-xs text-gray-500">2 days ago</div>
            </div>
          </div>
          <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
            <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
              <Upload className="w-4 h-4 text-blue-600" />
            </div>
            <div className="flex-1">
              <div className="text-sm">Uploaded Research Methodology</div>
              <div className="text-xs text-gray-500">5 days ago</div>
            </div>
          </div>
          <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
            <div className="w-8 h-8 bg-purple-100 rounded-full flex items-center justify-center">
              <Calendar className="w-4 h-4 text-purple-600" />
            </div>
            <div className="flex-1">
              <div className="text-sm">Meeting with Dr. Jane Smith</div>
              <div className="text-xs text-gray-500">1 week ago</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};