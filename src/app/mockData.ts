import type { Document, Message, ArchivedStudent, ActiveStudent, SupervisorProfile, Meeting, StudentWork, ManagedUser } from './types';

export const studentData = {
  name: 'Tim',
  studentId: 'PSC2200000',
  level: 'undergraduate-ft',
  progress: 65,
  submissions: 4,
  pendingTasks: 2,
  supervisor: {
    name: 'Prof. John',
    department: 'Computer Science Dept.',
    initials: 'DR'
  },
  project: {
    title: 'A Mobile Project Supervision System For 400L UNIBEN Computer Science Students',
    category: 'Mobile Application Development',
    startDate: 'September 15, 2025',
    expectedCompletion: 'November 30, 2025'
  }
};

export const supervisorData = {
  name: 'Prof. John',
  department: 'Computer Science Dept.',
  projectStudents: 8,
  seminarStudents: 6,
  totalStudents: 14,
  pendingReviews: 5,
  upcomingMeetings: 3
};

export const documents: Document[] = [
  {
    id: '1',
    title: 'Project Proposal',
    filename: 'Project_Proposal.pdf',
    date: '2025-09-20',
    status: 'Approved',
    feedback: 'Excellent work! Your proposal has been approved.',
    googleDocLink: 'https://docs.google.com/document/d/example1',
    supervisorDocLink: 'https://docs.google.com/document/d/example1-reviewed'
  },
  {
    id: '2',
    title: 'Chapter 1 - Introduction',
    filename: 'Chapter_1_Introduction.pdf',
    date: '2025-10-15',
    status: 'Approved',
    feedback: 'Good work! Well structured introduction.',
    googleDocLink: 'https://docs.google.com/document/d/example2',
    githubRepo: 'https://github.com/timjohnson/supervision-app'
  },
  {
    id: '3',
    title: 'Chapter 2 - Literature Review',
    filename: 'Chapter_2_Literature.pdf',
    date: '2025-11-01',
    status: 'Pending',
    feedback: undefined,
    googleDocLink: 'https://docs.google.com/document/d/example3'
  },
  {
    id: '4',
    title: 'Chapter 3 - Methodology',
    filename: 'Chapter_3_Methodology.pdf',
    date: '2025-11-10',
    status: 'Needs Revision',
    feedback: 'Please include more details on data collection methods.',
    googleDocLink: 'https://docs.google.com/document/d/example4',
    supervisorDocLink: 'https://docs.google.com/document/d/example4-annotated'
  }
];

export const conversations: Message[] = [
  {
    id: '1',
    sender: 'Prof. John',
    role: 'Project Supervisor',
    text: 'Please submit Chapter 3 by Friday',
    time: '10:30 AM',
    unread: 2
  },
  {
    id: '2',
    sender: 'Dr. Joe',
    role: 'Project Coordinator',
    text: 'Your defense date has been scheduled',
    time: 'Yesterday',
    unread: 0
  },
  {
    id: '3',
    sender: 'System Admin',
    role: 'System',
    text: 'Welcome to Project Supervision System',
    time: '2 days ago',
    unread: 0
  }
];

export const chatMessages: Message[] = [
  {
    id: '1',
    chatId: '1',
    sender: 'Prof. John',
    role: 'supervisor',
    text: 'Good morning! Have you started working on Chapter 3?',
    time: '09:15 AM',
    isMine: false
  },
  {
    id: '2',
    chatId: '1',
    sender: 'Tim',
    role: 'student',
    text: "Yes sir, I'm almost done. Just finalizing the methodology section.",
    time: '09:20 AM',
    isMine: true
  },
  {
    id: '3',
    chatId: '1',
    sender: 'Prof. John',
    role: 'supervisor',
    text: "That's great. Make sure to include the data collection methods clearly.",
    time: '09:45 AM',
    isMine: false
  },
  {
    id: '4',
    chatId: '1',
    sender: 'Tim',
    role: 'student',
    text: 'Noted sir. I will include that.',
    time: '09:50 AM',
    isMine: true
  },
  {
    id: '5',
    chatId: '1',
    sender: 'Prof. John',
    role: 'supervisor',
    text: 'Please submit Chapter 3 by Friday',
    time: '10:30 AM',
    isMine: false
  },
  {
    id: '6',
    chatId: '1',
    sender: 'Prof. John',
    role: 'supervisor',
    text: 'Also, prepare for a brief meeting next week to discuss Chapter 4.',
    time: '10:31 AM',
    isMine: false
  }
];

