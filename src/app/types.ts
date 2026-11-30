// Shared type definitions for the application

export type UserRole = 'student' | 'other' | 'supervisor' | 'admin';
export type StudentType = 'project' | 'seminar' | 'others';
export type Page = 'dashboard' | 'project' | 'messages' | 'archive' | 'settings' | 'chat' | 'login' | 'register' | 'verify' | 'admin-students' | 'admin-supervisors' | 'admin-assign' | 'admin-users' | 'supervisor-students' | 'student-work' | 'schedule';

export interface Message {
  id: string;
  chatId?: string;
  senderId?: string;
  recipientId?: string;
  partnerId?: string;
  sender: string;
  role: string;
  text: string;
  time: string;
  unread?: number;
  isMine?: boolean;
}

export interface Document {
  id: string;
  title: string;
  filename: string;
  date: string;
  status: 'Pending' | 'Approved' | 'Needs Revision';
  feedback?: string;
  studentId?: string;
  studentName?: string;
  googleDocLink?: string;
  supervisorDocLink?: string;
  githubRepo?: string;
}

export interface StudentWork {
  id: string;
  name: string;
  studentId: string;
  type: StudentType;
  level: string;
  projectTitle: string;
  progress: number;
  submissions: Document[];
  lastActivity: string;
  githubRepo?: string;
}

export interface ArchivedStudent {
  id: string;
  name: string;
  studentId: string;
  phone: string;
  email: string;
  projectTitle: string;
  year: string;
  grade: string;
  supervisor: string;
  type: StudentType;
  level: string;
  githubRepo?: string;
}

export interface ActiveStudent {
  id: string;
  name: string;
  studentId: string;
  email: string;
  phone: string;
  type: StudentType;
  supervisor?: string;
  supervisorId?: string;
  level: string;
  status: 'Active' | 'Inactive';
  projectTitle?: string;
  projectStatus?: string;
  topic1?: string;
  topic2?: string;
  topic3?: string;
}

export interface SupervisorProfile {
  id: string;
  name: string;
  email: string;
  phone: string;
  department: string;
  specialization: string;
  projectStudents: number;
  seminarStudents: number;
  maxCapacity: number;
}

export interface Meeting {
  id: string;
  title: string;
  date: string;
  time: string;
  duration: string;
  location: string;
  type: 'physical' | 'virtual';
  meetLink?: string;
  with: string;
  withRole: string;
  status: 'upcoming' | 'completed' | 'cancelled';
  studentId?: string;
  level?: string;
  studentType?: StudentType;
}

export interface ManagedUser {
  id: string;
  name: string;
  email: string;
  phone: string;
  role: 'student' | 'other' | 'supervisor' | 'admin';
  status: 'active' | 'inactive';
  createdAt: string;
  department?: string;
  studentId?: string;
}
