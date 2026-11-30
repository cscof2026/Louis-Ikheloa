import React, { useState } from 'react';
import { ArrowLeft, Lock } from 'lucide-react';

interface ResetPasswordPageProps {
  token: string;
  onBack: () => void;
  onSubmit: (password: string) => Promise<string>;
}

export function ResetPasswordPage({ token, onBack, onSubmit }: ResetPasswordPageProps) {
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setMessage('');
    setError('');
    if (password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }
    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }
    try {
      setMessage(await onSubmit(password));
    } catch (requestError: any) {
      setError(requestError?.message ?? 'Unable to reset password.');
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-700 via-blue-600 to-blue-500 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <div className="w-20 h-20 bg-white rounded-full flex items-center justify-center mx-auto mb-4 shadow-lg">
            <Lock className="w-10 h-10 text-blue-600" />
          </div>
          <h1 className="text-3xl text-white mb-2">Create New Password</h1>
          <p className="text-blue-100 text-sm">Choose a new password for your account.</p>
        </div>

        <form onSubmit={handleSubmit} className="bg-white rounded-2xl shadow-2xl p-6">
          <label className="text-sm text-gray-600 mb-2 block">New Password</label>
          <input type="password" value={password} onChange={event => setPassword(event.target.value)} placeholder="At least 6 characters" className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:border-blue-600 mb-4" required />
          <label className="text-sm text-gray-600 mb-2 block">Confirm Password</label>
          <input type="password" value={confirmPassword} onChange={event => setConfirmPassword(event.target.value)} placeholder="Repeat your password" className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:border-blue-600 mb-4" required />
          {message && <p className="text-sm text-green-600 mb-4">{message}</p>}
          {error && <p className="text-sm text-red-500 mb-4">{error}</p>}
          <button type="submit" disabled={!token || !!message} className="w-full bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white py-3 rounded-lg transition-colors">
            Reset Password
          </button>
          <button type="button" onClick={onBack} className="w-full mt-4 text-sm text-gray-500 hover:text-gray-700 flex items-center justify-center gap-2">
            <ArrowLeft className="w-4 h-4" /> Back to login
          </button>
        </form>
      </div>
    </div>
  );
}