export const archivedStudents: ArchivedStudent[] = [
  {
    id: '1',
    name: 'Sarah Johnson',
    studentId: 'PSC2100045',
    phone: '+234 801 234 5678',
    email: 'sarah.j@example.com',
    projectTitle: 'AI-Based Student Performance Prediction System',
    year: '2024',
    grade: 'A',
    supervisor: 'Prof. John',
    type: 'project',
    level: 'undergraduate-ft',
    githubRepo: 'https://github.com/sarahjohnson/ai-student-performance'
  },
  {
    id: '2',
    name: 'Michael Chen',
    studentId: 'PSC2100089',
    phone: '+234 802 345 6789',
    email: 'michael.c@example.com',
    projectTitle: 'E-Commerce Platform with Real-Time Analytics',
    year: '2024',
    grade: 'B+',
    supervisor: 'Dr. Jane Smith',
    type: 'project',
    level: 'masters',
    githubRepo: 'https://github.com/michaelchen/ecommerce-analytics'
  },
  {
    id: '3',
    name: 'Amaka Okonkwo',
    studentId: 'PSC2100012',
    phone: '+234 803 456 7890',
    email: 'amaka.o@example.com',
    projectTitle: 'Cloud Computing Security: A Comparative Analysis',
    year: '2024',
    grade: 'A',
    supervisor: 'Prof. John',
    type: 'seminar',
    level: 'phd'
  },
  {
    id: '4',
    name: 'David Williams',
    studentId: 'PSC2100067',
    phone: '+234 804 567 8901',
    email: 'david.w@example.com',
    projectTitle: 'Blockchain-Based Supply Chain Management',
    year: '2023',
    grade: 'B',
    supervisor: 'Dr. Alice Brown',
    type: 'project',
    level: 'postgraduate',
    githubRepo: 'https://github.com/davidwilliams/blockchain-supply-chain'
  },
  {
    id: '5',
    name: 'Fatima Ibrahim',
    studentId: 'PSC2000023',
    phone: '+234 805 678 9012',
    email: 'fatima.i@example.com',
    projectTitle: 'Smart Campus Navigation System Using IoT',
    year: '2022',
    grade: 'A',
    supervisor: 'Prof. John',
    type: 'project',
    level: 'undergraduate-pt',
    githubRepo: 'https://github.com/fatimaibraho/smart-campus-iot'
  },
  {
    id: '6',
    name: 'Emmanuel Ojo',
    studentId: 'PSC2100078',
    phone: '+234 806 789 0123',
    email: 'emmanuel.o@example.com',
    projectTitle: 'Machine Learning Applications in Healthcare',
    year: '2024',
    grade: 'B+',
    supervisor: 'Prof. John',
    type: 'seminar',
    level: 'masters'
  },
  {
    id: '7',
    name: 'Grace Adeyemi',
    studentId: 'PSC2100091',
    phone: '+234 807 890 1234',
    email: 'grace.a@example.com',
    projectTitle: 'Cybersecurity Trends in Financial Services',
    year: '2023',
    grade: 'A',
    supervisor: 'Dr. Jane Smith',
    type: 'seminar',
    level: 'phd'
  },
  {
    id: '8',
    name: 'Peter Nwosu',
    studentId: 'PSC2100034',
    phone: '+234 808 901 2345',
    email: 'peter.n@example.com',
    projectTitle: 'Data Privacy and GDPR Compliance',
    year: '2023',
    grade: 'B',
    supervisor: 'Prof. John',
    type: 'seminar',
    level: 'undergraduate-pt',
    githubRepo: 'https://github.com/peternwosu/gdpr-compliance-tool'
  },
  {
    id: '9',
    name: 'Chidi Okonkwo',
    studentId: 'INT2100055',
    phone: '+234 809 012 3456',
    email: 'chidi.o@example.com',
    projectTitle: 'Smart Irrigation System Using IoT and Machine Learning',
    year: '2024',
    grade: 'A',
    supervisor: 'Dr. Jane Smith',
    type: 'others',
    level: 'other',
    githubRepo: 'https://github.com/chidiokonkwo/smart-irrigation-iot'
  },
  {
    id: '10',
    name: 'Blessing Eze',
    studentId: 'INT2100066',
    phone: '+234 810 123 4567',
    email: 'blessing.e@example.com',
    projectTitle: 'Automated Inventory Management System for Small Businesses',
    year: '2023',
    grade: 'B+',
    supervisor: 'Dr. Alice Brown',
    type: 'others',
    level: 'other',
    githubRepo: 'https://github.com/blessingeze/inventory-management'
  }
];

