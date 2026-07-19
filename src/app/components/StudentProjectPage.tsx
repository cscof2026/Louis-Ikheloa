import React from 'react';
import { Bell, Calendar, Check, Upload, Clock, Eye, X, FileText } from 'lucide-react';
import type { Document, Meeting } from '../types';

interface StudentProjectPageProps {
  studentData: {
    name: string;
    studentId: string;
    level: string;
    progress: number;
    submissions: number;
    pendingTasks: number;
    supervisor: {
      name: string;
      department: string;
      initials: string;
    };
    project?: {
      title: string;
      category: string;
      startDate: string;
      expectedCompletion: string;
    };
  };
  documents: Document[];
  meetings: Meeting[];
  projectTab: 'overview' | 'documents' | 'milestones';
  setProjectTab: (tab: 'overview' | 'documents' | 'milestones') => void;
  newDocGoogleLink: string;
  setNewDocGoogleLink: (value: string) => void;
  newDocGitRepo: string;
  setNewDocGitRepo: (value: string) => void;
  notifications: any[];
  setShowNotifications: (value: boolean) => void;
}

export function StudentProjectPage({
  studentData,
  documents,
  meetings,
  projectTab,
  setProjectTab,
  newDocGoogleLink,
  setNewDocGoogleLink,
  newDocGitRepo,
  setNewDocGitRepo,
  notifications,
  setShowNotifications,
}: StudentProjectPageProps) {
  const nextMeeting = [...meetings].sort((a, b) => a.date.localeCompare(b.date))[0];

  return (
    <div className="pb-20">
      {/* Header */}
      <div className="bg-gradient-to-br from-blue-600 to-blue-500 text-white p-6 rounded-b-3xl">
        <div className="flex justify-between items-start mb-4">
          <div className="flex-1">
            <h1 className="text-2xl mb-1">My Project</h1>
            <p className="text-blue-100 text-sm">Track your progress and submissions</p>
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
        
        {/* Tabs */}
        <div className="flex gap-2 bg-white/10 p-1 rounded-xl">
          <button
            onClick={() => setProjectTab('overview')}
            className={`flex-1 py-2 px-4 rounded-lg text-sm transition-all ${
              projectTab === 'overview'
                ? 'bg-white text-blue-600 font-medium shadow-sm'
                : 'text-white/80'
            }`}
          >
            Overview
          </button>
          <button
            onClick={() => setProjectTab('documents')}
            className={`flex-1 py-2 px-4 rounded-lg text-sm transition-all ${
              projectTab === 'documents'
                ? 'bg-white text-blue-600 font-medium shadow-sm'
                : 'text-white/80'
            }`}
          >
            Documents
          </button>
          <button
            onClick={() => setProjectTab('milestones')}
            className={`flex-1 py-2 px-4 rounded-lg text-sm transition-all ${
              projectTab === 'milestones'
                ? 'bg-white text-blue-600 font-medium shadow-sm'
                : 'text-white/80'
            }`}
          >
            Milestones
          </button>
        </div>
      </div>

      {/* Tab Content */}
      {projectTab === 'overview' && (
        <div className="p-4 space-y-4">
          {/* Project Info */}
          <div className="bg-white rounded-2xl p-4 shadow-sm">
            <h2 className="font-semibold mb-3">Project Information</h2>
            <div className="bg-blue-50 rounded-xl p-3 mb-3">
              <h3 className="font-medium text-sm mb-1">{studentData.project?.title || 'Project Title Not Set'}</h3>
              <p className="text-xs text-gray-600 mb-2">{studentData.project?.category || 'Computer Science Final Year Project'}</p>
            </div>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-gray-600">Student ID:</span>
                <span className="font-medium">{studentData.studentId}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Level:</span>
                <span className="font-medium">{studentData.level}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Supervisor:</span>
                <span className="font-medium">{studentData.supervisor.name}</span>
              </div>
            </div>
          </div>

          {/* Progress Card */}
          <div className="bg-white rounded-2xl p-4 shadow-sm">
            <div className="flex justify-between items-center mb-3">
              <h2 className="font-semibold">Overall Progress</h2>
              <span className="text-2xl text-blue-600">{studentData.progress}%</span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-3 mb-3">
              <div className="bg-blue-600 rounded-full h-3 transition-all" style={{ width: `${studentData.progress}%` }}></div>
            </div>
            <div className="grid grid-cols-2 gap-3 text-sm">
              <div className="text-center p-2 bg-green-50 rounded-lg">
                <div className="text-2xl text-green-600 mb-1">{studentData.submissions}</div>
                <div className="text-gray-600 text-xs">Submissions</div>
              </div>
              <div className="text-center p-2 bg-orange-50 rounded-lg">
                <div className="text-2xl text-orange-600 mb-1">{studentData.pendingTasks}</div>
                <div className="text-gray-600 text-xs">Pending</div>
              </div>
            </div>
          </div>

          {/* Next Meeting */}
          <div className="bg-white rounded-2xl p-4 shadow-sm">
            <div className="flex justify-between items-center mb-3">
              <h2 className="font-semibold">Next Meeting</h2>
              <Calendar className="w-5 h-5 text-blue-600" />
            </div>
            <div className="flex items-start gap-3">
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-1">
                  <Calendar className="w-4 h-4 text-gray-400" />
                  <span className="text-sm">{nextMeeting?.title || 'Project progress review'}</span>
                </div>
                <div className="text-xs text-gray-500 mb-1">{nextMeeting ? `${nextMeeting.date} • ${nextMeeting.time}` : 'No meeting scheduled yet'}</div>
                <div className="flex items-center gap-2">
                  <div className="w-4 h-4 text-gray-400">📍</div>
                  <span className="text-xs text-gray-500">CS Dept. Office, Room 301</span>
                </div>
                <div className="mt-2 text-blue-600 text-sm font-medium">{nextMeeting ? 'Upcoming' : 'No meeting scheduled'}</div>
              </div>
            </div>
          </div>
        </div>
      )}

      {projectTab === 'documents' && (
        <div className="p-4 space-y-4">
          {/* Upload Section */}
          <div className="bg-white rounded-2xl p-4 shadow-sm">
            <h2 className="font-semibold mb-3">Upload Document</h2>
            
            {/* File Upload */}
            <div className="mb-4">
              <label className="block text-sm text-gray-600 mb-2">Upload File (PDF, DOCX)</label>
              <div className="border-2 border-dashed border-gray-300 rounded-xl p-6 text-center hover:border-blue-400 transition-colors cursor-pointer">
                <Upload className="w-8 h-8 text-gray-400 mx-auto mb-2" />
                <p className="text-sm text-gray-600 mb-1">Click to upload or drag and drop</p>
                <p className="text-xs text-gray-400">PDF, DOCX up to 10MB</p>
                <input type="file" className="hidden" accept=".pdf,.docx" />
              </div>
            </div>

            {/* Google Doc Link */}
            <div className="mb-4">
              <label className="block text-sm text-gray-600 mb-2">Google Doc Link</label>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={newDocGoogleLink}
                  onChange={(e) => setNewDocGoogleLink(e.target.value)}
                  placeholder="https://docs.google.com/..."
                  className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:border-blue-500"
                />
              </div>
            </div>

            {/* GitHub Repo */}
            <div className="mb-4">
              <label className="block text-sm text-gray-600 mb-2">GitHub Repository (Optional)</label>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={newDocGitRepo}
                  onChange={(e) => setNewDocGitRepo(e.target.value)}
                  placeholder="https://github.com/username/repo"
                  className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:border-blue-500"
                />
              </div>
            </div>

            {/* Chapter Selector */}
            <div className="mb-4">
              <label className="block text-sm text-gray-600 mb-2">Chapter</label>
              <select className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:border-blue-500">
                <option>Chapter 1: Introduction</option>
                <option>Chapter 2: Literature Review</option>
                <option>Chapter 3: Methodology</option>
                <option>Chapter 4: Implementation</option>
                <option>Chapter 5: Results & Discussion</option>
                <option>Chapter 6: Conclusion</option>
              </select>
            </div>

            {/* Submit Button */}
            <button className="w-full bg-blue-600 text-white py-3 rounded-xl font-medium hover:bg-blue-700 transition-colors flex items-center justify-center gap-2">
              <Upload className="w-5 h-5" />
              Submit Document
            </button>
          </div>

          {/* Submitted Documents */}
          <div className="bg-white rounded-2xl p-4 shadow-sm">
            <h2 className="font-semibold mb-3">Submitted Documents</h2>
            <div className="space-y-3">
              {documents.slice(0, 5).map((doc, idx) => (
                <div key={idx} className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
                  <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
                    doc.status === 'Approved' ? 'bg-green-100' : doc.status === 'Pending' ? 'bg-orange-100' : 'bg-red-100'
                  }`}>
                    {doc.status === 'Approved' ? (
                      <Check className="w-5 h-5 text-green-600" />
                    ) : doc.status === 'Pending' ? (
                      <Clock className="w-5 h-5 text-orange-600" />
                    ) : (
                      <X className="w-5 h-5 text-red-600" />
                    )}
                  </div>
                  <div className="flex-1">
                    <div className="font-medium text-sm">{doc.title}</div>
                    <div className="text-xs text-gray-500">{doc.date}</div>
                    {doc.googleDocLink && (
                      <div className="flex items-center gap-1 mt-1">
                        <div className="text-xs text-blue-600">📄 Google Doc</div>
                      </div>
                    )}
                    {doc.githubRepo && (
                      <div className="flex items-center gap-1 mt-1">
                        <div className="text-xs text-gray-600">🔗 {doc.githubRepo}</div>
                      </div>
                    )}
                  </div>
                  <button className="p-2 hover:bg-gray-200 rounded-lg">
                    <Eye className="w-5 h-5 text-gray-600" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {projectTab === 'milestones' && (
        <div className="p-4 space-y-4">
          <div className="bg-white rounded-2xl p-4 shadow-sm">
            <h2 className="font-semibold mb-4">Project Milestones</h2>
            <div className="space-y-4">
              {[
                { chapter: 'Chapter 1: Introduction', status: 'completed', date: 'Sep 15, 2025' },
                { chapter: 'Chapter 2: Literature Review', status: 'completed', date: 'Oct 1, 2025' },
                { chapter: 'Chapter 3: Methodology', status: 'in-progress', date: 'Nov 14, 2025' },
                { chapter: 'Chapter 4: Implementation', status: 'pending', date: 'Dec 1, 2025' },
                { chapter: 'Chapter 5: Results', status: 'pending', date: 'Jan 15, 2026' },
                { chapter: 'Chapter 6: Conclusion', status: 'pending', date: 'Feb 1, 2026' },
              ].map((milestone, idx) => (
                <div key={idx} className="flex items-center gap-3">
                  <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
                    milestone.status === 'completed' ? 'bg-green-100' :
                    milestone.status === 'in-progress' ? 'bg-blue-100' : 'bg-gray-100'
                  }`}>
                    {milestone.status === 'completed' ? (
                      <Check className="w-5 h-5 text-green-600" />
                    ) : milestone.status === 'in-progress' ? (
                      <Clock className="w-5 h-5 text-blue-600" />
                    ) : (
                      <div className="w-2 h-2 bg-gray-400 rounded-full" />
                    )}
                  </div>
                  <div className="flex-1">
                    <div className={`font-medium text-sm ${
                      milestone.status === 'pending' ? 'text-gray-400' : ''
                    }`}>
                      {milestone.chapter}
                    </div>
                    <div className="text-xs text-gray-500">Due: {milestone.date}</div>
                  </div>
                  {milestone.status === 'completed' && (
                    <span className="text-xs text-green-600 bg-green-50 px-2 py-1 rounded-full">
                      Completed
                    </span>
                  )}
                  {milestone.status === 'in-progress' && (
                    <span className="text-xs text-blue-600 bg-blue-50 px-2 py-1 rounded-full">
                      In Progress
                    </span>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}