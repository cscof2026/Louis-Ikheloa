const API_BASE = import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:4000';

const request = async <T>(path: string, options: RequestInit = {}): Promise<T> => {
  window.dispatchEvent(new CustomEvent('apiRequestStart'));
  try {
    const response = await fetch(`${API_BASE}${path}`, {
      headers: {
        'Content-Type': 'application/json',
        ...(options.headers ?? {}),
      },
      ...options,
    });

    const body = await response.json().catch(() => null);
    if (!response.ok) {
      const message = body?.message ?? response.statusText;
      throw new Error(message);
    }

    return body as T;
  } finally {
    window.dispatchEvent(new CustomEvent('apiRequestEnd'));
  }
};

export interface RegisterPayload {
  name: string;
  email: string;
  phone?: string;
  studentId?: string;
  role: 'student' | 'other' | 'supervisor' | 'admin';
  password: string;
  department?: string;
  studentType?: 'project' | 'seminar' | 'others';
  level?: string;
}

export interface LoginPayload {
  identifier: string;
  password: string;
  role: 'student' | 'other' | 'supervisor' | 'admin';
}

export interface LoginResponse {
  userId: string;
  identifier: string;
  role: string;
  message: string;
}

export interface RegisterResponse {
  id: string;
  email: string;
}

export interface VerifyResponse {
  message: string;
}

export const registerUser = (payload: RegisterPayload) =>
  request<RegisterResponse>('/api/auth/register', {
    method: 'POST',
    body: JSON.stringify(payload),
  });

export const loginUser = (payload: LoginPayload) =>
  request<LoginResponse>('/api/auth/login', {
    method: 'POST',
    body: JSON.stringify(payload),
  });

export const verifyOtp = (payload: { userId: string; code: string }) =>
  request<VerifyResponse>('/api/auth/verify', {
    method: 'POST',
    body: JSON.stringify(payload),
  });

export const resendOtp = (payload: { userId: string }) =>
  request<{ message: string }>('/api/auth/resend', {
    method: 'POST',
    body: JSON.stringify(payload),
  });

export const requestPasswordReset = (email: string) =>
  request<{ message: string }>('/api/auth/forgot-password', {
    method: 'POST',
    body: JSON.stringify({ email }),
  });

export const resetPassword = (payload: { token: string; password: string }) =>
  request<{ message: string }>('/api/auth/reset-password', {
    method: 'POST',
    body: JSON.stringify(payload),
  });

export const getUsers = () => request<any[]>('/api/users');

export const getUserById = (id: string) => request<any>(`/api/users/${id}`);

export const createUser = (payload: Record<string, any>) =>
  request<any>('/api/users', {
    method: 'POST',
    body: JSON.stringify(payload),
  });

export const updateUser = (id: string, payload: Record<string, any>) =>
  request<any>(`/api/users/${id}`, {
    method: 'PUT',
    body: JSON.stringify(payload),
  });

export const deleteUser = (id: string) =>
  request<any>(`/api/users/${id}`, {
    method: 'DELETE',
  });

export const getStudents = () => request<any[]>('/api/students');

export const getStudentById = (id: string) => request<any>(`/api/students/${id}`);

export const assignSupervisor = (id: string, supervisorId: string) =>
  request<any>(`/api/students/${id}/assign-supervisor`, {
    method: 'PUT',
    body: JSON.stringify({ supervisorId }),
  });

export const getMeetingsApi = () => request<any[]>('/api/meetings');

export const createMeeting = (payload: Record<string, any>) =>
  request<any>('/api/meetings', {
    method: 'POST',
    body: JSON.stringify(payload),
  });

export const updateMeeting = (id: string, payload: Record<string, any>) =>
  request<any>(`/api/meetings/${id}`, {
    method: 'PUT',
    body: JSON.stringify(payload),
  });

export const deleteMeeting = (id: string) =>
  request<any>(`/api/meetings/${id}`, {
    method: 'DELETE',
  });

export const getDocumentsApi = () => request<any[]>('/api/documents');

export const createDocument = (payload: Record<string, any>) =>
  request<any>('/api/documents', {
    method: 'POST',
    body: JSON.stringify(payload),
  });

export const reviewDocument = (id: string, payload: { status: string; feedback?: string }) =>
  request<any>(`/api/documents/${id}/review`, {
    method: 'PUT',
    body: JSON.stringify(payload),
  });

export interface CreateMessagePayload {
  chatId?: string;
  senderId: string;
  recipientId: string;
  senderName: string;
  recipientName: string;
  senderRole: string;
  text: string;
}

export const createMessage = (payload: CreateMessagePayload) =>
  request<any>('/api/messages', {
    method: 'POST',
    body: JSON.stringify(payload),
  });

export const getConversations = (userId: string) =>
  request<any[]>(`/api/messages?userId=${encodeURIComponent(userId)}`);

export const getMessagesByChat = (chatId: string) =>
  request<any[]>(`/api/messages/chat?chatId=${encodeURIComponent(chatId)}`);

export const markMessagesReadApi = (chatId: string, userId: string) =>
  request<any>('/api/messages/read', {
    method: 'PUT',
    body: JSON.stringify({ chatId, userId }),
  });