export const getMeetings = (userRole: 'student' | 'supervisor' | 'admin'): Meeting[] => [
  {
    id: '1',
    title: 'Chapter 4 Progress Review',
    date: '2025-11-15',
    time: '14:00',
    duration: '1 hour',
    location: 'CS Dept. Office, Room 301',
    type: 'physical',
    with: userRole === 'student' ? 'Prof. John' : 'Tim',
    withRole: userRole === 'student' ? 'Supervisor' : 'Student',
    status: 'upcoming',
    studentId: 'PSC2200000',
    level: 'undergraduate-ft',
    studentType: 'project'
  },
  {
    id: '2',
    title: 'Defense Preparation Meeting',
    date: '2025-11-18',
    time: '10:30',
    duration: '45 minutes',
    location: 'In-App Video Call',
    type: 'virtual',
    with: userRole === 'student' ? 'Prof. John' : 'Sarah Johnson',
    withRole: userRole === 'student' ? 'Supervisor' : 'Student',
    status: 'upcoming',
    studentId: 'PSC2100045',
    level: 'masters',
    studentType: 'seminar'
  },
  {
    id: '3',
    title: 'Methodology Discussion',
    date: '2025-11-20',
    time: '15:00',
    duration: '1.5 hours',
    location: 'CS Dept. Office, Room 301',
    type: 'physical',
    with: userRole === 'student' ? 'Prof. John' : 'Michael Chen',
    withRole: userRole === 'student' ? 'Supervisor' : 'Student',
    status: 'upcoming',
    studentId: 'PSC2100089',
    level: 'phd',
    studentType: 'project'
  },
  {
    id: '4',
    title: 'Seminar Topic Approval',
    date: '2025-11-22',
    time: '11:00',
    duration: '30 minutes',
    location: 'In-App Video Call',
    type: 'virtual',
    with: userRole === 'student' ? 'Prof. John' : 'Amaka Okonkwo',
    withRole: userRole === 'student' ? 'Supervisor' : 'Student',
    status: 'upcoming',
    studentId: 'PSC2100012',
    level: 'postgraduate',
    studentType: 'seminar'
  },
  {
    id: '5',
    title: 'Project Proposal Review',
    date: '2025-11-12',
    time: '09:00',
    duration: '1 hour',
    location: 'CS Dept. Office, Room 301',
    type: 'physical',
    with: userRole === 'student' ? 'Prof. John' : 'David Williams',
    withRole: userRole === 'student' ? 'Supervisor' : 'Student',
    status: 'completed',
    studentId: 'PSC2100067',
    level: 'undergraduate-pt',
    studentType: 'project'
  }
];

export const activeStudents: ActiveStudent[] = [
  {
    id: '1',
    name: 'Tim Johnson',
    studentId: 'PSC2200001',
    email: 'tim.j@example.com',
    phone: '+234 809 123 4567',
    type: 'project',
    supervisor: 'Prof. John',
    supervisorId: '1',
    level: 'undergraduate-ft',
    status: 'Active'
  },
  {
    id: '2',
    name: 'Alice Adebayo',
    studentId: 'PSC2200002',
    email: 'alice.a@example.com',
    phone: '+234 808 234 5678',
    type: 'seminar',
    supervisor: 'Prof. John',
    supervisorId: '1',
    level: 'masters',
    status: 'Active'
  },
  {
    id: '3',
    name: 'James Okafor',
    studentId: 'PSC2200003',
    email: 'james.o@example.com',
    phone: '+234 807 345 6789',
    type: 'project',
    supervisor: 'Dr. Jane Smith',
    supervisorId: '2',
    level: 'phd',
    status: 'Active'
  },
  {
    id: '4',
    name: 'Mary Eze',
    studentId: 'PSC2200004',
    email: 'mary.e@example.com',
    phone: '+234 806 456 7890',
    type: 'seminar',
    level: 'postgraduate',
    status: 'Active'
  },
  {
    id: '5',
    name: 'Daniel Bello',
    studentId: 'PSC2200005',
    email: 'daniel.b@example.com',
    phone: '+234 805 567 8901',
    type: 'project',
    level: 'undergraduate-pt',
    status: 'Active'
  },
  {
    id: '6',
    name: 'Blessing Uche',
    studentId: 'PSC2200006',
    email: 'blessing.u@example.com',
    phone: '+234 804 678 9012',
    type: 'seminar',
    supervisor: 'Dr. Alice Brown',
    supervisorId: '3',
    level: 'masters',
    status: 'Active'
  }
];

