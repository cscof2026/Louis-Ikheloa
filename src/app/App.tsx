import React, { useState, useEffect } from 'react';
import { Home, FileText, MessageSquare, Settings, Calendar, Archive, Users, Video, Bell, Search, Send, Upload, Check, X, Download, Eye, MoreVertical, ChevronRight, Paperclip, Lock, Mail, User, LogOut, Clock } from 'lucide-react';
import { LoginPage } from './components/auth/LoginPage';
import { VerifyPage } from './components/auth/VerifyPage';
import type { UserRole, StudentType, Page, Message, Document, StudentWork, ArchivedStudent, ActiveStudent, SupervisorProfile, Meeting, ManagedUser } from './types';
import { 
  studentData as importedStudentData, 
  supervisorData as importedSupervisorData, 
  documents as importedDocuments, 
  conversations as importedConversations, 
  chatMessages as importedChatMessages, 
  archivedStudents as importedArchivedStudents, 
  getMeetings, 
  activeStudents as importedActiveStudents, 
  supervisors as importedSupervisors, 
  studentsWork as importedStudentsWork,
  initialManagedUsers,
  initialNotifications
} from './mockData';
import { IOSIcon } from './components/IOSIcon';
import { getLevelBadge } from './utils';
import { AdminDashboard } from './components/dashboards/AdminDashboard';
import { StudentDashboard } from './components/dashboards/StudentDashboard';
import { OthersDashboard } from './components/dashboards/OthersDashboard';
import { SupervisorDashboard } from './components/dashboards/SupervisorDashboard';
import { StudentProjectPage } from './components/StudentProjectPage';
import { OthersResearchPage } from './components/OthersResearchPage';

