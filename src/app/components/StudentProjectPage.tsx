import React, { useState, useRef } from 'react';
import { Bell, Calendar, Check, Upload, Clock, Eye, X, FileText, AlertCircle, Trash2 } from 'lucide-react';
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
  onUploadDocument?: (doc: { title: string; filename: string; googleDocLink?: string; githubRepo?: string }) => Promise<void> | void;
  projectStatus?: string;
  topic1?: string;
  topic2?: string;
  topic3?: string;
  onSubmitTopics?: (topics: { topic1: string; topic2: string; topic3: string }) => Promise<void>;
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
  onUploadDocument,
  projectStatus,
  topic1,
  topic2,
  topic3,
  onSubmitTopics,
}: StudentProjectPageProps) {
  const nextMeeting = [...meetings].sort((a, b) => a.date.localeCompare(b.date))[0];
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [selectedChapter, setSelectedChapter] = useState('Chapter 1: Introduction');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitSuccess, setSubmitSuccess] = useState('');
  const [submitError, setSubmitError] = useState('');
  const [isDragging, setIsDragging] = useState(false);
  const [topicForm, setTopicForm] = useState({ topic1: topic1 ?? '', topic2: topic2 ?? '', topic3: topic3 ?? '' });
  const [topicsMessage, setTopicsMessage] = useState('');
  const [topicsError, setTopicsError] = useState('');
  const [isSubmittingTopics, setIsSubmittingTopics] = useState(false);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      setSelectedFile(e.target.files[0]);
      setSubmitError('');
      setSubmitSuccess('');
    }
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      const file = e.dataTransfer.files[0];
      const validExtensions = ['.pdf', '.doc', '.docx'];
      const fileExt = file.name.slice(file.name.lastIndexOf('.')).toLowerCase();
      if (validExtensions.includes(fileExt)) {
        setSelectedFile(file);
        setSubmitError('');
        setSubmitSuccess('');
      } else {
        setSubmitError('Please select a valid PDF, DOC, or DOCX file.');
      }
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitError('');
    setSubmitSuccess('');

    if (!selectedFile && !newDocGoogleLink.trim() && !newDocGitRepo.trim()) {
      setSubmitError('Please select a file or provide a Google Doc link.');
      return;
    }

    setIsSubmitting(true);
    try {
      const filename = selectedFile ? selectedFile.name : (newDocGoogleLink ? `${selectedChapter.replace(/[: ]+/g, '_')}.gdoc` : 'project_repository.link');
      const title = selectedChapter;

      if (onUploadDocument) {
        await onUploadDocument({
          title,
          filename,
          googleDocLink: newDocGoogleLink.trim() || undefined,
          githubRepo: newDocGitRepo.trim() || undefined,
        });
      }

      setSubmitSuccess(`"${title}" submitted successfully for supervisor review!`);
      setSelectedFile(null);
      setNewDocGoogleLink('');
      setNewDocGitRepo('');
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    } catch (err: any) {
      setSubmitError(err?.message ?? 'Failed to submit document. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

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

          {!studentData.project?.title || studentData.project.title.includes('Topic Not Set') || projectStatus === 'topics_submitted' ? (
            <div className="bg-white rounded-2xl p-4 shadow-sm">
              <h2 className="font-semibold mb-2">Project Topic Approval</h2>
              {projectStatus === 'approved' ? (
                <p className="text-sm text-green-700">Your supervisor approved a project topic.</p>
              ) : projectStatus === 'topics_submitted' ? (
                <p className="text-sm text-orange-700">Your three topics are awaiting supervisor approval.</p>
              ) : (
                <>
                  <p className="text-sm text-gray-600 mb-3">Send three topic ideas for your supervisor to approve one or request a new set.</p>
                  <div className="space-y-2">
                    {(['topic1', 'topic2', 'topic3'] as const).map((key, index) => (
                      <input
                        key={key}
                        value={topicForm[key]}
                        onChange={event => setTopicForm(prev => ({ ...prev, [key]: event.target.value }))}
                        placeholder={`Topic ${index + 1}`}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm"
                      />
                    ))}
                  </div>
                  {topicsMessage && <p className="text-sm text-green-600 mt-2">{topicsMessage}</p>}
                  {topicsError && <p className="text-sm text-red-600 mt-2">{topicsError}</p>}
                  <button
                    type="button"
                    disabled={isSubmittingTopics}
                    onClick={async () => {
                      if (Object.values(topicForm).some(value => !value.trim())) {
                        setTopicsError('Enter all three topic ideas.');
                        return;
                      }
                      if (!onSubmitTopics) {
                        setTopicsError('Topic submission is unavailable. Please refresh the page and try again.');
                        return;
                      }
                      setIsSubmittingTopics(true);
                      setTopicsError('');
                      try {
                        await onSubmitTopics({ topic1: topicForm.topic1.trim(), topic2: topicForm.topic2.trim(), topic3: topicForm.topic3.trim() });
                        setTopicsMessage('Topics sent for supervisor approval.');
                      } catch (error: any) {
                        setTopicsError(error?.message ?? 'Unable to submit topics.');
                      } finally {
                        setIsSubmittingTopics(false);
                      }
                    }}
                    className="w-full mt-3 bg-blue-600 text-white py-2.5 rounded-lg text-sm font-medium disabled:opacity-50"
                  >
                    {isSubmittingTopics ? 'Sending Topics...' : 'Send 3 Topics'}
                  </button>
                </>
              )}
            </div>
          ) : null}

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
          <form onSubmit={handleSubmit} className="bg-white rounded-2xl p-4 shadow-sm">
            <h2 className="font-semibold mb-3">Upload Document</h2>

            {submitSuccess && (
              <div className="mb-4 p-3 bg-green-50 border border-green-200 text-green-700 text-sm rounded-xl flex items-center gap-2">
                <Check className="w-4 h-4 flex-shrink-0" />
                <span>{submitSuccess}</span>
              </div>
            )}

            {submitError && (
              <div className="mb-4 p-3 bg-red-50 border border-red-200 text-red-700 text-sm rounded-xl flex items-center gap-2">
                <AlertCircle className="w-4 h-4 flex-shrink-0" />
                <span>{submitError}</span>
              </div>
            )}
            
            {/* File Upload Dropzone */}
            <div className="mb-4">
              <label className="block text-sm text-gray-600 mb-2">Upload File (PDF, DOCX)</label>
              <div
                onClick={() => fileInputRef.current?.click()}
                onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
                onDragLeave={() => setIsDragging(false)}
                onDrop={handleDrop}
                className={`border-2 border-dashed rounded-xl p-6 text-center transition-all cursor-pointer ${
                  isDragging ? 'border-blue-500 bg-blue-50/50' : 'border-gray-300 hover:border-blue-400 bg-gray-50/50 hover:bg-blue-50/20'
                }`}
              >
                <Upload className="w-8 h-8 text-blue-500 mx-auto mb-2" />
                <p className="text-sm font-medium text-gray-700 mb-1">Click to browse or drag and drop</p>
                <p className="text-xs text-gray-400">PDF, DOC, DOCX up to 10MB</p>
                <input
                  ref={fileInputRef}
                  type="file"
                  className="hidden"
                  accept=".pdf,.doc,.docx"
                  onChange={handleFileChange}
                />
              </div>

              {/* Selected File Card */}
              {selectedFile && (
                <div className="mt-3 p-3 bg-blue-50 border border-blue-200 rounded-xl flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center text-white flex-shrink-0">
                      <FileText className="w-4 h-4" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-blue-900 truncate">{selectedFile.name}</p>
                      <p className="text-xs text-blue-600">{(selectedFile.size / (1024 * 1024)).toFixed(2)} MB</p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setSelectedFile(null);
                      if (fileInputRef.current) fileInputRef.current.value = '';
                    }}
                    className="p-1.5 hover:bg-blue-200/60 rounded-lg text-blue-700 transition-colors"
                    title="Remove file"
                  >
                    <Trash2 className="w-4 h-4 text-red-500" />
                  </button>
                </div>
              )}
            </div>

            {/* Google Doc Link */}
            <div className="mb-4">
              <label className="block text-sm text-gray-600 mb-2">Google Doc Link</label>
              <div className="flex gap-2">
                <input
                  type="url"
                  value={newDocGoogleLink}
                  onChange={(e) => setNewDocGoogleLink(e.target.value)}
                  placeholder="https://docs.google.com/document/d/..."
                  className="flex-1 px-4 py-2.5 border border-gray-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </div>

            {/* GitHub Repo */}
            <div className="mb-4">
              <label className="block text-sm text-gray-600 mb-2">GitHub Repository (Optional)</label>
              <div className="flex gap-2">
                <input
                  type="url"
                  value={newDocGitRepo}
                  onChange={(e) => setNewDocGitRepo(e.target.value)}
                  placeholder="https://github.com/username/repo"
                  className="flex-1 px-4 py-2.5 border border-gray-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </div>

            {/* Chapter Selector */}
            <div className="mb-5">
              <label className="block text-sm text-gray-600 mb-2">Chapter</label>
              <select
                value={selectedChapter}
                onChange={(e) => setSelectedChapter(e.target.value)}
                className="w-full px-4 py-2.5 border border-gray-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
              >
                <option>Chapter 1: Introduction</option>
                <option>Chapter 2: Literature Review</option>
                <option>Chapter 3: Methodology</option>
                <option>Chapter 4: Implementation & Design</option>
                <option>Chapter 5: Results & Discussion</option>
                <option>Chapter 6: Conclusion & Recommendations</option>
              </select>
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full bg-blue-600 text-white py-3 rounded-xl font-medium hover:bg-blue-700 active:scale-[0.99] transition-all flex items-center justify-center gap-2 disabled:opacity-50"
            >
              <Upload className="w-5 h-5" />
              {isSubmitting ? 'Uploading Document...' : 'Submit Document'}
            </button>
          </form>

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