export const supervisors: SupervisorProfile[] = [
  {
    id: '1',
    name: 'Prof. John',
    email: 'prof.john@uniben.edu',
    phone: '+234 803 111 2222',
    department: 'Computer Science',
    specialization: 'Software Engineering, Mobile Development',
    projectStudents: 8,
    seminarStudents: 6,
    maxCapacity: 20
  },
  {
    id: '2',
    name: 'Dr. Jane Smith',
    email: 'jane.smith@uniben.edu',
    phone: '+234 803 222 3333',
    department: 'Computer Science',
    specialization: 'Artificial Intelligence, Machine Learning',
    projectStudents: 5,
    seminarStudents: 4,
    maxCapacity: 15
  },
  {
    id: '3',
    name: 'Dr. Alice Brown',
    email: 'alice.brown@uniben.edu',
    phone: '+234 803 333 4444',
    department: 'Computer Science',
    specialization: 'Cybersecurity, Blockchain',
    projectStudents: 6,
    seminarStudents: 5,
    maxCapacity: 18
  },
  {
    id: '4',
    name: 'Prof. David Obi',
    email: 'david.obi@uniben.edu',
    phone: '+234 803 444 5555',
    department: 'Computer Science',
    specialization: 'Data Science, Cloud Computing',
    projectStudents: 4,
    seminarStudents: 3,
    maxCapacity: 12
  }
];

export const studentsWork: StudentWork[] = [
  {
    id: '1',
    name: 'Tim Johnson',
    studentId: 'PSC2200001',
    type: 'project',
    level: 'undergraduate-ft',
    projectTitle: 'A Mobile Project Supervision System For 400L UNIBEN Computer Science Students',
    progress: 65,
    lastActivity: '2 hours ago',
    githubRepo: 'https://github.com/timjohnson/mobile-supervision-app',
    submissions: [
      {
        id: '1',
        title: 'Project Proposal',
        filename: 'Project_Proposal.pdf',
        date: '2025-09-20',
        status: 'Approved',
        feedback: 'Excellent work! Your proposal has been approved.'
      },
      {
        id: '2',
        title: 'Chapter 1 - Introduction',
        filename: 'Chapter_1_Introduction.pdf',
        date: '2025-10-15',
        status: 'Approved',
        feedback: 'Good work! Well structured introduction.'
      },
      {
        id: '3',
        title: 'Chapter 2 - Literature Review',
        filename: 'Chapter_2_Literature.pdf',
        date: '2025-11-01',
        status: 'Pending',
        feedback: undefined,
        googleDocLink: 'https://docs.google.com/document/d/example-ch2'
      },
      {
        id: '4',
        title: 'Chapter 3 - Methodology',
        filename: 'Chapter_3_Methodology.pdf',
        date: '2025-11-10',
        status: 'Needs Revision',
        feedback: 'Please include more details on data collection methods.',
        googleDocLink: 'https://docs.google.com/document/d/example-ch3',
        supervisorDocLink: 'https://docs.google.com/document/d/example-ch3-annotated'
      }
    ]
  },
  {
    id: '2',
    name: 'Alice Adebayo',
    studentId: 'PSC2200002',
    type: 'seminar',
    level: 'masters',
    projectTitle: 'Cloud Computing Security: A Comparative Analysis',
    progress: 80,
    lastActivity: '1 day ago',
    submissions: [
      {
        id: '1',
        title: 'Topic Proposal',
        filename: 'Topic_Proposal.pdf',
        date: '2025-09-15',
        status: 'Approved',
        feedback: 'Great topic choice. Proceed with your research.'
      },
      {
        id: '2',
        title: 'Literature Review',
        filename: 'Literature_Review.pdf',
        date: '2025-10-01',
        status: 'Approved',
        feedback: 'Comprehensive review of existing literature.'
      },
      {
        id: '3',
        title: 'Draft Paper',
        filename: 'Draft_Paper.pdf',
        date: '2025-11-05',
        status: 'Pending',
        feedback: undefined,
        googleDocLink: 'https://docs.google.com/document/d/example-draft'
      }
    ]
  },
  {
    id: '4',
    name: 'Grace Eze',
    studentId: 'PSC2200010',
    type: 'seminar',
    level: 'postgraduate',
    projectTitle: 'Network Security Protocols in Enterprise Environments',
    progress: 55,
    lastActivity: '5 hours ago',
    submissions: [
      {
        id: '1',
        title: 'Topic Proposal',
        filename: 'Topic_Proposal.pdf',
        date: '2025-09-18',
        status: 'Approved',
        feedback: 'Good topic selection. Proceed to literature review.'
      },
      {
        id: '2',
        title: 'Literature Review',
        filename: 'Lit_Review.pdf',
        date: '2025-10-25',
        status: 'Needs Revision',
        feedback: 'Include more recent publications from 2023 onwards.',
        googleDocLink: 'https://docs.google.com/document/d/example-litreview'
      }
    ]
  },
  {
    id: '5',
    name: 'Peter Okoro',
    studentId: 'PSC2200012',
    type: 'project',
    level: 'phd',
    projectTitle: 'Artificial Intelligence in Educational Technology',
    progress: 40,
    lastActivity: '3 days ago',
    githubRepo: 'https://github.com/peterokoro/ai-edtech',
    submissions: [
      {
        id: '1',
        title: 'Proposal',
        filename: 'Proposal.pdf',
        date: '2025-09-10',
        status: 'Approved',
        feedback: 'Excellent research proposal. Looking forward to your work.'
      },
      {
        id: '2',
        title: 'Chapter 1',
        filename: 'Chapter_1.pdf',
        date: '2025-10-20',
        status: 'Pending',
        feedback: undefined,
        googleDocLink: 'https://docs.google.com/document/d/example-phd-ch1'
      }
    ]
  }
];

