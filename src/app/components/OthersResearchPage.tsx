import React, { useState, useRef } from 'react';
import { Bell, Upload, Calendar, Check, X, FileText, Github, Link as LinkIcon, Send, ChevronRight, Trash2 } from 'lucide-react';
import type { Document, Meeting } from '../types';

interface OthersResearchPageProps {
  researchData: {
    name: string;
    studentId: string;
    level: string;
    type: string;
    supervisorName?: string;
  };
  documents: Document[];
  meetings: Meeting[];
  researchTab: 'overview' | 'documents' | 'milestones';
  setResearchTab: (tab: 'overview' | 'documents' | 'milestones') => void;
  newDocGoogleLink: string;
  setNewDocGoogleLink: (link: string) => void;
  newDocGitRepo: string;
  setNewDocGitRepo: (repo: string) => void;
  notifications: Array<{ id: string; read: boolean }>;
  setShowNotifications: (show: boolean) => void;
  onUploadDocument?: (doc: { title: string; filename: string; googleDocLink?: string; githubRepo?: string }) => Promise<void> | void;
}

export const OthersResearchPage: React.FC<OthersResearchPageProps> = ({
  researchData,
  documents,
  meetings,
  researchTab,
  setResearchTab,
  newDocGoogleLink,
  setNewDocGoogleLink,
  newDocGitRepo,
  setNewDocGitRepo,
  notifications,
  setShowNotifications,
  onUploadDocument,
}) => {
  const [uploadMethod, setUploadMethod] = useState<'file' | 'google' | 'github'>('file');
  const [showUploadForm, setShowUploadForm] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [docTitle, setDocTitle] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitSuccess, setSubmitSuccess] = useState('');
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const nextMeeting = [...meetings].sort((a, b) => a.date.localeCompare(b.date))[0];

  return (
    <div className="pb-20">
      {/* Header */}
      <div className="bg-gradient-to-br from-purple-600 to-purple-500 text-white p-6 rounded-b-3xl">
        <div className="flex justify-between items-start mb-6">
          <div>
            <h1 className="text-2xl mb-1">Research Project</h1>
            <p className="text-purple-100 text-sm mb-1.5">ID: {researchData.studentId}</p>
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
            <span className="text-2xl">{documents.length > 0 ? Math.min(100, 40 + documents.length * 10) : 40}%</span>
          </div>
          <div className="w-full bg-white/20 rounded-full h-2">
            <div className="bg-white rounded-full h-2" style={{ width: '70%' }}></div>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 p-4 bg-white border-b border-gray-200">
        {['Overview', 'Documents', 'Milestones'].map(tab => (
          <button
            key={tab}
            onClick={() => setResearchTab(tab.toLowerCase())}
            className={`px-4 py-2 rounded-lg text-sm transition-all ${
              researchTab === tab.toLowerCase()
                ? 'bg-purple-600 text-white shadow-sm'
                : 'bg-gray-100 text-gray-600'
            }`}
          >
            {tab}
          </button>
        ))}
      </div>

      {/* Overview Tab */}
      {researchTab === 'overview' && (
        <div className="p-4 space-y-4">
          {/* Research Project */}
          <div className="bg-white rounded-2xl p-4 shadow-sm">
            <h2 className="font-semibold mb-3">Current Research</h2>
            <div className="bg-purple-50 rounded-xl p-3 mb-3">
              <h3 className="font-medium text-sm mb-1">{researchData.name ? `${researchData.name}'s research` : 'Current research project'}</h3>
              <p className="text-xs text-gray-600 mb-2">{researchData.level ? 'Research activity' : 'Research activity'}</p>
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

          {/* Stats */}
          <div className="grid grid-cols-2 gap-4">
            <div className="bg-white rounded-2xl p-4 shadow-sm">
              <div className="w-10 h-10 bg-purple-100 rounded-full flex items-center justify-center mb-2">
                <Upload className="w-5 h-5 text-purple-600" />
              </div>
              <div className="text-3xl mb-1">{documents.length}</div>
              <div className="text-gray-600 text-sm">Documents</div>
            </div>
            <div className="bg-white rounded-2xl p-4 shadow-sm">
              <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center mb-2">
                <Calendar className="w-5 h-5 text-blue-600" />
              </div>
              <div className="text-3xl mb-1">{meetings.length}</div>
              <div className="text-gray-600 text-sm">Meetings</div>
            </div>
          </div>

          {/* Supervisor */}
          <div className="bg-white rounded-2xl p-4 shadow-sm">
            <h2 className="font-semibold mb-3">Research Supervisor</h2>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 bg-purple-600 rounded-full flex items-center justify-center text-white">
                  DR
                </div>
                <div>
                  <div className="font-medium">{researchData.supervisorName || 'Assigned Supervisor'}</div>
                  <div className="text-sm text-gray-500">Research Coordinator</div>
                </div>
              </div>
              <button className="w-10 h-10 bg-purple-600 rounded-full flex items-center justify-center text-white">
                <Send className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* Next Meeting */}
          <div className="bg-white rounded-2xl p-4 shadow-sm">
            <div className="flex justify-between items-center mb-3">
              <h2 className="font-semibold">Next Meeting</h2>
              <Calendar className="w-5 h-5 text-purple-600" />
            </div>
            <div className="flex items-start gap-3">
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-1">
                  <Calendar className="w-4 h-4 text-gray-400" />
                  <span className="text-sm">{nextMeeting?.title || 'Research progress review'}</span>
                </div>
                <div className="text-xs text-gray-500 mb-1">{nextMeeting ? `${nextMeeting.date} • ${nextMeeting.time}` : 'No meeting scheduled yet'}</div>
                <div className="flex items-center gap-2">
                  <div className="w-4 h-4 text-gray-400">📹</div>
                  <span className="text-xs text-gray-500">In-App Video Call</span>
                </div>
                <div className="mt-2 text-purple-600 text-sm">{nextMeeting ? 'Upcoming' : 'No meeting scheduled'}</div>
              </div>
            </div>
          </div>

          {/* Recent Activities */}
          <div className="bg-white rounded-2xl p-4 shadow-sm">
            <div className="flex justify-between items-center mb-3">
              <h2 className="font-semibold">Recent Activities</h2>
            </div>
            <div className="space-y-3">
              {documents.slice(0, 3).map((doc) => (
                <div key={doc.id} className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
                  <div className="w-8 h-8 bg-green-100 rounded-full flex items-center justify-center">
                    <Check className="w-4 h-4 text-green-600" />
                  </div>
                  <div className="flex-1">
                    <div className="text-sm">{doc.title}</div>
                    <div className="text-xs text-gray-500">{doc.status} • {doc.date}</div>
                  </div>
                </div>
              ))}
              {nextMeeting && (
                <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
                  <div className="w-8 h-8 bg-purple-100 rounded-full flex items-center justify-center">
                    <Calendar className="w-4 h-4 text-purple-600" />
                  </div>
                  <div className="flex-1">
                    <div className="text-sm">{nextMeeting.title}</div>
                    <div className="text-xs text-gray-500">{nextMeeting.date} • {nextMeeting.time}</div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Documents Tab */}
      {researchTab === 'documents' && (
        <div className="p-4 space-y-4">
          {/* Upload Button */}
          <button
            onClick={() => setShowUploadForm(!showUploadForm)}
            className="w-full bg-purple-600 text-white py-3 rounded-xl flex items-center justify-center gap-2 hover:bg-purple-700 transition-colors"
          >
            <Upload className="w-5 h-5" />
            Upload Document
          </button>

          {/* Upload Form */}
          {showUploadForm && (
            <div className="bg-white rounded-2xl p-4 shadow-sm border border-gray-200">
              <h3 className="font-semibold mb-3">Upload New Document</h3>
              
              {/* Upload Method Selection */}
              <div className="flex gap-2 mb-4">
                <button
                  onClick={() => setUploadMethod('file')}
                  className={`flex-1 py-2 px-3 rounded-lg text-sm flex items-center justify-center gap-2 transition-all ${
                    uploadMethod === 'file'
                      ? 'bg-purple-600 text-white'
                      : 'bg-gray-100 text-gray-600'
                  }`}
                >
                  <FileText className="w-4 h-4" />
                  File
                </button>
                <button
                  onClick={() => setUploadMethod('google')}
                  className={`flex-1 py-2 px-3 rounded-lg text-sm flex items-center justify-center gap-2 transition-all ${
                    uploadMethod === 'google'
                      ? 'bg-purple-600 text-white'
                      : 'bg-gray-100 text-gray-600'
                  }`}
                >
                  <LinkIcon className="w-4 h-4" />
                  Google Doc
                </button>
                <button
                  onClick={() => setUploadMethod('github')}
                  className={`flex-1 py-2 px-3 rounded-lg text-sm flex items-center justify-center gap-2 transition-all ${
                    uploadMethod === 'github'
                      ? 'bg-purple-600 text-white'
                      : 'bg-gray-100 text-gray-600'
                  }`}
                >
                  <Github className="w-4 h-4" />
                  GitHub
                </button>
              </div>

              {submitSuccess && (
                <div className="mb-4 p-3 bg-green-50 border border-green-200 text-green-700 text-xs rounded-xl flex items-center gap-2">
                  <Check className="w-4 h-4 flex-shrink-0" />
                  <span>{submitSuccess}</span>
                </div>
              )}

              {/* File Upload */}
              {uploadMethod === 'file' && (
                <div className="space-y-3">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Document Title</label>
                    <input
                      type="text"
                      value={docTitle}
                      onChange={(e) => setDocTitle(e.target.value)}
                      placeholder="e.g., Research Methodology"
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-purple-500"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Select File</label>
                    <div
                      onClick={() => fileInputRef.current?.click()}
                      className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center hover:border-purple-500 transition-colors cursor-pointer bg-gray-50/50 hover:bg-purple-50/20"
                    >
                      <Upload className="w-8 h-8 text-purple-500 mx-auto mb-2" />
                      <p className="text-sm font-medium text-gray-700">Click to browse file or drag and drop</p>
                      <p className="text-xs text-gray-400 mt-1">PDF, DOC, DOCX (max 10MB)</p>
                      <input
                        ref={fileInputRef}
                        type="file"
                        className="hidden"
                        accept=".pdf,.doc,.docx"
                        onChange={(e) => {
                          if (e.target.files && e.target.files.length > 0) {
                            setSelectedFile(e.target.files[0]);
                            if (!docTitle) setDocTitle(e.target.files[0].name.replace(/\.[^/.]+$/, ''));
                          }
                        }}
                      />
                    </div>
                    {selectedFile && (
                      <div className="mt-2 p-2.5 bg-purple-50 border border-purple-200 rounded-lg flex items-center justify-between">
                        <div className="flex items-center gap-2 min-w-0">
                          <FileText className="w-4 h-4 text-purple-600 flex-shrink-0" />
                          <span className="text-xs font-medium text-purple-900 truncate">{selectedFile.name}</span>
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            setSelectedFile(null);
                            if (fileInputRef.current) fileInputRef.current.value = '';
                          }}
                          className="p-1 hover:bg-purple-200/60 rounded text-purple-700"
                        >
                          <Trash2 className="w-3.5 h-3.5 text-red-500" />
                        </button>
                      </div>
                    )}
                  </div>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => setShowUploadForm(false)}
                      className="flex-1 py-2 border border-gray-300 rounded-lg text-sm text-gray-600 hover:bg-gray-50"
                    >
                      Cancel
                    </button>
                    <button
                      type="button"
                      disabled={isSubmitting || (!selectedFile && !docTitle)}
                      onClick={async () => {
                        if (!docTitle && !selectedFile) return;
                        setIsSubmitting(true);
                        try {
                          const title = docTitle || selectedFile?.name || 'Research Document';
                          const filename = selectedFile ? selectedFile.name : `${title}.pdf`;
                          if (onUploadDocument) {
                            await onUploadDocument({ title, filename });
                          }
                          setSubmitSuccess(`"${title}" submitted successfully!`);
                          setSelectedFile(null);
                          setDocTitle('');
                          setTimeout(() => setShowUploadForm(false), 1500);
                        } catch (e) {
                          console.error(e);
                        } finally {
                          setIsSubmitting(false);
                        }
                      }}
                      className="flex-1 py-2 bg-purple-600 text-white rounded-lg text-sm hover:bg-purple-700 disabled:opacity-50 font-medium"
                    >
                      {isSubmitting ? 'Uploading...' : 'Upload'}
                    </button>
                  </div>
                </div>
              )}

              {/* Google Doc Link */}
              {uploadMethod === 'google' && (
                <div className="space-y-3">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Document Title</label>
                    <input
                      type="text"
                      value={docTitle}
                      onChange={(e) => setDocTitle(e.target.value)}
                      placeholder="e.g., Literature Review"
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-purple-500"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Google Doc Link</label>
                    <input
                      type="url"
                      value={newDocGoogleLink}
                      onChange={(e) => setNewDocGoogleLink(e.target.value)}
                      placeholder="https://docs.google.com/document/d/..."
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-purple-500"
                    />
                  </div>
                  <div className="bg-blue-50 border border-blue-200 rounded-lg p-3">
                    <p className="text-xs text-blue-700">
                      <strong>Note:</strong> Make sure the document is shared with viewing permissions.
                    </p>
                  </div>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => setShowUploadForm(false)}
                      className="flex-1 py-2 border border-gray-300 rounded-lg text-sm text-gray-600 hover:bg-gray-50"
                    >
                      Cancel
                    </button>
                    <button
                      type="button"
                      disabled={isSubmitting || (!newDocGoogleLink && !docTitle)}
                      onClick={async () => {
                        if (!newDocGoogleLink) return;
                        setIsSubmitting(true);
                        try {
                          const title = docTitle || 'Research Google Doc';
                          const filename = `${title.replace(/[: ]+/g, '_')}.gdoc`;
                          if (onUploadDocument) {
                            await onUploadDocument({ title, filename, googleDocLink: newDocGoogleLink });
                          }
                          setSubmitSuccess(`"${title}" submitted successfully!`);
                          setNewDocGoogleLink('');
                          setDocTitle('');
                          setTimeout(() => setShowUploadForm(false), 1500);
                        } catch (e) {
                          console.error(e);
                        } finally {
                          setIsSubmitting(false);
                        }
                      }}
                      className="flex-1 py-2 bg-purple-600 text-white rounded-lg text-sm hover:bg-purple-700 disabled:opacity-50 font-medium"
                    >
                      {isSubmitting ? 'Submitting...' : 'Add Link'}
                    </button>
                  </div>
                </div>
              )}

              {/* GitHub Repo Link */}
              {uploadMethod === 'github' && (
                <div className="space-y-3">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Repository Name</label>
                    <input
                      type="text"
                      placeholder="e.g., iot-irrigation-system"
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-purple-500"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">GitHub Repository URL</label>
                    <input
                      type="url"
                      value={newDocGitRepo}
                      onChange={(e) => setNewDocGitRepo(e.target.value)}
                      placeholder="https://github.com/username/repo"
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-purple-500"
                    />
                  </div>
                  <div className="bg-blue-50 border border-blue-200 rounded-lg p-3">
                    <p className="text-xs text-blue-700">
                      <strong>Note:</strong> Repository should be public or accessible to your supervisor.
                    </p>
                  </div>
                  <div className="flex gap-2">
                    <button
                      onClick={() => setShowUploadForm(false)}
                      className="flex-1 py-2 border border-gray-300 rounded-lg text-sm text-gray-600 hover:bg-gray-50"
                    >
                      Cancel
                    </button>
                    <button className="flex-1 py-2 bg-purple-600 text-white rounded-lg text-sm hover:bg-purple-700">
                      Add Repository
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Documents List */}
          <div className="space-y-3">
            {documents.map(doc => (
              <div key={doc.id} className="bg-white rounded-xl p-4 shadow-sm border border-gray-200">
                <div className="flex items-start justify-between mb-2">
                  <div className="flex-1">
                    <h3 className="font-medium text-sm mb-1">{doc.title}</h3>
                    <p className="text-xs text-gray-500">{doc.chapter} • Uploaded {doc.uploadedAt}</p>
                  </div>
                  <span className={`text-xs px-2 py-1 rounded-full ${
                    doc.status === 'Approved' ? 'bg-green-100 text-green-700' :
                    doc.status === 'Pending' ? 'bg-yellow-100 text-yellow-700' :
                    'bg-red-100 text-red-700'
                  }`}>
                    {doc.status}
                  </span>
                </div>
                {doc.feedback && (
                  <div className="bg-blue-50 border border-blue-200 rounded-lg p-2 mt-2">
                    <p className="text-xs text-blue-700"><strong>Feedback:</strong> {doc.feedback}</p>
                  </div>
                )}
                <div className="flex gap-2 mt-3">
                  <button className="flex-1 py-2 bg-gray-100 text-gray-700 rounded-lg text-xs hover:bg-gray-200 flex items-center justify-center gap-1">
                    <FileText className="w-3.5 h-3.5" />
                    View
                  </button>
                  {doc.status === 'Revision Required' && (
                    <button className="flex-1 py-2 bg-purple-600 text-white rounded-lg text-xs hover:bg-purple-700 flex items-center justify-center gap-1">
                      <Upload className="w-3.5 h-3.5" />
                      Resubmit
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Milestones Tab */}
      {researchTab === 'milestones' && (
        <div className="p-4 space-y-4">
          <div className="bg-white rounded-2xl p-4 shadow-sm">
            <h2 className="font-semibold mb-3">Research Milestones</h2>
            <div className="space-y-3">
              {[
                { title: 'Research Proposal', status: 'completed', date: 'Aug 15, 2025' },
                { title: 'Literature Review', status: 'completed', date: 'Sep 10, 2025' },
                { title: 'Methodology', status: 'completed', date: 'Oct 5, 2025' },
                { title: 'Data Collection', status: 'in-progress', date: 'Nov 20, 2025' },
                { title: 'Analysis & Results', status: 'pending', date: 'Dec 15, 2025' },
                { title: 'Final Report', status: 'pending', date: 'Jan 30, 2026' },
              ].map((milestone, idx) => (
                <div key={idx} className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center ${
                    milestone.status === 'completed' ? 'bg-green-100' :
                    milestone.status === 'in-progress' ? 'bg-purple-100' :
                    'bg-gray-200'
                  }`}>
                    {milestone.status === 'completed' ? (
                      <Check className="w-4 h-4 text-green-600" />
                    ) : milestone.status === 'in-progress' ? (
                      <Calendar className="w-4 h-4 text-purple-600" />
                    ) : (
                      <span className="text-xs text-gray-500">{idx + 1}</span>
                    )}
                  </div>
                  <div className="flex-1">
                    <div className="font-medium text-sm">{milestone.title}</div>
                    <div className="text-xs text-gray-500">{milestone.date}</div>
                  </div>
                  {milestone.status === 'in-progress' && (
                    <span className="text-xs bg-purple-100 text-purple-700 px-2 py-0.5 rounded-full">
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
};
