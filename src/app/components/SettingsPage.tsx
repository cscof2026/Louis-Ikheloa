import React from 'react';
import { Lock, Mail, Bell, Users, User, FileText, Settings, ChevronRight, LogOut, Upload, Video, MessageSquare, Calendar } from 'lucide-react';

type SettingsSubPage = '' | 'change-password' | 'email-preferences' | 'notifications' | 'student-capacity' | 'privacy-policy' | 'terms-of-service' | 'edit-profile';
type UserRole = 'student' | 'other' | 'supervisor' | 'admin';

interface SettingsPageProps {
  settingsSubPage: SettingsSubPage; setSettingsSubPage: (p: SettingsSubPage) => void;
  profilePhoto: string | null; setProfilePhoto: (p: string | null) => void;
  darkMode: boolean; setDarkMode: (v: boolean) => void;
  userRole: UserRole; email: string; studentId: string;
  managedUsers: any[];
  setIsLoggedIn: (v: boolean) => void; setCurrentPage: (p: string) => void;
}

export function SettingsPage({
  settingsSubPage, setSettingsSubPage, profilePhoto, setProfilePhoto,
  darkMode, setDarkMode, userRole, email, studentId, managedUsers,
  setIsLoggedIn, setCurrentPage,
}: SettingsPageProps) {
  const BackHeader = ({ title, subtitle }: { title: string; subtitle: string }) => (
    <div className="bg-gradient-to-r from-blue-600 to-blue-700 text-white p-6 flex items-center gap-3">
      <button onClick={() => setSettingsSubPage('')} className="w-8 h-8 rounded-full bg-white/20 flex items-center justify-center">
        <ChevronRight className="w-5 h-5 rotate-180" />
      </button>
      <div>
        <h1 className="text-xl font-bold">{title}</h1>
        <p className="text-blue-100 text-xs mt-0.5">{subtitle}</p>
      </div>
    </div>
  );

  const Toggle = ({ defaultChecked, checked, onChange }: { defaultChecked?: boolean; checked?: boolean; onChange?: (e: React.ChangeEvent<HTMLInputElement>) => void }) => (
    <label className="relative inline-block w-11 h-6">
      <input type="checkbox" className="opacity-0 w-0 h-0 peer" defaultChecked={defaultChecked} checked={checked} onChange={onChange} />
      <span className="absolute cursor-pointer inset-0 bg-gray-300 rounded-full transition-all peer-checked:bg-blue-600 before:absolute before:content-[''] before:h-5 before:w-5 before:left-0.5 before:bottom-0.5 before:bg-white before:rounded-full before:transition-all peer-checked:before:translate-x-5"></span>
    </label>
  );
    if (settingsSubPage === 'change-password') {
      return (
        <div className="pb-20">
          <BackHeader title="Change Password" subtitle="Update your account password" />
          <div className="p-4 space-y-4">
            <div className="bg-white rounded-2xl shadow-sm p-4 space-y-4">
              <div>
                <label className="text-sm font-medium text-gray-700 block mb-1.5">Current Password</label>
                <input type="password" placeholder="Enter current password" className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
              </div>
              <div>
                <label className="text-sm font-medium text-gray-700 block mb-1.5">New Password</label>
                <input type="password" placeholder="Enter new password" className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
                <p className="text-xs text-gray-400 mt-1">Minimum 8 characters, include a number and symbol</p>
              </div>
              <div>
                <label className="text-sm font-medium text-gray-700 block mb-1.5">Confirm New Password</label>
                <input type="password" placeholder="Confirm new password" className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
              </div>
            </div>
            <button className="w-full bg-blue-600 text-white py-3 rounded-2xl font-medium hover:bg-blue-700 transition-colors">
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
                    <div className="w-20 h-20 bg-gradient-to-br from-blue-500 to-blue-600 rounded-full flex items-center justify-center text-white text-2xl font-bold">
                      {userRole === 'student' ? 'JS' : userRole === 'supervisor' ? 'DR' : 'AD'}
                    </div>
                  )}
                  <div className="absolute bottom-0 right-0 w-6 h-6 bg-blue-600 rounded-full flex items-center justify-center border-2 border-white">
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
                  className="text-sm text-blue-600 font-medium"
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
                <input type="text" defaultValue={userRole === 'student' ? 'John Smith' : userRole === 'supervisor' ? 'Dr. Sarah Johnson' : 'Admin User'} className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
              </div>
              <div>
                <label className="text-sm font-medium text-gray-700 block mb-1.5">Email Address</label>
                <input type="email" defaultValue={email || 'user@university.edu'} className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
              </div>
              <div>
                <label className="text-sm font-medium text-gray-700 block mb-1.5">Phone Number</label>
                <input type="tel" placeholder="+234 000 0000 000" className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
              </div>
              {userRole === 'student' && (
                <div>
                  <label className="text-sm font-medium text-gray-700 block mb-1.5">Department</label>
                  <input type="text" defaultValue="Computer Science" className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
                </div>
              )}
              {userRole === 'supervisor' && (
                <div>
                  <label className="text-sm font-medium text-gray-700 block mb-1.5">Specialization</label>
                  <input type="text" defaultValue="Machine Learning & AI" className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
                </div>
              )}
            </div>
            <button className="w-full bg-blue-600 text-white py-3 rounded-2xl font-medium hover:bg-blue-700 transition-colors">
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
                      <span className="absolute cursor-pointer inset-0 bg-gray-300 rounded-full transition-all peer-checked:bg-blue-600 before:absolute before:content-[''] before:h-5 before:w-5 before:left-0.5 before:bottom-0.5 before:bg-white before:rounded-full before:transition-all peer-checked:before:translate-x-5"></span>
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
                      <span className="absolute cursor-pointer inset-0 bg-gray-300 rounded-full transition-all peer-checked:bg-blue-600 before:absolute before:content-[''] before:h-5 before:w-5 before:left-0.5 before:bottom-0.5 before:bg-white before:rounded-full before:transition-all peer-checked:before:translate-x-5"></span>
                    </label>
                  </div>
                ))}
              </div>
            </div>
            <button className="w-full bg-blue-600 text-white py-3 rounded-2xl font-medium hover:bg-blue-700 transition-colors">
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
                      <span className="absolute cursor-pointer inset-0 bg-gray-300 rounded-full transition-all peer-checked:bg-blue-600 before:absolute before:content-[''] before:h-5 before:w-5 before:left-0.5 before:bottom-0.5 before:bg-white before:rounded-full before:transition-all peer-checked:before:translate-x-5"></span>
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
                      <span className="absolute cursor-pointer inset-0 bg-gray-300 rounded-full transition-all peer-checked:bg-blue-600 before:absolute before:content-[''] before:h-5 before:w-5 before:left-0.5 before:bottom-0.5 before:bg-white before:rounded-full before:transition-all peer-checked:before:translate-x-5"></span>
                    </label>
                  </div>
                ))}
              </div>
            </div>
            <button className="w-full bg-blue-600 text-white py-3 rounded-2xl font-medium hover:bg-blue-700 transition-colors">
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


  if (settingsSubPage !== '') return null; // handled above

    if (settingsSubPage !== '') return renderSettingsSubPage();

    return (
      <div className="pb-20">
        {/* Header */}
        <div className="bg-gradient-to-r from-blue-600 to-blue-700 text-white p-6">
          <h1 className="text-2xl font-bold">Settings</h1>
          <p className="text-blue-100 text-sm mt-1">Manage your account and preferences</p>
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
                    <div className="w-20 h-20 bg-gradient-to-br from-blue-500 to-blue-600 rounded-full flex items-center justify-center text-white text-2xl font-bold">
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
                <button onClick={() => setSettingsSubPage('edit-profile')} className="px-4 py-2 border border-blue-600 text-blue-600 rounded-lg text-sm font-medium hover:bg-blue-50">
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
                  <div className="w-10 h-10 bg-blue-50 rounded-full flex items-center justify-center">
                    <Lock className="w-5 h-5 text-blue-600" />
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
                  <span className="absolute cursor-pointer inset-0 bg-gray-300 rounded-full transition-all peer-checked:bg-blue-600 before:absolute before:content-[''] before:h-5 before:w-5 before:left-0.5 before:bottom-0.5 before:bg-white before:rounded-full before:transition-all peer-checked:before:translate-x-5"></span>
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
              try { window.dispatchEvent(new Event('appLogout')); } catch (e) {}
            }}
            className="w-full p-4 bg-red-50 text-red-600 rounded-2xl font-medium flex items-center justify-center gap-2 hover:bg-red-100 transition-colors"
          >
            <LogOut className="w-5 h-5" />
            Logout
          </button>
        </div>
      </div>
    );

}