export const initialManagedUsers: ManagedUser[] = [
  { id: '1', name: 'Tim Johnson', email: 'tim.j@example.com', phone: '+234 809 123 4567', role: 'student', status: 'active', createdAt: '2024-09-01', studentId: 'PSC2200001' },
  { id: '2', name: 'Alice Adebayo', email: 'alice.a@example.com', phone: '+234 808 234 5678', role: 'student', status: 'active', createdAt: '2024-09-01', studentId: 'PSC2200002' },
  { id: '3', name: 'James Okafor', email: 'james.o@example.com', phone: '+234 807 345 6789', role: 'student', status: 'active', createdAt: '2024-09-02', studentId: 'PSC2200003' },
  { id: '4', name: 'Mary Eze', email: 'mary.e@example.com', phone: '+234 806 456 7890', role: 'student', status: 'active', createdAt: '2024-09-03', studentId: 'PSC2200004' },
  { id: '5', name: 'Prof. John', email: 'prof.john@uniben.edu', phone: '+234 803 111 2222', role: 'supervisor', status: 'active', createdAt: '2023-01-10', department: 'Computer Science' },
  { id: '6', name: 'Dr. Jane Smith', email: 'jane.smith@uniben.edu', phone: '+234 803 222 3333', role: 'supervisor', status: 'active', createdAt: '2023-01-10', department: 'Computer Science' },
  { id: '7', name: 'Dr. Alice Brown', email: 'alice.brown@uniben.edu', phone: '+234 803 333 4444', role: 'supervisor', status: 'active', createdAt: '2023-02-15', department: 'Computer Science' },
  { id: '8', name: 'Admin User', email: 'admin@uniben.edu', phone: '+234 800 000 0001', role: 'admin', status: 'active', createdAt: '2022-01-01' },
];

export const initialNotifications = [
  { id: '1', title: 'New submission', body: 'Tim Johnson submitted Chapter 3', time: '2 min ago', read: false },
  { id: '2', title: 'Meeting request', body: 'Alice Adebayo requested a meeting', time: '1 hour ago', read: false },
  { id: '3', title: 'Supervisor assigned', body: 'Mary Eze has been assigned to Prof. John', time: '3 hours ago', read: false },
  { id: '4', title: 'Document approved', body: 'Chapter 1 by Tim Johnson was approved', time: 'Yesterday', read: true },
  { id: '5', title: 'New registration', body: 'Daniel Bello registered as a student', time: '2 days ago', read: true },
];