export default function App() {
  const [currentPage, setCurrentPage] = useState<Page>('login');
  const [userRole, setUserRole] = useState<UserRole>('student');
  const [selectedChat, setSelectedChat] = useState<string | null>(null);
  const [messageText, setMessageText] = useState('');
  const [showBroadcast, setShowBroadcast] = useState(false);
  const [broadcastLevel, setBroadcastLevel] = useState('all');
  const [broadcastType, setBroadcastType] = useState('all');
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [loginType, setLoginType] = useState<'student' | 'supervisor' | 'others'>('student');
  const [studentType, setStudentType] = useState<StudentType>('project');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [studentId, setStudentId] = useState('');
  const [supervisorFilter, setSupervisorFilter] = useState<'all' | 'project' | 'seminar' | 'others'>('all');
  const [showAssignModal, setShowAssignModal] = useState(false);
  const [selectedStudentForAssign, setSelectedStudentForAssign] = useState<ActiveStudent | null>(null);
  const [adminStudentFilter, setAdminStudentFilter] = useState<'all' | 'assigned' | 'unassigned'>('all');
  const [adminLevelFilter, setAdminLevelFilter] = useState('');
  const [supTypeFilter, setSupTypeFilter] = useState<'all' | 'project' | 'seminar'>('all');
  const [supLevelFilter, setSupLevelFilter] = useState('');
  const [archiveLevelFilter, setArchiveLevelFilter] = useState('');
  const [selectedStudentWork, setSelectedStudentWork] = useState<StudentWork | null>(null);
  const [showReviewModal, setShowReviewModal] = useState(false);
  const [selectedDocument, setSelectedDocument] = useState<Document | null>(null);
  const [reviewComment, setReviewComment] = useState('');
  const [reviewAction, setReviewAction] = useState<'approve' | 'revise' | ''>('');
  const [showVideoCall, setShowVideoCall] = useState(false);
  const [newDocGoogleLink, setNewDocGoogleLink] = useState('');
  const [newDocGitRepo, setNewDocGitRepo] = useState('');
  const [showGitRepoInput, setShowGitRepoInput] = useState(false);
  const [reviewDocLink, setReviewDocLink] = useState('');
  const [showDocLinkInput, setShowDocLinkInput] = useState(false);
  const [showScheduleModal, setShowScheduleModal] = useState(false);
  const [selectedDate, setSelectedDate] = useState<Date>(new Date());
  const [scheduleView, setScheduleView] = useState<'week' | 'month'>('week');
  const [showStartMeetingModal, setShowStartMeetingModal] = useState(false);
  const [selectedStudentsForCall, setSelectedStudentsForCall] = useState<string[]>([]);
  const [projectTab, setProjectTab] = useState<'overview' | 'documents' | 'milestones'>('overview');
  const [researchTab, setResearchTab] = useState<'overview' | 'documents' | 'milestones'>('overview');
  const [settingsSubPage, setSettingsSubPage] = useState<'' | 'change-password' | 'email-preferences' | 'notifications' | 'student-capacity' | 'privacy-policy' | 'terms-of-service' | 'edit-profile'>('');
  const [profilePhoto, setProfilePhoto] = useState<string | null>(null);
  const [darkMode, setDarkMode] = useState(() => {
    return localStorage.getItem('darkMode') === 'true';
  });

  // Notifications panel
  const [showNotifications, setShowNotifications] = useState(false);
  const [notifications, setNotifications] = useState([
    { id: '1', title: 'New submission', body: 'Tim Johnson submitted Chapter 3', time: '2 min ago', read: false },
    { id: '2', title: 'Meeting request', body: 'Alice Adebayo requested a meeting', time: '1 hour ago', read: false },
    { id: '3', title: 'Supervisor assigned', body: 'Mary Eze has been assigned to Prof. John', time: '3 hours ago', read: false },
    { id: '4', title: 'Document approved', body: 'Chapter 1 by Tim Johnson was approved', time: 'Yesterday', read: true },
    { id: '5', title: 'New registration', body: 'Daniel Bello registered as a student', time: '2 days ago', read: true },
  ]);

  const [managedUsers, setManagedUsers] = useState<ManagedUser[]>([
    { id: '1', name: 'Tim Johnson', email: 'tim.j@example.com', phone: '+234 809 123 4567', role: 'student', status: 'active', createdAt: '2024-09-01', studentId: 'PSC2200001' },
    { id: '2', name: 'Alice Adebayo', email: 'alice.a@example.com', phone: '+234 808 234 5678', role: 'student', status: 'active', createdAt: '2024-09-01', studentId: 'PSC2200002' },
    { id: '3', name: 'James Okafor', email: 'james.o@example.com', phone: '+234 807 345 6789', role: 'student', status: 'active', createdAt: '2024-09-02', studentId: 'PSC2200003' },
    { id: '4', name: 'Mary Eze', email: 'mary.e@example.com', phone: '+234 806 456 7890', role: 'student', status: 'active', createdAt: '2024-09-03', studentId: 'PSC2200004' },
    { id: '5', name: 'Prof. John', email: 'prof.john@uniben.edu', phone: '+234 803 111 2222', role: 'supervisor', status: 'active', createdAt: '2023-01-10', department: 'Computer Science' },
    { id: '6', name: 'Dr. Jane Smith', email: 'jane.smith@uniben.edu', phone: '+234 803 222 3333', role: 'supervisor', status: 'active', createdAt: '2023-01-10', department: 'Computer Science' },
    { id: '7', name: 'Dr. Alice Brown', email: 'alice.brown@uniben.edu', phone: '+234 803 333 4444', role: 'supervisor', status: 'active', createdAt: '2023-02-15', department: 'Computer Science' },
    { id: '8', name: 'Admin User', email: 'admin@uniben.edu', phone: '+234 800 000 0001', role: 'admin', status: 'active', createdAt: '2022-01-01' },
  ]);
  const [userMgmtFilter, setUserMgmtFilter] = useState<'all' | 'student' | 'supervisor' | 'admin'>('all');
  const [userMgmtSearch, setUserMgmtSearch] = useState('');
  const [showUserModal, setShowUserModal] = useState(false);
  const [editingUser, setEditingUser] = useState<ManagedUser | null>(null);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState<string | null>(null);
  const [userForm, setUserForm] = useState({ name: '', email: '', phone: '', role: 'student' as ManagedUser['role'], department: '', studentId: '', password: '', confirmPassword: '' });
  const [userFormErrors, setUserFormErrors] = useState<Record<string, string>>({});
  const [showPasswordChange, setShowPasswordChange] = useState<string | null>(null);
  const [newPassword, setNewPassword] = useState('');
  const [confirmNewPassword, setConfirmNewPassword] = useState('');

  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
    localStorage.setItem('darkMode', String(darkMode));
  }, [darkMode]);

  // Registration form state
  const [regStep, setRegStep] = useState(1);
  const [regForm, setRegForm] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    matNo: '',
    department: '',
    faculty: '',
    level: '' as '' | 'undergraduate-ft' | 'undergraduate-pt' | 'postgraduate' | 'masters' | 'phd' | 'other',
    studentCategory: '' as '' | 'project' | 'seminar' | 'others' | 'supervisor',
    password: '',
    confirmPassword: '',
  });
  const [regErrors, setRegErrors] = useState<Record<string, string>>({});
  const [verificationCode, setVerificationCode] = useState('');
  const [enteredCode, setEnteredCode] = useState('');
  const [verifyError, setVerifyError] = useState('');
  const [pendingUserName, setPendingUserName] = useState('');
  const [pendingUserEmail, setPendingUserEmail] = useState('');
  const [showVerify, setShowVerify] = useState(false);
  const [verifyResendCooldown, setVerifyResendCooldown] = useState(0);
  const [verifyType, setVerifyType] = useState<'registration' | 'login'>('registration');
  const [pendingLoginRole, setPendingLoginRole] = useState<UserRole>('student');

  // Simulated email sending function
  const simulateEmailSend = (to: string, subject: string, code: string, type: 'login' | 'registration') => {
    const emailContent = `
╔════════════════════════════════════════════════════════════╗
║           PROJECT SUPERVISION SYSTEM - EMAIL               ║
╚════════════════════════════════════════════════════════════╝

To: ${to}
Subject: ${subject}

Dear User,

${type === 'login' 
  ? 'You are attempting to log in to your Project Supervision account.' 
  : 'Thank you for registering with the Project Supervision System.'}

Your verification code is:

    ┌─────────────────┐
    │   ${code}   │
    └─────────────────┘

This code will expire in 10 minutes.

${type === 'login'
  ? 'If you did not attempt to log in, please ignore this email or contact support.'
  : 'Please enter this code on the verification page to complete your registration.'}

Best regards,
Project Supervision System Team

════════════════════════════════════════════════════════════
This is a simulated email. In production, this would be sent
via an email service provider (SendGrid, Mailgun, etc.)
════════════════════════════════════════════════════════════
    `;
    
    console.log('%c📧 EMAIL SENT (SIMULATED)', 'background: #4CAF50; color: white; padding: 8px 12px; font-size: 14px; font-weight: bold; border-radius: 4px;');
    console.log(emailContent);
    console.log('%c━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━', 'color: #4CAF50;');
  };

  // Mock data
  const studentData = importedStudentData;
  const supervisorData = importedSupervisorData;

  const documents: Document[] = importedDocuments;
  const conversations: Message[] = importedConversations;
  const chatMessages: Message[] = importedChatMessages;

  const archivedStudents: ArchivedStudent[] = importedArchivedStudents;

  const activeStudents: ActiveStudent[] = importedActiveStudents;
  
  const supervisors: SupervisorProfile[] = importedSupervisors;
  
  const studentsWork: StudentWork[] = importedStudentsWork;

  const meetings: Meeting[] = getMeetings(userRole);

  const renderAdminDashboard = () => {
    return (
      <AdminDashboard
        activeStudents={activeStudents}
        supervisors={supervisors}
        documents={documents}
        notifications={notifications}
        setShowNotifications={setShowNotifications}
        setCurrentPage={setCurrentPage}
        setShowBroadcast={setShowBroadcast}
        setSelectedStudentForAssign={setSelectedStudentForAssign}
        setShowAssignModal={setShowAssignModal}
        setSettingsSubPage={setSettingsSubPage}
      />
    );
  };

  const renderDashboard = () => {
    if (userRole === 'admin') {
      return renderAdminDashboard();
    } else if (userRole === 'student' && studentType === 'others') {
      return (
        <OthersDashboard
          notifications={notifications}
          setShowNotifications={setShowNotifications}
          setSelectedChat={setSelectedChat}
          setCurrentPage={setCurrentPage}
        />
      );
    } else if (userRole === 'student') {
      return (
        <StudentDashboard
          studentData={studentData}
          studentType={studentType}
          notifications={notifications}
          setShowNotifications={setShowNotifications}
          setSelectedChat={setSelectedChat}
          setCurrentPage={setCurrentPage}
        />
      );
    } else {
      return (
        <SupervisorDashboard
          supervisorData={supervisorData}
          notifications={notifications}
          setShowNotifications={setShowNotifications}
          setShowStartMeetingModal={setShowStartMeetingModal}
          setShowBroadcast={setShowBroadcast}
          setCurrentPage={setCurrentPage}
        />
      );
    }
  };

  const renderProject = () => {
    // Research page for "Others" users
    if (studentType === 'others') {
      return (
        <OthersResearchPage
          researchData={{
            name: 'Researcher Name',
            studentId: 'INT2200000',
            level: 'undergraduate-ft',
            type: 'others'
          }}
          documents={documents}
          researchTab={researchTab}
          setResearchTab={setResearchTab}
          newDocGoogleLink={newDocGoogleLink}
          setNewDocGoogleLink={setNewDocGoogleLink}
          newDocGitRepo={newDocGitRepo}
          setNewDocGitRepo={setNewDocGitRepo}
          notifications={notifications}
          setShowNotifications={setShowNotifications}
        />
      );
    } else if (userRole === 'student') {
      return (
        <StudentProjectPage
          studentData={studentData}
          documents={documents}
          projectTab={projectTab}
          setProjectTab={setProjectTab}
          newDocGoogleLink={newDocGoogleLink}
          setNewDocGoogleLink={setNewDocGoogleLink}
          newDocGitRepo={newDocGitRepo}
          setNewDocGitRepo={setNewDocGitRepo}
          notifications={notifications}
          setShowNotifications={setShowNotifications}
        />
      );
    } else {
      // Supervisor Dashboard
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
                className="flex items-center gap-2 p-3 bg-purple-50 rounded-lg text-purple-600 hover:bg-purple-100"
              >
                <Calendar className="w-5 h-5" />
                <span className="text-sm">Schedule</span>
              </button>
              <button
                onClick={() => setCurrentPage('archive')}
                className="flex items-center gap-2 p-3 bg-orange-50 rounded-lg text-orange-600 hover:bg-orange-100"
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
    }
  };

  const renderMessages = () => {
    // Only use purple if user is a student with "others" type
    const isPurple = userRole === 'student' && studentType === 'others';

    return (
      <div className="pb-20">
        {/* Header */}
        <div className={`bg-gradient-to-br ${isPurple ? 'from-purple-600 to-purple-500' : 'from-blue-600 to-blue-500'} text-white p-6 rounded-b-3xl`}>
          <div className="flex justify-between items-center mb-4">
            <h1 className="text-xl">Messages</h1>
            <button
              onClick={() => setShowVideoCall(true)}
              className="w-9 h-9 bg-white/20 rounded-full flex items-center justify-center hover:bg-white/30 transition-colors"
              title="Start video call"
            >
              <Video className="w-5 h-5" />
            </button>
          </div>
          <div className="relative">
            <Search className="w-5 h-5 absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              placeholder="Search conversations..."
              className="w-full pl-10 pr-4 py-3 rounded-lg text-gray-900"
            />
          </div>
        </div>

        {/* Conversations */}
        <div className="p-4 space-y-3">
          {conversations.map((conv) => (
            <div key={conv.id} className="bg-white rounded-2xl p-4 shadow-sm flex items-center gap-3">
              <button
                onClick={() => { setSelectedChat(conv.id); setCurrentPage('chat'); }}
                className="flex items-center gap-3 flex-1 text-left"
              >
                <div className={`w-12 h-12 ${isPurple ? 'bg-purple-600' : 'bg-blue-600'} rounded-full flex items-center justify-center text-white flex-shrink-0`}>
                  {conv.sender.split(' ').map(n => n[0]).join('')}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex justify-between items-start mb-1">
                    <div className="font-medium text-sm">{conv.sender}</div>
                    <div className="text-xs text-gray-500">{conv.time}</div>
                  </div>
                  <div className="text-xs text-gray-500 mb-1">{conv.role}</div>
                  <div className="text-sm text-gray-600 truncate">{conv.text}</div>
                </div>
                {(conv.unread ?? 0) > 0 && (
                  <div className="bg-red-500 text-white text-xs rounded-full w-6 h-6 flex items-center justify-center flex-shrink-0">
                    {conv.unread}
                  </div>
                )}
              </button>
              {/* Per-conversation video call button */}
              <button
                onClick={() => setShowVideoCall(true)}
                className={`w-9 h-9 ${isPurple ? 'bg-purple-50 text-purple-600 hover:bg-purple-100' : 'bg-blue-50 text-blue-600 hover:bg-blue-100'} rounded-full flex items-center justify-center transition-colors flex-shrink-0`}
                title="Start video call"
              >
                <Video className="w-4 h-4" />
              </button>
            </div>
          ))}
        </div>

        {/* Video Call Modal */}
        {showVideoCall && (
          <div className="fixed inset-0 bg-black/70 z-50 flex items-center justify-center p-4">
            <div className="bg-gray-900 rounded-3xl w-full max-w-sm overflow-hidden shadow-2xl">
              {/* Video area */}
              <div className="relative bg-gray-800 h-64 flex items-center justify-center">
                <div className="w-20 h-20 bg-blue-600 rounded-full flex items-center justify-center text-white text-2xl font-bold">PJ</div>
                <div className="absolute top-3 right-3 w-20 h-14 bg-gray-700 rounded-xl flex items-center justify-center">
                  <User className="w-6 h-6 text-gray-400" />
                </div>
                <div className="absolute bottom-3 left-3 bg-black/50 px-2 py-1 rounded-lg">
                  <span className="text-white text-xs">Prof. John</span>
                </div>
                <div className="absolute top-3 left-3 flex items-center gap-1.5 bg-green-500/90 px-2 py-1 rounded-full">
                  <div className="w-1.5 h-1.5 bg-white rounded-full animate-pulse" />
                  <span className="text-white text-xs font-medium">Live</span>
                </div>
              </div>
              {/* Controls */}
              <div className="p-5 flex items-center justify-center gap-4">
                <button className="w-12 h-12 bg-gray-700 rounded-full flex items-center justify-center text-white hover:bg-gray-600 transition-colors">
                  <Bell className="w-5 h-5" />
                </button>
                <button className="w-12 h-12 bg-gray-700 rounded-full flex items-center justify-center text-white hover:bg-gray-600 transition-colors">
                  <Video className="w-5 h-5" />
                </button>
                <button
                  onClick={() => setShowVideoCall(false)}
                  className="w-14 h-14 bg-red-500 rounded-full flex items-center justify-center text-white hover:bg-red-600 transition-colors shadow-lg"
                >
                  <X className="w-6 h-6" />
                </button>
                <button className="w-12 h-12 bg-gray-700 rounded-full flex items-center justify-center text-white hover:bg-gray-600 transition-colors">
                  <MessageSquare className="w-5 h-5" />
                </button>
                <button className="w-12 h-12 bg-gray-700 rounded-full flex items-center justify-center text-white hover:bg-gray-600 transition-colors">
                  <Users className="w-5 h-5" />
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    );
  };

  const renderChat = () => {
    const activeSender = conversations.find(c => c.id === selectedChat);
    const senderInitials = activeSender ? activeSender.sender.split(' ').map(n => n[0]).join('') : 'DR';
    const senderName = activeSender?.sender ?? 'Prof. John';
    const senderRole = activeSender?.role ?? 'Project Supervisor';

    // Only use purple if user is a student with "others" type
    const isPurple = userRole === 'student' && studentType === 'others';

    const handleSendMessage = () => {
      if (messageText.trim()) setMessageText('');
    };

    return (
      <div className="h-screen flex flex-col">
        {/* Chat Header */}
        <div className={`bg-gradient-to-br ${isPurple ? 'from-purple-600 to-purple-500' : 'from-blue-600 to-blue-500'} text-white p-4 flex items-center gap-3`}>
          <button onClick={() => setCurrentPage('messages')} className="p-2">
            <ChevronRight className="w-6 h-6 rotate-180" />
          </button>
          <div className="w-10 h-10 bg-white/20 rounded-full flex items-center justify-center font-semibold text-sm">
            {senderInitials}
          </div>
          <div className="flex-1">
            <div className="font-medium">{senderName}</div>
            <div className={`text-xs ${isPurple ? 'text-purple-100' : 'text-blue-100'}`}>{senderRole}</div>
          </div>
          {/* Video call button in chat header */}
          <button
            onClick={() => setShowVideoCall(true)}
            className="w-9 h-9 bg-white/20 rounded-full flex items-center justify-center hover:bg-white/30 transition-colors"
            title="Start video call"
          >
            <Video className="w-5 h-5" />
          </button>
          <button className="p-2 hover:bg-white/10 rounded-full transition-colors">
            <MoreVertical className="w-5 h-5" />
          </button>
        </div>

        {/* Chat Messages */}
        <div className="flex-1 overflow-y-auto p-4 bg-gray-50 space-y-3">
          {chatMessages.map((msg) => (
            <div key={msg.id} className={`flex ${msg.isMine ? 'justify-end' : 'justify-start'}`}>
              <div className={`max-w-[80%] ${msg.isMine ? (isPurple ? 'bg-purple-600' : 'bg-blue-600') + ' text-white' : 'bg-white text-gray-900'} rounded-2xl p-3 shadow-sm`}>
                <div className="text-sm">{msg.text}</div>
                <div className={`text-xs mt-1 ${msg.isMine ? (isPurple ? 'text-purple-100' : 'text-blue-100') : 'text-gray-500'}`}>{msg.time}</div>
              </div>
            </div>
          ))}
        </div>

        {/* Input */}
        <div className="bg-white border-t border-gray-200 p-4 pb-24">
          <div className="flex items-center gap-2">
            <button className="p-2 hover:bg-gray-100 rounded-full transition-colors">
              <Paperclip className="w-5 h-5 text-gray-400" />
            </button>
            <input
              type="text"
              value={messageText}
              onChange={(e) => setMessageText(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSendMessage()}
              placeholder="Type a message..."
              className={`flex-1 px-4 py-2 border border-gray-300 rounded-full focus:outline-none ${isPurple ? 'focus:border-purple-600' : 'focus:border-blue-600'}`}
            />
            <button
              onClick={handleSendMessage}
              className={`w-11 h-11 ${isPurple ? 'bg-purple-600 hover:bg-purple-700' : 'bg-blue-600 hover:bg-blue-700'} rounded-full flex items-center justify-center text-white transition-colors`}
            >
              <Send className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Video Call Modal */}
        {showVideoCall && (
          <div className="fixed inset-0 bg-black/70 z-50 flex items-center justify-center p-4">
            <div className="bg-gray-900 rounded-3xl w-full max-w-sm overflow-hidden shadow-2xl">
              <div className="relative bg-gray-800 h-64 flex items-center justify-center">
                <div className={`w-20 h-20 ${isPurple ? 'bg-purple-600' : 'bg-blue-600'} rounded-full flex items-center justify-center text-white text-2xl font-bold`}>{senderInitials}</div>
                <div className="absolute top-3 right-3 w-20 h-14 bg-gray-700 rounded-xl flex items-center justify-center">
                  <User className="w-6 h-6 text-gray-400" />
                </div>
                <div className="absolute bottom-3 left-3 bg-black/50 px-2 py-1 rounded-lg">
                  <span className="text-white text-xs">{senderName}</span>
                </div>
                <div className="absolute top-3 left-3 flex items-center gap-1.5 bg-green-500/90 px-2 py-1 rounded-full">
                  <div className="w-1.5 h-1.5 bg-white rounded-full animate-pulse" />
                  <span className="text-white text-xs font-medium">Live</span>
                </div>
              </div>
              <div className="p-5 flex items-center justify-center gap-4">
                <button className="w-12 h-12 bg-gray-700 rounded-full flex items-center justify-center text-white hover:bg-gray-600 transition-colors">
                  <Bell className="w-5 h-5" />
                </button>
                <button className="w-12 h-12 bg-gray-700 rounded-full flex items-center justify-center text-white hover:bg-gray-600 transition-colors">
                  <Video className="w-5 h-5" />
                </button>
                <button
                  onClick={() => setShowVideoCall(false)}
                  className="w-14 h-14 bg-red-500 rounded-full flex items-center justify-center text-white hover:bg-red-600 transition-colors shadow-lg"
                >
                  <X className="w-6 h-6" />
                </button>
                <button className="w-12 h-12 bg-gray-700 rounded-full flex items-center justify-center text-white hover:bg-gray-600 transition-colors">
                  <MessageSquare className="w-5 h-5" />
                </button>
                <button className="w-12 h-12 bg-gray-700 rounded-full flex items-center justify-center text-white hover:bg-gray-600 transition-colors">
                  <Users className="w-5 h-5" />
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    );
  };

  const LEVEL_ORDER = ['undergraduate-ft', 'undergraduate-pt', 'postgraduate', 'masters', 'phd'];
  const LEVEL_LABELS: Record<string, string> = {
    'undergraduate-ft': 'Undergraduate Full-Time',
    'undergraduate-pt': 'Undergraduate Part-Time',
    'postgraduate': 'Postgraduate (PGD)',
    'masters': "Master's Degree",
    'phd': 'PhD',
  };
  const LEVEL_COLORS: Record<string, string> = {
    'undergraduate-ft': 'bg-blue-600',
    'undergraduate-pt': 'bg-indigo-600',
    'postgraduate': 'bg-teal-600',
    'masters': 'bg-purple-600',
    'phd': 'bg-amber-600',
  };

  const renderArchive = () => {
    return (
      <div className="pb-20">
        {/* Header */}
        <div className="bg-gradient-to-br from-blue-600 to-blue-500 text-white p-6 rounded-b-3xl">
          <div className="flex justify-between items-center mb-4">
            <h1 className="text-xl">Student Archive</h1>
            <Archive className="w-6 h-6" />
          </div>

          {/* Search */}
          <div className="relative">
            <Search className="w-5 h-5 absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              placeholder="Search students..."
              className="w-full pl-10 pr-4 py-3 rounded-lg text-gray-900"
            />
          </div>
        </div>

        {/* Type filter row */}
        <div className="flex gap-2 px-4 pt-4 bg-gray-50 overflow-x-auto">
          {(['all', 'project', 'seminar', 'others'] as const).map(f => (
            <button key={f} onClick={() => setSupervisorFilter(f)}
              className={`px-3 py-1.5 rounded-lg text-xs whitespace-nowrap flex-shrink-0 font-medium transition-colors ${
                supervisorFilter === f
                  ? f === 'seminar' ? 'bg-purple-600 text-white' : f === 'others' ? 'bg-purple-500 text-white' : 'bg-blue-600 text-white'
                  : 'bg-white text-gray-600'
              }`}>
              {f === 'all' ? 'All Students' : f === 'project' ? 'Project Only' : f === 'seminar' ? 'Seminar Only' : 'Others Only'}
            </button>
          ))}
        </div>

        {/* Level filter row */}
        <div className="flex gap-2 px-4 py-3 bg-gray-50 overflow-x-auto border-b border-gray-200">
          <button onClick={() => setArchiveLevelFilter('')}
            className={`px-3 py-1.5 rounded-full text-xs whitespace-nowrap flex-shrink-0 font-medium transition-colors ${!archiveLevelFilter ? 'bg-gray-800 text-white' : 'bg-white text-gray-600'}`}>
            All Levels
          </button>
          {LEVEL_ORDER.map(lv => {
            const count = archivedStudents.filter(s => s.level === lv).length;
            if (!count) return null;
            return (
              <button key={lv} onClick={() => setArchiveLevelFilter(lv)}
                className={`px-3 py-1.5 rounded-full text-xs whitespace-nowrap flex-shrink-0 font-medium transition-colors ${archiveLevelFilter === lv ? `${LEVEL_COLORS[lv]} text-white` : 'bg-white text-gray-600'}`}>
                {LEVEL_LABELS[lv]} ({count})
              </button>
            );
          })}
        </div>

        {/* Archived Students — grouped by level */}
        <div className="px-4 pt-4 pb-4 space-y-6">
          {(archiveLevelFilter ? [archiveLevelFilter] : LEVEL_ORDER.filter(lv => currentStudents.some(s => s.level === lv))).map(lv => {
            const group = currentStudents.filter(s => s.level === lv);
            if (!group.length) return null;
            return (
              <div key={lv}>
                <div className="flex items-center gap-2 mb-3">
                  <div className={`w-3 h-3 rounded-full ${LEVEL_COLORS[lv] ?? 'bg-gray-400'}`} />
                  <h3 className="text-sm font-semibold text-gray-700">{LEVEL_LABELS[lv] ?? lv}</h3>
                  <span className="text-xs text-gray-400 ml-1">{group.length} student{group.length !== 1 ? 's' : ''}</span>
                  <div className="flex-1 h-px bg-gray-200" />
                </div>
                <div className="space-y-3">
                  {group.map((student) => (
            <div key={student.id} className="bg-white rounded-2xl p-4 shadow-sm">
              <div className="flex items-start gap-3 mb-3">
                <div className="w-12 h-12 bg-gradient-to-br from-blue-600 to-blue-500 rounded-full flex items-center justify-center text-white flex-shrink-0">
                  {student.name.split(' ').map(n => n[0]).join('')}
                </div>
                <div className="flex-1">
                  <div className="font-medium mb-0.5">{student.name}</div>
                  <div className="text-xs text-gray-500 mb-1.5">{student.studentId}</div>
                  <div className="flex items-center gap-1.5 flex-wrap">
                    {getLevelBadge(student.level)}
                    <span className={`text-xs px-2 py-0.5 rounded-full ${
                      student.type === 'project'
                        ? 'bg-blue-100 text-blue-700'
                        : student.type === 'others' ? 'bg-purple-100 text-purple-700' : 'bg-purple-100 text-purple-700'
                    }`}>
                      {student.type === 'project' ? 'Project' : student.type === 'others' ? 'Others' : 'Seminar'}
                    </span>
                    <span className="bg-green-100 text-green-700 text-xs px-2 py-0.5 rounded-full">Grade: {student.grade}</span>
                    <span className="bg-gray-100 text-gray-600 text-xs px-2 py-0.5 rounded-full">{student.year}</span>
                  </div>
                </div>
              </div>

              <div className="space-y-2 text-sm">
                <div>
                  <div className="text-xs text-gray-500 mb-1">Project Title</div>
                  <div className="font-medium text-gray-800">{student.projectTitle}</div>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <div className="text-xs text-gray-500 mb-1">Phone</div>
                    <div className="text-sm">{student.phone}</div>
                  </div>
                  <div>
                    <div className="text-xs text-gray-500 mb-1">Supervisor</div>
                    <div className="text-sm">{student.supervisor}</div>
                  </div>
                </div>
                <div>
                  <div className="text-xs text-gray-500 mb-1">Email</div>
                  <div className="text-sm text-blue-600">{student.email}</div>
                </div>
                {student.githubRepo && (
                  <div className="flex items-center gap-2 bg-gray-900 rounded-xl px-3 py-2.5">
                    <svg className="w-4 h-4 text-white flex-shrink-0" viewBox="0 0 24 24" fill="currentColor"><path d="M12 0C5.37 0 0 5.37 0 12c0 5.3 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61-.546-1.385-1.335-1.755-1.335-1.755-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 21.795 24 17.295 24 12c0-6.63-5.37-12-12-12"/></svg>
                    <div className="flex-1 min-w-0">
                      <div className="text-xs text-gray-400 mb-0.5">GitHub Repository</div>
                      <a
                        href={student.githubRepo}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-xs text-white hover:text-gray-300 truncate block underline underline-offset-2"
                      >
                        {student.githubRepo.replace('https://github.com/', '')}
                      </a>
                    </div>
                  </div>
                )}
              </div>

              <div className="flex gap-2 mt-3 pt-3 border-t border-gray-100">
                <button className="flex-1 text-blue-600 text-sm flex items-center justify-center gap-1 py-2">
                  <Eye className="w-4 h-4" />
                  View Project
                </button>
                {student.githubRepo ? (
                  <a
                    href={student.githubRepo}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex-1 text-gray-900 text-sm flex items-center justify-center gap-1 py-2 bg-gray-100 rounded-lg hover:bg-gray-200 transition-colors"
                  >
                    <svg className="w-4 h-4" viewBox="0 0 24 24" fill="currentColor"><path d="M12 0C5.37 0 0 5.37 0 12c0 5.3 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61-.546-1.385-1.335-1.755-1.335-1.755-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 21.795 24 17.295 24 12c0-6.63-5.37-12-12-12"/></svg>
                    View Repo
                  </a>
                ) : (
                  <button className="flex-1 text-blue-600 text-sm flex items-center justify-center gap-1 py-2">
                    <Download className="w-4 h-4" />
                    Download
                  </button>
                )}
              </div>
            </div>
          ))}
                </div>
              </div>
            );
          })}
          {currentStudents.length === 0 && (
            <div className="text-center py-10 text-gray-400 text-sm">No archived students match the selected filters.</div>
          )}
        </div>
      </div>
    );
  };

  const [loginError, setLoginError] = useState('');

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError('');

    // For students, the identifier is their student ID; for supervisors it's email
    const isStudent = loginType === 'student';
    const identifier = isStudent ? studentId : email;

    if (!identifier.trim() || !password.trim()) {
      setLoginError(isStudent ? 'Please enter your Student ID and password.' : 'Please enter both email and password.');
      return;
    }

    // Determine role based on credentials
    // 'others' maps to the student dashboard role
    let role: UserRole = loginType === 'others' ? 'student' : loginType;

    // Admin credentials check (supervisor form only)
    if (loginType === 'supervisor') {
      if (
        email.trim().toLowerCase() === 'jamesspen701@gmail.com' &&
        password.trim() === 'Goodgod12345@'
      ) {
        role = 'admin';
      } else if (email.trim().toLowerCase() === 'jamesspen701@gmail.com') {
        setLoginError('Invalid credentials. Please check your password.');
        return;
      }
    }

    // Use student ID as display identifier for verification page
    const displayIdentifier = isStudent ? `${identifier.trim()} (student)` : email.trim();

    // Generate a 6-digit verification code for login
    const code = String(Math.floor(100000 + Math.random() * 900000));
    setVerificationCode(code);
    setPendingUserEmail(displayIdentifier);
    setPendingLoginRole(role);
    setVerifyType('login');
    setEnteredCode('');
    setVerifyError('');
    setVerifyResendCooldown(60);
    setShowVerify(true);

    // Simulate sending verification code
    simulateEmailSend(
      displayIdentifier,
      'Login Verification Code - Project Supervision System',
      code,
      'login'
    );

    // Add notification for verification code sent
    const verificationNotif = {
      id: String(Date.now()),
      title: 'Login Verification Code Sent',
      body: `A 6-digit verification code has been generated for ${displayIdentifier}. Check the browser console for your code.`,
      time: 'Just now',
      read: false,
    };
    setNotifications(ns => [verificationNotif, ...ns]);

    setCurrentPage('verify');
  };

  const handleAssignSupervisor = (studentId: string, supervisorId: string) => {
    // In a real app, this would make an API call
    console.log(`Assigning supervisor ${supervisorId} to student ${studentId}`);
    setShowAssignModal(false);
    setSelectedStudentForAssign(null);
  };

  const handleSubmitReview = () => {
    if (!selectedDocument || !reviewAction || !reviewComment) return;

    // In a real app, this would make an API call
    console.log('Submitting review:', {
      documentId: selectedDocument.id,
      action: reviewAction,
      comment: reviewComment
    });

    setShowReviewModal(false);
    setSelectedDocument(null);
    setReviewComment('');
    setReviewAction('');
  };

  const currentStudents = archivedStudents.filter(student => {
    const passesType = supervisorFilter === 'all' ? true : student.type === supervisorFilter;
    const passesLevel = archiveLevelFilter ? student.level === archiveLevelFilter : true;
    return passesType && passesLevel;
  });

  const filteredActiveStudents = activeStudents.filter(student => {
    const passesAssignment =
      adminStudentFilter === 'assigned' ? !!student.supervisor :
      adminStudentFilter === 'unassigned' ? !student.supervisor : true;
    const passesLevel = adminLevelFilter ? student.level === adminLevelFilter : true;
    return passesAssignment && passesLevel;
  });

  const filteredStudentsWork = studentsWork.filter(s => {
    const passesType = supTypeFilter !== 'all' ? s.type === supTypeFilter : true;
    const passesLevel = supLevelFilter ? s.level === supLevelFilter : true;
    return passesType && passesLevel;
  });

  const handleLogout = () => {
    setIsLoggedIn(false);
    setCurrentPage('login');
    setEmail('');
    setPassword('');
    setStudentId('');
  };

  const renderLogin = () => {
    return (
      <LoginPage
        loginType={loginType}
        setLoginType={setLoginType}
        studentType={studentType}
        setStudentType={setStudentType}
        email={email}
        setEmail={setEmail}
        password={password}
        setPassword={setPassword}
        studentId={studentId}
        setStudentId={setStudentId}
        loginError={loginError}
        onLogin={handleLogin}
        onRegisterClick={() => { setCurrentPage('register'); setRegStep(1); }}
      />
    );
  };

  const renderRegister = () => {
    const levelOptions = [
      { value: 'undergraduate-ft', label: 'Undergraduate Full-Time', shortLabel: 'UG Full-Time', icon: '🎓', desc: '100L – 500L, full-time' },
      { value: 'undergraduate-pt', label: 'Undergraduate Part-Time', shortLabel: 'UG Part-Time', icon: '📚', desc: 'Part-time undergraduate' },
      { value: 'postgraduate', label: 'Postgraduate (PGD)', shortLabel: 'Postgraduate', icon: '🏛️', desc: 'Postgraduate diploma' },
      { value: 'masters', label: "Master's Degree", shortLabel: "Master's", icon: '📜', desc: 'M.Sc / M.Tech / M.Eng' },
      { value: 'phd', label: 'PhD', shortLabel: 'PhD', icon: '🔬', desc: 'Doctor of Philosophy' },
      { value: 'other', label: 'Other Programme', shortLabel: 'Other', icon: '📋', desc: 'Any other programme' },
    ];

    const yearOptions: Record<string, string[]> = {
      'undergraduate-ft': ['100 Level', '200 Level', '300 Level', '400 Level', '500 Level'],
      'undergraduate-pt': ['100 Level', '200 Level', '300 Level', '400 Level', '500 Level'],
      postgraduate: ['PG Year 1', 'PG Year 2'],
      masters: ["M.Sc Year 1", "M.Sc Year 2"],
      phd: ['PhD Year 1', 'PhD Year 2', 'PhD Year 3', 'PhD Year 4'],
      other: ['Year 1', 'Year 2', 'Year 3', 'Year 4'],
    };

    const isSupervisor = regForm.studentCategory === 'supervisor';
    const isOthers = regForm.studentCategory === 'others';

    const validateStep1 = () => {
      const errs: Record<string, string> = {};
      if (!regForm.studentCategory) errs.studentCategory = 'Please select your role to continue';
      if (!regForm.firstName.trim()) errs.firstName = 'First name is required';
      if (!regForm.lastName.trim()) errs.lastName = 'Last name is required';
      if (!regForm.email.trim() || !/\S+@\S+\.\S+/.test(regForm.email)) errs.email = 'Valid email is required';
      if (!regForm.phone.trim()) errs.phone = 'Phone number is required';
      if (!isSupervisor && !isOthers && !regForm.matNo.trim()) errs.matNo = 'Matriculation number is required';
      if (!regForm.department.trim()) errs.department = 'Department is required';
      setRegErrors(errs);
      return Object.keys(errs).length === 0;
    };

    const validateStep2 = () => {
      const errs: Record<string, string> = {};
      if (!isSupervisor && !isOthers && !regForm.level) errs.level = 'Please select your academic level';
      if (!regForm.studentCategory) errs.studentCategory = 'Please select your role / type';
      setRegErrors(errs);
      return Object.keys(errs).length === 0;
    };

    const validateStep3 = () => {
      const errs: Record<string, string> = {};
      if (regForm.password.length < 6) errs.password = 'Password must be at least 6 characters';
      if (regForm.password !== regForm.confirmPassword) errs.confirmPassword = 'Passwords do not match';
      setRegErrors(errs);
      return Object.keys(errs).length === 0;
    };

    const handleNext = () => {
      if (regStep === 1 && validateStep1()) setRegStep(2);
      else if (regStep === 2 && validateStep2()) setRegStep(3);
    };

    const handleSubmit = (e: React.FormEvent) => {
      e.preventDefault();
      if (validateStep3()) {
        // Generate a 6-digit verification code
        const code = String(Math.floor(100000 + Math.random() * 900000));
        setVerificationCode(code);
        setPendingUserName(`${regForm.firstName} ${regForm.lastName}`);
        setPendingUserEmail(regForm.email);
        setEnteredCode('');
        setVerifyError('');
        setVerifyResendCooldown(60);
        setShowVerify(true);
        setVerifyType('registration');
        
        // Simulate sending email with verification code
        simulateEmailSend(
          regForm.email,
          'Registration Verification Code - Project Supervision System',
          code,
          'registration'
        );
        
        // Add notification for verification code sent
        const verificationNotif = {
          id: String(Date.now()),
          title: 'Verification Code Sent',
          body: `A 6-digit verification code has been sent to ${regForm.email}. Please check your email.`,
          time: 'Just now',
          read: false,
        };
        setNotifications(ns => [verificationNotif, ...ns]);
        
        setCurrentPage('verify');
      }
    };

    const inputCls = (field: string) =>
      `w-full px-4 py-3 border rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm transition-all bg-gray-50 focus:bg-white ${regErrors[field] ? 'border-red-400 bg-red-50 focus:ring-red-400' : 'border-gray-200'}`;

    const selectCls = (field: string) =>
      `w-full px-4 py-3 border rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm transition-all bg-gray-50 focus:bg-white appearance-none ${regErrors[field] ? 'border-red-400 bg-red-50' : 'border-gray-200'}`;

    const stepLabels = ['Personal Info', 'Programme', 'Security'];

    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-700 via-blue-600 to-blue-500 flex items-start justify-center p-4 py-8">
        {/* Background decoration */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute -top-32 -right-32 w-96 h-96 bg-white/5 rounded-full" />
          <div className="absolute -bottom-32 -left-32 w-80 h-80 bg-white/5 rounded-full" />
        </div>

        <div className="relative w-full max-w-lg">
          {/* Header */}
          <div className="text-center mb-7">
            <div className="w-16 h-16 bg-white rounded-2xl flex items-center justify-center mx-auto mb-3 shadow-xl shadow-blue-900/30">
              <FileText className="w-8 h-8 text-blue-600" />
            </div>
            <h1 className="text-2xl font-semibold text-white mb-1">Create Account</h1>
            <p className="text-blue-200 text-sm">UNIBEN Computer Science Department</p>
          </div>

          {/* Step indicator */}
          <div className="mb-6">
            <div className="flex items-center justify-center gap-0 mb-3">
              {[1, 2, 3].map((s) => (
                <div key={s} className="flex items-center">
                  <div className={`w-9 h-9 rounded-full flex items-center justify-center text-sm font-semibold transition-all duration-300 ${
                    s < regStep ? 'bg-white text-blue-600 shadow-lg' :
                    s === regStep ? 'bg-blue-900 text-white ring-3 ring-white ring-offset-2 ring-offset-blue-600' :
                    'bg-blue-500/40 text-blue-200'
                  }`}>
                    {s < regStep ? <Check className="w-4 h-4" /> : s}
                  </div>
                  {s < 3 && (
                    <div className={`w-16 h-0.5 mx-1 transition-all duration-300 ${s < regStep ? 'bg-white' : 'bg-blue-400/40'}`} />
                  )}
                </div>
              ))}
            </div>
            <div className="flex justify-center gap-10">
              {stepLabels.map((label, i) => (
                <span key={label} className={`text-xs font-medium transition-all ${i + 1 === regStep ? 'text-white' : 'text-blue-300'}`}>{label}</span>
              ))}
            </div>
          </div>

          {/* Card */}
          <div className="bg-white rounded-3xl shadow-2xl shadow-blue-900/20 overflow-hidden">
            {/* Card top accent */}
            <div className="h-1 bg-gradient-to-r from-blue-500 via-blue-400 to-indigo-500" />

            <div className="p-6">
              {/* ── Step 1: Personal Information ── */}
              {regStep === 1 && (
                <div>
                  <div className="mb-5">
                    <h2 className="text-lg font-semibold text-gray-900">Personal Information</h2>
                    <p className="text-xs text-gray-400 mt-0.5">Start by selecting your role, then fill in your details</p>
                  </div>

                  {/* Role picker — shown first so matNo can be conditional */}
                  <div className="mb-5">
                    <label className="text-xs font-semibold text-gray-600 mb-2 block uppercase tracking-wide">I am registering as <span className="text-red-400">*</span></label>
                    <div className="grid grid-cols-2 gap-2">
                      {[
                        { value: 'project', label: 'Project Student', desc: 'Final year project', icon: <FileText className="w-4 h-4 text-blue-600" />, bg: 'bg-blue-100', active: 'border-blue-500 bg-blue-50 shadow-blue-100', check: 'bg-blue-600' },
                        { value: 'seminar', label: 'Seminar Student', desc: 'Presentation & defence', icon: <Users className="w-4 h-4 text-purple-600" />, bg: 'bg-purple-100', active: 'border-purple-500 bg-purple-50 shadow-purple-100', check: 'bg-purple-600' },
                        { value: 'others', label: 'Others', desc: 'Interns & researchers', icon: <Archive className="w-4 h-4 text-purple-600" />, bg: 'bg-purple-100', active: 'border-purple-500 bg-purple-50 shadow-purple-100', check: 'bg-purple-600' },
                        { value: 'supervisor', label: 'Supervisor', desc: 'Supervise & review', icon: <User className="w-4 h-4 text-teal-600" />, bg: 'bg-teal-100', active: 'border-teal-500 bg-teal-50 shadow-teal-100', check: 'bg-teal-600' },
                      ].map(opt => (
                        <button
                          key={opt.value}
                          type="button"
                          onClick={() => setRegForm(f => ({ ...f, studentCategory: opt.value as typeof regForm.studentCategory }))}
                          className={`p-3 rounded-2xl border-2 text-center transition-all duration-200 ${
                            regForm.studentCategory === opt.value
                              ? `${opt.active} shadow-md`
                              : 'border-gray-100 bg-gray-50 hover:bg-white hover:border-gray-200'
                          }`}
                        >
                          <div className={`w-8 h-8 rounded-xl ${opt.bg} flex items-center justify-center mx-auto mb-1.5`}>{opt.icon}</div>
                          <div className={`text-xs font-semibold leading-tight ${regForm.studentCategory === opt.value ? 'text-gray-900' : 'text-gray-700'}`}>{opt.label}</div>
                          <div className="text-xs text-gray-400 mt-0.5 leading-tight">{opt.desc}</div>
                          {regForm.studentCategory === opt.value && (
                            <div className={`mt-1.5 w-4 h-4 ${opt.check} rounded-full flex items-center justify-center mx-auto`}>
                              <Check className="w-2.5 h-2.5 text-white" />
                            </div>
                          )}
                        </button>
                      ))}
                    </div>
                    {regErrors.studentCategory && <p className="text-red-500 text-xs mt-1">{regErrors.studentCategory}</p>}
                  </div>

                  <div className="grid grid-cols-2 gap-3 mb-3">
                    <div>
                      <label className="text-xs font-medium text-gray-600 mb-1.5 block">First Name <span className="text-red-400">*</span></label>
                      <input className={inputCls('firstName')} placeholder="John" value={regForm.firstName} onChange={e => setRegForm(f => ({ ...f, firstName: e.target.value }))} />
                      {regErrors.firstName && <p className="text-red-500 text-xs mt-1">{regErrors.firstName}</p>}
                    </div>
                    <div>
                      <label className="text-xs font-medium text-gray-600 mb-1.5 block">Last Name <span className="text-red-400">*</span></label>
                      <input className={inputCls('lastName')} placeholder="Doe" value={regForm.lastName} onChange={e => setRegForm(f => ({ ...f, lastName: e.target.value }))} />
                      {regErrors.lastName && <p className="text-red-500 text-xs mt-1">{regErrors.lastName}</p>}
                    </div>
                  </div>

                  <div className="mb-3">
                    <label className="text-xs font-medium text-gray-600 mb-1.5 block">Middle Name <span className="text-gray-400 font-normal">(optional)</span></label>
                    <input className={inputCls('middleName')} placeholder="e.g. Chukwuemeka" />
                  </div>

                  <div className="mb-3">
                    <label className="text-xs font-medium text-gray-600 mb-1.5 block">Email Address <span className="text-red-400">*</span></label>
                    <div className="relative">
                      <Mail className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
                      <input className={`${inputCls('email')} pl-10`} type="email" placeholder="johndoe@student.uniben.edu" value={regForm.email} onChange={e => setRegForm(f => ({ ...f, email: e.target.value }))} />
                    </div>
                    {regErrors.email && <p className="text-red-500 text-xs mt-1">{regErrors.email}</p>}
                  </div>

                  <div className="grid grid-cols-2 gap-3 mb-3">
                    <div>
                      <label className="text-xs font-medium text-gray-600 mb-1.5 block">Phone Number <span className="text-red-400">*</span></label>
                      <input className={inputCls('phone')} type="tel" placeholder="+234 800 000 0000" value={regForm.phone} onChange={e => setRegForm(f => ({ ...f, phone: e.target.value }))} />
                      {regErrors.phone && <p className="text-red-500 text-xs mt-1">{regErrors.phone}</p>}
                    </div>
                    <div>
                      <label className="text-xs font-medium text-gray-600 mb-1.5 block">Gender</label>
                      <select className={selectCls('gender')}>
                        <option value="">Select</option>
                        <option>Male</option>
                        <option>Female</option>
                        <option>Prefer not to say</option>
                      </select>
                    </div>
                  </div>

                  {/* Matric number — project/seminar only */}
                  {!isSupervisor && !isOthers && (
                    <div className="mb-3">
                      <label className="text-xs font-medium text-gray-600 mb-1.5 block">
                        Matriculation Number <span className="text-red-400">*</span>
                      </label>
                      <input className={inputCls('matNo')} placeholder="e.g. PSC/2022/001" value={regForm.matNo} onChange={e => setRegForm(f => ({ ...f, matNo: e.target.value }))} />
                      {regErrors.matNo && <p className="text-red-500 text-xs mt-1">{regErrors.matNo}</p>}
                    </div>
                  )}

                  {/* Staff ID — supervisors only */}
                  {isSupervisor && (
                    <div className="mb-3">
                      <label className="text-xs font-medium text-gray-600 mb-1.5 block">Staff ID <span className="text-gray-400 font-normal">(optional)</span></label>
                      <input className={inputCls('staffId')} placeholder="e.g. UNIBEN/STAFF/001" />
                    </div>
                  )}

                  <div className="grid grid-cols-2 gap-3 mb-3">
                    <div>
                      <label className="text-xs font-medium text-gray-600 mb-1.5 block">Department <span className="text-red-400">*</span></label>
                      <select className={selectCls('department')} value={regForm.department} onChange={e => setRegForm(f => ({ ...f, department: e.target.value }))}>
                        <option value="">Select dept.</option>
                        <option>Computer Science</option>
                        <option>Software Engineering</option>
                        <option>Information Technology</option>
                        <option>Cyber Security</option>
                        <option>Data Science</option>
                        <option>Other</option>
                      </select>
                      {regErrors.department && <p className="text-red-500 text-xs mt-1">{regErrors.department}</p>}
                    </div>
                    <div>
                      <label className="text-xs font-medium text-gray-600 mb-1.5 block">Faculty</label>
                      <select className={selectCls('faculty')} value={regForm.faculty} onChange={e => setRegForm(f => ({ ...f, faculty: e.target.value }))}>
                        <option value="">Select faculty</option>
                        <option>Physical Sciences</option>
                        <option>Engineering</option>
                        <option>Social Sciences</option>
                        <option>Management Sciences</option>
                      </select>
                    </div>
                  </div>

                  <div className="mb-5">
                    <label className="text-xs font-medium text-gray-600 mb-1.5 block">State of Origin</label>
                    <select className={selectCls('state')}>
                      <option value="">Select state</option>
                      {['Abia','Adamawa','Akwa Ibom','Anambra','Bauchi','Bayelsa','Benue','Borno','Cross River','Delta','Ebonyi','Edo','Ekiti','Enugu','FCT','Gombe','Imo','Jigawa','Kaduna','Kano','Katsina','Kebbi','Kogi','Kwara','Lagos','Nasarawa','Niger','Ogun','Ondo','Osun','Oyo','Plateau','Rivers','Sokoto','Taraba','Yobe','Zamfara'].map(s => (
                        <option key={s}>{s}</option>
                      ))}
                    </select>
                  </div>

                  <button onClick={handleNext} className="w-full bg-blue-600 text-white py-3.5 rounded-xl hover:bg-blue-700 active:scale-[0.98] transition-all text-sm font-medium shadow-lg shadow-blue-200">
                    Continue
                  </button>
                </div>
              )}

              {/* ── Step 2: Programme Details ── */}
              {regStep === 2 && (
                <div>
                  <div className="mb-5">
                    <h2 className="text-lg font-semibold text-gray-900">Role & Programme</h2>
                    <p className="text-xs text-gray-400 mt-0.5">Select your role, academic level, and programme type</p>
                  </div>

                  {!isSupervisor && !isOthers && (
                  <div className="mb-5">
                    <label className="text-xs font-semibold text-gray-600 mb-2.5 block uppercase tracking-wide">Academic Level <span className="text-red-400">*</span></label>
                    <div className="grid grid-cols-2 gap-2">
                      {levelOptions.map(opt => (
                        <button
                          key={opt.value}
                          type="button"
                          onClick={() => setRegForm(f => ({ ...f, level: opt.value as typeof regForm.level }))}
                          className={`p-3 rounded-2xl border-2 text-left transition-all duration-200 ${
                            regForm.level === opt.value
                              ? 'border-blue-500 bg-blue-50 shadow-md shadow-blue-100'
                              : 'border-gray-100 hover:border-blue-200 bg-gray-50 hover:bg-white'
                          }`}
                        >
                          <div className="text-xl mb-1.5">{opt.icon}</div>
                          <div className={`text-xs font-semibold leading-tight ${regForm.level === opt.value ? 'text-blue-700' : 'text-gray-700'}`}>{opt.shortLabel}</div>
                          <div className="text-xs text-gray-400 mt-0.5 leading-tight">{opt.desc}</div>
                        </button>
                      ))}
                    </div>
                    {regErrors.level && <p className="text-red-500 text-xs mt-1.5">{regErrors.level}</p>}
                  </div>
                  )}

                  {!isSupervisor && !isOthers && regForm.level && (
                    <div className="mb-5">
                      <label className="text-xs font-semibold text-gray-600 mb-1.5 block uppercase tracking-wide">Year / Level</label>
                      <select className={selectCls('yearLevel')}>
                        <option value="">Select year / level</option>
                        {(yearOptions[regForm.level] ?? []).map(y => (
                          <option key={y}>{y}</option>
                        ))}
                      </select>
                    </div>
                  )}

                  {/* Selected role summary pill */}
                  <div className="mb-5 flex items-center gap-2 bg-gray-50 rounded-xl px-3 py-2.5 border border-gray-100">
                    <span className="text-xs text-gray-500">Registering as:</span>
                    <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${
                      regForm.studentCategory === 'seminar' ? 'bg-purple-100 text-purple-700' :
                      regForm.studentCategory === 'supervisor' ? 'bg-teal-100 text-teal-700' :
                      regForm.studentCategory === 'others' ? 'bg-purple-100 text-purple-700' :
                      'bg-blue-100 text-blue-700'
                    }`}>
                      {regForm.studentCategory === 'project' ? 'Project Student' :
                       regForm.studentCategory === 'seminar' ? 'Seminar Student' :
                       regForm.studentCategory === 'others' ? 'Others (Intern / Researcher)' : 'Supervisor'}
                    </span>
                    <button type="button" onClick={() => setRegStep(1)} className="ml-auto text-xs text-blue-600 hover:underline">Change</button>
                  </div>

                  <div className="flex gap-3">
                    <button type="button" onClick={() => setRegStep(1)} className="flex-1 border-2 border-gray-200 text-gray-600 py-3.5 rounded-xl hover:bg-gray-50 transition-colors text-sm font-medium">
                      Back
                    </button>
                    <button onClick={handleNext} className="flex-1 bg-blue-600 text-white py-3.5 rounded-xl hover:bg-blue-700 active:scale-[0.98] transition-all text-sm font-medium shadow-lg shadow-blue-200">
                      Continue
                    </button>
                  </div>
                </div>
              )}

              {/* ── Step 3: Password ── */}
              {regStep === 3 && (
                <form onSubmit={handleSubmit}>
                  <div className="mb-5">
                    <h2 className="text-lg font-semibold text-gray-900">Set Your Password</h2>
                    <p className="text-xs text-gray-400 mt-0.5">Almost done — create a secure password</p>
                  </div>

                  {/* Summary card */}
                  <div className="bg-gradient-to-br from-blue-50 to-indigo-50 rounded-2xl p-4 mb-5 border border-blue-100">
                    <div className="flex items-center gap-3 mb-2">
                      <div className="w-10 h-10 bg-blue-600 rounded-full flex items-center justify-center text-white text-sm font-semibold flex-shrink-0">
                        {regForm.firstName?.[0]}{regForm.lastName?.[0]}
                      </div>
                      <div>
                        <p className="text-sm font-semibold text-gray-900">{regForm.firstName} {regForm.lastName}</p>
                        <p className="text-xs text-gray-500">{regForm.matNo}</p>
                      </div>
                    </div>
                    <div className="border-t border-blue-100 pt-2 flex flex-wrap gap-1.5">
                      <span className="text-xs bg-white text-gray-600 border border-gray-200 px-2 py-0.5 rounded-full">{regForm.department || 'Department'}</span>
                      {!isSupervisor && !isOthers && regForm.level && (
                        <span className="text-xs bg-blue-100 text-blue-700 px-2 py-0.5 rounded-full">
                          {levelOptions.find(o => o.value === regForm.level)?.shortLabel ?? regForm.level}
                        </span>
                      )}
                      <span className={`text-xs px-2 py-0.5 rounded-full ${
                        regForm.studentCategory === 'seminar' ? 'bg-purple-100 text-purple-700' :
                        regForm.studentCategory === 'supervisor' ? 'bg-teal-100 text-teal-700' :
                        regForm.studentCategory === 'others' ? 'bg-purple-100 text-purple-700' :
                        'bg-green-100 text-green-700'
                      }`}>
                        {regForm.studentCategory === 'project' ? 'Project Student' :
                         regForm.studentCategory === 'seminar' ? 'Seminar Student' :
                         regForm.studentCategory === 'others' ? 'Others (Intern / Researcher)' : 'Supervisor'}
                      </span>
                    </div>
                  </div>

                  <div className="mb-3">
                    <label className="text-xs font-medium text-gray-600 mb-1.5 block">Password <span className="text-red-400">*</span></label>
                    <div className="relative">
                      <Lock className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
                      <input
                        type="password"
                        className={`w-full pl-10 pr-4 py-3 border rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm transition-all bg-gray-50 focus:bg-white ${regErrors.password ? 'border-red-400 bg-red-50' : 'border-gray-200'}`}
                        placeholder="Minimum 6 characters"
                        value={regForm.password}
                        onChange={e => setRegForm(f => ({ ...f, password: e.target.value }))}
                      />
                    </div>
                    {regErrors.password && <p className="text-red-500 text-xs mt-1">{regErrors.password}</p>}
                    {regForm.password.length > 0 && (
                      <div className="mt-1.5 flex gap-1">
                        {[...Array(4)].map((_, i) => (
                          <div key={i} className={`h-1 flex-1 rounded-full transition-all ${
                            regForm.password.length >= (i + 1) * 3
                              ? regForm.password.length < 6 ? 'bg-red-400' : regForm.password.length < 9 ? 'bg-yellow-400' : 'bg-green-500'
                              : 'bg-gray-200'
                          }`} />
                        ))}
                      </div>
                    )}
                  </div>

                  <div className="mb-6">
                    <label className="text-xs font-medium text-gray-600 mb-1.5 block">Confirm Password <span className="text-red-400">*</span></label>
                    <div className="relative">
                      <Lock className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
                      <input
                        type="password"
                        className={`w-full pl-10 pr-4 py-3 border rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm transition-all bg-gray-50 focus:bg-white ${regErrors.confirmPassword ? 'border-red-400 bg-red-50' : 'border-gray-200'}`}
                        placeholder="Repeat password"
                        value={regForm.confirmPassword}
                        onChange={e => setRegForm(f => ({ ...f, confirmPassword: e.target.value }))}
                      />
                      {regForm.confirmPassword && regForm.password === regForm.confirmPassword && (
                        <div className="absolute right-3 top-1/2 -translate-y-1/2 w-5 h-5 bg-green-500 rounded-full flex items-center justify-center">
                          <Check className="w-3 h-3 text-white" />
                        </div>
                      )}
                    </div>
                    {regErrors.confirmPassword && <p className="text-red-500 text-xs mt-1">{regErrors.confirmPassword}</p>}
                  </div>

                  <div className="flex gap-3">
                    <button type="button" onClick={() => setRegStep(2)} className="flex-1 border-2 border-gray-200 text-gray-600 py-3.5 rounded-xl hover:bg-gray-50 transition-colors text-sm font-medium">
                      Back
                    </button>
                    <button type="submit" className="flex-1 bg-blue-600 text-white py-3.5 rounded-xl hover:bg-blue-700 active:scale-[0.98] transition-all text-sm font-medium shadow-lg shadow-blue-200">
                      Create Account
                    </button>
                  </div>
                </form>
              )}

              <div className="mt-5 pt-4 border-t border-gray-100 text-center">
                <p className="text-xs text-gray-500">
                  Already have an account?{' '}
                  <button onClick={() => { setCurrentPage('login'); setRegStep(1); }} className="text-blue-600 hover:underline font-semibold">Sign in</button>
                </p>
              </div>
            </div>
          </div>

          <div className="text-center mt-5">
            <p className="text-blue-200/70 text-xs">© 2025 UNIBEN CS Department. All rights reserved.</p>
          </div>
        </div>
      </div>
    );
  };

  const renderSchedule = () => {
    const today = new Date();
    const upcomingMeetings = meetings.filter(m => m.status === 'upcoming').sort((a, b) => 
      new Date(a.date).getTime() - new Date(b.date).getTime()
    );
    const completedMeetings = meetings.filter(m => m.status === 'completed');

    const getDaysUntil = (dateStr: string) => {
      const meetDate = new Date(dateStr);
      const diff = Math.ceil((meetDate.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
      if (diff === 0) return 'Today';
      if (diff === 1) return 'Tomorrow';
      if (diff < 0) return 'Past';
      return `In ${diff} days`;
    };

    const formatDate = (dateStr: string) => {
      const date = new Date(dateStr);
      return date.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
    };

    // Only use purple if user is a student with "others" type
    const isPurple = userRole === 'student' && studentType === 'others';

    return (
      <div className="pb-20">
        {/* Header */}
        <div className={`bg-gradient-to-br ${isPurple ? 'from-purple-600 to-purple-500' : 'from-blue-600 to-blue-500'} text-white p-6 rounded-b-3xl`}>
          <div className="flex justify-between items-start mb-4">
            <div>
              <h1 className="text-2xl mb-1">Schedule</h1>
              <p className={`${isPurple ? 'text-purple-100' : 'text-blue-100'} text-sm`}>Manage your meetings & appointments</p>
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

          {/* View Toggle */}
          <div className="flex gap-2 bg-white/10 backdrop-blur-sm rounded-lg p-1">
            <button
              onClick={() => setScheduleView('week')}
              className={`flex-1 py-2 rounded-lg text-sm transition-all ${
                scheduleView === 'week'
                  ? `bg-white ${isPurple ? 'text-purple-600' : 'text-blue-600'} shadow-sm`
                  : 'text-white'
              }`}
            >
              Week View
            </button>
            <button
              onClick={() => setScheduleView('month')}
              className={`flex-1 py-2 rounded-lg text-sm transition-all ${
                scheduleView === 'month'
                  ? `bg-white ${isPurple ? 'text-purple-600' : 'text-blue-600'} shadow-sm`
                  : 'text-white'
              }`}
            >
              Month View
            </button>
          </div>
        </div>

        {/* Quick Stats */}
        <div className="grid grid-cols-3 gap-3 p-4">
          <div className="bg-white rounded-2xl p-3 shadow-sm text-center">
            <div className={`text-2xl font-semibold ${isPurple ? 'text-purple-600' : 'text-blue-600'}`}>{upcomingMeetings.length}</div>
            <div className="text-xs text-gray-600 mt-1">Upcoming</div>
          </div>
          <div className="bg-white rounded-2xl p-3 shadow-sm text-center">
            <div className="text-2xl font-semibold text-green-600">{completedMeetings.length}</div>
            <div className="text-xs text-gray-600 mt-1">Completed</div>
          </div>
          <div className="bg-white rounded-2xl p-3 shadow-sm text-center">
            <div className="text-2xl font-semibold text-orange-600">
              {upcomingMeetings.filter(m => getDaysUntil(m.date) === 'Today').length}
            </div>
            <div className="text-xs text-gray-600 mt-1">Today</div>
          </div>
        </div>

        {/* New Meeting Button */}
        {(userRole === 'supervisor' || userRole === 'admin') && (
          <div className="px-4 mb-4">
            <button
              onClick={() => setShowScheduleModal(true)}
              className="w-full bg-blue-600 text-white rounded-xl p-4 flex items-center justify-center gap-2 font-medium shadow-sm"
            >
              <Calendar className="w-5 h-5" />
              Schedule New Meeting
            </button>
          </div>
        )}

        {/* Upcoming Meetings */}
        <div className="mx-4 mb-4">
          <div className="flex justify-between items-center mb-3">
            <h2 className="font-semibold text-lg">Upcoming Meetings</h2>
            <span className={`${isPurple ? 'bg-purple-100 text-purple-700' : 'bg-blue-100 text-blue-700'} text-xs px-2 py-1 rounded-full`}>
              {upcomingMeetings.length}
            </span>
          </div>

          {upcomingMeetings.length === 0 ? (
            <div className="bg-white rounded-2xl p-8 shadow-sm text-center">
              <Calendar className="w-12 h-12 text-gray-300 mx-auto mb-3" />
              <p className="text-gray-500 text-sm">No upcoming meetings</p>
            </div>
          ) : (
            <div className="space-y-3">
              {upcomingMeetings.map((meeting) => {
                const daysUntil = getDaysUntil(meeting.date);
                return (
                  <div key={meeting.id} className="bg-white rounded-2xl p-4 shadow-sm">
                    <div className="flex items-start justify-between mb-3">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          <h3 className="font-medium text-sm">{meeting.title}</h3>
                          {meeting.type === 'virtual' && (
                            <span className="bg-green-100 text-green-700 text-xs px-2 py-0.5 rounded">
                              Virtual
                            </span>
                          )}
                        </div>
                        <div className="flex items-center gap-2 text-xs text-gray-500 mb-1">
                          <Calendar className="w-3.5 h-3.5" />
                          <span>{formatDate(meeting.date)} • {meeting.time}</span>
                        </div>
                        <div className="text-xs text-gray-500 mb-2">
                          Duration: {meeting.duration}
                        </div>
                        {userRole === 'supervisor' && meeting.level && (
                          <div className="flex items-center gap-2 flex-wrap mb-2">
                            {getLevelBadge(meeting.level)}
                            <span className={`text-xs px-2 py-0.5 rounded ${
                              meeting.studentType === 'project' ? 'bg-blue-100 text-blue-700' : meeting.studentType === 'others' ? 'bg-purple-100 text-purple-700' : 'bg-purple-100 text-purple-700'
                            }`}>
                              {meeting.studentType === 'project' ? 'Project' : meeting.studentType === 'others' ? 'Others' : 'Seminar'}
                            </span>
                          </div>
                        )}
                      </div>
                      <div className={`text-xs px-2 py-1 rounded ${
                        daysUntil === 'Today' ? 'bg-red-100 text-red-700' :
                        daysUntil === 'Tomorrow' ? 'bg-orange-100 text-orange-700' :
                        isPurple ? 'bg-purple-100 text-purple-700' : 'bg-blue-100 text-blue-700'
                      }`}>
                        {daysUntil}
                      </div>
                    </div>

                    <div className="flex items-center gap-3 mb-3 pb-3 border-b border-gray-100">
                      <div className={`w-10 h-10 ${isPurple ? 'bg-purple-100 text-purple-600' : 'bg-blue-100 text-blue-600'} rounded-full flex items-center justify-center text-sm font-medium`}>
                        {meeting.with.split(' ').map(n => n[0]).join('')}
                      </div>
                      <div>
                        <div className="text-sm font-medium">{meeting.with}</div>
                        <div className="text-xs text-gray-500">{meeting.withRole}</div>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 text-xs text-gray-600 mb-3">
                      <div className="flex items-center gap-1">
                        {meeting.type === 'physical' ? '📍' : '🌐'}
                        <span>{meeting.location}</span>
                      </div>
                    </div>

                    <div className="flex gap-2">
                      {meeting.type === 'virtual' && (
                        <button
                          onClick={() => setShowVideoCall(true)}
                          className={`flex-1 py-2 ${isPurple ? 'bg-purple-600' : 'bg-blue-600'} text-white rounded-lg text-xs font-medium flex items-center justify-center gap-1`}
                        >
                          <Video className="w-4 h-4" />
                          Join Meeting
                        </button>
                      )}
                      <button
                        onClick={() => {
                          setSelectedChat(meeting.id);
                          setCurrentPage('chat');
                        }}
                        className={`flex-1 py-2 ${isPurple ? 'bg-purple-50 text-purple-600' : 'bg-blue-50 text-blue-600'} rounded-lg text-xs font-medium flex items-center justify-center gap-1`}
                      >
                        <MessageSquare className="w-4 h-4" />
                        Message
                      </button>
                      {(userRole === 'supervisor' || userRole === 'admin') && (
                        <button className="px-3 py-2 border border-gray-200 rounded-lg text-gray-600">
                          <MoreVertical className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Completed Meetings */}
        {completedMeetings.length > 0 && (
          <div className="mx-4 mb-4">
            <div className="flex justify-between items-center mb-3">
              <h2 className="font-semibold text-lg">Past Meetings</h2>
              <span className="bg-gray-100 text-gray-700 text-xs px-2 py-1 rounded-full">
                {completedMeetings.length}
              </span>
            </div>

            <div className="space-y-3">
              {completedMeetings.slice(0, 3).map((meeting) => (
                <div key={meeting.id} className="bg-white rounded-2xl p-4 shadow-sm opacity-75">
                  <div className="flex items-start justify-between mb-2">
                    <div className="flex-1">
                      <h3 className="font-medium text-sm mb-1">{meeting.title}</h3>
                      <div className="flex items-center gap-2 text-xs text-gray-500">
                        <Calendar className="w-3.5 h-3.5" />
                        <span>{formatDate(meeting.date)} • {meeting.time}</span>
                      </div>
                    </div>
                    <span className="bg-green-100 text-green-700 text-xs px-2 py-1 rounded">
                      Completed
                    </span>
                  </div>
                  <div className="flex items-center gap-2 mt-2">
                    <div className="w-8 h-8 bg-gray-100 rounded-full flex items-center justify-center text-gray-600 text-xs">
                      {meeting.with.split(' ').map(n => n[0]).join('')}
                    </div>
                    <div className="text-xs text-gray-600">{meeting.with}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    );
  };

  const renderAdminStudents = () => {
    return (
      <div className="pb-20">
        {/* Header */}
        <div className="bg-gradient-to-br from-blue-600 to-blue-500 text-white p-6 rounded-b-3xl">
          <div className="flex items-center gap-3 mb-4">
            <button onClick={() => setCurrentPage('dashboard')}>
              <ChevronRight className="w-6 h-6 rotate-180" />
            </button>
            <h1 className="text-xl flex-1">Manage Students</h1>
          </div>

          {/* Search */}
          <div className="relative">
            <Search className="w-5 h-5 absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              placeholder="Search students..."
              className="w-full pl-10 pr-4 py-3 rounded-lg text-gray-900"
            />
          </div>
        </div>

        {/* Assignment filter row */}
        <div className="flex gap-2 px-4 pt-4 bg-gray-50 overflow-x-auto">
          {(['all', 'assigned', 'unassigned'] as const).map(f => (
            <button key={f} onClick={() => setAdminStudentFilter(f)}
              className={`px-3 py-1.5 rounded-lg text-xs whitespace-nowrap flex-shrink-0 font-medium transition-colors ${
                adminStudentFilter === f
                  ? f === 'assigned' ? 'bg-green-600 text-white' : f === 'unassigned' ? 'bg-red-500 text-white' : 'bg-blue-600 text-white'
                  : 'bg-white text-gray-600'
              }`}>
              {f === 'all' ? `All (${activeStudents.length})` : f === 'assigned' ? `Assigned (${activeStudents.filter(s => s.supervisor).length})` : `Unassigned (${activeStudents.filter(s => !s.supervisor).length})`}
            </button>
          ))}
        </div>

        {/* Level category filter row */}
        <div className="flex gap-2 px-4 py-3 bg-gray-50 overflow-x-auto border-b border-gray-200">
          <button onClick={() => setAdminLevelFilter('')}
            className={`px-3 py-1.5 rounded-full text-xs whitespace-nowrap flex-shrink-0 font-medium transition-colors ${!adminLevelFilter ? 'bg-gray-800 text-white' : 'bg-white text-gray-600'}`}>
            All Levels
          </button>
          {LEVEL_ORDER.map(lv => {
            const count = activeStudents.filter(s => s.level === lv).length;
            if (!count) return null;
            return (
              <button key={lv} onClick={() => setAdminLevelFilter(lv)}
                className={`px-3 py-1.5 rounded-full text-xs whitespace-nowrap flex-shrink-0 font-medium transition-colors ${adminLevelFilter === lv ? `${LEVEL_COLORS[lv]} text-white` : 'bg-white text-gray-600'}`}>
                {LEVEL_LABELS[lv]} ({count})
              </button>
            );
          })}
        </div>

        {/* Students List — grouped by level when no level filter active */}
        <div className="px-4 pt-4 pb-4 space-y-6">
          {(adminLevelFilter ? [adminLevelFilter] : LEVEL_ORDER.filter(lv => filteredActiveStudents.some(s => s.level === lv))).map(lv => {
            const group = filteredActiveStudents.filter(s => s.level === lv);
            if (!group.length) return null;
            return (
              <div key={lv}>
                {/* Section header */}
                <div className="flex items-center gap-2 mb-3">
                  <div className={`w-3 h-3 rounded-full ${LEVEL_COLORS[lv] ?? 'bg-gray-400'}`} />
                  <h3 className="text-sm font-semibold text-gray-700">{LEVEL_LABELS[lv] ?? lv}</h3>
                  <span className="text-xs text-gray-400 ml-1">{group.length} student{group.length !== 1 ? 's' : ''}</span>
                  <div className="flex-1 h-px bg-gray-200" />
                </div>
                <div className="space-y-3">
                  {group.map(student => (
                    <div key={student.id} className="bg-white rounded-2xl p-4 shadow-sm">
                      <div className="flex items-start gap-3">
                        <div className={`w-11 h-11 rounded-full flex items-center justify-center text-white flex-shrink-0 text-sm font-semibold ${LEVEL_COLORS[student.level] ?? 'bg-gray-500'}`}>
                          {student.name.split(' ').map(n => n[0]).join('')}
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 mb-1 flex-wrap">
                            <span className="font-medium text-sm">{student.name}</span>
                            <span className={`text-xs px-2 py-0.5 rounded-full ${student.type === 'project' ? 'bg-blue-100 text-blue-700' : student.type === 'others' ? 'bg-purple-100 text-purple-700' : 'bg-purple-100 text-purple-700'}`}>
                              {student.type === 'project' ? 'Project' : student.type === 'others' ? 'Others' : 'Seminar'}
                            </span>
                          </div>
                          <div className="text-xs text-gray-500 mb-1 truncate">{student.studentId} · {student.email}</div>
                          {student.supervisor ? (
                            <div className="flex items-center gap-2 mt-2">
                              <span className="text-xs text-gray-500">Supervisor:</span>
                              <span className="text-xs bg-green-100 text-green-700 px-2 py-0.5 rounded-full">{student.supervisor}</span>
                              <button onClick={() => { setSelectedStudentForAssign(student); setShowAssignModal(true); }} className="text-xs text-blue-600 ml-auto">Change</button>
                            </div>
                          ) : (
                            <div className="flex items-center gap-2 mt-2">
                              <span className="text-xs bg-red-100 text-red-600 px-2 py-0.5 rounded-full">No Supervisor</span>
                              <button onClick={() => { setSelectedStudentForAssign(student); setShowAssignModal(true); }} className="text-xs text-blue-600 ml-auto">Assign</button>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
          {filteredActiveStudents.length === 0 && (
            <div className="text-center py-10 text-gray-400 text-sm">No students match the selected filters.</div>
          )}
        </div>
      </div>
    );
  };

  const renderAdminSupervisors = () => {
    return (
      <div className="pb-20">
        {/* Header */}
        <div className="bg-gradient-to-br from-blue-600 to-blue-500 text-white p-6 rounded-b-3xl">
          <div className="flex items-center gap-3 mb-4">
            <button onClick={() => setCurrentPage('dashboard')}>
              <ChevronRight className="w-6 h-6 rotate-180" />
            </button>
            <h1 className="text-xl flex-1">Manage Supervisors</h1>
          </div>

          {/* Search */}
          <div className="relative">
            <Search className="w-5 h-5 absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              placeholder="Search supervisors..."
              className="w-full pl-10 pr-4 py-3 rounded-lg text-gray-900"
            />
          </div>
        </div>

        {/* Supervisors List */}
        <div className="p-4 space-y-3">
          {supervisors.map((supervisor) => {
            const total = supervisor.projectStudents + supervisor.seminarStudents;
            const percentage = (total / supervisor.maxCapacity) * 100;
            return (
              <div key={supervisor.id} className="bg-white rounded-2xl p-4 shadow-sm">
                <div className="flex items-start gap-3 mb-3">
                  <div className="w-12 h-12 bg-gradient-to-br from-green-600 to-green-500 rounded-full flex items-center justify-center text-white flex-shrink-0">
                    {supervisor.name.split(' ').map(n => n[0]).join('')}
                  </div>
                  <div className="flex-1">
                    <div className="font-medium mb-1">{supervisor.name}</div>
                    <div className="text-xs text-gray-500 mb-1">{supervisor.email}</div>
                    <div className="text-xs text-gray-500">{supervisor.phone}</div>
                  </div>
                </div>

                <div className="space-y-2 text-sm">
                  <div>
                    <div className="text-xs text-gray-500 mb-1">Specialization</div>
                    <div className="text-xs">{supervisor.specialization}</div>
                  </div>

                  <div className="grid grid-cols-3 gap-2 pt-2">
                    <div className="text-center p-2 bg-blue-50 rounded-lg">
                      <div className="text-lg">{supervisor.projectStudents}</div>
                      <div className="text-xs text-gray-600">Project</div>
                    </div>
                    <div className="text-center p-2 bg-purple-50 rounded-lg">
                      <div className="text-lg">{supervisor.seminarStudents}</div>
                      <div className="text-xs text-gray-600">Seminar</div>
                    </div>
                    <div className="text-center p-2 bg-gray-50 rounded-lg">
                      <div className="text-lg">{total}/{supervisor.maxCapacity}</div>
                      <div className="text-xs text-gray-600">Capacity</div>
                    </div>
                  </div>

                  <div className="pt-2">
                    <div className="flex justify-between items-center mb-1">
                      <span className="text-xs text-gray-600">Load</span>
                      <span className={`text-xs px-2 py-0.5 rounded ${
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
                </div>

                <div className="flex gap-2 mt-3 pt-3 border-t border-gray-100">
                  <button className="flex-1 text-blue-600 text-sm flex items-center justify-center gap-1 py-2">
                    <Eye className="w-4 h-4" />
                    View Details
                  </button>
                  <button className="flex-1 text-blue-600 text-sm flex items-center justify-center gap-1 py-2">
                    <Users className="w-4 h-4" />
                    View Students
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    );
  };

  const renderAdminAssign = () => {
    return (
      <div className="pb-20">
        {/* Header */}
        <div className="bg-gradient-to-br from-blue-600 to-blue-500 text-white p-6 rounded-b-3xl">
          <div className="flex items-center gap-3">
            <button onClick={() => setCurrentPage('dashboard')}>
              <ChevronRight className="w-6 h-6 rotate-180" />
            </button>
            <h1 className="text-xl flex-1">Assign Students to Supervisors</h1>
          </div>
        </div>

        <div className="p-4">
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-4">
            <div className="flex items-start gap-3">
              <div className="w-8 h-8 bg-blue-600 rounded-full flex items-center justify-center flex-shrink-0">
                <span className="text-white text-lg">ℹ</span>
              </div>
              <div className="text-sm text-blue-900">
                <p className="font-medium mb-1">Quick Assignment Guide</p>
                <p className="text-xs">Select a student from the list below and choose their supervisor. Check capacity before assigning.</p>
              </div>
            </div>
          </div>

          {/* Unassigned Students */}
          <div className="space-y-3">
            {activeStudents.filter(s => !s.supervisor).map((student) => (
              <div key={student.id} className="bg-white rounded-2xl p-4 shadow-sm">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center text-blue-600 text-sm">
                    {student.name.split(' ').map(n => n[0]).join('')}
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-medium">{student.name}</span>
                      <span className={`text-xs px-2 py-0.5 rounded ${
                        student.type === 'project'
                          ? 'bg-blue-100 text-blue-700'
                          : 'bg-purple-100 text-purple-700'
                      }`}>
                        {student.type}
                      </span>
                    </div>
                    <div className="text-xs text-gray-500">{student.studentId}</div>
                  </div>
                  <button
                    onClick={() => {
                      setSelectedStudentForAssign(student);
                      setShowAssignModal(true);
                    }}
                    className="px-3 py-2 bg-blue-600 text-white rounded-lg text-sm"
                  >
                    Assign
                  </button>
                </div>
              </div>
            ))}

            {activeStudents.filter(s => !s.supervisor).length === 0 && (
              <div className="text-center py-8 text-gray-500">
                <Check className="w-12 h-12 mx-auto mb-2 text-green-500" />
                <p className="text-sm">All students have been assigned supervisors!</p>
              </div>
            )}
          </div>
        </div>
      </div>
    );
  };

  // ─── Notifications Panel ───────────────────────────────────────────────────
  const renderNotificationsPanel = () => {
    if (!showNotifications) return null;
    const unread = notifications.filter(n => !n.read).length;
    return (
      <div className="fixed inset-0 z-50" onClick={() => setShowNotifications(false)}>
        <div className="absolute top-0 right-0 left-0 bg-white shadow-2xl rounded-b-3xl max-h-[80vh] overflow-y-auto" onClick={e => e.stopPropagation()}>
          <div className="flex items-center justify-between p-4 border-b border-gray-200">
            <div>
              <h2 className="font-semibold text-gray-900">Notifications</h2>
              {unread > 0 && <p className={`text-xs ${studentType === 'others' ? 'text-purple-600' : 'text-blue-600'}`}>{unread} unread</p>}
            </div>
            <div className="flex items-center gap-3">
              {unread > 0 && (
                <button
                  onClick={() => setNotifications(ns => ns.map(n => ({ ...n, read: true })))}
                  className={`text-xs ${studentType === 'others' ? 'text-purple-600' : 'text-blue-600'}`}
                >
                  Mark all read
                </button>
              )}
              <button onClick={() => setShowNotifications(false)}>
                <X className="w-5 h-5 text-gray-500" />
              </button>
            </div>
          </div>
          <div className="divide-y divide-gray-100">
            {notifications.map(n => (
              <div
                key={n.id}
                onClick={() => setNotifications(ns => ns.map(x => x.id === n.id ? { ...x, read: true } : x))}
                className={`flex items-start gap-3 p-4 cursor-pointer hover:bg-gray-50 transition-colors ${!n.read ? (studentType === 'others' ? 'bg-purple-50' : 'bg-blue-50') : ''}`}
              >
                <div className={`w-9 h-9 rounded-full flex items-center justify-center flex-shrink-0 ${!n.read ? (studentType === 'others' ? 'bg-purple-600' : 'bg-blue-600') : 'bg-gray-200'}`}>
                  <Bell className={`w-4 h-4 ${!n.read ? 'text-white' : 'text-gray-500'}`} />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-sm font-medium text-gray-900">{n.title}</p>
                    {!n.read && <div className={`w-2 h-2 ${studentType === 'others' ? 'bg-purple-600' : 'bg-blue-600'} rounded-full flex-shrink-0`} />}
                  </div>
                  <p className="text-xs text-gray-600 mt-0.5">{n.body}</p>
                  <p className="text-xs text-gray-400 mt-1">{n.time}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  };

  // ─── Admin User Management ─────────────────────────────────────────────────
  const renderAdminUsers = () => {
    const filtered = managedUsers.filter(u => {
      const matchesRole = userMgmtFilter === 'all' || u.role === userMgmtFilter;
      const matchesSearch = !userMgmtSearch || u.name.toLowerCase().includes(userMgmtSearch.toLowerCase()) || u.email.toLowerCase().includes(userMgmtSearch.toLowerCase());
      return matchesRole && matchesSearch;
    });

    const openCreate = () => {
      setEditingUser(null);
      setUserForm({ name: '', email: '', phone: '', role: 'student', department: '', studentId: '', password: '', confirmPassword: '' });
      setUserFormErrors({});
      setShowUserModal(true);
    };

    const openEdit = (u: ManagedUser) => {
      setEditingUser(u);
      setUserForm({ name: u.name, email: u.email, phone: u.phone, role: u.role, department: u.department || '', studentId: u.studentId || '', password: '', confirmPassword: '' });
      setUserFormErrors({});
      setShowUserModal(true);
    };

    const saveUser = () => {
      const errs: Record<string, string> = {};
      if (!userForm.name.trim()) errs.name = 'Name is required';
      if (!userForm.email.trim() || !/\S+@\S+\.\S+/.test(userForm.email)) errs.email = 'Valid email is required';
      if (!userForm.phone.trim()) errs.phone = 'Phone is required';
      if (!editingUser && !userForm.password) errs.password = 'Password is required for new users';
      if (!editingUser && userForm.password !== userForm.confirmPassword) errs.confirmPassword = 'Passwords do not match';
      setUserFormErrors(errs);
      if (Object.keys(errs).length > 0) return;

      if (editingUser) {
        setManagedUsers(us => us.map(u => u.id === editingUser.id ? {
          ...u, name: userForm.name, email: userForm.email, phone: userForm.phone,
          role: userForm.role, department: userForm.department, studentId: userForm.studentId,
        } : u));
      } else {
        const newUser: ManagedUser = {
          id: String(Date.now()), name: userForm.name, email: userForm.email, phone: userForm.phone,
          role: userForm.role, status: 'active', createdAt: new Date().toISOString().split('T')[0],
          department: userForm.department || undefined, studentId: userForm.studentId || undefined,
        };
        setManagedUsers(us => [...us, newUser]);
      }
      setShowUserModal(false);
    };

    const toggleStatus = (id: string) => {
      setManagedUsers(us => us.map(u => u.id === id ? { ...u, status: u.status === 'active' ? 'inactive' : 'active' } : u));
    };

    const changeRole = (id: string, role: ManagedUser['role']) => {
      setManagedUsers(us => us.map(u => u.id === id ? { ...u, role } : u));
    };

    const deleteUser = (id: string) => {
      setManagedUsers(us => us.filter(u => u.id !== id));
      setShowDeleteConfirm(null);
    };

    const savePassword = (id: string) => {
      if (!newPassword || newPassword !== confirmNewPassword) return;
      setShowPasswordChange(null);
      setNewPassword('');
      setConfirmNewPassword('');
    };

    const roleBadge = (role: ManagedUser['role']) => {
      const map = {
        student: 'bg-blue-100 text-blue-700',
        supervisor: 'bg-green-100 text-green-700',
        admin: 'bg-red-100 text-red-700',
      };
      return <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${map[role]}`}>{role.charAt(0).toUpperCase() + role.slice(1)}</span>;
    };

    return (
      <div className="pb-20 bg-gray-50 min-h-screen">
        {/* Header */}
        <div className="bg-gradient-to-br from-blue-600 to-blue-500 text-white p-6 rounded-b-3xl">
          <div className="flex items-center gap-3 mb-4">
            <button onClick={() => setCurrentPage('dashboard')}>
              <ChevronRight className="w-6 h-6 rotate-180" />
            </button>
            <h1 className="text-xl flex-1">User Management</h1>
            <button
              onClick={openCreate}
              className="bg-white text-blue-600 text-sm px-3 py-1.5 rounded-lg font-medium"
            >
              + New User
            </button>
          </div>
          <div className="relative">
            <Search className="w-5 h-5 absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              placeholder="Search by name or email..."
              value={userMgmtSearch}
              onChange={e => setUserMgmtSearch(e.target.value)}
              className="w-full pl-10 pr-4 py-3 rounded-lg text-gray-900 text-sm"
            />
          </div>
        </div>

        {/* Stats Row */}
        <div className="grid grid-cols-4 gap-2 p-4">
          {(['all', 'student', 'supervisor', 'admin'] as const).map(f => {
            const count = f === 'all' ? managedUsers.length : managedUsers.filter(u => u.role === f).length;
            const colors: Record<string, string> = { all: 'bg-blue-600', student: 'bg-blue-500', supervisor: 'bg-green-500', admin: 'bg-red-500' };
            return (
              <button key={f} onClick={() => setUserMgmtFilter(f)}
                className={`rounded-xl p-2 text-center transition-all ${userMgmtFilter === f ? `${colors[f]} text-white shadow` : 'bg-white text-gray-600 shadow-sm'}`}>
                <div className="text-lg font-bold">{count}</div>
                <div className="text-xs capitalize">{f === 'all' ? 'All' : f + 's'}</div>
              </button>
            );
          })}
        </div>

        {/* User List */}
        <div className="px-4 space-y-3">
          {filtered.length === 0 && (
            <div className="text-center py-12 text-gray-400 text-sm">No users match your search.</div>
          )}
          {filtered.map(u => (
            <div key={u.id} className="bg-white rounded-2xl p-4 shadow-sm">
              <div className="flex items-start gap-3">
                <div className={`w-11 h-11 rounded-full flex items-center justify-center text-white text-sm font-semibold flex-shrink-0 ${u.role === 'admin' ? 'bg-red-500' : u.role === 'supervisor' ? 'bg-green-600' : 'bg-blue-600'}`}>
                  {u.name.split(' ').map(n => n[0]).join('').slice(0, 2)}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap mb-1">
                    <span className="font-medium text-sm">{u.name}</span>
                    {roleBadge(u.role)}
                    <span className={`text-xs px-2 py-0.5 rounded-full ${u.status === 'active' ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500'}`}>
                      {u.status}
                    </span>
                  </div>
                  <p className="text-xs text-gray-500 truncate">{u.email}</p>
                  <p className="text-xs text-gray-400">{u.phone}</p>
                  {u.studentId && <p className="text-xs text-gray-400">ID: {u.studentId}</p>}
                  {u.department && <p className="text-xs text-gray-400">Dept: {u.department}</p>}
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex flex-wrap gap-2 mt-3 pt-3 border-t border-gray-100">
                <button onClick={() => openEdit(u)} className="flex items-center gap-1 text-xs bg-blue-50 text-blue-600 px-3 py-1.5 rounded-lg hover:bg-blue-100 transition-colors">
                  <User className="w-3.5 h-3.5" /> Edit Info
                </button>
                <button onClick={() => { setShowPasswordChange(u.id); setNewPassword(''); setConfirmNewPassword(''); }}
                  className="flex items-center gap-1 text-xs bg-orange-50 text-orange-600 px-3 py-1.5 rounded-lg hover:bg-orange-100 transition-colors">
                  <Lock className="w-3.5 h-3.5" /> Password
                </button>
                {/* Role change */}
                <select
                  value={u.role}
                  onChange={e => changeRole(u.id, e.target.value as ManagedUser['role'])}
                  className="text-xs bg-purple-50 text-purple-700 px-2 py-1.5 rounded-lg border-0 outline-none cursor-pointer"
                >
                  <option value="student">Student</option>
                  <option value="supervisor">Supervisor</option>
                  <option value="admin">Admin</option>
                </select>
                <button onClick={() => toggleStatus(u.id)}
                  className={`flex items-center gap-1 text-xs px-3 py-1.5 rounded-lg transition-colors ${u.status === 'active' ? 'bg-gray-100 text-gray-600 hover:bg-gray-200' : 'bg-green-50 text-green-600 hover:bg-green-100'}`}>
                  {u.status === 'active' ? 'Deactivate' : 'Activate'}
                </button>
                <button onClick={() => setShowDeleteConfirm(u.id)}
                  className="flex items-center gap-1 text-xs bg-red-50 text-red-600 px-3 py-1.5 rounded-lg hover:bg-red-100 transition-colors ml-auto">
                  <X className="w-3.5 h-3.5" /> Delete
                </button>
              </div>

              {/* Inline password change form */}
              {showPasswordChange === u.id && (
                <div className="mt-3 p-3 bg-orange-50 rounded-xl border border-orange-200">
                  <p className="text-xs font-medium text-orange-800 mb-2">Set New Password for {u.name}</p>
                  <input type="password" placeholder="New password" value={newPassword} onChange={e => setNewPassword(e.target.value)}
                    className="w-full px-3 py-2 border border-orange-200 rounded-lg text-sm mb-2 focus:outline-none focus:ring-2 focus:ring-orange-400" />
                  <input type="password" placeholder="Confirm new password" value={confirmNewPassword} onChange={e => setConfirmNewPassword(e.target.value)}
                    className="w-full px-3 py-2 border border-orange-200 rounded-lg text-sm mb-2 focus:outline-none focus:ring-2 focus:ring-orange-400" />
                  {newPassword && newPassword !== confirmNewPassword && <p className="text-xs text-red-500 mb-2">Passwords do not match</p>}
                  <div className="flex gap-2">
                    <button onClick={() => setShowPasswordChange(null)} className="flex-1 py-1.5 border border-gray-300 rounded-lg text-xs text-gray-600">Cancel</button>
                    <button onClick={() => savePassword(u.id)} disabled={!newPassword || newPassword !== confirmNewPassword}
                      className="flex-1 py-1.5 bg-orange-600 text-white rounded-lg text-xs disabled:opacity-50">Save Password</button>
                  </div>
                </div>
              )}

              {/* Inline delete confirm */}
              {showDeleteConfirm === u.id && (
                <div className="mt-3 p-3 bg-red-50 rounded-xl border border-red-200">
                  <p className="text-xs font-medium text-red-800 mb-2">Delete {u.name}? This cannot be undone.</p>
                  <div className="flex gap-2">
                    <button onClick={() => setShowDeleteConfirm(null)} className="flex-1 py-1.5 border border-gray-300 rounded-lg text-xs text-gray-600">Cancel</button>
                    <button onClick={() => deleteUser(u.id)} className="flex-1 py-1.5 bg-red-600 text-white rounded-lg text-xs">Delete</button>
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>

        {/* Create / Edit User Modal */}
        {showUserModal && (
          <div className="fixed inset-0 bg-black/50 z-50 flex items-end justify-center">
            <div className="bg-white w-full max-w-md rounded-t-3xl max-h-[90vh] overflow-y-auto">
              <div className="flex items-center justify-between p-4 border-b border-gray-200 sticky top-0 bg-white">
                <h2 className="font-semibold">{editingUser ? 'Edit User' : 'Create New User'}</h2>
                <button onClick={() => setShowUserModal(false)}><X className="w-5 h-5 text-gray-500" /></button>
              </div>
              <div className="p-4 space-y-4">
                {/* Role selector */}
                <div>
                  <label className="text-xs text-gray-600 mb-1 block">Role</label>
                  <div className="grid grid-cols-3 gap-2">
                    {(['student', 'supervisor', 'admin'] as const).map(r => (
                      <button key={r} type="button" onClick={() => setUserForm(f => ({ ...f, role: r }))}
                        className={`py-2 rounded-lg text-sm capitalize transition-all ${userForm.role === r ? 'bg-blue-600 text-white' : 'bg-gray-100 text-gray-600'}`}>
                        {r}
                      </button>
                    ))}
                  </div>
                </div>
                <div>
                  <label className="text-xs text-gray-600 mb-1 block">Full Name</label>
                  <input value={userForm.name} onChange={e => setUserForm(f => ({ ...f, name: e.target.value }))}
                    placeholder="e.g. John Doe" className="w-full px-3 py-2.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-400" />
                  {userFormErrors.name && <p className="text-xs text-red-500 mt-1">{userFormErrors.name}</p>}
                </div>
                <div>
                  <label className="text-xs text-gray-600 mb-1 block">Email</label>
                  <input type="email" value={userForm.email} onChange={e => setUserForm(f => ({ ...f, email: e.target.value }))}
                    placeholder="user@uniben.edu" className="w-full px-3 py-2.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-400" />
                  {userFormErrors.email && <p className="text-xs text-red-500 mt-1">{userFormErrors.email}</p>}
                </div>
                <div>
                  <label className="text-xs text-gray-600 mb-1 block">Phone</label>
                  <input value={userForm.phone} onChange={e => setUserForm(f => ({ ...f, phone: e.target.value }))}
                    placeholder="+234 800 000 0000" className="w-full px-3 py-2.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-400" />
                  {userFormErrors.phone && <p className="text-xs text-red-500 mt-1">{userFormErrors.phone}</p>}
                </div>
                {userForm.role === 'student' && (
                  <div>
                    <label className="text-xs text-gray-600 mb-1 block">Student ID</label>
                    <input value={userForm.studentId} onChange={e => setUserForm(f => ({ ...f, studentId: e.target.value }))}
                      placeholder="PSC2200000" className="w-full px-3 py-2.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-400" />
                  </div>
                )}
                {(userForm.role === 'supervisor' || userForm.role === 'admin') && (
                  <div>
                    <label className="text-xs text-gray-600 mb-1 block">Department</label>
                    <input value={userForm.department} onChange={e => setUserForm(f => ({ ...f, department: e.target.value }))}
                      placeholder="Computer Science" className="w-full px-3 py-2.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-400" />
                  </div>
                )}
                {!editingUser && (
                  <>
                    <div>
                      <label className="text-xs text-gray-600 mb-1 block">Password</label>
                      <input type="password" value={userForm.password} onChange={e => setUserForm(f => ({ ...f, password: e.target.value }))}
                        placeholder="Min. 6 characters" className="w-full px-3 py-2.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-400" />
                      {userFormErrors.password && <p className="text-xs text-red-500 mt-1">{userFormErrors.password}</p>}
                    </div>
                    <div>
                      <label className="text-xs text-gray-600 mb-1 block">Confirm Password</label>
                      <input type="password" value={userForm.confirmPassword} onChange={e => setUserForm(f => ({ ...f, confirmPassword: e.target.value }))}
                        placeholder="Repeat password" className="w-full px-3 py-2.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-400" />
                      {userFormErrors.confirmPassword && <p className="text-xs text-red-500 mt-1">{userFormErrors.confirmPassword}</p>}
                    </div>
                  </>
                )}
                <div className="flex gap-3 pt-2">
                  <button onClick={() => setShowUserModal(false)} className="flex-1 py-3 border border-gray-300 rounded-xl text-sm text-gray-600">Cancel</button>
                  <button onClick={saveUser} className="flex-1 py-3 bg-blue-600 text-white rounded-xl text-sm font-medium">
                    {editingUser ? 'Save Changes' : 'Create User'}
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    );
  };

  const renderAssignModal = () => {
    if (!showAssignModal || !selectedStudentForAssign) return null;

    return (
      <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
        <div className="bg-white rounded-2xl w-full max-w-md max-h-[80vh] overflow-y-auto">
          <div className="p-4 border-b border-gray-200 flex justify-between items-center sticky top-0 bg-white">
            <h2 className="font-semibold">Assign Supervisor</h2>
            <button onClick={() => {
              setShowAssignModal(false);
              setSelectedStudentForAssign(null);
            }}>
              <X className="w-6 h-6" />
            </button>
          </div>

          <div className="p-4">
            {/* Student Info */}
            <div className="bg-gray-50 rounded-lg p-3 mb-4">
              <div className="text-xs text-gray-600 mb-1">Student</div>
              <div className="font-medium">{selectedStudentForAssign.name}</div>
              <div className="text-sm text-gray-600">{selectedStudentForAssign.studentId}</div>
              <span className={`inline-block mt-2 text-xs px-2 py-1 rounded ${
                selectedStudentForAssign.type === 'project' ? 'bg-blue-100 text-blue-700' : selectedStudentForAssign.type === 'others' ? 'bg-purple-100 text-purple-700' : 'bg-purple-100 text-purple-700'
              }`}>
                {selectedStudentForAssign.type === 'project' ? 'Project Student' : selectedStudentForAssign.type === 'others' ? 'Others' : 'Seminar Student'}
              </span>
            </div>

            {/* Available Supervisors */}
            <div className="space-y-3">
              <div className="text-sm font-medium mb-2">Select Supervisor</div>
              {supervisors.map((supervisor) => {
                const total = supervisor.projectStudents + supervisor.seminarStudents;
                const percentage = (total / supervisor.maxCapacity) * 100;
                const isFull = percentage >= 100;

                return (
                  <button
                    key={supervisor.id}
                    onClick={() => !isFull && handleAssignSupervisor(selectedStudentForAssign.id, supervisor.id)}
                    disabled={isFull}
                    className={`w-full text-left p-3 rounded-lg border-2 transition-all ${
                      isFull
                        ? 'border-gray-200 bg-gray-50 opacity-50 cursor-not-allowed'
                        : 'border-gray-200 hover:border-blue-600 hover:bg-blue-50'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-2">
                      <div className="font-medium text-sm">{supervisor.name}</div>
                      <span className={`text-xs px-2 py-1 rounded ${
                        percentage >= 90 ? 'bg-red-100 text-red-700' :
                        percentage >= 70 ? 'bg-orange-100 text-orange-700' :
                        'bg-green-100 text-green-700'
                      }`}>
                        {total}/{supervisor.maxCapacity}
                      </span>
                    </div>
                    <div className="text-xs text-gray-600 mb-2">{supervisor.specialization}</div>
                    <div className="flex gap-2 text-xs">
                      <span className="bg-blue-50 text-blue-700 px-2 py-1 rounded">
                        {supervisor.projectStudents} Project
                      </span>
                      <span className="bg-purple-50 text-purple-700 px-2 py-1 rounded">
                        {supervisor.seminarStudents} Seminar
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    );
  };

  const renderSupervisorStudents = () => {
    return (
      <div className="pb-20">
        {/* Header */}
        <div className="bg-gradient-to-br from-blue-600 to-blue-500 text-white p-6 rounded-b-3xl">
          <h1 className="text-xl mb-4">My Students</h1>

          {/* Search */}
          <div className="relative">
            <Search className="w-5 h-5 absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              placeholder="Search students..."
              className="w-full pl-10 pr-4 py-3 rounded-lg text-gray-900"
            />
          </div>
        </div>

        {/* Type filter row */}
        <div className="flex gap-2 px-4 pt-4 bg-gray-50 overflow-x-auto">
          {(['all', 'project', 'seminar', 'others'] as const).map(f => (
            <button key={f} onClick={() => setSupTypeFilter(f)}
              className={`px-3 py-1.5 rounded-lg text-xs whitespace-nowrap flex-shrink-0 font-medium transition-colors ${
                supTypeFilter === f
                  ? f === 'project' ? 'bg-blue-600 text-white' : f === 'seminar' ? 'bg-purple-600 text-white' : f === 'others' ? 'bg-purple-500 text-white' : 'bg-gray-800 text-white'
                  : 'bg-white text-gray-600'
              }`}>
              {f === 'all' ? `All (${studentsWork.length})` : f === 'project' ? `Project (${studentsWork.filter(s => s.type === 'project').length})` : f === 'seminar' ? `Seminar (${studentsWork.filter(s => s.type === 'seminar').length})` : `Others (${studentsWork.filter(s => s.type === 'others').length})`}
            </button>
          ))}
        </div>

        {/* Level filter row */}
        <div className="flex gap-2 px-4 py-3 bg-gray-50 overflow-x-auto border-b border-gray-200">
          <button onClick={() => setSupLevelFilter('')}
            className={`px-3 py-1.5 rounded-full text-xs whitespace-nowrap flex-shrink-0 font-medium transition-colors ${!supLevelFilter ? 'bg-gray-800 text-white' : 'bg-white text-gray-600'}`}>
            All Levels
          </button>
          {LEVEL_ORDER.map(lv => {
            const count = studentsWork.filter(s => s.level === lv).length;
            if (!count) return null;
            return (
              <button key={lv} onClick={() => setSupLevelFilter(lv)}
                className={`px-3 py-1.5 rounded-full text-xs whitespace-nowrap flex-shrink-0 font-medium transition-colors ${supLevelFilter === lv ? `${LEVEL_COLORS[lv]} text-white` : 'bg-white text-gray-600'}`}>
                {LEVEL_LABELS[lv]} ({count})
              </button>
            );
          })}
        </div>

        {/* Students — grouped by level */}
        <div className="px-4 pt-4 pb-4 space-y-6">
          {(supLevelFilter ? [supLevelFilter] : LEVEL_ORDER.filter(lv => filteredStudentsWork.some(s => s.level === lv))).map(lv => {
            const group = filteredStudentsWork.filter(s => s.level === lv);
            if (!group.length) return null;
            return (
              <div key={lv}>
                <div className="flex items-center gap-2 mb-3">
                  <div className={`w-3 h-3 rounded-full ${LEVEL_COLORS[lv] ?? 'bg-gray-400'}`} />
                  <h3 className="text-sm font-semibold text-gray-700">{LEVEL_LABELS[lv] ?? lv}</h3>
                  <span className="text-xs text-gray-400 ml-1">{group.length} student{group.length !== 1 ? 's' : ''}</span>
                  <div className="flex-1 h-px bg-gray-200" />
                </div>
                <div className="space-y-3">
                  {group.map(student => {
                    const pendingCount = student.submissions.filter(s => s.status === 'Pending').length;
                    return (
                      <div key={student.id} className="bg-white rounded-2xl p-4 shadow-sm">
                        <div className="flex items-start gap-3 mb-3">
                          <div className={`w-11 h-11 rounded-full flex items-center justify-center text-white flex-shrink-0 text-sm font-semibold ${LEVEL_COLORS[student.level] ?? 'bg-blue-600'}`}>
                            {student.name.split(' ').map(n => n[0]).join('')}
                          </div>
                          <div className="flex-1">
                            <div className="flex items-center gap-2 mb-1 flex-wrap">
                              <span className="font-medium text-sm">{student.name}</span>
                              <span className={`text-xs px-2 py-0.5 rounded-full ${student.type === 'project' ? 'bg-blue-100 text-blue-700' : student.type === 'others' ? 'bg-purple-100 text-purple-700' : 'bg-purple-100 text-purple-700'}`}>
                                {student.type === 'project' ? 'Project' : student.type === 'others' ? 'Others' : 'Seminar'}
                              </span>
                            </div>
                            <div className="text-xs text-gray-500 mb-2">{student.studentId}</div>
                            <div className="text-xs text-gray-600 mb-2 line-clamp-2">{student.projectTitle}</div>
                            <div className="mb-2">
                              <div className="flex justify-between items-center mb-1">
                                <span className="text-xs text-gray-500">Progress</span>
                                <span className="text-xs font-medium text-gray-700">{student.progress}%</span>
                              </div>
                              <div className="w-full bg-gray-100 rounded-full h-1.5">
                                <div className={`${LEVEL_COLORS[student.level] ?? 'bg-blue-600'} rounded-full h-1.5`} style={{ width: `${student.progress}%` }} />
                              </div>
                            </div>
                            <div className="flex items-center gap-3 text-xs text-gray-500">
                              <span>{student.submissions.length} submissions</span>
                              {pendingCount > 0 && <span className="bg-orange-100 text-orange-700 px-2 py-0.5 rounded-full">{pendingCount} pending</span>}
                              <span className="ml-auto">{student.lastActivity}</span>
                            </div>
                          </div>
                        </div>
                        <button onClick={() => { setSelectedStudentWork(student); setCurrentPage('student-work'); }}
                          className={`w-full py-2 text-white rounded-xl text-sm font-medium hover:opacity-90 transition-opacity ${LEVEL_COLORS[student.level] ?? 'bg-blue-600'}`}>
                          Review Work
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })}
          {filteredStudentsWork.length === 0 && (
            <div className="text-center py-10 text-gray-400 text-sm">No students match the selected filters.</div>
          )}
        </div>
      </div>
    );
  };

  const renderStudentWork = () => {
    if (!selectedStudentWork) return null;

    return (
      <div className="pb-20">
        {/* Header */}
        <div className="bg-gradient-to-br from-blue-600 to-blue-500 text-white p-6 rounded-b-3xl">
          <div className="flex items-center gap-3 mb-4">
            <button onClick={() => setCurrentPage('supervisor-students')}>
              <ChevronRight className="w-6 h-6 rotate-180" />
            </button>
            <div className="flex-1">
              <h1 className="text-xl mb-1">{selectedStudentWork.name}</h1>
              <p className="text-sm text-blue-100">{selectedStudentWork.studentId}</p>
            </div>
          </div>

          <div className="bg-white/10 backdrop-blur-sm rounded-xl p-3">
            <div className="flex items-center gap-2 mb-2">
              <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${
                selectedStudentWork.type === 'project' ? 'bg-blue-300/30 text-white' :
                selectedStudentWork.type === 'others' ? 'bg-purple-300/30 text-white' :
                'bg-purple-300/30 text-white'
              }`}>
                {selectedStudentWork.type === 'project' ? 'Project Student' : selectedStudentWork.type === 'others' ? 'Others (Intern/Researcher)' : 'Seminar Student'}
              </span>
            </div>
            <div className="text-sm mb-1">{selectedStudentWork.projectTitle}</div>
            <div className="flex justify-between items-center mb-2">
              <span className="text-xs">Overall Progress</span>
              <span className="text-lg">{selectedStudentWork.progress}%</span>
            </div>
            <div className="w-full bg-white/20 rounded-full h-2">
              <div
                className="bg-white rounded-full h-2"
                style={{ width: `${selectedStudentWork.progress}%` }}
              ></div>
            </div>
            {selectedStudentWork.githubRepo && (
              <a
                href={selectedStudentWork.githubRepo}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-2 mt-3 bg-black/30 hover:bg-black/40 rounded-xl px-3 py-2.5 transition-colors"
              >
                <svg className="w-4 h-4 text-white flex-shrink-0" viewBox="0 0 24 24" fill="currentColor"><path d="M12 0C5.37 0 0 5.37 0 12c0 5.3 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61-.546-1.385-1.335-1.755-1.335-1.755-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 21.795 24 17.295 24 12c0-6.63-5.37-12-12-12"/></svg>
                <div className="flex-1 min-w-0">
                  <div className="text-[10px] text-white/60 uppercase tracking-wide">GitHub Repository</div>
                  <div className="text-xs text-white font-medium truncate">{selectedStudentWork.githubRepo.replace('https://github.com/', '')}</div>
                </div>
                <Eye className="w-3.5 h-3.5 text-white/60 flex-shrink-0" />
              </a>
            )}
          </div>
        </div>

        {/* Submissions */}
        <div className="p-4">
          <div className="flex justify-between items-center mb-4">
            <h2 className="font-semibold">Submissions</h2>
            <span className="text-sm text-gray-600">
              {selectedStudentWork.submissions.length} total
            </span>
          </div>

          <div className="space-y-3">
            {selectedStudentWork.submissions.map((doc) => (
              <div key={doc.id} className="bg-white rounded-2xl p-4 shadow-sm">
                <div className="flex items-start justify-between mb-3">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <FileText className="w-4 h-4 text-blue-600" />
                      <span className="font-medium text-sm">{doc.title}</span>
                    </div>
                    <div className="text-xs text-gray-500 mb-2">{doc.filename}</div>
                    <div className="text-xs text-gray-500 mb-2">Uploaded: {doc.date}</div>
                  </div>

                  <div className="flex flex-col items-end gap-2">
                    {doc.status === 'Approved' && (
                      <span className="bg-green-500 text-white text-xs px-3 py-1 rounded-full flex items-center gap-1">
                        <Check className="w-3 h-3" />
                        Approved
                      </span>
                    )}
                    {doc.status === 'Pending' && (
                      <span className="bg-orange-500 text-white text-xs px-3 py-1 rounded-full">
                        Pending Review
                      </span>
                    )}
                    {doc.status === 'Needs Revision' && (
                      <span className="bg-red-500 text-white text-xs px-3 py-1 rounded-full flex items-center gap-1">
                        <X className="w-3 h-3" />
                        Revision
                      </span>
                    )}
                  </div>
                </div>

                {/* Student's submitted Google Doc link */}
                {doc.googleDocLink && (
                  <a
                    href={doc.googleDocLink}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-2 text-xs text-blue-700 bg-blue-50 border border-blue-200 rounded-lg px-3 py-2 mb-2 hover:bg-blue-100 transition-colors"
                  >
                    <div className="w-5 h-5 bg-blue-600 rounded flex items-center justify-center flex-shrink-0">
                      <FileText className="w-3 h-3 text-white" />
                    </div>
                    <span className="flex-1 font-medium">Open Student's Google Doc</span>
                    <Eye className="w-3.5 h-3.5 flex-shrink-0" />
                  </a>
                )}

                {/* Supervisor's already-sent annotated link */}
                {doc.supervisorDocLink && (
                  <a
                    href={doc.supervisorDocLink}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-2 text-xs text-purple-700 bg-purple-50 border border-purple-200 rounded-lg px-3 py-2 mb-2 hover:bg-purple-100 transition-colors"
                  >
                    <div className="w-5 h-5 bg-purple-600 rounded flex items-center justify-center flex-shrink-0">
                      <FileText className="w-3 h-3 text-white" />
                    </div>
                    <span className="flex-1 font-medium">Your Annotated Doc (sent)</span>
                    <Eye className="w-3.5 h-3.5 flex-shrink-0" />
                  </a>
                )}

                {doc.feedback && (
                  <div className="bg-gray-50 rounded-lg p-3 mb-3">
                    <div className="text-xs text-gray-500 mb-1 font-medium">Your Feedback:</div>
                    <div className="text-sm text-gray-700">{doc.feedback}</div>
                  </div>
                )}

                <div className="flex gap-2">
                  <button className="flex-1 text-blue-600 text-sm flex items-center justify-center gap-1 py-2 border border-blue-200 rounded-xl hover:bg-blue-50 transition-colors">
                    <Download className="w-4 h-4" />
                    Download
                  </button>
                  {(doc.status === 'Pending' || doc.status === 'Needs Revision') && (
                    <button
                      onClick={() => {
                        setSelectedDocument(doc);
                        setReviewDocLink('');
                        setShowReviewModal(true);
                      }}
                      className="flex-1 bg-blue-600 text-white text-sm flex items-center justify-center gap-1 py-2 rounded-xl hover:bg-blue-700 transition-colors"
                    >
                      Review
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Quick Actions */}
        <div className="mx-4 mb-4 bg-white rounded-2xl p-4 shadow-sm">
          <h3 className="font-semibold mb-3">Quick Actions</h3>
          <div className="grid grid-cols-2 gap-3">
            <button
              onClick={() => {
                setSelectedChat('1');
                setCurrentPage('chat');
              }}
              className="flex items-center gap-2 p-3 bg-blue-50 rounded-lg text-blue-600"
            >
              <MessageSquare className="w-5 h-5" />
              <span className="text-sm">Message</span>
            </button>
            <button
              onClick={() => setShowScheduleModal(true)}
              className="flex items-center gap-2 p-3 bg-purple-50 rounded-lg text-purple-600"
            >
              <Calendar className="w-5 h-5" />
              <span className="text-sm">Schedule Meet</span>
            </button>
          </div>
        </div>
      </div>
    );
  };

  const renderReviewModal = () => {
    if (!showReviewModal || !selectedDocument) return null;

    return (
      <div className="fixed inset-0 bg-black/50 flex items-end justify-center z-50">
        <div className="bg-white rounded-t-3xl w-full max-w-md max-h-[90vh] overflow-y-auto animate-slide-up">
          <div className="p-4 border-b border-gray-200 flex justify-between items-center sticky top-0 bg-white">
            <h2 className="font-semibold">Review Submission</h2>
            <button onClick={() => {
              setShowReviewModal(false);
              setSelectedDocument(null);
              setReviewComment('');
              setReviewAction('');
            }}>
              <X className="w-6 h-6" />
            </button>
          </div>

          <div className="p-4">
            {/* Document Info */}
            <div className="bg-gray-50 rounded-xl p-3 mb-4">
              <div className="text-xs text-gray-500 mb-1">Document</div>
              <div className="font-semibold text-sm">{selectedDocument.title}</div>
              <div className="text-xs text-gray-500 mt-0.5">{selectedDocument.filename}</div>
            </div>

            {/* Student's Google Doc link — open & annotate */}
            {selectedDocument.googleDocLink && (
              <div className="mb-4">
                <p className="text-xs font-semibold text-gray-600 mb-2 uppercase tracking-wide">Student's Google Doc</p>
                <a
                  href={selectedDocument.googleDocLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-3 p-3 bg-blue-50 border border-blue-200 rounded-xl hover:bg-blue-100 transition-colors"
                >
                  <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center flex-shrink-0">
                    <FileText className="w-4 h-4 text-white" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="text-sm font-medium text-blue-700 truncate">Open in Google Docs</div>
                    <div className="text-xs text-blue-500 truncate">{selectedDocument.googleDocLink}</div>
                  </div>
                  <Eye className="w-4 h-4 text-blue-600 flex-shrink-0" />
                </a>
                <p className="text-xs text-gray-400 mt-1.5">Click to open, add comments or suggestions directly in the document, then paste the link back below.</p>
              </div>
            )}

            {/* Review Actions */}
            <div className="mb-4">
              <label className="text-sm font-medium mb-2 block">Decision</label>
              <div className="flex gap-2">
                <button
                  onClick={() => setReviewAction('approve')}
                  className={`flex-1 py-3 rounded-lg border-2 transition-all ${
                    reviewAction === 'approve'
                      ? 'border-green-600 bg-green-50 text-green-700'
                      : 'border-gray-200 text-gray-600'
                  }`}
                >
                  <Check className="w-5 h-5 mx-auto mb-1" />
                  <div className="text-xs">Approve</div>
                </button>
                <button
                  onClick={() => setReviewAction('revise')}
                  className={`flex-1 py-3 rounded-lg border-2 transition-all ${
                    reviewAction === 'revise'
                      ? 'border-red-600 bg-red-50 text-red-700'
                      : 'border-gray-200 text-gray-600'
                  }`}
                >
                  <X className="w-5 h-5 mx-auto mb-1" />
                  <div className="text-xs">Needs Revision</div>
                </button>
              </div>
            </div>

            {/* Comment */}
            <div className="mb-4">
              <label className="text-sm font-medium mb-2 block">
                {reviewAction === 'approve' ? 'Feedback (Optional)' : 'What needs to be corrected?'}
              </label>
              <textarea
                value={reviewComment}
                onChange={(e) => setReviewComment(e.target.value)}
                placeholder={
                  reviewAction === 'approve'
                    ? 'Great work! You can proceed to the next chapter...'
                    : 'Please make the following corrections...'
                }
                className="w-full px-4 py-3 border border-gray-300 rounded-lg resize-none focus:outline-none focus:border-blue-600"
                rows={6}
              ></textarea>
            </div>

            {/* Supervisor's annotated Google Doc link */}
            <div className="mb-4">
              <label className="text-sm font-medium mb-1.5 block">Send Annotated Google Doc Link <span className="text-gray-400 font-normal">(optional)</span></label>
              <p className="text-xs text-gray-400 mb-2">After marking the student's doc, paste your annotated version link here so they can view your corrections directly.</p>
              <div className="relative">
                <div className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 bg-purple-600 rounded flex items-center justify-center">
                  <FileText className="w-3 h-3 text-white" />
                </div>
                <input
                  type="url"
                  value={reviewDocLink}
                  onChange={e => setReviewDocLink(e.target.value)}
                  placeholder="https://docs.google.com/document/d/..."
                  className="w-full pl-10 pr-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-purple-400 bg-gray-50 focus:bg-white"
                />
              </div>
            </div>

            {reviewAction === 'approve' && (
              <div className="mb-4 p-3 bg-green-50 border border-green-200 rounded-xl">
                <div className="flex items-start gap-2">
                  <Check className="w-4 h-4 text-green-600 flex-shrink-0 mt-0.5" />
                  <div className="text-sm text-green-900">Student will be notified and can proceed to the next chapter.</div>
                </div>
              </div>
            )}

            {reviewAction === 'revise' && (
              <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-xl">
                <div className="flex items-start gap-2">
                  <X className="w-4 h-4 text-red-600 flex-shrink-0 mt-0.5" />
                  <div className="text-sm text-red-900">Student will need to correct and resubmit this chapter before proceeding.</div>
                </div>
              </div>
            )}

            {/* Actions */}
            <div className="flex gap-2">
              <button
                onClick={() => {
                  setShowReviewModal(false);
                  setSelectedDocument(null);
                  setReviewComment('');
                  setReviewAction('');
                  setReviewDocLink('');
                }}
                className="flex-1 px-4 py-3 border border-gray-300 rounded-xl text-sm"
              >
                Cancel
              </button>
              <button
                onClick={handleSubmitReview}
                disabled={!reviewAction || (reviewAction === 'revise' && !reviewComment)}
                className={`flex-1 px-4 py-3 rounded-xl text-sm font-medium ${
                  !reviewAction || (reviewAction === 'revise' && !reviewComment)
                    ? 'bg-gray-200 text-gray-400 cursor-not-allowed'
                    : reviewAction === 'approve'
                    ? 'bg-green-600 text-white'
                    : 'bg-red-600 text-white'
                }`}
              >
                Submit Review
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  };

  const renderSettingsSubPage = () => {
    // Only use purple if user is a student with "others" type
    const isPurple = userRole === 'student' && studentType === 'others';

    const BackHeader = ({ title, subtitle }: { title: string; subtitle: string }) => (
      <div className={`bg-gradient-to-r ${isPurple ? 'from-purple-600 to-purple-700' : 'from-blue-600 to-blue-700'} text-white p-6 flex items-center gap-3`}>
        <button onClick={() => setSettingsSubPage('')} className="w-8 h-8 rounded-full bg-white/20 flex items-center justify-center">
          <ChevronRight className="w-5 h-5 rotate-180" />
        </button>
        <div>
          <h1 className="text-xl font-bold">{title}</h1>
          <p className={`${isPurple ? 'text-purple-100' : 'text-blue-100'} text-xs mt-0.5`}>{subtitle}</p>
        </div>
      </div>
    );

    if (settingsSubPage === 'change-password') {
      return (
        <div className="pb-20">
          <BackHeader title="Change Password" subtitle="Update your account password" />
          <div className="p-4 space-y-4">
            <div className="bg-white rounded-2xl shadow-sm p-4 space-y-4">
              <div>
                <label className="text-sm font-medium text-gray-700 block mb-1.5">Current Password</label>
                <input type="password" placeholder="Enter current password" className={`w-full border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 ${studentType === 'others' ? 'focus:ring-purple-500' : 'focus:ring-blue-500'}`} />
              </div>
              <div>
                <label className="text-sm font-medium text-gray-700 block mb-1.5">New Password</label>
                <input type="password" placeholder="Enter new password" className={`w-full border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 ${studentType === 'others' ? 'focus:ring-purple-500' : 'focus:ring-blue-500'}`} />
                <p className="text-xs text-gray-400 mt-1">Minimum 8 characters, include a number and symbol</p>
              </div>
              <div>
                <label className="text-sm font-medium text-gray-700 block mb-1.5">Confirm New Password</label>
                <input type="password" placeholder="Confirm new password" className={`w-full border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 ${studentType === 'others' ? 'focus:ring-purple-500' : 'focus:ring-blue-500'}`} />
              </div>
            </div>
            <button className={`w-full ${studentType === 'others' ? 'bg-purple-600 hover:bg-purple-700' : 'bg-blue-600 hover:bg-blue-700'} text-white py-3 rounded-2xl font-medium transition-colors`}>
              Update Password
            </button>
          </div>
        </div>
      );
    }

    if (settingsSubPage === 'edit-profile') {
      return (
        <div className="pb-20">
          <BackHeader title="Edit Profile" subtitle="Update your personal information" />
          <div className="p-4 space-y-4">
            <div className="bg-white rounded-2xl shadow-sm p-4 space-y-4">
              <div className="flex flex-col items-center gap-3 pb-4 border-b border-gray-100">
                <div className="relative">
                  {profilePhoto ? (
                    <img src={profilePhoto} alt="Profile" className="w-20 h-20 rounded-full object-cover" />
                  ) : (
                    <div className={`w-20 h-20 bg-gradient-to-br ${studentType === 'others' ? 'from-purple-500 to-purple-600' : 'from-blue-500 to-blue-600'} rounded-full flex items-center justify-center text-white text-2xl font-bold`}>
                      {userRole === 'student' ? 'JS' : userRole === 'supervisor' ? 'DR' : 'AD'}
                    </div>
                  )}
                  <div className={`absolute bottom-0 right-0 w-6 h-6 ${studentType === 'others' ? 'bg-purple-600' : 'bg-blue-600'} rounded-full flex items-center justify-center border-2 border-white`}>
                    <Upload className="w-3 h-3 text-white" />
                  </div>
                </div>
                <input
                  id="profile-photo-input"
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={e => {
                    const file = e.target.files?.[0];
                    if (file) {
                      const reader = new FileReader();
                      reader.onload = ev => setProfilePhoto(ev.target?.result as string);
                      reader.readAsDataURL(file);
                    }
                  }}
                />
                <button
                  onClick={() => document.getElementById('profile-photo-input')?.click()}
                  className={`text-sm ${studentType === 'others' ? 'text-purple-600' : 'text-blue-600'} font-medium`}
                >
                  Change Photo
                </button>
                {profilePhoto && (
                  <button onClick={() => setProfilePhoto(null)} className="text-xs text-red-500">
                    Remove Photo
                  </button>
                )}
              </div>
              <div>
                <label className="text-sm font-medium text-gray-700 block mb-1.5">Full Name</label>
                <input type="text" defaultValue={userRole === 'student' ? 'John Smith' : userRole === 'supervisor' ? 'Dr. Sarah Johnson' : 'Admin User'} className={`w-full border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 ${studentType === 'others' ? 'focus:ring-purple-500' : 'focus:ring-blue-500'}`} />
              </div>
              <div>
                <label className="text-sm font-medium text-gray-700 block mb-1.5">Email Address</label>
                <input type="email" defaultValue={email || 'user@university.edu'} className={`w-full border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 ${studentType === 'others' ? 'focus:ring-purple-500' : 'focus:ring-blue-500'}`} />
              </div>
              <div>
                <label className="text-sm font-medium text-gray-700 block mb-1.5">Phone Number</label>
                <input type="tel" placeholder="+234 000 0000 000" className={`w-full border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 ${studentType === 'others' ? 'focus:ring-purple-500' : 'focus:ring-blue-500'}`} />
              </div>
              {userRole === 'student' && (
                <div>
                  <label className="text-sm font-medium text-gray-700 block mb-1.5">Department</label>
                  <input type="text" defaultValue="Computer Science" className={`w-full border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 ${studentType === 'others' ? 'focus:ring-purple-500' : 'focus:ring-blue-500'}`} />
                </div>
              )}
              {userRole === 'supervisor' && (
                <div>
                  <label className="text-sm font-medium text-gray-700 block mb-1.5">Specialization</label>
                  <input type="text" defaultValue="Machine Learning & AI" className={`w-full border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 ${studentType === 'others' ? 'focus:ring-purple-500' : 'focus:ring-blue-500'}`} />
                </div>
              )}
            </div>
            <button className={`w-full ${studentType === 'others' ? 'bg-purple-600 hover:bg-purple-700' : 'bg-blue-600 hover:bg-blue-700'} text-white py-3 rounded-2xl font-medium transition-colors`}>
              Save Changes
            </button>
          </div>
        </div>
      );
    }

    if (settingsSubPage === 'email-preferences') {
      return (
        <div className="pb-20">
          <BackHeader title="Email Preferences" subtitle="Control which emails you receive" />
          <div className="p-4 space-y-4">
            <div className="bg-white rounded-2xl shadow-sm overflow-hidden">
              <div className="p-4 border-b border-gray-100">
                <p className="font-semibold text-gray-900 text-sm">Supervision Emails</p>
              </div>
              <div className="divide-y divide-gray-100">
                {[
                  { label: 'Feedback Received', desc: 'When your supervisor leaves feedback', on: true },
                  { label: 'Document Approved', desc: 'When a submission is approved', on: true },
                  { label: 'Revision Requested', desc: 'When revisions are requested', on: true },
                  { label: 'Meeting Scheduled', desc: 'When a new meeting is booked', on: true },
                  { label: 'Meeting Reminder', desc: '1 hour before scheduled meetings', on: false },
                ].map(item => (
                  <div key={item.label} className="p-4 flex items-center justify-between">
                    <div>
                      <p className="font-medium text-sm">{item.label}</p>
                      <p className="text-xs text-gray-500">{item.desc}</p>
                    </div>
                    <label className="relative inline-block w-11 h-6">
                      <input type="checkbox" className="opacity-0 w-0 h-0 peer" defaultChecked={item.on} />
                      <span className={`absolute cursor-pointer inset-0 bg-gray-300 rounded-full transition-all ${studentType === 'others' ? 'peer-checked:bg-purple-600' : 'peer-checked:bg-blue-600'} before:absolute before:content-[''] before:h-5 before:w-5 before:left-0.5 before:bottom-0.5 before:bg-white before:rounded-full before:transition-all peer-checked:before:translate-x-5`}></span>
                    </label>
                  </div>
                ))}
              </div>
            </div>
            <div className="bg-white rounded-2xl shadow-sm overflow-hidden">
              <div className="p-4 border-b border-gray-100">
                <p className="font-semibold text-gray-900 text-sm">System Emails</p>
              </div>
              <div className="divide-y divide-gray-100">
                {[
                  { label: 'Account Updates', desc: 'Important account changes', on: true },
                  { label: 'Weekly Digest', desc: 'Weekly summary of activity', on: false },
                  { label: 'Announcements', desc: 'University-wide announcements', on: true },
                ].map(item => (
                  <div key={item.label} className="p-4 flex items-center justify-between">
                    <div>
                      <p className="font-medium text-sm">{item.label}</p>
                      <p className="text-xs text-gray-500">{item.desc}</p>
                    </div>
                    <label className="relative inline-block w-11 h-6">
                      <input type="checkbox" className="opacity-0 w-0 h-0 peer" defaultChecked={item.on} />
                      <span className={`absolute cursor-pointer inset-0 bg-gray-300 rounded-full transition-all ${studentType === 'others' ? 'peer-checked:bg-purple-600' : 'peer-checked:bg-blue-600'} before:absolute before:content-[''] before:h-5 before:w-5 before:left-0.5 before:bottom-0.5 before:bg-white before:rounded-full before:transition-all peer-checked:before:translate-x-5`}></span>
                    </label>
                  </div>
                ))}
              </div>
            </div>
            <button className={`w-full ${studentType === 'others' ? 'bg-purple-600 hover:bg-purple-700' : 'bg-blue-600 hover:bg-blue-700'} text-white py-3 rounded-2xl font-medium transition-colors`}>
              Save Preferences
            </button>
          </div>
        </div>
      );
    }

    if (settingsSubPage === 'notifications') {
      return (
        <div className="pb-20">
          <BackHeader title="Notifications" subtitle="Configure how you get notified" />
          <div className="p-4 space-y-4">
            <div className="bg-white rounded-2xl shadow-sm overflow-hidden">
              <div className="p-4 border-b border-gray-100">
                <p className="font-semibold text-gray-900 text-sm">In-App Notifications</p>
              </div>
              <div className="divide-y divide-gray-100">
                {[
                  { label: 'New Messages', desc: 'When you receive a message', on: true },
                  { label: 'Document Feedback', desc: 'When feedback is added to your docs', on: true },
                  { label: 'Meeting Reminders', desc: 'Before scheduled meetings', on: true },
                  { label: 'Broadcast Messages', desc: 'Group announcements from supervisors', on: true },
                ].map(item => (
                  <div key={item.label} className="p-4 flex items-center justify-between">
                    <div>
                      <p className="font-medium text-sm">{item.label}</p>
                      <p className="text-xs text-gray-500">{item.desc}</p>
                    </div>
                    <label className="relative inline-block w-11 h-6">
                      <input type="checkbox" className="opacity-0 w-0 h-0 peer" defaultChecked={item.on} />
                      <span className={`absolute cursor-pointer inset-0 bg-gray-300 rounded-full transition-all ${studentType === 'others' ? 'peer-checked:bg-purple-600' : 'peer-checked:bg-blue-600'} before:absolute before:content-[''] before:h-5 before:w-5 before:left-0.5 before:bottom-0.5 before:bg-white before:rounded-full before:transition-all peer-checked:before:translate-x-5`}></span>
                    </label>
                  </div>
                ))}
              </div>
            </div>
            <div className="bg-white rounded-2xl shadow-sm overflow-hidden">
              <div className="p-4 border-b border-gray-100">
                <p className="font-semibold text-gray-900 text-sm">Notification Sound & Vibration</p>
              </div>
              <div className="divide-y divide-gray-100">
                {[
                  { label: 'Sound', desc: 'Play sound for notifications', on: true },
                  { label: 'Vibration', desc: 'Vibrate for notifications', on: false },
                  { label: 'Badge Count', desc: 'Show unread count on app icon', on: true },
                ].map(item => (
                  <div key={item.label} className="p-4 flex items-center justify-between">
                    <div>
                      <p className="font-medium text-sm">{item.label}</p>
                      <p className="text-xs text-gray-500">{item.desc}</p>
                    </div>
                    <label className="relative inline-block w-11 h-6">
                      <input type="checkbox" className="opacity-0 w-0 h-0 peer" defaultChecked={item.on} />
                      <span className={`absolute cursor-pointer inset-0 bg-gray-300 rounded-full transition-all ${studentType === 'others' ? 'peer-checked:bg-purple-600' : 'peer-checked:bg-blue-600'} before:absolute before:content-[''] before:h-5 before:w-5 before:left-0.5 before:bottom-0.5 before:bg-white before:rounded-full before:transition-all peer-checked:before:translate-x-5`}></span>
                    </label>
                  </div>
                ))}
              </div>
            </div>
            <button className={`w-full ${studentType === 'others' ? 'bg-purple-600 hover:bg-purple-700' : 'bg-blue-600 hover:bg-blue-700'} text-white py-3 rounded-2xl font-medium transition-colors`}>
              Save Settings
            </button>
          </div>
        </div>
      );
    }

    if (settingsSubPage === 'student-capacity') {
      return (
        <div className="pb-20">
          <BackHeader title="Student Capacity" subtitle="Set your maximum supervision load" />
          <div className="p-4 space-y-4">
            <div className="bg-white rounded-2xl shadow-sm p-4 space-y-4">
              <div>
                <label className="text-sm font-medium text-gray-700 block mb-1.5">Maximum Project Students</label>
                <input type="number" defaultValue={10} min={1} max={30} className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
              </div>
              <div>
                <label className="text-sm font-medium text-gray-700 block mb-1.5">Maximum Seminar Students</label>
                <input type="number" defaultValue={5} min={1} max={30} className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
              </div>
              <div className="bg-blue-50 rounded-xl p-3">
                <p className="text-xs text-blue-700 font-medium">Current Load</p>
                <p className="text-xs text-blue-600 mt-0.5">8 project students · 3 seminar students</p>
              </div>
            </div>
            <button className="w-full bg-blue-600 text-white py-3 rounded-2xl font-medium hover:bg-blue-700 transition-colors">
              Save Capacity
            </button>
          </div>
        </div>
      );
    }

    if (settingsSubPage === 'privacy-policy') {
      return (
        <div className="pb-20">
          <BackHeader title="Privacy Policy" subtitle="Last updated: January 2025" />
          <div className="p-4">
            <div className="bg-white rounded-2xl shadow-sm p-5 space-y-4 text-sm text-gray-700 leading-relaxed">
              {[
                { heading: '1. Information We Collect', body: 'We collect information you provide directly to us, such as your name, email address, student or staff ID, and academic records. We also collect data on how you use the platform, including document submissions, meeting schedules, and messages.' },
                { heading: '2. How We Use Your Information', body: 'Your information is used to facilitate supervision, track academic progress, schedule meetings, and enable communication between students and supervisors. We do not sell your data to third parties.' },
                { heading: '3. Data Storage & Security', body: 'All data is stored on university-managed servers with industry-standard encryption. Access is restricted to authorized personnel. You may request deletion of your account data at any time.' },
                { heading: '4. Cookies & Tracking', body: 'We use session cookies solely to maintain your login state. We do not use advertising trackers or third-party analytics.' },
                { heading: '5. Your Rights', body: 'You have the right to access, correct, or delete your personal data. Contact your institution\'s data protection officer to exercise these rights.' },
                { heading: '6. Contact', body: 'For privacy-related queries, email privacy@university.edu or visit the IT Services helpdesk.' },
              ].map(s => (
                <div key={s.heading}>
                  <p className="font-semibold text-gray-900 mb-1">{s.heading}</p>
                  <p>{s.body}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      );
    }

    if (settingsSubPage === 'terms-of-service') {
      return (
        <div className="pb-20">
          <BackHeader title="Terms of Service" subtitle="Last updated: January 2025" />
          <div className="p-4">
            <div className="bg-white rounded-2xl shadow-sm p-5 space-y-4 text-sm text-gray-700 leading-relaxed">
              {[
                { heading: '1. Acceptance of Terms', body: 'By using this platform you agree to be bound by these terms. If you do not agree, please do not use the service.' },
                { heading: '2. Permitted Use', body: 'This platform is for academic supervision purposes only. You may not use it for commercial purposes, to harass others, or to submit work that violates academic integrity policies.' },
                { heading: '3. User Responsibilities', body: 'You are responsible for maintaining the confidentiality of your login credentials. All submissions made under your account are your responsibility.' },
                { heading: '4. Intellectual Property', body: 'Documents and research submitted through the platform remain the intellectual property of the submitting student, subject to your institution\'s IP policy.' },
                { heading: '5. Termination', body: 'The university reserves the right to suspend or terminate access to the platform for violations of these terms or institutional policy.' },
                { heading: '6. Limitation of Liability', body: 'The platform is provided "as is". The university is not liable for any loss of data, academic harm, or service interruptions beyond its reasonable control.' },
              ].map(s => (
                <div key={s.heading}>
                  <p className="font-semibold text-gray-900 mb-1">{s.heading}</p>
                  <p>{s.body}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      );
    }

    return null;
  };

  const renderSettings = () => {
    if (settingsSubPage !== '') return renderSettingsSubPage();

    // Only use purple if user is a student with "others" type
    const isPurple = userRole === 'student' && studentType === 'others';

    return (
      <div className="pb-20">
        {/* Header */}
        <div className={`bg-gradient-to-r ${isPurple ? 'from-purple-600 to-purple-700' : 'from-blue-600 to-blue-700'} text-white p-6`}>
          <h1 className="text-2xl font-bold">Settings</h1>
          <p className={`${isPurple ? 'text-purple-100' : 'text-blue-100'} text-sm mt-1`}>Manage your account and preferences</p>
        </div>

        <div className="p-4 space-y-4">
          {/* Profile Section */}
          <div className="bg-white rounded-2xl shadow-sm overflow-hidden">
            <div className="p-4 border-b border-gray-200">
              <h2 className="font-semibold text-gray-900">Profile Information</h2>
              <p className="text-xs text-gray-500 mt-0.5">Update your personal details</p>
            </div>
            <div className="p-4 space-y-4">
              <div className="flex items-center gap-4">
                <div className="w-20 h-20 rounded-full overflow-hidden flex-shrink-0">
                  {profilePhoto ? (
                    <img src={profilePhoto} alt="Profile" className="w-full h-full object-cover" />
                  ) : (
                    <div className={`w-20 h-20 bg-gradient-to-br ${isPurple ? 'from-purple-500 to-purple-600' : 'from-blue-500 to-blue-600'} rounded-full flex items-center justify-center text-white text-2xl font-bold`}>
                      {userRole === 'student' ? 'JS' : userRole === 'supervisor' ? 'DR' : 'AD'}
                    </div>
                  )}
                </div>
                <div className="flex-1">
                  <h3 className="font-semibold">
                    {userRole === 'student' ? 'John Smith' : userRole === 'supervisor' ? 'Dr. Sarah Johnson' : 'Admin User'}
                  </h3>
                  <p className="text-sm text-gray-500">{email || 'user@university.edu'}</p>
                  {userRole === 'student' && (
                    <div className="flex items-center gap-2 mt-1">
                      <span className="text-xs px-2 py-0.5 rounded-full bg-orange-100 text-orange-700 font-medium">UG-FT</span>
                      <span className="text-xs px-2 py-0.5 rounded-full bg-blue-100 text-blue-700 font-medium">Project</span>
                    </div>
                  )}
                </div>
                <button onClick={() => setSettingsSubPage('edit-profile')} className={`px-4 py-2 border ${isPurple ? 'border-purple-600 text-purple-600 hover:bg-purple-50' : 'border-blue-600 text-blue-600 hover:bg-blue-50'} rounded-lg text-sm font-medium`}>
                  Edit
                </button>
              </div>

              {userRole === 'student' && (
                <div className="grid grid-cols-2 gap-3 pt-3 border-t border-gray-100">
                  <div>
                    <p className="text-xs text-gray-500">Student ID</p>
                    <p className="font-medium text-sm">{studentId || 'STU2024001'}</p>
                  </div>
                  <div>
                    <p className="text-xs text-gray-500">Department</p>
                    <p className="font-medium text-sm">Computer Science</p>
                  </div>
                  <div>
                    <p className="text-xs text-gray-500">Faculty</p>
                    <p className="font-medium text-sm">Engineering</p>
                  </div>
                  <div>
                    <p className="text-xs text-gray-500">Level</p>
                    <p className="font-medium text-sm">Undergraduate FT</p>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Account Settings */}
          <div className="bg-white rounded-2xl shadow-sm overflow-hidden">
            <div className="p-4 border-b border-gray-200">
              <h2 className="font-semibold text-gray-900">Account Settings</h2>
              <p className="text-xs text-gray-500 mt-0.5">Manage your account security</p>
            </div>
            <div className="divide-y divide-gray-100">
              <button onClick={() => setSettingsSubPage('change-password')} className="w-full p-4 flex items-center justify-between hover:bg-gray-50 transition-colors">
                <div className="flex items-center gap-3">
                  <div className={`w-10 h-10 ${isPurple ? 'bg-purple-50' : 'bg-blue-50'} rounded-full flex items-center justify-center`}>
                    <Lock className={`w-5 h-5 ${isPurple ? 'text-purple-600' : 'text-blue-600'}`} />
                  </div>
                  <div className="text-left">
                    <p className="font-medium text-sm">Change Password</p>
                    <p className="text-xs text-gray-500">Update your password</p>
                  </div>
                </div>
                <ChevronRight className="w-5 h-5 text-gray-400" />
              </button>
              <button onClick={() => setSettingsSubPage('email-preferences')} className="w-full p-4 flex items-center justify-between hover:bg-gray-50 transition-colors">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-green-50 rounded-full flex items-center justify-center">
                    <Mail className="w-5 h-5 text-green-600" />
                  </div>
                  <div className="text-left">
                    <p className="font-medium text-sm">Email Preferences</p>
                    <p className="text-xs text-gray-500">Manage email notifications</p>
                  </div>
                </div>
                <ChevronRight className="w-5 h-5 text-gray-400" />
              </button>
              <button onClick={() => setSettingsSubPage('notifications')} className="w-full p-4 flex items-center justify-between hover:bg-gray-50 transition-colors">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-purple-50 rounded-full flex items-center justify-center">
                    <Bell className="w-5 h-5 text-purple-600" />
                  </div>
                  <div className="text-left">
                    <p className="font-medium text-sm">Notifications</p>
                    <p className="text-xs text-gray-500">Configure notification settings</p>
                  </div>
                </div>
                <ChevronRight className="w-5 h-5 text-gray-400" />
              </button>
            </div>
          </div>

          {/* Preferences */}
          <div className="bg-white rounded-2xl shadow-sm overflow-hidden">
            <div className="p-4 border-b border-gray-200">
              <h2 className="font-semibold text-gray-900">Preferences</h2>
              <p className="text-xs text-gray-500 mt-0.5">Customize your experience</p>
            </div>
            <div className="divide-y divide-gray-100">
              <div className="p-4 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-gray-800 rounded-full flex items-center justify-center">
                    <svg className="w-5 h-5 text-yellow-300" fill="currentColor" viewBox="0 0 24 24">
                      <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
                    </svg>
                  </div>
                  <div>
                    <p className="font-medium text-sm">Dark Mode</p>
                    <p className="text-xs text-gray-500">Switch to dark appearance</p>
                  </div>
                </div>
                <label className="relative inline-block w-11 h-6">
                  <input
                    type="checkbox"
                    className="opacity-0 w-0 h-0 peer"
                    checked={darkMode}
                    onChange={e => setDarkMode(e.target.checked)}
                  />
                  <span className={`absolute cursor-pointer inset-0 bg-gray-300 rounded-full transition-all ${isPurple ? 'peer-checked:bg-purple-600' : 'peer-checked:bg-blue-600'} before:absolute before:content-[''] before:h-5 before:w-5 before:left-0.5 before:bottom-0.5 before:bg-white before:rounded-full before:transition-all peer-checked:before:translate-x-5`}></span>
                </label>
              </div>
              <div className="p-4 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-orange-50 rounded-full flex items-center justify-center">
                    <Bell className="w-5 h-5 text-orange-600" />
                  </div>
                  <div>
                    <p className="font-medium text-sm">Push Notifications</p>
                    <p className="text-xs text-gray-500">Receive push notifications</p>
                  </div>
                </div>
                <label className="relative inline-block w-11 h-6">
                  <input type="checkbox" className="opacity-0 w-0 h-0 peer" defaultChecked />
                  <span className="absolute cursor-pointer inset-0 bg-gray-300 rounded-full transition-all peer-checked:bg-blue-600 before:absolute before:content-[''] before:h-5 before:w-5 before:left-0.5 before:bottom-0.5 before:bg-white before:rounded-full before:transition-all peer-checked:before:translate-x-5"></span>
                </label>
              </div>
              <div className="p-4 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-blue-50 rounded-full flex items-center justify-center">
                    <MessageSquare className="w-5 h-5 text-blue-600" />
                  </div>
                  <div>
                    <p className="font-medium text-sm">Message Previews</p>
                    <p className="text-xs text-gray-500">Show message content in notifications</p>
                  </div>
                </div>
                <label className="relative inline-block w-11 h-6">
                  <input type="checkbox" className="opacity-0 w-0 h-0 peer" defaultChecked />
                  <span className="absolute cursor-pointer inset-0 bg-gray-300 rounded-full transition-all peer-checked:bg-blue-600 before:absolute before:content-[''] before:h-5 before:w-5 before:left-0.5 before:bottom-0.5 before:bg-white before:rounded-full before:transition-all peer-checked:before:translate-x-5"></span>
                </label>
              </div>
              <div className="p-4 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-indigo-50 rounded-full flex items-center justify-center">
                    <Video className="w-5 h-5 text-indigo-600" />
                  </div>
                  <div>
                    <p className="font-medium text-sm">Auto-join Meetings</p>
                    <p className="text-xs text-gray-500">Automatically join scheduled meetings</p>
                  </div>
                </div>
                <label className="relative inline-block w-11 h-6">
                  <input type="checkbox" className="opacity-0 w-0 h-0 peer" />
                  <span className="absolute cursor-pointer inset-0 bg-gray-300 rounded-full transition-all peer-checked:bg-blue-600 before:absolute before:content-[''] before:h-5 before:w-5 before:left-0.5 before:bottom-0.5 before:bg-white before:rounded-full before:transition-all peer-checked:before:translate-x-5"></span>
                </label>
              </div>
            </div>
          </div>

          {userRole === 'admin' && (
            <div className="bg-white rounded-2xl shadow-sm overflow-hidden">
              <div className="p-4 border-b border-gray-200">
                <h2 className="font-semibold text-gray-900">Administration</h2>
                <p className="text-xs text-gray-500 mt-0.5">System administration tools</p>
              </div>
              <div className="divide-y divide-gray-100">
                <button onClick={() => setCurrentPage('admin-users')} className="w-full p-4 flex items-center justify-between hover:bg-gray-50 transition-colors">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-red-50 rounded-full flex items-center justify-center">
                      <Users className="w-5 h-5 text-red-600" />
                    </div>
                    <div className="text-left">
                      <p className="font-medium text-sm">User Management</p>
                      <p className="text-xs text-gray-500">Create, edit & manage all users</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs bg-red-100 text-red-700 px-2 py-0.5 rounded-full">{managedUsers.length} users</span>
                    <ChevronRight className="w-5 h-5 text-gray-400" />
                  </div>
                </button>
                <button onClick={() => setCurrentPage('admin-students')} className="w-full p-4 flex items-center justify-between hover:bg-gray-50 transition-colors">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-blue-50 rounded-full flex items-center justify-center">
                      <User className="w-5 h-5 text-blue-600" />
                    </div>
                    <div className="text-left">
                      <p className="font-medium text-sm">Manage Students</p>
                      <p className="text-xs text-gray-500">View and assign students</p>
                    </div>
                  </div>
                  <ChevronRight className="w-5 h-5 text-gray-400" />
                </button>
                <button onClick={() => setCurrentPage('admin-supervisors')} className="w-full p-4 flex items-center justify-between hover:bg-gray-50 transition-colors">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-green-50 rounded-full flex items-center justify-center">
                      <User className="w-5 h-5 text-green-600" />
                    </div>
                    <div className="text-left">
                      <p className="font-medium text-sm">Manage Supervisors</p>
                      <p className="text-xs text-gray-500">View supervisor capacity</p>
                    </div>
                  </div>
                  <ChevronRight className="w-5 h-5 text-gray-400" />
                </button>
              </div>
            </div>
          )}

          {userRole === 'supervisor' && (
            <div className="bg-white rounded-2xl shadow-sm overflow-hidden">
              <div className="p-4 border-b border-gray-200">
                <h2 className="font-semibold text-gray-900">Supervision Settings</h2>
                <p className="text-xs text-gray-500 mt-0.5">Manage your supervision preferences</p>
              </div>
              <div className="divide-y divide-gray-100">
                <button onClick={() => setSettingsSubPage('student-capacity')} className="w-full p-4 flex items-center justify-between hover:bg-gray-50 transition-colors">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-green-50 rounded-full flex items-center justify-center">
                      <Users className="w-5 h-5 text-green-600" />
                    </div>
                    <div className="text-left">
                      <p className="font-medium text-sm">Student Capacity</p>
                      <p className="text-xs text-gray-500">Maximum students to supervise</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-medium text-gray-900">15</span>
                    <ChevronRight className="w-5 h-5 text-gray-400" />
                  </div>
                </button>
                <div className="p-4 flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-yellow-50 rounded-full flex items-center justify-center">
                      <Calendar className="w-5 h-5 text-yellow-600" />
                    </div>
                    <div>
                      <p className="font-medium text-sm">Auto-approve Meetings</p>
                      <p className="text-xs text-gray-500">Automatically approve meeting requests</p>
                    </div>
                  </div>
                  <label className="relative inline-block w-11 h-6">
                    <input type="checkbox" className="opacity-0 w-0 h-0 peer" />
                    <span className="absolute cursor-pointer inset-0 bg-gray-300 rounded-full transition-all peer-checked:bg-blue-600 before:absolute before:content-[''] before:h-5 before:w-5 before:left-0.5 before:bottom-0.5 before:bg-white before:rounded-full before:transition-all peer-checked:before:translate-x-5"></span>
                  </label>
                </div>
              </div>
            </div>
          )}

          {/* About */}
          <div className="bg-white rounded-2xl shadow-sm overflow-hidden">
            <div className="p-4 border-b border-gray-200">
              <h2 className="font-semibold text-gray-900">About</h2>
              <p className="text-xs text-gray-500 mt-0.5">App information and support</p>
            </div>
            <div className="divide-y divide-gray-100">
              <button onClick={() => setSettingsSubPage('privacy-policy')} className="w-full p-4 flex items-center justify-between hover:bg-gray-50 transition-colors">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-gray-50 rounded-full flex items-center justify-center">
                    <FileText className="w-5 h-5 text-gray-600" />
                  </div>
                  <div className="text-left">
                    <p className="font-medium text-sm">Privacy Policy</p>
                    <p className="text-xs text-gray-500">Read our privacy policy</p>
                  </div>
                </div>
                <ChevronRight className="w-5 h-5 text-gray-400" />
              </button>
              <button onClick={() => setSettingsSubPage('terms-of-service')} className="w-full p-4 flex items-center justify-between hover:bg-gray-50 transition-colors">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-gray-50 rounded-full flex items-center justify-center">
                    <FileText className="w-5 h-5 text-gray-600" />
                  </div>
                  <div className="text-left">
                    <p className="font-medium text-sm">Terms of Service</p>
                    <p className="text-xs text-gray-500">View terms and conditions</p>
                  </div>
                </div>
                <ChevronRight className="w-5 h-5 text-gray-400" />
              </button>
              <div className="p-4 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-gray-50 rounded-full flex items-center justify-center">
                    <Settings className="w-5 h-5 text-gray-600" />
                  </div>
                  <div className="text-left">
                    <p className="font-medium text-sm">App Version</p>
                    <p className="text-xs text-gray-500">Current version</p>
                  </div>
                </div>
                <span className="text-sm text-gray-500">v1.0.0</span>
              </div>
            </div>
          </div>

          {/* Logout Button */}
          <button
            onClick={() => {
              setIsLoggedIn(false);
              setCurrentPage('login');
            }}
            className="w-full p-4 bg-red-50 text-red-600 rounded-2xl font-medium flex items-center justify-center gap-2 hover:bg-red-100 transition-colors"
          >
            <LogOut className="w-5 h-5" />
            Logout
          </button>
        </div>
      </div>
    );
  };

  const renderStartMeetingModal = () => {
    if (!showStartMeetingModal) return null;

    // Get all upcoming virtual meetings for the supervisor
    const upcomingVirtualMeetings = meetings.filter(
      meeting => meeting.type === 'virtual' && meeting.status === 'upcoming'
    );

    const toggleStudentSelection = (meetingId: string) => {
      setSelectedStudentsForCall(prev => 
        prev.includes(meetingId) 
          ? prev.filter(id => id !== meetingId)
          : [...prev, meetingId]
      );
    };

    const selectAllStudents = () => {
      setSelectedStudentsForCall(upcomingVirtualMeetings.map(m => m.id));
    };

    const startMeeting = () => {
      setShowStartMeetingModal(false);
      setShowVideoCall(true);
      setSelectedStudentsForCall([]);
    };

    return (
      <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
        <div className="bg-white rounded-2xl w-full max-w-md max-h-[90vh] overflow-y-auto">
          <div className="p-4 border-b border-gray-200 flex justify-between items-center sticky top-0 bg-white">
            <h2 className="font-semibold">Start Virtual Meeting</h2>
            <button onClick={() => {
              setShowStartMeetingModal(false);
              setSelectedStudentsForCall([]);
            }}>
              <X className="w-5 h-5 text-gray-400" />
            </button>
          </div>

          <div className="p-4">
            {upcomingVirtualMeetings.length === 0 ? (
              <div className="text-center py-8">
                <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-3">
                  <Video className="w-8 h-8 text-gray-400" />
                </div>
                <p className="text-gray-500 text-sm">No upcoming virtual meetings scheduled</p>
                <button
                  onClick={() => {
                    setShowStartMeetingModal(false);
                    setCurrentPage('schedule');
                  }}
                  className="mt-4 px-4 py-2 bg-blue-600 text-white rounded-lg text-sm"
                >
                  Schedule a Meeting
                </button>
              </div>
            ) : (
              <>
                <div className="mb-4">
                  <p className="text-sm text-gray-600 mb-3">Select students to include in the meeting:</p>
                  <div className="space-y-2">
                    {upcomingVirtualMeetings.map(meeting => (
                      <label
                        key={meeting.id}
                        className="flex items-start gap-3 p-3 border border-gray-200 rounded-lg cursor-pointer hover:bg-gray-50 transition-colors"
                      >
                        <input
                          type="checkbox"
                          checked={selectedStudentsForCall.includes(meeting.id)}
                          onChange={() => toggleStudentSelection(meeting.id)}
                          className="mt-0.5 w-4 h-4 text-blue-600 rounded border-gray-300"
                        />
                        <div className="flex-1">
                          <div className="flex items-start justify-between gap-2">
                            <div>
                              <div className="font-medium text-sm">{meeting.with}</div>
                              <div className="text-xs text-gray-500">{meeting.studentId}</div>
                            </div>
                            <div className="flex items-center gap-1">
                              {meeting.level && (
                                <span className={`text-[10px] px-2 py-0.5 rounded-full font-medium ${
                                  meeting.level === 'phd' ? 'bg-purple-100 text-purple-700' :
                                  meeting.level === 'masters' ? 'bg-blue-100 text-blue-700' :
                                  meeting.level === 'postgraduate' ? 'bg-green-100 text-green-700' :
                                  meeting.level === 'undergraduate-ft' ? 'bg-orange-100 text-orange-700' :
                                  'bg-yellow-100 text-yellow-700'
                                }`}>
                                  {meeting.level === 'phd' ? 'PhD' :
                                   meeting.level === 'masters' ? 'MSc' :
                                   meeting.level === 'postgraduate' ? 'PG' :
                                   meeting.level === 'undergraduate-ft' ? 'UG-FT' :
                                   'UG-PT'}
                                </span>
                              )}
                              <span className={`text-[10px] px-2 py-0.5 rounded-full font-medium ${
                                meeting.studentType === 'project' ? 'bg-blue-100 text-blue-700' : meeting.studentType === 'others' ? 'bg-purple-100 text-purple-700' : 'bg-green-100 text-green-700'
                              }`}>
                                {meeting.studentType === 'project' ? 'Project' : meeting.studentType === 'others' ? 'Others' : 'Seminar'}
                              </span>
                            </div>
                          </div>
                          <div className="text-xs text-gray-600 mt-1">{meeting.title}</div>
                          <div className="flex items-center gap-3 mt-1 text-xs text-gray-500">
                            <span className="flex items-center gap-1">
                              <Calendar className="w-3 h-3" />
                              {new Date(meeting.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                            </span>
                            <span className="flex items-center gap-1">
                              <Clock className="w-3 h-3" />
                              {meeting.time}
                            </span>
                          </div>
                        </div>
                      </label>
                    ))}
                  </div>
                </div>

                <div className="flex gap-2">
                  <button
                    onClick={selectAllStudents}
                    className="flex-1 px-4 py-2 border border-blue-600 text-blue-600 rounded-lg text-sm font-medium hover:bg-blue-50"
                  >
                    Select All
                  </button>
                  <button
                    onClick={startMeeting}
                    disabled={selectedStudentsForCall.length === 0}
                    className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg text-sm font-medium disabled:bg-gray-300 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                  >
                    <Video className="w-4 h-4" />
                    Start Meeting ({selectedStudentsForCall.length})
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    );
  };

  const renderScheduleModal = () => {
    if (!showScheduleModal) return null;

    return (
      <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
        <div className="bg-white rounded-2xl w-full max-w-md max-h-[90vh] overflow-y-auto">
          <div className="p-4 border-b border-gray-200 flex justify-between items-center sticky top-0 bg-white">
            <h2 className="font-semibold">Schedule New Meeting</h2>
            <button onClick={() => setShowScheduleModal(false)}>
              <X className="w-5 h-5 text-gray-400" />
            </button>
          </div>

          <div className="p-4 space-y-4">
            <div>
              <label className="text-sm font-medium text-gray-700 mb-2 block">Meeting Title</label>
              <input
                type="text"
                className="w-full px-4 py-2 border border-gray-300 rounded-lg text-sm"
                placeholder="e.g. Chapter 3 Review Meeting"
              />
            </div>

            <div>
              <label className="text-sm font-medium text-gray-700 mb-2 block">Select Student</label>
              <select className="w-full px-4 py-2 border border-gray-300 rounded-lg text-sm">
                <option value="">Choose a student...</option>
                <option value="1">Tim (PSC2200000) - Project</option>
                <option value="2">Sarah Johnson (PSC2100045) - Seminar</option>
                <option value="3">Michael Chen (PSC2100089) - Project</option>
              </select>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-sm font-medium text-gray-700 mb-2 block">Date</label>
                <input
                  type="date"
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg text-sm"
                />
              </div>
              <div>
                <label className="text-sm font-medium text-gray-700 mb-2 block">Time</label>
                <input
                  type="time"
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg text-sm"
                />
              </div>
            </div>

            <div>
              <label className="text-sm font-medium text-gray-700 mb-2 block">Duration</label>
              <select className="w-full px-4 py-2 border border-gray-300 rounded-lg text-sm">
                <option value="30">30 minutes</option>
                <option value="45">45 minutes</option>
                <option value="60">1 hour</option>
                <option value="90">1.5 hours</option>
                <option value="120">2 hours</option>
              </select>
            </div>

            <div>
              <label className="text-sm font-medium text-gray-700 mb-2 block">Meeting Type</label>
              <div className="flex gap-2">
                <button className="flex-1 py-2 bg-blue-600 text-white rounded-lg text-sm font-medium">
                  Physical
                </button>
                <button className="flex-1 py-2 border border-gray-200 text-gray-600 rounded-lg text-sm font-medium">
                  Virtual
                </button>
              </div>
            </div>

            <div>
              <label className="text-sm font-medium text-gray-700 mb-2 block">Location</label>
              <input
                type="text"
                className="w-full px-4 py-2 border border-gray-300 rounded-lg text-sm"
                placeholder="e.g. CS Dept. Office, Room 301"
              />
            </div>

            <div className="bg-blue-50 border border-blue-200 rounded-lg p-3">
              <div className="flex items-start gap-2">
                <Video className="w-4 h-4 text-blue-600 mt-0.5 flex-shrink-0" />
                <div className="text-xs text-blue-700">
                  <span className="font-medium">Virtual meetings</span> will use the in-app video call feature. Participants can join directly from their meeting details.
                </div>
              </div>
            </div>

            <div>
              <label className="text-sm font-medium text-gray-700 mb-2 block">Notes (Optional)</label>
              <textarea
                className="w-full px-4 py-2 border border-gray-300 rounded-lg resize-none text-sm"
                rows={3}
                placeholder="Add any notes or agenda items..."
              ></textarea>
            </div>

            <div className="flex gap-2 pt-2">
              <button
                onClick={() => setShowScheduleModal(false)}
                className="flex-1 px-4 py-3 border border-gray-300 rounded-lg text-sm font-medium"
              >
                Cancel
              </button>
              <button
                onClick={() => setShowScheduleModal(false)}
                className="flex-1 px-4 py-3 bg-blue-600 text-white rounded-lg text-sm font-medium"
              >
                Schedule Meeting
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  };

  const renderBroadcastModal = () => {
    if (!showBroadcast) return null;

    return (
      <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
        <div className="bg-white rounded-2xl w-full max-w-md">
          <div className="p-4 border-b border-gray-200 flex justify-between items-center">
            <h2 className="font-semibold">Broadcast Message</h2>
            <button onClick={() => setShowBroadcast(false)}>
              <X className="w-6 h-6" />
            </button>
          </div>
          <div className="p-4 space-y-4">
            <div>
              <label className="text-sm font-medium text-gray-700 mb-2 block">Academic Level</label>
              <div className="grid grid-cols-2 gap-2">
                {[
                  { value: 'all', label: 'All Levels' },
                  { value: 'undergraduate-ft', label: 'UG Full-Time' },
                  { value: 'undergraduate-pt', label: 'UG Part-Time' },
                  { value: 'postgraduate', label: 'Postgraduate' },
                  { value: 'masters', label: "Master's" },
                  { value: 'phd', label: 'PhD' },
                ].map(opt => (
                  <button key={opt.value}
                    onClick={() => setBroadcastLevel(opt.value)}
                    className={`px-3 py-2 rounded-lg text-xs font-medium border transition-colors text-left ${
                      broadcastLevel === opt.value
                        ? 'bg-blue-600 text-white border-blue-600'
                        : 'bg-white text-gray-600 border-gray-200 hover:border-blue-300'
                    }`}>
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>
            <div>
              <label className="text-sm font-medium text-gray-700 mb-2 block">Student Type</label>
              <div className="flex gap-2">
                {[
                  { value: 'all', label: 'All Types' },
                  { value: 'project', label: 'Project' },
                  { value: 'seminar', label: 'Seminar' },
                ].map(opt => (
                  <button key={opt.value}
                    onClick={() => setBroadcastType(opt.value)}
                    className={`flex-1 py-2 rounded-lg text-xs font-medium border transition-colors ${
                      broadcastType === opt.value
                        ? opt.value === 'seminar' ? 'bg-purple-600 text-white border-purple-600'
                          : opt.value === 'project' ? 'bg-blue-600 text-white border-blue-600'
                          : 'bg-gray-800 text-white border-gray-800'
                        : 'bg-white text-gray-600 border-gray-200 hover:border-gray-400'
                    }`}>
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>
            <div className="bg-gray-50 rounded-lg px-3 py-2 text-xs text-gray-500">
              Sending to: <span className="font-medium text-gray-700">
                {broadcastLevel === 'all' ? 'All Levels' : {
                  'undergraduate-ft': 'UG Full-Time',
                  'undergraduate-pt': 'UG Part-Time',
                  'postgraduate': 'Postgraduate',
                  'masters': "Master's",
                  'phd': 'PhD',
                }[broadcastLevel]}
                {' · '}
                {broadcastType === 'all' ? 'All Types' : broadcastType === 'project' ? 'Project Students' : 'Seminar Students'}
              </span>
            </div>
            <div>
              <label className="text-sm font-medium text-gray-700 mb-2 block">Subject</label>
              <input
                type="text"
                className="w-full px-4 py-2 border border-gray-300 rounded-lg text-sm"
                placeholder="e.g. Important submission deadline reminder"
              />
            </div>
            <div>
              <label className="text-sm font-medium text-gray-700 mb-2 block">Message</label>
              <textarea
                className="w-full px-4 py-2 border border-gray-300 rounded-lg resize-none text-sm"
                rows={4}
                placeholder="Type your broadcast message here..."
              ></textarea>
            </div>
            <div className="flex gap-2">
              <button
                onClick={() => setShowBroadcast(false)}
                className="flex-1 px-4 py-3 border border-gray-300 rounded-lg text-sm"
              >
                Cancel
              </button>
              <button
                onClick={() => setShowBroadcast(false)}
                className="flex-1 px-4 py-3 bg-blue-600 text-white rounded-lg text-sm font-medium"
              >
                Send Broadcast
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  };

  // Countdown for resend cooldown — lives at component level (no hooks-in-functions)
  useEffect(() => {
    if (verifyResendCooldown <= 0) return;
    const t = setTimeout(() => setVerifyResendCooldown(c => c - 1), 1000);
    return () => clearTimeout(t);
  }, [verifyResendCooldown]);

  // ─── Verification Screen ───────────────────────────────────────────────────
  const handleVerify = () => {
    if (enteredCode === verificationCode) {
      if (verifyType === 'registration') {
        // Add welcome notification for registration
        const welcomeNotif = {
          id: String(Date.now()),
          title: 'Welcome to Project Supervision!',
          body: `Hi ${pendingUserName}, your account has been successfully created. You can now log in.`,
          time: 'Just now',
          read: false,
        };
        setNotifications(ns => [welcomeNotif, ...ns]);
        setShowVerify(false);
        setCurrentPage('login');
        setRegStep(1);
        setRegForm({ firstName: '', lastName: '', email: '', phone: '', matNo: '', department: '', faculty: '', level: '', studentCategory: '', password: '', confirmPassword: '' });
      } else {
        // Login verification successful
        setUserRole(pendingLoginRole);
        // Set studentType based on loginType
        if (loginType === 'others') {
          setStudentType('others');
        }
        setIsLoggedIn(true);
        setShowVerify(false);
        setCurrentPage('dashboard');
        
        // Add login notification
        const loginNotif = {
          id: String(Date.now()),
          title: pendingLoginRole === 'admin' ? 'Welcome Back, Admin!' : 'Welcome Back!',
          body: pendingLoginRole === 'admin' 
            ? 'You have successfully signed in as administrator.' 
            : `You have successfully signed in as ${pendingLoginRole}.`,
          time: 'Just now',
          read: false,
        };
        setNotifications(ns => [loginNotif, ...ns]);
        
        // Clear login form
        setEmail('');
        setPassword('');
      }
    } else {
      setVerifyError('Incorrect code. Please try again.');
    }
  };

  const handleResend = () => {
    if (verifyResendCooldown > 0) return;
    const code = String(Math.floor(100000 + Math.random() * 900000));
    setVerificationCode(code);
    setEnteredCode('');
    setVerifyError('');
    setVerifyResendCooldown(60);
    
    // Simulate sending email with new verification code
    simulateEmailSend(
      pendingUserEmail,
      verifyType === 'login' 
        ? 'Login Verification Code - Project Supervision System' 
        : 'Registration Verification Code - Project Supervision System',
      code,
      verifyType
    );
    
    // Add notification for verification code resent
    const resendNotif = {
      id: String(Date.now()),
      title: 'Verification Code Resent',
      body: `A new 6-digit verification code has been sent to ${pendingUserEmail}.`,
      time: 'Just now',
      read: false,
    };
    setNotifications(ns => [resendNotif, ...ns]);
  };

  const renderVerify = () => {
    return (
      <VerifyPage
        verificationCode={verificationCode}
        enteredCode={enteredCode}
        setEnteredCode={setEnteredCode}
        verifyError={verifyError}
        setVerifyError={setVerifyError}
        pendingUserEmail={pendingUserEmail}
        verifyResendCooldown={verifyResendCooldown}
        onVerify={handleVerify}
        onResend={handleResend}
        onBackToRegister={() => { 
          if (verifyType === 'login') {
            setCurrentPage('login');
          } else {
            setCurrentPage('register');
          }
          setShowVerify(false);
        }}
        verifyType={verifyType}
      />
    );
  };

  // Show login/register pages if not logged in
  if (!isLoggedIn) {
    if (currentPage === 'register') return renderRegister();
    if (currentPage === 'verify') return renderVerify();
    return renderLogin();
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Main Content */}
      {currentPage === 'dashboard' && renderDashboard()}
      {currentPage === 'project' && renderProject()}
      {currentPage === 'messages' && renderMessages()}
      {currentPage === 'chat' && renderChat()}
      {currentPage === 'archive' && renderArchive()}
      {currentPage === 'schedule' && renderSchedule()}
      {currentPage === 'settings' && renderSettings()}
      {currentPage === 'admin-students' && renderAdminStudents()}
      {currentPage === 'admin-supervisors' && renderAdminSupervisors()}
      {currentPage === 'admin-assign' && renderAdminAssign()}
      {currentPage === 'admin-users' && renderAdminUsers()}
      {currentPage === 'supervisor-students' && renderSupervisorStudents()}
      {currentPage === 'student-work' && renderStudentWork()}

      {/* Bottom Navigation */}
      {currentPage !== 'chat' && currentPage !== 'admin-students' && currentPage !== 'admin-supervisors' && currentPage !== 'admin-assign' && currentPage !== 'admin-users' && currentPage !== 'student-work' && (
        <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 px-4 py-2 flex justify-around items-center">
          <button
            onClick={() => setCurrentPage('dashboard')}
            className={`flex flex-col items-center gap-1 py-2 ${currentPage === 'dashboard' ? (studentType === 'others' ? 'text-purple-600' : 'text-blue-600') : 'text-gray-500'}`}
          >
            <Home className="w-6 h-6" />
            <span className="text-xs">Dashboard</span>
          </button>
          {userRole === 'student' && (
            <>
              <button
                onClick={() => setCurrentPage('project')}
                className={`flex flex-col items-center gap-1 py-2 ${currentPage === 'project' ? (studentType === 'others' ? 'text-purple-600' : 'text-blue-600') : 'text-gray-500'}`}
              >
                <FileText className="w-6 h-6" />
                <span className="text-xs">{studentType === 'others' ? 'Research' : 'Project'}</span>
              </button>
              <button
                onClick={() => setCurrentPage('schedule')}
                className={`flex flex-col items-center gap-1 py-2 ${currentPage === 'schedule' ? (studentType === 'others' ? 'text-purple-600' : 'text-blue-600') : 'text-gray-500'}`}
              >
                <Calendar className="w-6 h-6" />
                <span className="text-xs">Schedule</span>
              </button>
              <button
                onClick={() => setCurrentPage('messages')}
                className={`flex flex-col items-center gap-1 py-2 ${currentPage === 'messages' ? (studentType === 'others' ? 'text-purple-600' : 'text-blue-600') : 'text-gray-500'}`}
              >
                <MessageSquare className="w-6 h-6" />
                <span className="text-xs">Messages</span>
              </button>
            </>
          )}
          {userRole === 'supervisor' && (
            <>
              <button
                onClick={() => setCurrentPage('supervisor-students')}
                className={`flex flex-col items-center gap-1 py-2 ${currentPage === 'supervisor-students' ? 'text-blue-600' : 'text-gray-500'}`}
              >
                <Users className="w-6 h-6" />
                <span className="text-xs">Students</span>
              </button>
              <button
                onClick={() => setCurrentPage('schedule')}
                className={`flex flex-col items-center gap-1 py-2 ${currentPage === 'schedule' ? 'text-blue-600' : 'text-gray-500'}`}
              >
                <Calendar className="w-6 h-6" />
                <span className="text-xs">Schedule</span>
              </button>
              <button
                onClick={() => setCurrentPage('messages')}
                className={`flex flex-col items-center gap-1 py-2 ${currentPage === 'messages' ? 'text-blue-600' : 'text-gray-500'}`}
              >
                <MessageSquare className="w-6 h-6" />
                <span className="text-xs">Messages</span>
              </button>
            </>
          )}
          {(userRole === 'supervisor' || userRole === 'admin') && (
            <button
              onClick={() => setCurrentPage('archive')}
              className={`flex flex-col items-center gap-1 py-2 ${currentPage === 'archive' ? 'text-blue-600' : 'text-gray-500'}`}
            >
              <Archive className="w-6 h-6" />
              <span className="text-xs">Archive</span>
            </button>
          )}
          <button
            onClick={() => { setCurrentPage('settings'); setSettingsSubPage(''); }}
            className={`flex flex-col items-center gap-1 py-2 ${currentPage === 'settings' ? (userRole === 'student' && studentType === 'others' ? 'text-purple-600' : 'text-blue-600') : 'text-gray-500'}`}
          >
            <Settings className="w-6 h-6" />
            <span className="text-xs">Settings</span>
          </button>
        </div>
      )}

      {/* Notifications Panel */}
      {renderNotificationsPanel()}

      {/* Broadcast Modal */}
      {renderBroadcastModal()}

      {/* Assign Modal */}
      {renderAssignModal()}

      {/* Review Modal */}
      {renderReviewModal()}

      {/* Start Meeting Modal */}
      {renderStartMeetingModal()}

      {/* Schedule Modal */}
      {renderScheduleModal()}
    </div>
  );
}
